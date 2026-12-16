'use client';

import React, {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Logo } from '@gitroom/frontend/components/new-layout/logo';
import {
  BrandmarkIcon,
  Wordmark,
} from '@gitroom/frontend/components/ui/logo-text.component';
import { outfit } from '@gitroom/frontend/fonts/outfit/outfit.font';
import { jakartaSans } from '@gitroom/frontend/fonts/plus-jakarta-sans/plus.jakarta.sans.font';
const ModeComponent = dynamic(
  () => import('@gitroom/frontend/components/layout/mode.component'),
  {
    ssr: false,
  }
);

import clsx from 'clsx';
import dynamic from 'next/dynamic';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useVariables } from '@gitroom/react/helpers/variable.context';
import { usePathname, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { CheckPayment } from '@gitroom/frontend/components/layout/check.payment';
import { ToolTip } from '@gitroom/frontend/components/layout/top.tip';
import { ShowMediaBoxModal } from '@gitroom/frontend/components/media/media.component';
import { ShowLinkedinCompany } from '@gitroom/frontend/components/launches/helpers/linkedin.component';
import { MediaSettingsLayout } from '@gitroom/frontend/components/launches/helpers/media.settings.component';
import { Toaster } from '@gitroom/react/toaster/toaster';
import { ShowPostSelector } from '@gitroom/frontend/components/post-url-selector/post.url.selector';
import { NewSubscription } from '@gitroom/frontend/components/layout/new.subscription';
import { Support } from '@gitroom/frontend/components/layout/support';
import { ContinueProvider } from '@gitroom/frontend/components/layout/continue.provider';
import { ContextWrapper } from '@gitroom/frontend/components/layout/user.context';
import { CopilotKit } from '@copilotkit/react-core';
import { MantineWrapper } from '@gitroom/react/helpers/mantine.wrapper';
import { Impersonate } from '@gitroom/frontend/components/layout/impersonate';
import { AnnouncementBanner } from '@gitroom/frontend/components/layout/announcement.banner';
import { Title } from '@gitroom/frontend/components/layout/title';
import { TopMenu } from '@gitroom/frontend/components/layout/top.menu';
import { LanguageComponent } from '@gitroom/frontend/components/layout/language.component';
import { ChromeExtensionComponent } from '@gitroom/frontend/components/layout/chrome.extension.component';
import NotificationComponent from '@gitroom/frontend/components/notifications/notification.component';
import {
  OrganizationSelector,
  useOrganizations,
} from '@gitroom/frontend/components/layout/organization.selector';
import { useVisibleMenuItems } from '@gitroom/frontend/components/layout/top.menu';
import { StreakComponent } from '@gitroom/frontend/components/layout/streak.component';
import { PreConditionComponent } from '@gitroom/frontend/components/layout/pre-condition.component';
import { AttachToFeedbackIcon } from '@gitroom/frontend/components/new-layout/sentry.feedback.component';
import { FirstBillingComponent } from '@gitroom/frontend/components/billing/first.billing.component';
import { TrialTracker } from '@gitroom/frontend/components/layout/gtm.component';
import { setSentryUser } from '@gitroom/react/sentry/initialize.sentry.client';
import { setUserTimezone } from '@gitroom/frontend/components/layout/set.timezone';

export const LayoutComponent = ({ children }: { children: ReactNode }) => {
  const fetch = useFetch();

  const { backendUrl, billingEnabled, isGeneral } = useVariables();

  // Feedback icon component attaches Sentry feedback to a top-bar icon when DSN is present
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);
  const load = useCallback(async (path: string) => {
    return await (await fetch(path)).json();
  }, []);
  const { data: user, mutate } = useSWR('/user/self', load, {
    // set before anything renders a date in the user's timezone
    onSuccess: (data) => setUserTimezone(data?.timezoneName),
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    refreshWhenOffline: false,
    refreshWhenHidden: false,
  });

  // Transparency Plus: signed in, so the sign-in page may sign in by itself again next time
  // (oauth.provider.tsx holds back for 10 minutes after a try, in case that try failed)
  useEffect(() => {
    try {
      sessionStorage.removeItem('tp-auto-signin');
    } catch {
      /* private mode */
    }
  }, []);

  // Transparency Plus, phones: the top bar keeps only the logo, notifications, a ☰ with the pages and the avatar
  // (both menus come from switcher.js from the login hub). The avatar menu holds the workspaces and light/dark.
  const { firstMenu, secondMenu } = useVisibleMenuItems(user);
  const { data: organizations } = useOrganizations();
  const phonePages = useMemo(
    () =>
      JSON.stringify(
        [...firstMenu, ...secondMenu]
          .filter((item) => !!item.path)
          .map((item) => ({ label: item.name, href: item.path }))
      ),
    [firstMenu, secondMenu]
  );
  const phoneWorkspaces = useMemo(
    () =>
      JSON.stringify(
        organizations && organizations.length > 1
          ? [
              { heading: 'Workspace' },
              ...organizations.map((org) => ({
                label: org.name,
                action: `org:${org.id}`,
                current: org.id === user?.orgId,
              })),
            ]
          : []
      ),
    [organizations, user?.orgId]
  );
  const accountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = accountRef.current;
    if (!el) return;
    const onAction = async (e: Event) => {
      const action = String((e as CustomEvent).detail || '');
      if (!action.startsWith('org:')) return;
      const id = action.slice(4);
      if (id === user?.orgId) return;
      await fetch('/user/change-org', {
        method: 'POST',
        body: JSON.stringify({ id }),
      });
      window.location.reload();
    };
    el.addEventListener('tp-account-action', onAction);
    return () => el.removeEventListener('tp-account-action', onAction);
  }, [user?.orgId, !!user]);

  useEffect(() => {
    setSentryUser(
      user ? { id: user.id, email: user.email, orgId: user.orgId } : null
    );
  }, [user]);

  if (!user) return null;

  return (
    <ContextWrapper user={user}>
      <CopilotKit
        credentials="include"
        runtimeUrl={backendUrl + '/copilot/chat'}
        useSingleEndpoint={true}
        showDevConsole={false}
      >
        <MantineWrapper>
          <ToolTip />
          <Toaster />
          <TrialTracker />
          <CheckPayment check={searchParams.get('check') || ''} mutate={mutate}>
            <ShowMediaBoxModal />
            <ShowLinkedinCompany />
            <MediaSettingsLayout />
            <ShowPostSelector />
            <PreConditionComponent />
            <NewSubscription />
            <ContinueProvider />
            <div
              className={clsx(
                'flex flex-col min-h-screen min-w-screen text-newTextColor p-[12px] mobile:p-[8px]',
                jakartaSans.className
              )}
            >
              <div>{user?.admin ? <Impersonate /> : <div />}</div>
              {user.tier === 'FREE' && isGeneral && billingEnabled ? (
                <FirstBillingComponent />
              ) : (
                <>
                  <AnnouncementBanner />
                  <div className="flex-1 flex gap-[8px] mobile:gap-0">
                    <Support />
                    {menuOpen && (
                      <div
                        className="hidden mobile:block fixed inset-0 bg-newBackdrop opacity-60 z-[490]"
                        onClick={() => setMenuOpen(false)}
                      />
                    )}
                    <div
                      className={clsx(
                        'flex flex-col bg-newBgColorInner w-[80px] rounded-[12px] mobile:fixed mobile:top-0 mobile:bottom-0 mobile:start-0 mobile:z-[491] mobile:rounded-none mobile:overflow-y-auto mobile:overflow-x-hidden',
                        !menuOpen && 'mobile:hidden'
                      )}
                      onClick={() => setMenuOpen(false)}
                    >
                      <div
                        id="left-menu"
                        className={clsx(
                          'fixed h-full w-[64px] start-[20px] flex flex-1 top-0 mobile:static mobile:h-auto mobile:min-h-full mobile:mx-auto',
                          user?.admin && 'pt-[52px] max-h-[1000px]:w-[500px]'
                        )}
                      >
                        <div className="flex flex-col h-full gap-[32px] mobile:gap-[16px] flex-1 min-w-0 pt-[12px] pb-[20px] mobile:pb-[12px]">
                          <div className="flex justify-center">
                            <Logo />
                          </div>
                          <TopMenu />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 bg-newBgLineColor rounded-[12px] overflow-hidden flex flex-col gap-[1px] blurMe">
                      {/* relative: the notifications popup spans this bar on phones */}
                      <div className="relative flex bg-newBgColorInner h-[80px] mobile:h-[64px] px-[20px] mobile:px-[12px] gap-[12px] items-center">
                        <div className="text-[24px] mobile:text-[20px] font-[600] flex flex-1 min-w-0 items-center gap-[16px]">
                          {/* which app this is (our Listmonk shows "newsletters" the same way) */}
                          {/* phones: the t+ square and "social", as in every portal */}
                          <div className="flex items-center gap-[16px] shrink-0">
                            <div data-tp-switcher="social" className="flex items-center">
                              <span className="mobile:hidden">
                                <Wordmark size={20} />
                              </span>
                              <span
                                className={clsx(
                                  outfit.className,
                                  'hidden mobile:flex items-center gap-[10px] text-[22px] leading-none font-[600]'
                                )}
                              >
                                <BrandmarkIcon size={32} />
                                social
                              </span>
                            </div>
                            <div className="w-[1px] h-[20px] bg-blockSeparator mobile:hidden" />
                          </div>
                          <div className="contents mobile:hidden">
                            <Title />
                          </div>
                        </div>
                        <div className="flex gap-[20px] mobile:gap-[14px] mobile:items-center text-textItemBlur">
                          <div className="contents mobile:hidden">
                            <StreakComponent />
                          </div>
                          <div className="w-[1px] h-[20px] bg-blockSeparator mobile:hidden" />
                          <div className="contents mobile:hidden">
                            <OrganizationSelector />
                          </div>
                          <div className="w-[1px] h-[20px] bg-blockSeparator mobile:hidden" />
                          <div className="contents mobile:hidden">
                            <LanguageComponent />
                          </div>
                          <div className="contents mobile:hidden">
                            <ChromeExtensionComponent />
                          </div>
                          <div className="w-[1px] h-[20px] bg-blockSeparator mobile:hidden" />
                          <div className="contents mobile:hidden">
                            <AttachToFeedbackIcon />
                          </div>
                          <NotificationComponent />
                          <div
                            className="hidden mobile:flex items-center"
                            data-tp-pages="social"
                            data-tp-pages-items={phonePages}
                          />
                          {/* Transparency Plus: the end of the top bar is the same in every portal: light/dark, then
                              the avatar menu (switcher.js from the login hub: email, Settings, Your account, Sign out) */}
                          <div className="hover:text-newTextColor flex items-center mobile:hidden">
                            <ModeComponent />
                          </div>
                          <div
                            ref={accountRef}
                            className="flex items-center"
                            data-tp-account="social"
                            data-tp-email={user.email}
                            data-tp-account-items={JSON.stringify([
                              { label: 'Settings', href: '/settings' },
                            ])}
                            data-tp-account-phone-items={phoneWorkspaces}
                            data-tp-phone-max="1025"
                          />
                        </div>
                      </div>
                      <div className="flex flex-1 min-w-0 gap-[1px] mobile:flex-col">
                        {children}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </CheckPayment>
        </MantineWrapper>
      </CopilotKit>
    </ContextWrapper>
  );
};
