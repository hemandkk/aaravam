/* import { useState } from 'react';

import { useForm, useFieldArray, } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import { registrationSchema } from '../schemas/registrationSchema';

import type { RegistrationFormData, RegistrationFormInput, } from '../schemas/registrationSchema';

import { submitRegistration } from '../services/registrationService';

export function useRegistration() {

const [step, setStep] = useState(1);

const [loading, setLoading] = useState(false);

const [successData, setSuccessData] = useState<any>(null);

const form = useForm< RegistrationFormInput, any, RegistrationFormData>({
resolver: zodResolver(registrationSchema),

mode: 'onTouched',

defaultValues: {

  member_name: '',
  pen_number: '',
  institution: '',
  district: '',
  kmc_tcmc_number: '',

  phone: '',
  whatsapp: '',
  email: '',

  arrival_date: '',
  arrival_mode: 'TRAIN',

  food_preference: 'VEG',

  accompanying_persons: [],

},


});

const { fields, append, remove, } = useFieldArray({

control: form.control,

name: 'accompanying_persons',


});

// Generate default accompanying person

const createPerson = () => ({

is_kgmoa_member: false as const,

name: '',

age: 18,

relationship: 'SPOUSE' as const,

food_preference: 'VEG' as const,


});

// Update accompanying person count

const updatePersonCount = (count: number) => {

const safeCount = Math.max(0, Math.min(20, count));

const currentCount = fields.length;

if (safeCount > currentCount) {

  for (let i = currentCount; i < safeCount; i++) {

    append(createPerson());

  }

} else if (safeCount < currentCount) {

  for (let i = currentCount - 1; i >= safeCount; i--) {

    remove(i);

  }

}


};

// Toggle KGMOA member status

const toggleMemberStatus = ( index: number, isMember: boolean ) => {

const current = form.getValues(
  `accompanying_persons.${index}`
);

const name = current?.name ?? '';

const foodPreference =
  current?.food_preference ?? 'VEG';

if (isMember) {

  form.setValue(
    `accompanying_persons.${index}`,
    {
      is_kgmoa_member: true,
      name,
      pen_number: '',
      institution: '',
      district: '',
      kmc_tcmc_number: '',
      food_preference: foodPreference,
    },
    { shouldValidate: true }
  );

} else {

  form.setValue(
    `accompanying_persons.${index}`,
    {
      is_kgmoa_member: false,
      name,
      age: 18,
      relationship: 'SPOUSE',
      food_preference: foodPreference,
    },
    { shouldValidate: true }
  );

}


};

// Validate current step and move forward

const nextStep = async () => {

let valid = false;

if (step === 1) {

  valid = await form.trigger([
    'member_name',
    'pen_number',
    'institution',
    'district',
    'kmc_tcmc_number',
    'phone',
    'whatsapp',
    'email',
  ]);

}

else if (step === 2) {

  valid = await form.trigger(
    'accompanying_persons'
  );

}

else if (step === 3) {

  valid = await form.trigger([
    'arrival_date',
    'arrival_mode',
    'food_preference',
  ]);

}

if (valid) {

  setStep((prev) => Math.min(prev + 1, 4));

}


};

// Previous step

const previousStep = () => {

setStep((prev) => Math.max(prev - 1, 1));


};

// Navigate directly to a particular step

const goToStep = (selectedStep: number) => {

if (selectedStep >= 1 && selectedStep <= 4) {

  setStep(selectedStep);

}


};

// Final submission

const submit = async (data: RegistrationFormData) => {

setLoading(true);

form.clearErrors('root');

try {

  const result = await submitRegistration(data);

  setSuccessData(result);

} catch (error) {

  console.error('Registration error:', error);

  form.setError('root', {

    message:
      error instanceof Error
        ? error.message
        : 'Registration failed. Please try again.',

  });

} finally {

  setLoading(false);

}


};

return {

form,

step,

fields,

loading,

successData,

updatePersonCount,

toggleMemberStatus,

nextStep,

previousStep,

goToStep,

submit,


};

} */