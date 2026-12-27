import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Switch, View } from 'react-native';
import { DateField } from '@/components/date-field';
import { DetailScreen, goBack, Row } from '@/components/shell';
import { Button, Card, Chip, Field, Loading, Notice, Segmented, Txt } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { todayInColombo } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { DISCIPLINES, GENDERS, ORIGINS } from '@/lib/options';
import { refresh, useModel } from '@/lib/queries';
import type { ModelProfile } from '@/lib/types';
import { colors } from '@/theme';

const CONTACT = [
  ['phone', 'Phone number', '+94 77 123 4567'],
  ['whatsapp', 'WhatsApp', '+94 77 123 4567'],
  ['instagram', 'Instagram', '@yourname'],
  ['location', 'Location', 'Colombo, Sri Lanka'],
] as const;
const SIZES = [
  ['height', 'Height', '175 cm'],
  ['weight', 'Weight', '55 kg'],
  ['bust', 'Bust or chest', '84 cm'],
  ['waist', 'Waist', '60 cm'],
  ['hips', 'Hips', '89 cm'],
  ['shoeSize', 'Shoe size', '39 EU'],
  ['dressSize', 'Dress size', '34 EU'],
  ['hairColor', 'Hair color', 'Natural black'],
  ['eyeColor', 'Eye color', 'Dark brown'],
  ['skinComplexion', 'Complexion', 'Medium'],
] as const;

export default function EditModelProfile() {
  const { data } = useModel();
  if (data) return <Form profile={data} />;
  return (
    <DetailScreen title="Edit profile" onBack={goBack('/model')}>
      <Loading />
    </DetailScreen>
  );
}

function Form({ profile: p }: { profile: ModelProfile }) {
  const back = goBack('/model');
  const [text, setText] = useState({
    firstName: p.user.firstName,
    lastName: p.user.lastName,
    phone: p.user.phone ?? '',
    handle: p.handle ?? '',
    bio: p.bio ?? '',
    whatsapp: p.whatsapp ?? '',
    instagram: p.instagram ?? '',
    location: p.location ?? '',
    experience: p.experience ?? '',
    height: p.height ?? '',
    weight: p.weight ?? '',
    bust: p.bust ?? '',
    waist: p.waist ?? '',
    hips: p.hips ?? '',
    shoeSize: p.shoeSize ?? '',
    dressSize: p.dressSize ?? '',
    hairColor: p.hairColor ?? '',
    eyeColor: p.eyeColor ?? '',
    skinComplexion: p.skinComplexion ?? '',
  });
  const [dateOfBirth, setDateOfBirth] = useState(p.dateOfBirth?.slice(0, 10) ?? '');
  const [gender, setGender] = useState(p.gender ?? '');
  const [origin, setOrigin] = useState(p.origin ?? '');
  const [types, setTypes] = useState(p.modelingType);
  const [abroad, setAbroad] = useState(p.availableForInternational);

  const field = (key: keyof typeof text, label: string, placeholder?: string, extra?: { multiline?: boolean; keyboardType?: 'phone-pad' }) => (
    <Field
      key={key}
      label={label}
      placeholder={placeholder}
      value={text[key]}
      onChangeText={(value) => setText((t) => ({ ...t, [key]: value }))}
      {...extra}
    />
  );

  const save = useMutation({
    mutationFn: () => {
      const trimmed = Object.fromEntries(Object.entries(text).map(([key, value]) => [key, value.trim()]));
      return api.updateModel({
        ...trimmed,
        dateOfBirth: dateOfBirth || undefined,
        gender: gender || undefined,
        origin: origin || undefined,
        modelingType: types,
        availableForInternational: abroad,
      });
    },
    onSuccess: () => {
      haptics.success();
      void refresh('model');
      back();
    },
    onError: haptics.error,
  });

  // Keep any custom type saved from the web app in the list.
  const options = [...DISCIPLINES, ...p.modelingType.filter((t) => !DISCIPLINES.includes(t))];

  return (
    <DetailScreen
      title="Edit profile"
      onBack={back}
      footer={
        <View style={{ gap: 10 }}>
          {save.error ? <Notice>{errorMessage(save.error)}</Notice> : null}
          <Button label="Save changes" busy={save.isPending} disabled={!text.firstName.trim() || !text.lastName.trim()} onPress={() => save.mutate()} />
        </View>
      }
    >
      <Card style={{ gap: 16 }}>
        <Txt size={15}>About you</Txt>
        {field('firstName', 'First name')}
        {field('lastName', 'Last name')}
        {field('handle', 'Handle', '@yourname')}
        {field('bio', 'Bio', 'Tell clients about your work', { multiline: true })}
        {field('experience', 'Experience', '5 years of editorial work')}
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
      </Card>
      <Card style={{ gap: 16 }}>
        <Txt size={15}>Contact</Txt>
        {CONTACT.map(([key, label, placeholder]) =>
          field(key, label, placeholder, key === 'phone' || key === 'whatsapp' ? { keyboardType: 'phone-pad' } : undefined),
        )}
      </Card>
      <Card>
        <Txt size={15}>Modeling types</Txt>
        <Row style={{ flexWrap: 'wrap', gap: 8 }}>
          {options.map((item) => {
            const on = types.includes(item);
            return <Chip key={item} label={item} selected={on} onPress={() => setTypes((t) => (on ? t.filter((x) => x !== item) : [...t, item]))} />;
          })}
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt style={{ flex: 1 }}>Available for shoots abroad</Txt>
          <Switch
            accessibilityLabel="Available for shoots abroad"
            value={abroad}
            onValueChange={setAbroad}
            trackColor={{ true: colors.accent, false: '#CBD5E1' }}
            thumbColor={colors.white}
          />
        </Row>
      </Card>
      <Card style={{ gap: 16 }}>
        <Txt size={15}>Comp card</Txt>
        {SIZES.map(([key, label, placeholder]) => field(key, label, placeholder))}
      </Card>
    </DetailScreen>
  );
}
