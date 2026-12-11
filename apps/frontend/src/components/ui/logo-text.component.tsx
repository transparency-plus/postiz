import React from 'react';
import { outfit } from '@gitroom/frontend/fonts/outfit/outfit.font';

// The Transparency Plus brandmark (same artwork as transparency.plus/icon.svg)
export const BrandmarkIcon = ({ size = 32 }: { size?: number }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <rect width="100" height="100" rx="22" fill="#c83803" />
      <g transform="translate(12.71 0.29) scale(1.0357)">
        <path
          d="M30,20 H42 V36 H52 V46 H42 V62 Q42,66 46,66 H52 V76 H44 Q30,76 30,62 V46 H22 V36 H30 Z"
          fill="#fff"
        />
        <g fill="#434343">
          <polygon points="52.18,18.40 78.18,18.40 73.70,27.60 47.70,27.60" />
          <polygon points="64.68,10.00 73.88,10.00 61.20,36.00 52.00,36.00" />
        </g>
      </g>
    </svg>
  );
};

// The wordmark as on transparency.plus: lowercase, "plus" slanted and flush
// against "transparency", followed by the app name ("social"), like the
// "transparencyplus newsletters" logo in our Listmonk. "plus" and "social"
// take the text color, so they stay readable in dark and light mode.
export const Wordmark = ({ size = 24 }: { size?: number }) => {
  return (
    <div
      className={`${outfit.className} leading-none whitespace-nowrap`}
      style={{ fontSize: size }}
    >
      <span className="text-[#c83803] font-[500] tracking-[-0.01em]">
        transparency
      </span>
      <span className="inline-block font-[800] tracking-[-0.01em] -skew-x-[26deg] ms-[-0.11em]">
        plus
      </span>
      <span className="font-[600] ms-[0.25em]">social</span>
    </div>
  );
};

export const LogoTextComponent = () => {
  return (
    <div className="flex items-center gap-[10px]">
      <BrandmarkIcon size={33} />
      <Wordmark />
    </div>
  );
};
