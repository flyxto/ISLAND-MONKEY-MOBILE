import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, type TextInputInstance } from 'react-native';
import { AuthFrame } from '@/components/auth-frame';
import { goBack } from '@/components/shell';
import { Button, Field, Notice, Segmented, Txt } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { ROLES } from '@/lib/options';
import type { Role } from '@/lib/types';
import { colors } from '@/theme';

const isEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text);
const back = goBack('/login');

/** Two steps on one screen, so going back never loses the email address. */
export default function ForgotPassword() {
  const start = useLocalSearchParams<{ email?: string; role?: Role }>();
  const [role, setRole] = useState<Role>(start.role ?? 'customer');
  const [email, setEmail] = useState(start.email ?? '');
  const [sent, setSent] = useState(false);
  const account = { email: email.trim(), role };

  if (sent) return <NewPassword {...account} onBack={() => setSent(false)} />;
  return <AskForCode {...account} setRole={setRole} setEmail={setEmail} onSent={() => setSent(true)} />;
}

interface AskProps {
  email: string;
  role: Role;
  setRole: (role: Role) => void;
  setEmail: (email: string) => void;
  onSent: () => void;
}

function AskForCode({ email, role, setRole, setEmail, onSent }: AskProps) {
  const [invalid, setInvalid] = useState(false);
  const send = useMutation({ mutationFn: () => api.forgotPassword(email, role), onSuccess: onSent, onError: haptics.error });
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
        value={email}
        onChangeText={setEmail}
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
      <TextLink label="Back to sign in" onPress={back} />
    </AuthFrame>
  );
}

function NewPassword({ email, role, onBack }: { email: string; role: Role; onBack: () => void }) {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const passwordInput = useRef<TextInputInstance>(null);
  const resend = useMutation({ mutationFn: () => api.forgotPassword(email, role), onError: haptics.error });
  // Saves the new session, which moves the app on to the home screen.
  const reset = useMutation({
    mutationFn: () => api.resetPassword({ email, role, code, newPassword: password }),
    onSuccess: haptics.success,
    onError: haptics.error,
  });

  const submit = () => {
    if (reset.isPending) return;
    const missing = code.length !== 6 ? 'Enter the 6-digit code from the email.' : password.length < 8 ? 'Use at least 8 characters for your password.' : null;
    setProblem(missing);
    if (missing) return;
    resend.reset();
    reset.mutate();
  };
  const sendAgain = () => {
    if (resend.isPending) return;
    setProblem(null);
    reset.reset();
    resend.mutate();
  };
  const error = problem ?? (reset.error ? errorMessage(reset.error) : resend.error ? errorMessage(resend.error) : null);

  return (
    <AuthFrame title="Check your email" subtitle={`If ${email} has a ${role} account, we've sent it a code. It works for 15 minutes.`}>
      <Field
        label="6-digit code"
        value={code}
        onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordInput.current?.focus()}
      />
      <Field
        ref={passwordInput}
        label="New password"
        value={password}
        onChangeText={setPassword}
        hint="At least 8 characters. Your other devices will be signed out."
        secureTextEntry
        autoComplete="new-password"
        autoCapitalize="none"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      {error ? <Notice>{error}</Notice> : resend.isSuccess ? <Notice tone="green">We sent a new code. Older codes no longer work.</Notice> : null}
      <Button label={reset.isPending ? 'Saving' : 'Save and sign in'} busy={reset.isPending} onPress={submit} />
      <TextLink label={resend.isPending ? 'Sending a new code' : 'Send a new code'} onPress={sendAgain} />
      <TextLink label="Use a different email" onPress={onBack} />
    </AuthFrame>
  );
}

const TextLink = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" hitSlop={8} onPress={onPress}>
    <Txt color={colors.accentText} center>
      {label}
    </Txt>
  </Pressable>
);
