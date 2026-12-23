Absolutely. I recommend keeping the application as a registration engine independent of the UI design. This way, you can plug in any landing-page design later without changing the database or business logic.

For AARAVAM 2027, the architecture will be:

1. Technology architecture

Layer | Technology | Responsibility
Frontend | React + TypeScript | Registration form and validation
Styling | Tailwind CSS | Your landing page design
Form management | React Hook Form | Form state and dynamic fields
Validation | Zod | Client-side and server-side validation
Backend | Supabase | Database and API
Database | PostgreSQL | Store registrations and related details
Hosting | Vercel | Deploy React application

Registration workflow

text

USER
|
v
AARAVAM LANDING PAGE
|
v
REGISTRATION FORM
|
+---- STEP 1: Primary Member
|
+---- STEP 2: Accompanying Persons
| |
| +---- KGMOA Member?
| | |
| | +---- YES: Member Details
| | |
| | +---- NO: Family Details
|
+---- STEP 3: Arrival & Food Preferences
|
v
VALIDATION (ZOD)
|
v
SUPABASE RPC FUNCTION
|
v
POSTGRESQL DATABASE
|
v
REGISTRATION NUMBER GENERATED
|
v
SUCCESS / CONFIRMATION SCREEN

Important architectural decision: The React application should not directly insert records into three different tables. Instead, it should submit one registration payload to a PostgreSQL function. The function will insert the primary member, accompanying persons and food preferences together in a single transaction.

This prevents incomplete registrations.

2. Database structure – Supabase

I recommend three main tables, with food preferences stored against each person rather than creating a separate food-preferences table.

This is simpler, easier to query and less prone to data inconsistencies.

Table 1: registrations

Stores the primary KGMOA member's registration.

Column | Type | Description
id | UUID | Primary key
registration_number | TEXT | Unique registration ID
member_name | TEXT | Primary member name
pen_number | TEXT | PEN number
institution | TEXT | Institution
district | TEXT | Kerala district
kmc_tcmc_number | TEXT | Medical registration number
phone | TEXT | Phone number
whatsapp | TEXT | WhatsApp number
email | TEXT | Email address
arrival_date | DATE | Date of arrival
arrival_mode | TEXT | Train/Flight/Bus/etc.
food_preference | TEXT | VEG/NON_VEG
accompanying_person_count | INTEGER | Number of accompanying persons
status | TEXT | Registration status
created_at | TIMESTAMPTZ | Registration timestamp

Table 2: accompanying_persons

Stores all accompanying persons associated with a registration.

Column | Type | Description
id | UUID | Primary key
registration_id | UUID | FK to registrations
is_kgmoa_member | BOOLEAN | Member or non-member
name | TEXT | Person's name
pen_number | TEXT | Only for members
institution | TEXT | Only for members
district | TEXT | Only for members
kmc_tcmc_number | TEXT | Only for members
age | INTEGER | Only for non-members
relationship | TEXT | Spouse/Children/Parents
food_preference | TEXT | VEG/NON_VEG
created_at | TIMESTAMPTZ | Timestamp

The table supports both types of accompanying persons.

KGMOA member:

- Name
- PEN
- Institution
- District
- KMC/TCMC number

Non-member:

- Name
- Age
- Relationship

The database will enforce the appropriate fields based on the member status.

3. Complete Supabase SQL

Open:

Supabase Dashboard → SQL Editor → New Query.

Execute the following SQL.

AARAVAM 2027 – Supabase Database Schema

-- ========================================== -- AARAVAM 2027 -- DATABASE SCHEMA -- ==========================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Registration sequence CREATE SEQUENCE IF NOT EXISTS aaravam_registration_seq START WITH 1;

-- ========================================== -- TABLE 1: REGISTRATIONS -- ==========================================

CREATE TABLE public.registrations (

id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

registration_number TEXT UNIQUE NOT NULL,

member_name TEXT NOT NULL,
pen_number TEXT NOT NULL,
institution TEXT NOT NULL,

district TEXT NOT NULL,

kmc_tcmc_number TEXT NOT NULL,

phone TEXT NOT NULL,
whatsapp TEXT,

email TEXT NOT NULL,

arrival_date DATE NOT NULL,
arrival_mode TEXT NOT NULL,

food_preference TEXT NOT NULL
CHECK (food_preference IN ('VEG', 'NON_VEG')),

accompanying_person_count INTEGER NOT NULL DEFAULT 0
CHECK (accompanying_person_count BETWEEN 0 AND 20),

status TEXT NOT NULL DEFAULT 'CONFIRMED'
CHECK (status IN ('CONFIRMED', 'CANCELLED')),

created_at TIMESTAMPTZ DEFAULT NOW(),

CONSTRAINT valid_district CHECK (
district IN (
'Thiruvananthapuram',
'Kollam',
'Pathanamthitta',
'Alappuzha',
'Kottayam',
'Idukki',
'Ernakulam',
'Thrissur',
'Palakkad',
'Malappuram',
'Kozhikode',
'Wayanad',
'Kannur',
'Kasaragod'
)
),

CONSTRAINT valid_arrival_mode CHECK (
arrival_mode IN (
'TRAIN',
'FLIGHT',
'BUS',
'PRIVATE_VEHICLE',
'OTHER'
)
)

);

-- ========================================== -- TABLE 2: ACCOMPANYING PERSONS -- ==========================================

CREATE TABLE public.accompanying_persons (

id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

registration_id UUID NOT NULL
REFERENCES public.registrations(id)
ON DELETE CASCADE,

is_kgmoa_member BOOLEAN NOT NULL DEFAULT FALSE,

name TEXT NOT NULL,

-- Member details
pen_number TEXT,
institution TEXT,
district TEXT,
kmc_tcmc_number TEXT,

-- Non-member details
age INTEGER,
relationship TEXT,

-- Individual food preference
food_preference TEXT NOT NULL
CHECK (food_preference IN ('VEG', 'NON_VEG')),

created_at TIMESTAMPTZ DEFAULT NOW(),

CONSTRAINT valid_member_details CHECK (
(
is_kgmoa_member = TRUE
AND pen_number IS NOT NULL
AND institution IS NOT NULL
AND district IS NOT NULL
AND kmc_tcmc_number IS NOT NULL
AND age IS NULL
AND relationship IS NULL
)
OR
(
is_kgmoa_member = FALSE
AND pen_number IS NULL
AND institution IS NULL
AND district IS NULL
AND kmc_tcmc_number IS NULL
AND age IS NOT NULL
AND age BETWEEN 0 AND 120
AND relationship IN ('SPOUSE', 'CHILDREN', 'PARENTS')
)
),

CONSTRAINT valid_accompanying_district CHECK (
district IS NULL OR district IN (
'Thiruvananthapuram',
'Kollam',
'Pathanamthitta',
'Alappuzha',
'Kottayam',
'Idukki',
'Ernakulam',
'Thrissur',
'Palakkad',
'Malappuram',
'Kozhikode',
'Wayanad',
'Kannur',
'Kasaragod'
)
)

);

-- ========================================== -- INDEXES -- ==========================================

CREATE INDEX idx_registrations_member_name ON public.registrations(member_name);

CREATE INDEX idx_registrations_district ON public.registrations(district);

CREATE INDEX idx_registrations_phone ON public.registrations(phone);

CREATE INDEX idx_accompanying_registration ON public.accompanying_persons(registration_id);

-- ========================================== -- ENABLE ROW LEVEL SECURITY -- ==========================================

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.accompanying_persons ENABLE ROW LEVEL SECURITY;

-- Public users cannot directly read or modify records. -- Registration creation will happen through -- the controlled database function.

Why I recommend this structure:

- One registration can have multiple accompanying persons.
- Each person has an independent food preference.
- Member/non-member information is separated logically.
- Deleting a registration automatically deletes its accompanying persons.
- You can easily generate reports for accommodation and catering.

4. Registration submission – PostgreSQL function

This is the most important part.

Instead of doing:

typescript

insert registration
insert accompanying persons
insert food preferences

We will call one function:

typescript

supabase.rpc('submit_aaravam_registration', {
payload: registrationData
});

The database function will:

1. Validate the primary member.
2. Generate a unique registration number.
3. Insert the primary registration.
4. Insert all accompanying persons.
5. Validate member/non-member details.
6. Save each person's food preference.
7. Return the registration number.

If anything fails, PostgreSQL rolls back the entire transaction.

Use this SQL after creating the tables.

AARAVAM 2027 – Registration Submission Function

CREATE OR REPLACE FUNCTION public.submit_aaravam_registration( payload JSONB ) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ DECLARE

new_registration_id UUID;
new_registration_number TEXT;

person JSONB;
person_count INTEGER;

primary_food TEXT;

valid_districts TEXT[] := ARRAY[
'Thiruvananthapuram',
'Kollam',
'Pathanamthitta',
'Alappuzha',
'Kottayam',
'Idukki',
'Ernakulam',
'Thrissur',
'Palakkad',
'Malappuram',
'Kozhikode',
'Wayanad',
'Kannur',
'Kasaragod'
];

BEGIN

-- Validate payload
IF payload IS NULL OR jsonb_typeof(payload) <> 'object' THEN
RAISE EXCEPTION 'Invalid registration payload';
END IF;

-- Accompanying persons
IF jsonb_typeof(payload->'accompanying_persons') <> 'array' THEN
RAISE EXCEPTION 'Invalid accompanying persons';
END IF;

person_count := jsonb_array_length(
payload->'accompanying_persons'
);

IF person_count > 20 THEN
RAISE EXCEPTION 'Maximum 20 accompanying persons allowed';
END IF;

-- Primary member validation
IF NULLIF(TRIM(payload->>'member_name'), '') IS NULL
OR NULLIF(TRIM(payload->>'pen_number'), '') IS NULL
OR NULLIF(TRIM(payload->>'institution'), '') IS NULL
OR NULLIF(TRIM(payload->>'kmc_tcmc_number'), '') IS NULL
OR NULLIF(TRIM(payload->>'phone'), '') IS NULL
OR NULLIF(TRIM(payload->>'email'), '') IS NULL
THEN
RAISE EXCEPTION 'Required member information missing';
END IF;

IF NOT (payload->>'district' = ANY(valid_districts)) THEN
RAISE EXCEPTION 'Invalid member district';
END IF;

primary_food := payload->>'food_preference';

IF primary_food NOT IN ('VEG', 'NON_VEG') THEN
RAISE EXCEPTION 'Invalid food preference';
END IF;

-- Generate registration number
new_registration_number :=
'AARAVAM27-' ||
LPAD(
nextval('public.aaravam_registration_seq')::TEXT,
5,
'0'
);

-- Insert primary registration
INSERT INTO public.registrations (

    registration_number,
    member_name,
    pen_number,
    institution,
    district,
    kmc_tcmc_number,
    phone,
    whatsapp,
    email,
    arrival_date,
    arrival_mode,
    food_preference,
    accompanying_person_count

)
VALUES (

    new_registration_number,
    TRIM(payload->>'member_name'),
    TRIM(payload->>'pen_number'),
    TRIM(payload->>'institution'),
    payload->>'district',
    TRIM(payload->>'kmc_tcmc_number'),
    TRIM(payload->>'phone'),
    NULLIF(TRIM(payload->>'whatsapp'), ''),
    TRIM(payload->>'email'),
    (payload->>'arrival_date')::DATE,
    payload->>'arrival_mode',
    primary_food,
    person_count

)
RETURNING id INTO new_registration_id;

-- Insert accompanying persons
FOR person IN
SELECT value
FROM jsonb_array_elements(
payload->'accompanying_persons'
)
LOOP

    IF person->>'name' IS NULL
       OR TRIM(person->>'name') = '' THEN
        RAISE EXCEPTION 'Accompanying person name required';
    END IF;

    IF person->>'food_preference' NOT IN ('VEG', 'NON_VEG') THEN
        RAISE EXCEPTION 'Invalid accompanying person food preference';
    END IF;

    IF (person->>'is_kgmoa_member')::BOOLEAN = TRUE THEN

        IF NULLIF(TRIM(person->>'pen_number'), '') IS NULL
           OR NULLIF(TRIM(person->>'institution'), '') IS NULL
           OR NULLIF(TRIM(person->>'kmc_tcmc_number'), '') IS NULL
           OR NOT (
               person->>'district' = ANY(valid_districts)
           )
        THEN
            RAISE EXCEPTION 'Incomplete KGMOA member details';
        END IF;

        INSERT INTO public.accompanying_persons (
            registration_id,
            is_kgmoa_member,
            name,
            pen_number,
            institution,
            district,
            kmc_tcmc_number,
            food_preference
        )
        VALUES (
            new_registration_id,
            TRUE,
            TRIM(person->>'name'),
            TRIM(person->>'pen_number'),
            TRIM(person->>'institution'),
            person->>'district',
            TRIM(person->>'kmc_tcmc_number'),
            person->>'food_preference'
        );

    ELSE

        IF NULLIF(TRIM(person->>'age'), '') IS NULL
           OR person->>'relationship' NOT IN (
               'SPOUSE',
               'CHILDREN',
               'PARENTS'
           )
        THEN
            RAISE EXCEPTION 'Incomplete family member details';
        END IF;

        INSERT INTO public.accompanying_persons (
            registration_id,
            is_kgmoa_member,
            name,
            age,
            relationship,
            food_preference
        )
        VALUES (
            new_registration_id,
            FALSE,
            TRIM(person->>'name'),
            (person->>'age')::INTEGER,
            person->>'relationship',
            person->>'food_preference'
        );

    END IF;

END LOOP;

-- Return successful registration
RETURN jsonb_build_object(
'success', TRUE,
'registration_id', new_registration_id,
'registration_number', new_registration_number,
'message', 'Registration successful'
);

END; $$;

-- Grant execution to anonymous and authenticated users. GRANT EXECUTE ON FUNCTION public.submit_aaravam_registration(JSONB) TO anon, authenticated;

Security note: This function is intentionally public-facing so visitors can register without logging in. It does not grant public table access. For production, add CAPTCHA/Turnstile verification and rate limiting through a Supabase Edge Function, and restrict execution of the database function to that trusted submission layer.

5. React application structure

Keep your business logic separate from the design components.

I recommend this folder structure:

text

aaravam-2027/
│
├── public/
│ ├── logo.png
│ └── assets/
│
├── src/
│ │
│ ├── components/
│ │ ├── registration/
│ │ │ ├── MemberDetails.tsx
│ │ │ ├── AccompanyingPersons.tsx
│ │ │ ├── ArrivalDetails.tsx
│ │ │ ├── FoodPreferences.tsx
│ │ │ ├── RegistrationSummary.tsx
│ │ │ └── RegistrationSuccess.tsx
│ │ │
│ │ └── common/
│ │ ├── FormInput.tsx
│ │ ├── FormSelect.tsx
│ │ └── ProgressBar.tsx
│ │
│ ├── hooks/
│ │ └── useRegistration.ts
│ │
│ ├── lib/
│ │ └── supabase.ts
│ │
│ ├── schemas/
│ │ └── registrationSchema.ts
│ │
│ ├── services/
│ │ └── registrationService.ts
│ │
│ ├── types/
│ │ └── registration.ts
│ │
│ ├── constants/
│ │ └── districts.ts
│ │
│ ├── pages/
│ │ └── Home.tsx
│ │
│ └── App.tsx
│
├── .env
├── package.json
└── tsconfig.json

This separation is important because your designer can change the entire UI without affecting the registration functionality.

6. Install dependencies

Create your React application:

bash

npm create vite@latest aaravam-2027 -- --template react-ts

cd aaravam-2027

npm install

Install required packages:

bash

npm install @supabase/supabase-js

npm install react-hook-form
npm install zod
npm install @hookform/resolvers

npm install lucide-react

For Tailwind CSS, use the current Vite integration:

bash

npm install tailwindcss @tailwindcss/vite

7. Supabase connection

Create:

src/lib/supabase.ts

typescript

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(
supabaseUrl,
supabaseAnonKey
);

Create .env:

env

VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co

VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY

Use the Supabase publishable key (or legacy anon key), never the service-role key in React.

Add .env to .gitignore.

8. District constants

src/constants/districts.ts

typescript

export const districts = [
'Thiruvananthapuram',
'Kollam',
'Pathanamthitta',
'Alappuzha',
'Kottayam',
'Idukki',
'Ernakulam',
'Thrissur',
'Palakkad',
'Malappuram',
'Kozhikode',
'Wayanad',
'Kannur',
'Kasaragod',
] as const;

export const arrivalModes = [
{ label: 'Train', value: 'TRAIN' },
{ label: 'Flight', value: 'FLIGHT' },
{ label: 'Bus', value: 'BUS' },
{ label: 'Private Vehicle', value: 'PRIVATE_VEHICLE' },
{ label: 'Other', value: 'OTHER' },
];

export const foodPreferences = [
{ label: 'Vegetarian', value: 'VEG' },
{ label: 'Non-Vegetarian', value: 'NON_VEG' },
];

export const relationships = [
{ label: 'Spouse', value: 'SPOUSE' },
{ label: 'Children', value: 'CHILDREN' },
{ label: 'Parents', value: 'PARENTS' },
];

9. Registration TypeScript interfaces

src/types/registration.ts

typescript

export type FoodPreference = 'VEG' | 'NON_VEG';

export type ArrivalMode =
| 'TRAIN'
| 'FLIGHT'
| 'BUS'
| 'PRIVATE_VEHICLE'
| 'OTHER';

export type Relationship =
| 'SPOUSE'
| 'CHILDREN'
| 'PARENTS';

export interface PrimaryMember {
member_name: string;
pen_number: string;
institution: string;
district: string;
kmc_tcmc_number: string;
phone: string;
whatsapp: string;
email: string;
}

export interface AccompanyingMember {
is_kgmoa_member: true;
name: string;
pen_number: string;
institution: string;
district: string;
kmc_tcmc_number: string;
food_preference: FoodPreference;
}

export interface AccompanyingNonMember {
is_kgmoa_member: false;
name: string;
age: number;
relationship: Relationship;
food_preference: FoodPreference;
}

export type AccompanyingPerson =
| AccompanyingMember
| AccompanyingNonMember;

export interface RegistrationPayload extends PrimaryMember {
arrival_date: string;
arrival_mode: ArrivalMode;
food_preference: FoodPreference;
accompanying_persons: AccompanyingPerson[];
}

Notice that we are using a TypeScript discriminated union for accompanying persons.

This prevents accidentally treating a non-member as a KGMOA member in your application logic.

10. Zod validation schema

This is where we validate all the fields before submission.

src/schemas/registrationSchema.ts

typescript

import { z } from 'zod';

const memberSchema = z.object({
is_kgmoa_member: z.literal(true),

name: z.string().min(2, 'Name is required'),

pen_number: z.string().min(1, 'PEN number required'),

institution: z.string().min(1, 'Institution required'),

district: z.string().min(1, 'District required'),

kmc_tcmc_number: z.string().min(1, 'Registration number required'),

food_preference: z.enum(['VEG', 'NON_VEG']),
});

const nonMemberSchema = z.object({
is_kgmoa_member: z.literal(false),

name: z.string().min(2, 'Name is required'),

age: z.coerce.number().int().min(0).max(120),

relationship: z.enum([
'SPOUSE',
'CHILDREN',
'PARENTS',
]),

food_preference: z.enum(['VEG', 'NON_VEG']),
});

export const registrationSchema = z.object({

member_name: z.string().min(2),

pen_number: z.string().min(1),

institution: z.string().min(1),

district: z.string().min(1),

kmc_tcmc_number: z.string().min(1),

phone: z.string().regex(/^[0-9]{10}$/, 'Enter valid 10-digit phone number'),

whatsapp: z.string().optional(),

email: z.string().email(),

arrival_date: z.string().min(1),

arrival_mode: z.enum([
'TRAIN',
'FLIGHT',
'BUS',
'PRIVATE_VEHICLE',
'OTHER',
]),

food_preference: z.enum(['VEG', 'NON_VEG']),

accompanying_persons: z.array(
z.discriminatedUnion('is_kgmoa_member', [
memberSchema,
nonMemberSchema,
])
).max(20),

});

export type RegistrationFormData =
z.infer<typeof registrationSchema>;

This schema supports conditional validation automatically.

For example:

- If KGMOA member is YES, member details become mandatory.
- If KGMOA member is NO, age and relationship become mandatory.
- Food preference is mandatory for everyone.

You can add more detailed validation rules as needed.

11. Main registration business logic

This is the most important React component.

src/hooks/useRegistration.ts

It manages:

- Three-step navigation.
- Accompanying person count.
- Dynamic person generation.
- Conditional member/non-member fields.
- Independent food preferences.
- Form validation.
- Submission.

typescript

import { useState } from 'react';

import {
useForm,
useFieldArray,
} from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import {
registrationSchema,
RegistrationFormData,
} from '../schemas/registrationSchema';

import { submitRegistration } from '../services/registrationService';

export function useRegistration() {

const [step, setStep] = useState(1);

const [loading, setLoading] = useState(false);

const [successData, setSuccessData] = useState<any>(null);

const form = useForm<RegistrationFormData>({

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

const {
fields,
append,
remove,
} = useFieldArray({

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

// Change accompanying person count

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

// Change member status

const toggleMemberStatus = (
index: number,
isMember: boolean
) => {

    if (isMember) {

      form.setValue(
        `accompanying_persons.${index}`,
        {
          is_kgmoa_member: true,
          name: '',
          pen_number: '',
          institution: '',
          district: '',
          kmc_tcmc_number: '',
          food_preference: 'VEG',
        },
        { shouldValidate: true }
      );

    } else {

      form.setValue(
        `accompanying_persons.${index}`,
        createPerson(),
        { shouldValidate: true }
      );

    }

};

// Next step

const nextStep = async () => {

    let fieldsToValidate: (keyof RegistrationFormData)[] = [];

    if (step === 1) {

      fieldsToValidate = [
        'member_name',
        'pen_number',
        'institution',
        'district',
        'kmc_tcmc_number',
        'phone',
        'whatsapp',
        'email',
      ];

    }

    if (step === 2) {

      fieldsToValidate = ['accompanying_persons'];

    }

    const valid = await form.trigger(fieldsToValidate);

    if (valid) {

      setStep((prev) => Math.min(prev + 1, 3));

    }

};

// Previous step

const previousStep = () => {

    setStep((prev) => Math.max(prev - 1, 1));

};

// Final submission

const submit = async (data: RegistrationFormData) => {

    setLoading(true);

    try {

      const result = await submitRegistration(data);

      setSuccessData(result);

    } catch (error) {

      console.error(error);

      form.setError('root', {
        message: 'Registration failed. Please try again.',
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

    submit,

};

}

One implementation detail: For the step-three submission, the form's final validation runs through the schema. Step navigation only validates the fields belonging to the current step. Make sure your UI does not invoke final submission until the third step.

12. Supabase registration service

Now connect the React form to the PostgreSQL function.

src/services/registrationService.ts

typescript

import { supabase } from '../lib/supabase';

import { RegistrationFormData } from '../schemas/registrationSchema';

export async function submitRegistration(
data: RegistrationFormData
) {

const { data: result, error } = await supabase.rpc(
'submit_aaravam_registration',
{
payload: data,
}
);

if (error) {

    console.error('Registration error:', error);

    throw new Error(error.message);

}

if (!result?.success) {

    throw new Error('Registration could not be completed');

}

return result;

}

That's all the database integration needed on the React side.

The frontend doesn't need to know how the database inserts accompanying persons. It just sends the payload.

13. How your UI designer will use the business logic

This is how you connect your custom design to the registration engine.

For example:

src/components/registration/RegistrationForm.tsx

tsx

import { FormProvider } from 'react-hook-form';

import { useRegistration } from '../../hooks/useRegistration';

import MemberDetails from './MemberDetails';

import AccompanyingPersons from './AccompanyingPersons';

import ArrivalDetails from './ArrivalDetails';

import RegistrationSuccess from './RegistrationSuccess';

export default function RegistrationForm() {

const registration = useRegistration();

const {
form,
step,
fields,
loading,
successData,
updatePersonCount,
toggleMemberStatus,
nextStep,
previousStep,
submit,
} = registration;

if (successData) {

    return (
      <RegistrationSuccess
        registration={successData}
      />
    );

}

return (

    <FormProvider {...form}>

      <form
        onSubmit={form.handleSubmit(submit)}
        className="space-y-6"
      >

        {/* STEP INDICATOR */}

        <div>
          Step {step} of 3
        </div>


        {/* STEP 1 */}

        {step === 1 && (

          <MemberDetails />

        )}


        {/* STEP 2 */}

        {step === 2 && (

          <AccompanyingPersons

            fields={fields}

            updatePersonCount={updatePersonCount}

            toggleMemberStatus={toggleMemberStatus}

          />

        )}


        {/* STEP 3 */}

        {step === 3 && (

          <ArrivalDetails />

        )}


        {/* FORM ERROR */}

        {form.formState.errors.root && (

          <p className="text-red-600">

            {form.formState.errors.root.message}

          </p>

        )}


        {/* NAVIGATION */}

        <div className="flex justify-between">

          {step > 1 && (

            <button
              type="button"
              onClick={previousStep}
            >
              Previous
            </button>

          )}


          {step < 3 ? (

            <button
              type="button"
              onClick={nextStep}
            >
              Continue
            </button>

          ) : (

            <button
              type="submit"
              disabled={loading}
            >

              {loading
                ? 'Submitting...'
                : 'Submit Registration'}

            </button>

          )}

        </div>

      </form>

    </FormProvider>

);

}

Your designer can replace the buttons, cards, progress indicators, typography and layouts without modifying the hook.

14. Accompanying persons component logic

src/components/registration/AccompanyingPersons.tsx

This is the component where dynamic form generation happens.

tsx

import { useFormContext, useWatch } from 'react-hook-form';

import { RegistrationFormData } from '../../schemas/registrationSchema';

import { districts } from '../../constants/districts';

interface Props {

fields: { id: string }[];

updatePersonCount: (count: number) => void;

toggleMemberStatus: (
index: number,
isMember: boolean
) => void;

}

export default function AccompanyingPersons({

fields,

updatePersonCount,

toggleMemberStatus,

}: Props) {

const { register, control } =
useFormContext<RegistrationFormData>();

const persons = useWatch({
control,
name: 'accompanying_persons',
});

return (

    <div className="space-y-6">

      <div>

        <label>
          Number of accompanying persons
        </label>

        <input

          type="number"

          min="0"

          max="20"

          value={fields.length}

          onChange={(e) =>
            updatePersonCount(Number(e.target.value))
          }

        />

      </div>


      {fields.map((field, index) => {

        const isMember =
          persons?.[index]?.is_kgmoa_member ?? false;


        return (

          <div
            key={field.id}
            className="rounded-xl border p-5 space-y-4"
          >

            <h3>
              Accompanying Person {index + 1}
            </h3>


            <input

              {...register(
                `accompanying_persons.${index}.name`
              )}

              placeholder="Name"

            />


            <div>

              <p>Is this person a KGMOA member?</p>


              <label>

                <input

                  type="radio"

                  checked={!isMember}

                  onChange={() =>
                    toggleMemberStatus(index, false)
                  }

                />

                No

              </label>


              <label>

                <input

                  type="radio"

                  checked={isMember}

                  onChange={() =>
                    toggleMemberStatus(index, true)
                  }

                />

                Yes

              </label>

            </div>


            {isMember ? (

              <div className="space-y-3">

                <input
                  {...register(
                    `accompanying_persons.${index}.pen_number`
                  )}
                  placeholder="PEN Number"
                />

                <input
                  {...register(
                    `accompanying_persons.${index}.institution`
                  )}
                  placeholder="Institution"
                />

                <select
                  {...register(
                    `accompanying_persons.${index}.district`
                  )}
                >

                  <option value="">
                    Select District
                  </option>

                  {districts.map((district) => (

                    <option key={district} value={district}>
                      {district}
                    </option>

                  ))}

                </select>


                <input
                  {...register(
                    `accompanying_persons.${index}.kmc_tcmc_number`
                  )}
                  placeholder="KMC/TCMC Registration Number"
                />

              </div>

            ) : (

              <div className="space-y-3">

                <input

                  type="number"

                  {...register(
                    `accompanying_persons.${index}.age`,
                    { valueAsNumber: true }
                  )}

                  placeholder="Age"

                />


                <select

                  {...register(
                    `accompanying_persons.${index}.relationship`
                  )}

                >

                  <option value="SPOUSE">Spouse</option>

                  <option value="CHILDREN">Children</option>

                  <option value="PARENTS">Parents</option>

                </select>

              </div>

            )}


            {/* INDIVIDUAL FOOD PREFERENCE */}

            <div>

              <p>Food Preference</p>

              <select

                {...register(
                  `accompanying_persons.${index}.food_preference`
                )}

              >

                <option value="VEG">
                  Vegetarian
                </option>

                <option value="NON_VEG">
                  Non-Vegetarian
                </option>

              </select>

            </div>

          </div>

        );

      })}

    </div>

);

}

This is a functional starting component. Your designer can replace its HTML and Tailwind classes with the final visual design.

One improvement before production: Add inline Zod error messages below every field, and use a controlled number input that handles empty input without converting it to NaN. Also, when toggling member status, preserve the person's name and food preference instead of resetting them.

15. Registration summary and success screen

Once the database confirms the submission, you receive:

json

{
"success": true,
"registration_id": "uuid",
"registration_number": "AARAVAM27-00001",
"message": "Registration successful"
}

Your success component can display:

tsx

interface Props {
registration: {
success: boolean;
registration_number: string;
message: string;
};
}

export default function RegistrationSuccess({
registration,
}: Props) {

return (

    <div className="text-center p-10">

      <h1>
        Registration Successful!
      </h1>

      <p>
        Thank you for registering for AARAVAM 2027.
      </p>

      <h2>
        Your Registration Number
      </h2>

      <h1>
        {registration.registration_number}
      </h1>

      <p>
        We look forward to welcoming you!
      </p>

    </div>

);

}

You can later extend this to generate a downloadable PDF confirmation.

16. Arrival and food preference component

src/components/registration/ArrivalDetails.tsx

tsx

import { useFormContext } from 'react-hook-form';

import { RegistrationFormData } from '../../schemas/registrationSchema';

import {
arrivalModes,
foodPreferences,
} from '../../constants/districts';

export default function ArrivalDetails() {

const { register } =
useFormContext<RegistrationFormData>();

return (

    <div className="space-y-6">

      <div>

        <label>Date of Arrival</label>

        <input
          type="date"
          min="2027-01-22"
          max="2027-01-24"
          {...register('arrival_date')}
        />

      </div>


      <div>

        <label>Mode of Arrival</label>

        <select {...register('arrival_mode')}>

          {arrivalModes.map((mode) => (

            <option
              key={mode.value}
              value={mode.value}
            >
              {mode.label}
            </option>

          ))}

        </select>

      </div>


      <div>

        <h3>Primary Member Food Preference</h3>

        <select {...register('food_preference')}>

          {foodPreferences.map((food) => (

            <option
              key={food.value}
              value={food.value}
            >
              {food.label}
            </option>

          ))}

        </select>

      </div>

    </div>

);

}

The accompanying persons' food preferences are already captured independently in Step 2.

17. Important improvements before going live

There are a few things I would add before opening registrations.

Feature | Priority
Duplicate registration prevention | High
CAPTCHA / spam protection | High
Server-side validation | High
Registration summary before submission | High
Declaration checkbox | High
Registration confirmation PDF | Medium
WhatsApp confirmation | Medium
Email confirmation | Medium
Admin dashboard | High

A. Duplicate registration prevention

Consider checking whether the same PEN number has already registered.

However, don't blindly enforce uniqueness if the association allows corrections or repeat submissions. An admin-assisted correction workflow is preferable.

B. Accommodation count

Calculate the total automatically:

typescript

const totalAccommodationPersons =
1 + accompanyingPersons.length;

Example:

- Primary member: 1
- Accompanying persons: 3
- Total accommodation persons: 4

Keep this distinction clear in your admin reports.

C. Registration declaration

Before final submission, show:

"I hereby declare that the information provided above is correct."

Require a checkbox before submission.

D. Registration reporting

Your database will support queries such as:

Total registrations

sql

SELECT COUNT(\*)
FROM registrations
WHERE status = 'CONFIRMED';

Total accommodation requirements

sql

SELECT
COUNT(\*) +
COALESCE(SUM(accompanying_person_count), 0)
AS total_persons
FROM registrations
WHERE status = 'CONFIRMED';

Food preference statistics

sql

SELECT
food_preference,
COUNT(\*) AS total
FROM (
SELECT food_preference
FROM registrations
WHERE status = 'CONFIRMED'

    UNION ALL

    SELECT ap.food_preference
    FROM accompanying_persons ap
    JOIN registrations r
      ON r.id = ap.registration_id
    WHERE r.status = 'CONFIRMED'

) AS preferences
GROUP BY food_preference;

District-wise registrations

sql

SELECT
district,
COUNT(\*) AS total
FROM registrations
WHERE status = 'CONFIRMED'
GROUP BY district
ORDER BY total DESC;

18. Deployment architecture

Once development is complete:

text

                 VERCEL
                   |
                   |
             React Website
                   |
                   |
             Supabase API
                   |
                   |
             PostgreSQL
                   |
          -----------------
          |               |
     Registrations   Accompanying
                        Persons

Supabase

Create a project and execute the SQL schema and function.

Keep these environment variables in Vercel:

env

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

Vercel

Connect your GitHub repository and deploy the React application.

Every future GitHub push can automatically trigger a new deployment.

19. My recommendation: Build the admin module separately

I would keep the public registration website and administration dashboard as separate modules within the same application.

For example:

text

/ Public landing page
/register Registration form
/registration-success

/admin/login Admin login
/admin/dashboard Statistics
/admin/registrations
/admin/accommodation
/admin/food-report
/admin/export

For the admin side, use Supabase Authentication with role-based access control.

Never allow public visitors to read registration records. Only authorized administrators should have access to member information.

Also, before production, add a server-side CAPTCHA verification layer, submission rate limits, and appropriate retention/access policies for the personal information collected.

Final architecture recommendation for AARAVAM 2027

I would freeze the following decisions:

Component | Decision
UI | Your custom design
Frontend | React + TypeScript
Styling | Tailwind CSS
Form handling | React Hook Form
Validation | Zod
Backend | Supabase
Database | PostgreSQL
Submission | PostgreSQL RPC
Hosting | Vercel
Admin authentication | Supabase Auth
Reports | PostgreSQL queries + Excel export

Most importantly: Keep useRegistration.ts, registrationSchema.ts and registrationService.ts independent of your design. These three files form the core of your registration business logic.

You can completely redesign the AARAVAM website without rewriting the registration engine.
