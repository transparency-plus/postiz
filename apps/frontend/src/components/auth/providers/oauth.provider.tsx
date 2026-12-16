'use client';

import { useCallback, useEffect } from 'react';
import SafeImage from '@gitroom/react/helpers/safe.image';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useVariables } from '@gitroom/react/helpers/variable.context';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
// Transparency Plus: signed in at another portal already? Then the sign-in page goes straight on, no click.
// The login hub (where the sign-in link points) says whether this browser is signed in there and has this Social.
// Once every 10 minutes per tab at most, and never right after signing out (see logout.component.tsx).
export const TP_AUTO_SIGNIN = 'tp-auto-signin';
const autoSignInAllowed = () => {
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    // sent here from inside Social (signed out, or the session ran out): wait for a click
    if (ref && ref.origin === window.location.origin && !ref.pathname.startsWith('/auth')) return false;
    if (/[?&](error|msg)=/.test(window.location.search)) return false;
    // a try in the last 10 minutes didn't end signed in (the app clears this once signed in): wait for a click
    const last = Number(sessionStorage.getItem(TP_AUTO_SIGNIN) || 0);
    return Date.now() - last >= 10 * 60 * 1000;
  } catch {
    return false;
  }
};

export const OauthProvider = ({ auto = false }: { auto?: boolean }) => {
  const fetch = useFetch();
  const { oauthLogoUrl, oauthDisplayName } = useVariables();
  const t = useT();
  const loginLink = useCallback(async () => {
    const response = await fetch('/auth/oauth/GENERIC');
    if (!response.ok) {
      throw new Error(
        `Login link request failed with status ${response.status}`
      );
    }
    return response.text();
  }, []);
  const gotoLogin = useCallback(async () => {
    try {
      window.location.href = await loginLink();
    } catch (error) {
      console.error('Failed to get generic oauth login link:', error);
    }
  }, []);
  useEffect(() => {
    if (!auto || !autoSignInAllowed()) return;
    (async () => {
      try {
        const link = await loginLink();
        const hub = new URL(link).origin;
        const res = await window.fetch(`${hub}/portals.json`, { credentials: 'include' });
        const j = res.ok ? await res.json() : null;
        const here = window.location.origin;
        const mine = !!j?.signedIn && (j.portals || []).some((p: { id: string; url: string }) => p.id === 'social' && p.url.replace(/\/$/, '') === here);
        if (!mine) return; // not signed in at the hub: nothing tried, so no waiting next time
        try {
          sessionStorage.setItem(TP_AUTO_SIGNIN, String(Date.now()));
        } catch {
          /* private mode */
        }
        window.location.href = link;
      } catch {
        /* no hub answer: the button is still there */
      }
    })();
  }, [auto]);
  return (
    <div
      onClick={gotoLogin}
      className={`cursor-pointer w-full shrink-0 bg-white h-[52px] rounded-full border-[1.5px] border-newTableBorder hover:bg-[#fbf3ef] flex justify-center items-center text-[#0E0E0E] gap-[10px] font-[600] text-[16px] whitespace-nowrap px-[14px]`}
    >
      <SafeImage
        src={oauthLogoUrl || '/icons/generic-oauth.svg'}
        alt=""
        width={22}
        height={22}
        className="rounded-[5px]"
      />
      <div>
        {t('sign_in_with', 'Sign in with')}&nbsp;
        {oauthDisplayName || 'OAuth'}
      </div>
    </div>
  );
};
