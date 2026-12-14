'use client';

import { BrandmarkIcon } from '@gitroom/frontend/components/ui/logo-text.component';

export const Logo = () => {
  return (
    // our portal switcher (TP_ACCOUNTS_URL) opens from the logo
    <div
      data-tp-switcher="social"
      data-tp-chevron="none"
      className="mt-[8px] min-w-[60px] min-h-[60px] flex items-center justify-center"
    >
      <BrandmarkIcon size={48} />
    </div>
  );
};
