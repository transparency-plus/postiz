import React from 'react';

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

export const LogoTextComponent = () => {
  return (
    <div className="flex items-center gap-[10px]">
      <BrandmarkIcon size={33} />
      <div className="text-[22px] leading-none whitespace-nowrap">
        <span className="text-[#e0541f] font-[500]">Transparency</span>{' '}
        <span className="font-[800] italic">Plus</span>
      </div>
    </div>
  );
};
