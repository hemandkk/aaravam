import { useFormContext } from 'react-hook-form';

import type {
  RegistrationFormData,
} from '../../schemas/registrationSchema';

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
