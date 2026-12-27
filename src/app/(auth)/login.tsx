import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, type TextInputInstance } from 'react-native';
import { AuthFrame } from '@/components/auth-frame';
import { Button, Field, Notice, Segmented, Txt } from '@/components/ui';
import { api, ApiError, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { ROLES } from '@/lib/options';
import type { Role } from '@/lib/types';
import { colors } from '@/theme';

export default function Login() {
  const [role, setRole] = useState<Role>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const passwordInput = useRef<TextInputInstance>(null);

  const submit = async () => {
    if (busy) return;
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setBusy(true);
    setError(null);
    try {
      await api.login(email.trim(), password, role);
    } catch (e) {
      haptics.error();
      const refused = e instanceof ApiError && e.status === 401;
      setError(refused ? `That email and password don't match a ${role} account.` : errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <AuthFrame title="Welcome back" subtitle="Sign in to your Island Monkey account">
      <Segmented value={role} options={[...ROLES]} onChange={setRole} />
      <Field
        label="Email address"
        value={email}
        onChangeText={setEmail}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordInput.current?.focus()}
      />
      <Field
        ref={passwordInput}
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        autoCapitalize="none"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <Pressable
        accessibilityRole="link"
        hitSlop={12}
        onPress={() => router.push({ pathname: '/forgot-password', params: { email: email.trim(), role } })}
        style={{ alignSelf: 'flex-end' }}
      >
        <Txt size={13} color={colors.accentText}>
          Forgot password?
        </Txt>
      </Pressable>
      {error ? <Notice>{error}</Notice> : null}
      <Button label={busy ? 'Signing in' : 'Sign in'} busy={busy} onPress={submit} />
      {role === 'partner' ? (
        <Txt size={13} color={colors.muted} center>
          Partner accounts are set up by the studio.
        </Txt>
      ) : (
        <Pressable accessibilityRole="link" hitSlop={12} onPress={() => router.push('/register')}>
          <Txt color={colors.muted} center>
            New here? <Txt color={colors.accentText}>Create an account</Txt>
          </Txt>
        </Pressable>
      )}
    </AuthFrame>
  );
}
