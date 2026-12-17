import {
  Body,
  Controller,
  Get,
  Headers,
  HttpException,
  Post,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { timingSafeEqual } from 'crypto';
import { OrganizationService } from '@gitroom/nestjs-libraries/database/prisma/organizations/organization.service';

// Transparency Plus: the login hub (accounts.transparency.plus) lists and makes
// workspaces from its People page. It signs with the same secret Social already
// shares with it for sign-in (POSTIZ_OAUTH_CLIENT_SECRET); off without it.
@ApiExcludeController()
@Controller('/tp-hub')
export class TpHubController {
  constructor(private _organizationService: OrganizationService) {}

  private check(auth?: string) {
    const secret = process.env.POSTIZ_OAUTH_CLIENT_SECRET || '';
    const given = Buffer.from(String(auth || '').replace(/^Bearer /, ''));
    const want = Buffer.from(secret);
    if (
      !process.env.TP_ACCOUNTS_URL ||
      secret.length < 20 ||
      given.length !== want.length ||
      !timingSafeEqual(given, want)
    ) {
      throw new HttpException('Not found', 404);
    }
  }

  @Get('/workspaces')
  async list(@Headers('authorization') auth?: string) {
    this.check(auth);
    return this._organizationService.listHubWorkspaces();
  }

  @Post('/workspaces')
  async create(
    @Body() body: { name?: unknown },
    @Headers('authorization') auth?: string
  ) {
    this.check(auth);
    const name =
      typeof body?.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
    if (!name || name.length > 80) {
      throw new HttpException('Give the workspace a name (up to 80 letters).', 400);
    }
    return this._organizationService.createHubWorkspace(name);
  }
}
