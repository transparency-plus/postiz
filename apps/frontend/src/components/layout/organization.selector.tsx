'use client';

import React, { FC, useCallback, useMemo, useState } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import useSWR from 'swr';
import { useClickOutside } from '@mantine/hooks';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import ImageWithFallback from '@gitroom/react/helpers/image.with.fallback';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import {
  CheckmarkIcon,
  DropdownArrowIcon,
} from '@gitroom/frontend/components/ui/icons';
import clsx from 'clsx';

interface OrganizationItem {
  id: string;
  name: string;
  logo: string | null;
  users: { role: 'SUPERADMIN' | 'ADMIN' | 'USER' }[];
}

export const useOrganizations = () => {
  const fetch = useFetch();
  const load = useCallback(async () => {
    return await (await fetch('/user/organizations')).json();
  }, []);
  return useSWR<OrganizationItem[]>('organizations', load, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    refreshWhenOffline: false,
    refreshWhenHidden: false,
    revalidateOnReconnect: false,
  });
};

// The uploaded logo or the first channel picture, otherwise the first letter
export const WorkspaceLogo: FC<{
  name?: string;
  logo?: string | null;
  size?: number;
}> = ({ name, logo, size = 24 }) => {
  return logo ? (
    <ImageWithFallback
      src={logo}
      fallbackSrc="/no-picture.jpg"
      alt=""
      width={size}
      height={size}
      className="rounded-full shrink-0 object-cover"
    />
  ) : (
    <div
      className="rounded-full shrink-0 bg-btnPrimary text-white font-[600] flex items-center justify-center uppercase"
      style={{ width: size, height: size, fontSize: Math.round(size / 2) }}
    >
      {(name || '?').trim().charAt(0)}
    </div>
  );
};

export const OrganizationSelector: FC<{ asOpenSelect?: boolean }> = ({
  asOpenSelect,
}) => {
  const t = useT();
  const fetch = useFetch();
  const user = useUser();
  const { isLoading, data } = useOrganizations();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));
  const current = useMemo(() => {
    return data?.find((d) => d.id === user?.orgId);
  }, [data, user?.orgId]);
  const withoutCurrent = useMemo(() => {
    return data?.filter((d) => d.id !== user?.orgId);
  }, [data, user?.orgId]);
  const changeOrg = useCallback(
    (org: OrganizationItem) => async () => {
      if (org.id === user?.orgId) {
        setOpen(false);
        return;
      }
      await fetch('/user/change-org', {
        method: 'POST',
        body: JSON.stringify({
          id: org.id,
        }),
      });
      window.location.reload();
    },
    [user?.orgId]
  );
  const roleName = useCallback(
    (org: OrganizationItem) => {
      switch (org?.users?.[0]?.role) {
        case 'SUPERADMIN':
          return t('super_admin', 'Super-Admin');
        case 'ADMIN':
          return t('admin', 'Admin');
        case 'USER':
          return t('user', 'User');
        default:
          return '';
      }
    },
    [t]
  );

  if (isLoading || !data?.length || (asOpenSelect && data.length === 1)) {
    return null;
  }

  if (asOpenSelect) {
    return (
      <div className="text-[12px] max-w-[500px] mx-auto mb-[10px] flex flex-col">
        <div className="bg-btnPrimary py-[12px] px-[12px]">
          {t('select_organization', 'Select Organization')}
        </div>
        <div className="py-[12px] px-[12px] bg-third border-tableBorder border gap-[12px] flex flex-col">
          {withoutCurrent?.map((org) => (
            <div
              key={org.id}
              onClick={changeOrg(org)}
              className="flex items-center gap-[8px] cursor-pointer"
            >
              <WorkspaceLogo name={org.name} logo={org.logo} size={20} />
              <span className="truncate">{org.name}</span>
              <span className="text-textItemBlur">({roleName(org)})</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const canSwitch = data.length > 1;

  return (
    <>
      <div className="relative text-[14px]" ref={ref}>
        <button
          type="button"
          aria-expanded={canSwitch ? open : undefined}
          disabled={!canSwitch}
          onClick={() => setOpen(!open)}
          title={current?.name}
          className={clsx(
            'flex items-center gap-[8px] h-[36px] ps-[4px] pe-[8px] rounded-[8px] text-newTextColor',
            canSwitch
              ? 'border border-newTableBorder hover:bg-boxHover cursor-pointer'
              : 'cursor-default'
          )}
        >
          <WorkspaceLogo name={current?.name} logo={current?.logo} size={26} />
          {!!current?.name && (
            <span className="max-w-[200px] truncate font-[500] mobile:hidden">
              {current.name}
            </span>
          )}
          {canSwitch && (
            <DropdownArrowIcon rotated={open} className="shrink-0" />
          )}
        </button>
        {open && canSwitch && (
          <div className="absolute top-[100%] end-0 mt-[6px] z-[100] w-max min-w-[260px] max-w-[360px] flex flex-col p-[4px] rounded-[8px] border border-newTableBorder bg-newBgColorInner shadow-lg max-h-[400px] overflow-y-auto">
            <div className="px-[10px] py-[6px] text-[12px] text-textItemBlur">
              {t('switch_workspace', 'Switch workspace')}
            </div>
            {data.map((org) => (
              <button
                type="button"
                key={org.id}
                aria-pressed={org.id === current?.id}
                onClick={changeOrg(org)}
                className={clsx(
                  'w-full flex items-center gap-[10px] text-start px-[10px] py-[8px] rounded-[6px] hover:bg-boxHover',
                  org.id === current?.id && 'bg-boxHover'
                )}
              >
                <WorkspaceLogo name={org.name} logo={org.logo} size={28} />
                <div className="flex-1 min-w-0 flex flex-col">
                  <span className="text-[14px] font-[500] truncate text-newTextColor">
                    {org.name}
                  </span>
                  <span className="text-[12px] text-textItemBlur">
                    {roleName(org)}
                  </span>
                </div>
                {org.id === current?.id && (
                  <CheckmarkIcon className="shrink-0 text-btnPrimary" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="w-[1px] h-[20px] bg-blockSeparator mobile:hidden" />
    </>
  );
};
