import {
  AuthTokenDetails,
  PostDetails,
  PostResponse,
  SocialProvider,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { makeSecureId } from '@gitroom/nestjs-libraries/services/make.secure.id';
import {
  SocialAbstract,
  ValidityMedia,
} from '@gitroom/nestjs-libraries/integrations/social.abstract';
import { InstagramDto } from '@gitroom/nestjs-libraries/dtos/posts/providers-settings/instagram.dto';
import { InstagramProvider } from '@gitroom/nestjs-libraries/integrations/social/instagram.provider';
import { META_GRAPH_API_VERSION } from '@gitroom/nestjs-libraries/integrations/social/facebook.provider';
import { Integration } from '@prisma/client';
import { Rules } from '@gitroom/nestjs-libraries/chat/rules.description.decorator';
import { DashboardFunction } from '@gitroom/nestjs-libraries/integrations/dashboard.function.decorator';

const instagramProvider = new InstagramProvider();

// Meta's "Unified login": Facebook Login for Business with a configuration
// (INSTAGRAM_UNIFIED_CONFIG_ID) that hands out a system-user token of the
// client's business portfolio. The token reaches the Instagram accounts picked
// in the login dialog without a Facebook Page, and never expires.
@Rules(
  [
    "Instagram should have at least one attachment, if it's a story, it can have only one picture.",
    'If the content of the post (text, pictures or video) was made with AI, ask the user if they want to mark it as AI, and set made_with_ai to true only when they say yes.',
  ].join(' ')
)
export class InstagramUnifiedProvider
  extends SocialAbstract
  implements SocialProvider
{
  identifier = 'instagram-unified';
  name = 'Instagram\n(Business portfolio)';
  isBetweenSteps = true;
  multiAdd = true;
  pageRequiredToPost = true;
  noRefreshBeforeCall = true;
  toolTip =
    'Instagram must be professional and in a business portfolio, no Facebook page needed';
  scopes = [
    'instagram_basic',
    'instagram_content_publish',
    'instagram_manage_comments',
    'instagram_manage_insights',
  ];
  override maxConcurrentJob = 400;
  editor = 'normal' as const;
  dto = InstagramDto;
  maxLength() {
    return 2200;
  }

  override async checkValidity(
    posts: Array<ValidityMedia[]>,
    settings: any
  ): Promise<string | true> {
    return instagramProvider.checkValidity(posts, settings);
  }

  public override handleErrors(
    body: string,
    status: number
  ):
    | {
        type: 'refresh-token' | 'bad-body' | 'retry' | 'disconnect';
        value: string;
      }
    | undefined {
    return instagramProvider.handleErrors(body, status);
  }

  // The system-user token never expires and has no refresh token
  async refreshToken(refresh_token: string): Promise<AuthTokenDetails> {
    return {
      refreshToken: '',
      expiresIn: 0,
      accessToken: '',
      id: '',
      name: '',
      picture: '',
      username: '',
    };
  }

  private redirectUri() {
    return `${process.env.FRONTEND_URL}/integrations/social/instagram-unified`;
  }

  async generateAuthUrl() {
    const state = makeSecureId(6);
    return {
      url:
        `https://www.facebook.com/${META_GRAPH_API_VERSION}/dialog/oauth` +
        `?client_id=${process.env.INSTAGRAM_UNIFIED_APP_ID}` +
        `&config_id=${process.env.INSTAGRAM_UNIFIED_CONFIG_ID}` +
        `&redirect_uri=${encodeURIComponent(this.redirectUri())}` +
        // a system-user token is only given through the code flow
        '&response_type=code&override_default_response_type=true' +
        `&state=${state}`,
      codeVerifier: makeSecureId(10),
      state,
    };
  }

  async authenticate(params: {
    code: string;
    codeVerifier: string;
    refresh?: string;
  }) {
    const { access_token, ...exchange } = await (
      await fetch(
        `https://graph.facebook.com/${META_GRAPH_API_VERSION}/oauth/access_token` +
          `?client_id=${process.env.INSTAGRAM_UNIFIED_APP_ID}` +
          `&redirect_uri=${encodeURIComponent(this.redirectUri())}` +
          `&client_secret=${process.env.INSTAGRAM_UNIFIED_APP_SECRET}` +
          `&code=${params.code}`
      )
    ).json();

    if (!access_token) {
      console.error(
        'Instagram unified token exchange failed:',
        JSON.stringify(exchange)
      );
      throw new Error('Instagram token exchange failed');
    }

    // a system user has no /me/permissions, the app reads its scopes
    const { data } = await (
      await fetch(
        `https://graph.facebook.com/${META_GRAPH_API_VERSION}/debug_token` +
          `?input_token=${encodeURIComponent(access_token)}` +
          `&access_token=${encodeURIComponent(
            `${process.env.INSTAGRAM_UNIFIED_APP_ID}|${process.env.INSTAGRAM_UNIFIED_APP_SECRET}`
          )}`
      )
    ).json();

    const permissions: string[] = Array.isArray(data?.scopes)
      ? data.scopes.map((scope: any) => String(scope))
      : [];
    this.checkScopes(this.scopes, permissions);

    const { id, name } = await (
      await fetch(
        `https://graph.facebook.com/${META_GRAPH_API_VERSION}/me?fields=id,name&access_token=${access_token}`
      )
    ).json();

    return {
      id,
      name,
      accessToken: access_token,
      refreshToken: '',
      picture: '',
      username: '',
      scopes: permissions,
    };
  }

  // The Instagram accounts picked in the login dialog
  @DashboardFunction()
  async pages(accessToken: string) {
    const { id } = await (
      await fetch(
        `https://graph.facebook.com/${META_GRAPH_API_VERSION}/me?fields=id&access_token=${accessToken}`
      )
    ).json();

    const accounts: any[] = [];
    let nextUrl:
      | string
      | undefined = `https://graph.facebook.com/${META_GRAPH_API_VERSION}/${id}/assigned_instagram_accounts?fields=id,username,name,profile_picture_url&limit=100&access_token=${accessToken}`;
    while (nextUrl) {
      const response: any = await (await fetch(nextUrl)).json();
      // an error is not an empty list: the connect fails and saves nothing
      if (response.error) {
        throw new Error(response.error.message || 'Could not load accounts');
      }
      accounts.push(...(response.data || []));
      nextUrl = response.paging?.next;
    }

    return accounts.map((p: any) => ({
      id: p.id,
      name: p.name || p.username,
      username: p.username,
      picture: { data: { url: p.profile_picture_url || '' } },
    }));
  }

  async fetchPageInformation(accessToken: string, data: { id: string }) {
    const { id, name, profile_picture_url, username, error } = await (
      await fetch(
        `https://graph.facebook.com/${META_GRAPH_API_VERSION}/${data.id}?fields=username,name,profile_picture_url&access_token=${accessToken}`
      )
    ).json();

    if (error || !id) {
      throw new Error(
        'This Instagram account was not shared in the Meta login, reconnect and tick it'
      );
    }

    return {
      id,
      name: name || username,
      picture: profile_picture_url,
      access_token: accessToken,
      username,
    };
  }

  async reConnect(
    id: string,
    requiredId: string,
    accessToken: string
  ): Promise<Omit<AuthTokenDetails, 'refreshToken' | 'expiresIn'>> {
    if (!(await this.pages(accessToken)).some((p) => p.id === requiredId)) {
      throw new Error(
        'This Instagram account was not shared in the Meta login, reconnect and tick it'
      );
    }

    const information = await this.fetchPageInformation(accessToken, {
      id: requiredId,
    });

    return {
      id: information.id,
      name: information.name,
      accessToken: information.access_token,
      picture: information.picture,
      username: information.username,
    };
  }

  async post(
    id: string,
    accessToken: string,
    postDetails: PostDetails<InstagramDto>[],
    integration: Integration
  ): Promise<PostResponse[]> {
    return instagramProvider.post(id, accessToken, postDetails, integration);
  }

  async postPending(
    id: string,
    accessToken: string,
    postDetails: PostDetails<InstagramDto>[],
    integration: Integration
  ): Promise<PostResponse[]> {
    return instagramProvider.postPending(
      id,
      accessToken,
      postDetails,
      integration
    );
  }

  override async checkPostStatus(
    accessToken: string,
    pendingData: any,
    integration: Integration
  ) {
    return instagramProvider.checkPostStatus(
      accessToken,
      pendingData,
      integration
    );
  }

  override async finalizePost(
    accessToken: string,
    pendingData: any,
    integration: Integration
  ) {
    return instagramProvider.finalizePost(
      accessToken,
      pendingData,
      integration
    );
  }

  async comment(
    id: string,
    postId: string,
    lastCommentId: string | undefined,
    accessToken: string,
    postDetails: PostDetails<InstagramDto>[],
    integration: Integration
  ): Promise<PostResponse[]> {
    return instagramProvider.comment(
      id,
      postId,
      lastCommentId,
      accessToken,
      postDetails,
      integration
    );
  }

  analyticsDays() {
    return [7, 30];
  }

  async analytics(id: string, accessToken: string, date: number, offset = 0) {
    return instagramProvider.analytics(id, accessToken, date, offset);
  }

  async postAnalytics(
    integrationId: string,
    accessToken: string,
    postId: string,
    date: number,
    integration?: Integration
  ) {
    return instagramProvider.postAnalytics(
      integrationId,
      accessToken,
      postId,
      date,
      integration
    );
  }
}
