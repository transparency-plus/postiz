export const dynamic = 'force-dynamic';
import { ReactNode } from 'react';
import loadDynamic from 'next/dynamic';
import { AttributionComponent } from '@gitroom/frontend/components/auth/attribution.component';
import { MantineWrapper } from '@gitroom/react/helpers/mantine.wrapper';
import { Toaster } from '@gitroom/react/toaster/toaster';
import { cookies } from 'next/headers';
import { AuthTheme } from '@gitroom/frontend/components/auth/auth.theme.component';
const ReturnUrlComponent = loadDynamic(() => import('./return.url.component'));
export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  // the light/dark choice shared by every Transparency Plus portal (tp-theme), else Social's own, dark to start with
  const cookieStore = await cookies();
  const mode =
    (cookieStore.get('tp-theme')?.value || cookieStore.get('mode')?.value) ===
    'light'
      ? 'light'
      : 'dark';

  return (
    <MantineWrapper>
      <Toaster />
      <AuthTheme initial={mode}>
        <ReturnUrlComponent />
        <AttributionComponent />
        <main className="flex-1 w-full px-[16px] pt-[4vh] pb-[32px] flex flex-col items-center">
          <div className="w-full max-w-[460px] bg-newBgColorInner border border-newTableBorder rounded-[22px] p-[28px] mobile:p-[20px] flex">
            {children}
          </div>
          {/* AGPL: modified versions must offer their source code (the Open Source page links to it) */}
          <div className="w-full max-w-[460px] pt-[20px] flex flex-wrap justify-center gap-x-[16px] gap-y-[4px] text-[13px] text-textItemBlur">
            <a
              href="https://transparency.plus/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Privacy Policy
            </a>
            <a
              href="https://transparency.plus/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Terms of Service
            </a>
            <a
              href="https://transparency.plus/open-source"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Open Source
            </a>
          </div>
        </main>
      </AuthTheme>
    </MantineWrapper>
  );
}
