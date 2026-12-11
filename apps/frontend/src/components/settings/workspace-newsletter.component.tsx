'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import useSWR from 'swr';
import { Button } from '@gitroom/react/form/button';
import { Input } from '@gitroom/react/form/input';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useUser } from '@gitroom/frontend/components/layout/user.context';

interface WorkspaceNewsletterResponse {
  newsletterUrl: string | null;
}

export const useWorkspaceNewsletter = () => {
  const fetch = useFetch();

  const load = useCallback(async () => {
    return (await fetch('/settings/newsletter')).json();
  }, []);

  return useSWR<WorkspaceNewsletterResponse>('workspace-newsletter', load, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    revalidateOnMount: true,
    refreshWhenHidden: false,
    refreshWhenOffline: false,
  });
};

const WorkspaceNewsletterComponent = () => {
  const t = useT();
  const fetch = useFetch();
  const toaster = useToaster();
  const user = useUser();
  const { data, isLoading, mutate } = useWorkspaceNewsletter();
  const [url, setUrl] = useState('');

  useEffect(() => {
    setUrl(data?.newsletterUrl || '');
  }, [data]);

  const save = useCallback(
    async (value: string) => {
      const response = await fetch('/settings/newsletter', {
        method: 'POST',
        body: JSON.stringify({ url: value.trim() }),
      });
      if (!response.ok) {
        toaster.show(
          t(
            'newsletter_url_invalid',
            'Enter a full address, starting with https://'
          ),
          'warning'
        );
        return;
      }
      mutate(await response.json());
      toaster.show(t('settings_updated', 'Settings updated'), 'success');
    },
    [fetch, mutate, toaster, t]
  );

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
      <div className="mt-[4px]">
        {t('workspace_newsletter', 'Newsletters')}
      </div>
      <div className="flex items-center justify-between gap-[24px]">
        <div className="flex flex-col flex-1 gap-[8px]">
          <div className="text-[12px] text-textItemBlur">
            {t(
              'workspace_newsletter_description',
              'The address of this workspace\'s newsletter app (Listmonk). When it is set, a Newsletters button in the menu opens it.'
            )}
          </div>
          <Input
            value={url}
            disableForm={true}
            removeError={true}
            onChange={(e) => setUrl(e.target.value)}
            name="newsletterUrl"
            label=""
            placeholder="https://newsletters.example.com"
          />
        </div>
        <div className="flex gap-[8px]">
          {!!data?.newsletterUrl && (
            <Button
              secondary={true}
              onClick={() => {
                setUrl('');
                save('');
              }}
            >
              {t('remove', 'Remove')}
            </Button>
          )}
          <Button
            onClick={() => save(url)}
            disabled={url.trim() === (data?.newsletterUrl || '')}
          >
            {t('save', 'Save')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceNewsletterComponent;
