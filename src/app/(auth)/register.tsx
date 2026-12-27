import { ArrowLeft } from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler, Pressable, View } from 'react-native';
import { AuthFrame } from '@/components/auth-frame';
import { DateField } from '@/components/date-field';
import { goBack, Row } from '@/components/shell';
import { Button, Chip, Field, Notice, Segmented, Txt } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { todayInColombo } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { DISCIPLINES, GENDERS, ORIGINS } from '@/lib/options';
import { colors } from '@/theme';

type Errors = Partial<Record<'firstName' | 'lastName' | 'email' | 'password', string>>;

export default function Register() {
  const [role, setRole] = useState<'customer' | 'model'>('customer');
  const [step, setStep] = useState<'account' | 'model'>('account');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '' });
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('Female');
  const [origin, setOrigin] = useState('Sri Lankan');
  const [disciplines, setDisciplines] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // The Android back button returns to the first step instead of leaving.
  useFocusEffect(
    useCallback(() => {
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        if (step === 'account') return false;
        setStep('account');
        return true;
      });
      return () => listener.remove();
    }, [step]),
  );

  const validate = () => {
    const next: Errors = {};
    if (form.firstName.trim().length < 2) next.firstName = 'Enter at least 2 characters.';
    if (form.lastName.trim().length < 2) next.lastName = 'Enter at least 2 characters.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const create = async (withDetails: boolean) => {
    setBusy(true);
    setError(null);
    try {
      await api.register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
        role,
        ...(withDetails && { dateOfBirth: dateOfBirth || undefined, gender, origin, modelingType: disciplines }),
      });
    } catch (e) {
      haptics.error();
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  const next = () => {
    if (!validate()) return haptics.error();
    if (role === 'model') setStep('model');
    else void create(false);
  };

  if (step === 'model') {
    return (
      <AuthFrame title="About you" subtitle="This helps the studio match you with shoots">
        <DateField label="Date of birth" value={dateOfBirth} onChange={setDateOfBirth} max={todayInColombo()} openAt="2000-01-01" />
        <View style={{ gap: 6 }}>
          <Txt size={13} color={colors.body}>
            Gender
          </Txt>
          <Segmented value={gender} options={GENDERS} onChange={setGender} />
        </View>
        <View style={{ gap: 6 }}>
          <Txt size={13} color={colors.body}>
            Origin
          </Txt>
          <Segmented value={origin} options={ORIGINS} onChange={setOrigin} />
        </View>
        <View style={{ gap: 8 }}>
          <Txt size={13} color={colors.body}>
            What kind of modeling do you do?
          </Txt>
          <Row style={{ flexWrap: 'wrap', gap: 8 }}>
            {DISCIPLINES.map((item) => {
              const on = disciplines.includes(item);
              return (
                <Chip
                  key={item}
                  label={item}
                  selected={on}
                  onPress={() => setDisciplines((d) => (on ? d.filter((x) => x !== item) : [...d, item]))}
                />
              );
            })}
          </Row>
        </View>
        {error ? <Notice>{error}</Notice> : null}
        <Button label={busy ? 'Creating account' : 'Create account'} busy={busy} onPress={() => create(true)} />
        <Row>
          <Button kind="quiet" icon={ArrowLeft} label="Back" disabled={busy} onPress={() => setStep('account')} style={{ flex: 1 }} />
          <Button kind="quiet" label="Add details later" disabled={busy} onPress={() => create(false)} style={{ flex: 2 }} />
        </Row>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame title="Create an account" subtitle="Join Island Monkey to book or showcase talent">
      <Segmented
        value={role}
        options={[
          { value: 'customer', label: 'Customer' },
          { value: 'model', label: 'Model' },
        ]}
        onChange={setRole}
      />
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Field label="First name" value={form.firstName} onChangeText={set('firstName')} error={errors.firstName} autoComplete="given-name" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Last name" value={form.lastName} onChangeText={set('lastName')} error={errors.lastName} autoComplete="family-name" />
        </View>
      </Row>
      <Field
        label="Email address"
        value={form.email}
        onChangeText={set('email')}
        error={errors.email}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
      />
      <Field
        label="Phone number (optional)"
        value={form.phone}
        onChangeText={set('phone')}
        placeholder="+94 77 123 4567"
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <Field
        label="Password"
        value={form.password}
        onChangeText={set('password')}
        error={errors.password}
        hint="At least 8 characters"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
      />
      {error ? <Notice>{error}</Notice> : null}
      <Button label={role === 'model' ? 'Continue' : busy ? 'Creating account' : 'Create account'} busy={busy} onPress={next} />
      <Pressable accessibilityRole="link" hitSlop={12} onPress={goBack('/login')}>
        <Txt color={colors.muted} center>
          Already have an account? <Txt color={colors.accentText}>Sign in</Txt>
        </Txt>
      </Pressable>
    </AuthFrame>
  );
}
