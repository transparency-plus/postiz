'use client';

import React, { useCallback } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import useSWR, { useSWRConfig } from 'swr';
import { Button } from '@gitroom/react/form/button';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { showMediaBox } from '@gitroom/frontend/components/media/media.component';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import {
  useOrganizations,
  WorkspaceLogo,
} from '@gitroom/frontend/components/layout/organization.selector';

interface WorkspaceLogoResponse {
  logo: string | null;
}

export const useWorkspaceLogo = () => {
  const fetch = useFetch();

  const load = useCallback(async () => {
    return (await fetch('/settings/logo')).json();
  }, []);

  return useSWR<WorkspaceLogoResponse>('workspace-logo', load, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    revalidateOnMount: true,
    refreshWhenHidden: false,
    refreshWhenOffline: false,
  });
};

const WorkspaceLogoComponent = () => {
  const t = useT();
  const fetch = useFetch();
  const toaster = useToaster();
  const user = useUser();
  const { mutate: globalMutate } = useSWRConfig();
  const { data, isLoading, mutate } = useWorkspaceLogo();
  const { data: organizations } = useOrganizations();
  const current = organizations?.find((p) => p.id === user?.orgId);

  const save = useCallback(
    async (mediaId?: string) => {
      const response = await fetch('/settings/logo', {
        method: 'POST',
        body: JSON.stringify({ mediaId }),
      });
      if (!response.ok) {
        toaster.show(
          t('something_went_wrong', 'Something went wrong'),
          'warning'
        );
        return;
      }

      mutate(await response.json());
      globalMutate('organizations');
      toaster.show(t('settings_updated', 'Settings updated'), 'success');
    },
    [fetch, mutate, globalMutate, toaster, t]
  );

  const upload = useCallback(() => {
    showMediaBox((media) => {
      save(media.id);
    });
  }, [save]);

  if (user?.role === 'USER') {
    return null;
  }

  if (isLoading) {
    return (
      <div className="my-[16px] mt-[16px] bg-sixth border-fifth border rounded-[4px] p-[24px]">
        <div className="animate-pulse">{t('loading', 'Loading...')}</div>
      </div>
    );
  }

  return (
    <div className="my-[16px] mt-[16px] bg-sixth border-fifth border rounded-[4px] p-[24px] flex flex-col gap-[24px]">
      <div className="mt-[4px]">{t('workspace_logo', 'Workspace Logo')}</div>
      <div className="flex items-center justify-between gap-[24px]">
        <div className="flex items-center gap-[16px] flex-1">
          <WorkspaceLogo
            name={current?.name}
            logo={data?.logo || current?.logo}
            size={56}
          />
          <div className="flex flex-col flex-1">
            <div className="text-[14px]">{current?.name}</div>
            <div className="text-[12px] text-textItemBlur">
              {data?.logo
                ? t(
                    'workspace_logo_uploaded',
                    'This logo is shown in the workspace switcher.'
                  )
                : t(
                    'workspace_logo_automatic',
                    'No logo uploaded. The picture of the first channel is used, or the first letter of the workspace name.'
                  )}
            </div>
          </div>
        </div>
        <div className="flex gap-[8px]">
          {!!data?.logo && (
            <Button secondary={true} onClick={() => save()}>
              {t('remove', 'Remove')}
            </Button>
          )}
          <Button onClick={upload}>
            {data?.logo
              ? t('change', 'Change')
              : t('upload_logo', 'Upload Logo')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceLogoComponent;
