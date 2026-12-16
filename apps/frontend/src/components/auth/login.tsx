'use client';

import { useForm, SubmitHandler, FormProvider } from 'react-hook-form';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import Link from 'next/link';
import { Button } from '@gitroom/react/form/button';
import { Input } from '@gitroom/react/form/input';
import { useMemo, useState } from 'react';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { LoginUserDto } from '@gitroom/nestjs-libraries/dtos/auth/login.user.dto';
import { GithubProvider } from '@gitroom/frontend/components/auth/providers/github.provider';
import { OauthProvider } from '@gitroom/frontend/components/auth/providers/oauth.provider';
import { GoogleProvider } from '@gitroom/frontend/components/auth/providers/google.provider';
import { AppleProvider } from '@gitroom/frontend/components/auth/providers/apple.provider';
import { useVariables } from '@gitroom/react/helpers/variable.context';
import { FarcasterProvider } from '@gitroom/frontend/components/auth/providers/farcaster.provider';
import WalletProvider from '@gitroom/frontend/components/auth/providers/wallet.provider';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
type Inputs = {
  email: string;
  password: string;
  providerToken: '';
  provider: 'LOCAL';
};
export function Login() {
  const t = useT();
  const [loading, setLoading] = useState(false);
  const [notActivated, setNotActivated] = useState(false);
  const {
    isGeneral,
    neynarClientId,
    appleClientId,
    billingEnabled,
    genericOauth,
  } = useVariables();
  const resolver = useMemo(() => {
    return classValidatorResolver(LoginUserDto);
  }, []);
  const form = useForm<Inputs>({
    resolver,
    defaultValues: {
      providerToken: '',
      provider: 'LOCAL',
    },
  });
  const fetchData = useFetch();
  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    setLoading(true);
    setNotActivated(false);
    const login = await fetchData('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        provider: 'LOCAL',
      }),
    });
    if (login.status === 400) {
      const errorMessage = await login.text();
      if (errorMessage === 'User is not activated') {
        setNotActivated(true);
      } else {
        form.setError('email', {
          message: errorMessage,
        });
      }
      setLoading(false);
    }
  };
  // Transparency Plus: with the shared sign-in on, its button comes first and the password form stays folded away
  // for emergencies (like Newsletters). It opens by itself after a failed password sign-in.
  const sso = isGeneral && !!genericOauth;
  const [showPassword, setShowPassword] = useState(!sso);
  return (
    <FormProvider {...form}>
      <form className="flex-1 flex" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col flex-1">
          <h1 className="text-[34px] mobile:text-[30px] font-[700] -tracking-[0.02em] leading-[1.12] text-start mb-[20px]">
            {t('sign_in_1', 'Sign in')}
          </h1>
          <div className="flex flex-col">
            {sso ? (
              <OauthProvider auto />
            ) : !isGeneral ? (
              <GithubProvider />
            ) : (
              <div className="gap-[8px] flex">
                <GoogleProvider />
                {!!appleClientId && <AppleProvider />}
                {!!neynarClientId && <FarcasterProvider />}
                {billingEnabled && <WalletProvider />}
              </div>
            )}
            {!showPassword && (
              <button
                type="button"
                onClick={() => setShowPassword(true)}
                className="mt-[14px] text-[13px] text-textItemBlur underline hover:text-newTextColor self-center"
              >
                {t('use_a_password_instead', 'Use a password instead')}
              </button>
            )}
            {showPassword && (
              <div className="flex flex-col gap-[12px] mt-[24px]">
                <div className="text-textColor">
                  <Input
                    label="Email"
                    translationKey="label_email"
                    {...form.register('email')}
                    type="email"
                    placeholder={t('email_address', 'Email address')}
                  />
                  <Input
                    label="Password"
                    translationKey="label_password"
                    {...form.register('password')}
                    autoComplete="off"
                    type="password"
                    placeholder={t('label_password', 'Password')}
                  />
                </div>
                {notActivated && (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-[10px] p-4 mb-4">
                    <p className="text-amber-400 text-sm mb-2">
                      {t(
                        'account_not_activated',
                        'Your account is not activated yet. Please check your email for the activation link.'
                      )}
                    </p>
                    <Link
                      href="/auth/activate"
                      className="text-amber-400 underline hover:font-bold text-sm"
                    >
                      {t('resend_activation_email', 'Resend Activation Email')}
                    </Link>
                  </div>
                )}
                <div className="text-center mt-[8px]">
                  <div className="w-full flex">
                    <Button
                      type="submit"
                      className="flex-1 rounded-full !h-[50px]"
                      loading={loading}
                    >
                      {sso
                        ? t('sign_in_with_password', 'Sign in with password')
                        : t('sign_in_1', 'Sign in')}
                    </Button>
                  </div>
                  <p className="mt-4 text-sm">
                    <Link
                      href="/auth/forgot"
                      className="underline hover:font-bold cursor-pointer"
                    >
                      {t('forgot_password', 'Forgot password')}
                    </Link>
                  </p>
                  <p className="mt-2 text-sm text-textItemBlur">
                    {t('no_account_yet', 'No account yet?')}&nbsp;
                    <Link href="/auth" className="underline cursor-pointer">
                      {t('create_an_account', 'Create an account')}
                    </Link>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
