'use client';

import { FC, ReactNode, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import clsx from 'clsx';
import { modeEmitter } from '@gitroom/frontend/components/layout/mode.component';
import {
  BrandmarkIcon,
  Wordmark,
} from '@gitroom/frontend/components/ui/logo-text.component';
import { outfit } from '@gitroom/frontend/fonts/outfit/outfit.font';

const ModeComponent = dynamic(
  () => import('@gitroom/frontend/components/layout/mode.component'),
  { ssr: false }
);

// Transparency Plus: the sign-in pages look like every portal's sign-in. A top bar (the logo with "social", then
// light/dark) and the page in one card. The colours follow the light/dark choice shared by every portal: the
// server picks it from the cookie (no flash), the switch in the top bar changes it here and everywhere.
export const AuthTheme: FC<{ initial: 'dark' | 'light'; children: ReactNode }> = ({
  initial,
  children,
}) => {
  const [mode, setMode] = useState(initial);
  useEffect(() => {
    const follow = (next: 'dark' | 'light') => setMode(next);
    modeEmitter.on('mode', follow);
    return () => {
      modeEmitter.off('mode', follow);
    };
  }, []);

  return (
    <div
      className={clsx(
        mode,
        'min-h-screen w-full flex flex-col bg-newBgColor text-newTextColor'
      )}
    >
      <header className="flex items-center gap-[12px] h-[64px] mobile:h-[56px] px-[24px] mobile:px-[16px] border-b border-newTableBorder bg-newBgColorInner">
        <a href="/" aria-label="Transparency Plus Social" className="flex items-center gap-[10px]">
          <BrandmarkIcon size={32} />
          <span className="mobile:hidden">
            <Wordmark size={23} />
          </span>
          <span
            className={clsx(
              outfit.className,
              'hidden mobile:inline text-[22px] leading-none font-[600]'
            )}
          >
            social
          </span>
        </a>
        <div className="ms-auto flex items-center justify-center w-[38px] h-[38px] rounded-full text-textItemBlur hover:text-newTextColor hover:bg-boxFocused">
          <ModeComponent />
        </div>
      </header>
      {children}
    </div>
  );
};
