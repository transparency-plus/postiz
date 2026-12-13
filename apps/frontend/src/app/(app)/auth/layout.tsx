import { getT } from '@gitroom/react/translation/get.translation.service.backend';

export const dynamic = 'force-dynamic';
import { ReactNode } from 'react';
import loadDynamic from 'next/dynamic';
import { AttributionComponent } from '@gitroom/frontend/components/auth/attribution.component';
import {
  BrandmarkIcon,
  LogoTextComponent,
} from '@gitroom/frontend/components/ui/logo-text.component';
import { MantineWrapper } from '@gitroom/react/helpers/mantine.wrapper';
import { Toaster } from '@gitroom/react/toaster/toaster';
const ReturnUrlComponent = loadDynamic(() => import('./return.url.component'));
export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  const t = await getT();

  return (
    <MantineWrapper>
      <Toaster />
      <div className="bg-[#0E0E0E] flex flex-1 p-[12px] gap-[12px] min-h-screen w-screen text-white">
        {/*<style>{`html, body {overflow-x: hidden;}`}</style>*/}
        <ReturnUrlComponent />
        <AttributionComponent />
        <div className="flex flex-col py-[40px] px-[20px] flex-1 lg:w-[600px] lg:flex-none rounded-[12px] text-white p-[12px] bg-[#1A1919]">
          <div className="w-full max-w-[440px] mx-auto justify-center gap-[20px] h-full flex flex-col text-white">
            <LogoTextComponent />
            <div className="flex">{children}</div>
          </div>
          {/* AGPL: modified versions must offer their source code */}
          <div className="w-full max-w-[440px] mx-auto pt-[24px] flex flex-wrap gap-x-[16px] gap-y-[4px] text-[13px] text-textItemBlur">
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
            <span>
              Open source (AGPL-3.0):{' '}
              <a
                href="https://github.com/transparency-plus/postiz"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Source code
              </a>
            </span>
          </div>
        </div>
        <div className="text-[36px] flex-1 pt-[88px] hidden lg:flex flex-col items-center gap-[24px]">
          <BrandmarkIcon size={96} />
          <div className="text-center">
            Plan, schedule and publish
            <br />
            your social media in one place
          </div>
          <div className="text-[16px] text-textItemBlur text-center">
            <span className="text-[#e0541f] font-[600]">Transparency Plus</span>{' '}
            &middot; Marketing, websites, apps and AI agents for small
            businesses
          </div>
        </div>
      </div>
    </MantineWrapper>
  );
}
