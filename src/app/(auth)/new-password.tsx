import { useMutation } from '@tanstack/react-query';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AuthFrame, AuthLink } from '@/components/auth-frame';
import { goBack } from '@/components/shell';
import { Button, Field, Notice } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';

const MIN_LENGTH = 8;

/** Password reset, step 3 of 3. */
export default function NewPassword() {
  const { resetToken } = useLocalSearchParams<{ resetToken?: string }>();
  if (!resetToken) return <Redirect href="/forgot-password" />;
  return <ChoosePassword resetToken={resetToken} />;
}

function ChoosePassword({ resetToken }: { resetToken: string }) {
  const [password, setPassword] = useState('');
  const [short, setShort] = useState(false);
  // Saves the new session, which moves the app on to the home screen.
  const save = useMutation({ mutationFn: () => api.resetPassword(resetToken, password), onSuccess: haptics.success, onError: haptics.error });
  const submit = () => {
    if (save.isPending) return;
    setShort(password.length < MIN_LENGTH);
    if (password.length >= MIN_LENGTH) save.mutate();
  };

  return (
    <AuthFrame title="Choose a new password" subtitle="Your other devices will be signed out">
      <Field
        label="New password"
        value={password}
        onChangeText={setPassword}
        error={short ? `Use at least ${MIN_LENGTH} characters.` : null}
        hint={`At least ${MIN_LENGTH} characters`}
        secureTextEntry
        autoFocus
        autoComplete="new-password"
        autoCapitalize="none"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      {save.error ? <Notice>{errorMessage(save.error)}</Notice> : null}
      <Button label={save.isPending ? 'Saving' : 'Save and sign in'} busy={save.isPending} onPress={submit} />
      <AuthLink label="Get a new code" onPress={goBack('/login')} />
    </AuthFrame>
  );
}
