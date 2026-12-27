import { useMutation } from '@tanstack/react-query';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AuthFrame, AuthLink } from '@/components/auth-frame';
import { CODE_LENGTH, CodeInput } from '@/components/code-input';
import { goBack } from '@/components/shell';
import { Button, Notice } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import type { Role } from '@/lib/types';

/** Password reset, step 2 of 3. */
export default function ResetCode() {
  const { email, role } = useLocalSearchParams<{ email?: string; role?: Role }>();
  if (!email || !role) return <Redirect href="/forgot-password" />;
  return <EnterCode email={email} role={role} />;
}

function EnterCode({ email, role }: { email: string; role: Role }) {
  const [code, setCode] = useState('');
  const resend = useMutation({ mutationFn: () => api.forgotPassword(email, role), onError: haptics.error });
  const verify = useMutation({
    mutationFn: () => api.verifyResetCode({ email, role, code }),
    // Replaces this screen, because the code can't be used again.
    onSuccess: ({ resetToken }) => router.replace({ pathname: '/new-password', params: { resetToken } }),
    onError: haptics.error,
  });

  const change = (next: string) => {
    setCode(next);
    if (verify.error) verify.reset();
  };
  const confirm = () => {
    if (verify.isPending || code.length < CODE_LENGTH) return;
    resend.reset();
    verify.mutate();
  };
  const sendAgain = () => {
    if (resend.isPending || verify.isPending) return;
    setCode('');
    verify.reset();
    resend.mutate();
  };
  const error = verify.error ?? resend.error;

  return (
    <AuthFrame title="Enter your code" subtitle={`If ${email} has a ${role} account, we've sent it a 6-digit code. It works for 15 minutes.`}>
      <CodeInput value={code} onChange={change} onSubmit={confirm} invalid={!!verify.error} />
      {error ? <Notice>{errorMessage(error)}</Notice> : resend.isSuccess ? <Notice tone="green">We sent a new code. Older codes no longer work.</Notice> : null}
      <Button label={verify.isPending ? 'Checking' : 'Confirm'} busy={verify.isPending} disabled={code.length < CODE_LENGTH} onPress={confirm} />
      <AuthLink label={resend.isPending ? 'Sending a new code' : 'Send a new code'} onPress={sendAgain} />
      <AuthLink label="Use a different email" onPress={goBack('/login')} />
    </AuthFrame>
  );
}
