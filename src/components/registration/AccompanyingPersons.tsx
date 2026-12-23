import { useFormContext, useWatch } from 'react-hook-form';

import type {
  RegistrationFormData,
  RegistrationFormInput
} from '../../schemas/registrationSchema';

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
    useFormContext<RegistrationFormInput>();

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
