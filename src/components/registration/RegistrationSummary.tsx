import { useFormContext, useWatch } from 'react-hook-form';

import type { RegistrationFormInput, } from '../../schemas/registrationSchema';

interface Props { onEditStep: (step: number) => void; }

export default function RegistrationSummary({ onEditStep }: Props) { const { control } = useFormContext<RegistrationFormInput>();

const data = useWatch({ control });

const persons = data.accompanying_persons ?? [];

const cardClass = 'rounded-xl border border-gray-200 bg-white p-5 space-y-3';

const headingClass = 'text-lg font-semibold text-gray-800';

const Detail = ({ label, value, }: { label: string; value?: string | number | null; }) => ( <div> <p className="text-xs text-gray-500">{label}</p> <p className="font-medium text-gray-800"> {value || 'Not provided'} </p> </div> );

const foodLabel = (value?: string) => value === 'VEG' ? 'Vegetarian' : 'Non-Vegetarian';

const arrivalLabel = (value?: string) => { const labels: Record<string, string> = { TRAIN: 'Train', FLIGHT: 'Flight', BUS: 'Bus', PRIVATE_VEHICLE: 'Private Vehicle', OTHER: 'Other', };

return value ? labels[value] || value : 'Not provided';

};

return ( <div className="space-y-6">

  {/* Heading */}
  <div>
    <h2 className="text-2xl font-bold text-gray-900">
      Registration Summary
    </h2>

    <p className="mt-2 text-sm text-gray-500">
      Please review your information before submitting
      your AARAVAM 2027 registration.
    </p>
  </div>

  {/* Primary Member */}
  <section className={cardClass}>
    <div className="flex justify-between items-center">
      <h3 className={headingClass}>
        Primary Member
      </h3>

      <button
        type="button"
        onClick={() => onEditStep(1)}
        className="text-sm font-medium text-blue-600"
      >
        Edit
      </button>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Detail label="Name" value={data.member_name} />
      <Detail label="PEN Number" value={data.pen_number} />
      <Detail label="Institution" value={data.institution} />
      <Detail label="District" value={data.district} />

      <Detail
        label="KMC / TCMC Number"
        value={data.kmc_tcmc_number}
      />

      <Detail label="Mobile" value={data.phone} />
      <Detail label="WhatsApp" value={data.whatsapp} />
      <Detail label="Email" value={data.email} />

      <Detail
        label="Food Preference"
        value={foodLabel(data.food_preference)}
      />
    </div>
  </section>

  {/* Accompanying Persons */}
  <section className={cardClass}>
    <div className="flex justify-between items-center">
      <h3 className={headingClass}>
        Accompanying Persons
      </h3>

      <button
        type="button"
        onClick={() => onEditStep(2)}
        className="text-sm font-medium text-blue-600"
      >
        Edit
      </button>
    </div>

    <p className="text-sm text-gray-500">
      Total accompanying persons: {persons.length}
    </p>

    {persons.length === 0 ? (
      <p className="text-sm text-gray-500">
        No accompanying persons added.
      </p>
    ) : (
      <div className="space-y-4">
        {persons.map((person, index) => (
          <div
            key={index}
            className="rounded-lg bg-gray-50 p-4 space-y-3"
          >
            <h4 className="font-semibold text-gray-800">
              Person {index + 1}: {person.name}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <Detail
                label="KGMOA Member"
                value={person.is_kgmoa_member ? 'Yes' : 'No'}
              />

              {person.is_kgmoa_member ? (
                <>
                  <Detail
                    label="PEN Number"
                    value={person.pen_number}
                  />

                  <Detail
                    label="Institution"
                    value={person.institution}
                  />

                  <Detail
                    label="District"
                    value={person.district}
                  />

                  <Detail
                    label="KMC / TCMC Number"
                    value={person.kmc_tcmc_number}
                  />
                </>
              ) : (
                <>
                  <Detail
                    label="Age"
                    value={person.age}
                  />

                  <Detail
                    label="Relationship"
                    value={person.relationship}
                  />
                </>
              )}

              <Detail
                label="Food Preference"
                value={foodLabel(person.food_preference)}
              />

            </div>
          </div>
        ))}
      </div>
    )}
  </section>

  {/* Arrival Details */}
  <section className={cardClass}>
    <div className="flex justify-between items-center">
      <h3 className={headingClass}>
        Arrival Details
      </h3>

      <button
        type="button"
        onClick={() => onEditStep(3)}
        className="text-sm font-medium text-blue-600"
      >
        Edit
      </button>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Detail
        label="Arrival Date"
        value={data.arrival_date}
      />

      <Detail
        label="Arrival Mode"
        value={arrivalLabel(data.arrival_mode)}
      />
    </div>
  </section>

  {/* Total Persons */}
  <section className="rounded-xl bg-blue-50 border border-blue-100 p-5">
    <h3 className="font-semibold text-blue-900">
      Total Accommodation Requirement
    </h3>

    <p className="mt-2 text-3xl font-bold text-blue-700">
      {1 + persons.length}
    </p>

    <p className="text-sm text-blue-700">
      1 Primary Member + {persons.length} Accompanying Persons
    </p>
  </section>

  {/* Declaration */}
  <p className="text-sm text-gray-600">
    Please ensure that all information provided is
    correct before submitting your registration.
  </p>

</div>

); }