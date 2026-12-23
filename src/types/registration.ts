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
