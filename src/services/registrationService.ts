/* //import { supabase } from '../lib/supabase';

import type {
  RegistrationFormData,
} from '../schemas/registrationSchema';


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
 */