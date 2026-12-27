import { useMutation } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AuthFrame, AuthLink } from '@/components/auth-frame';
import { goBack } from '@/components/shell';
import { Button, Field, Notice, Segmented } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { ROLES } from '@/lib/options';
import type { Role } from '@/lib/types';

const isEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text);

/** Password reset, step 1 of 3. */
export default function ForgotPassword() {
  const start = useLocalSearchParams<{ email?: string; role?: Role }>();
  const [role, setRole] = useState<Role>(start.role ?? 'customer');
  const [text, setText] = useState(start.email ?? '');
  const [invalid, setInvalid] = useState(false);
  const email = text.trim();

  const send = useMutation({
    mutationFn: () => api.forgotPassword(email, role),
    onSuccess: () => router.push({ pathname: '/reset-code', params: { email, role } }),
    onError: haptics.error,
  });
  const submit = () => {
    if (send.isPending) return;
    setInvalid(!isEmail(email));
    if (isEmail(email)) send.mutate();
  };

  return (
    <AuthFrame title="Forgot your password?" subtitle="We'll email you a code to choose a new one">
      <Segmented value={role} options={[...ROLES]} onChange={setRole} />
      <Field
        label="Email address"
        value={text}
        onChangeText={setText}
        error={invalid ? 'Enter a full email address.' : null}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        returnKeyType="send"
        onSubmitEditing={submit}
      />
      {send.error ? <Notice>{errorMessage(send.error)}</Notice> : null}
      <Button label={send.isPending ? 'Sending' : 'Email me a code'} busy={send.isPending} onPress={submit} />
      <AuthLink label="Back to sign in" onPress={goBack('/login')} />
    </AuthFrame>
  );
}
