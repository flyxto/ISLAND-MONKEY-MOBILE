import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { DetailScreen, goBack } from '@/components/shell';
import { Button, Card, Field, Loading, Notice } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { refresh, useCustomer } from '@/lib/queries';
import type { Customer } from '@/lib/types';

export default function EditProfile() {
  const { data } = useCustomer();
  if (data) return <Form customer={data} />;
  return (
    <DetailScreen title="Edit profile" onBack={goBack('/customer')}>
      <Loading />
    </DetailScreen>
  );
}

function Form({ customer }: { customer: Customer }) {
  const back = goBack('/customer');
  const [firstName, setFirstName] = useState(customer.firstName);
  const [lastName, setLastName] = useState(customer.lastName);
  const [phone, setPhone] = useState(customer.phone ?? '');
  const save = useMutation({
    mutationFn: () => api.updateCustomer({ firstName: firstName.trim(), lastName: lastName.trim(), phone: phone.trim() }),
    onSuccess: () => {
      haptics.success();
      void refresh('customer');
      back();
    },
    onError: haptics.error,
  });
  const ready = !!firstName.trim() && !!lastName.trim();
  return (
    <DetailScreen
      title="Edit profile"
      onBack={back}
      footer={<Button label="Save changes" busy={save.isPending} disabled={!ready} onPress={() => save.mutate()} />}
    >
      <Card style={{ gap: 16 }}>
        <Field label="First name" value={firstName} onChangeText={setFirstName} autoComplete="given-name" />
        <Field label="Last name" value={lastName} onChangeText={setLastName} autoComplete="family-name" />
        <Field label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" />
        <Field label="Email address" value={customer.email} editable={false} hint="Contact the studio to change your email." />
        {save.error ? <Notice>{errorMessage(save.error)}</Notice> : null}
      </Card>
    </DetailScreen>
  );
}
