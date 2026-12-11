'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { useMenuItem } from '@gitroom/frontend/components/layout/top.menu';
export const Title = () => {
  const path = usePathname();
  const { all: menuItems } = useMenuItem();
  const currentTitle = useMemo(() => {
    return menuItems.find(
      // a hidden item has an empty path, which every page would match
      (item) => !!item.path && path.indexOf(item.path) > -1
    )?.name;
  }, [path]);

  return <h1 className="truncate">{currentTitle}</h1>;
};
