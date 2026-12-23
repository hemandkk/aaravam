import { FormProvider } from 'react-hook-form';

import { useRegistration } from '../../hooks/useRegistration';

import MemberDetails from './MemberDetails'; import AccompanyingPersons from './AccompanyingPersons'; import ArrivalDetails from './ArrivalDetails'; import RegistrationSuccess from './RegistrationSuccess'; import RegistrationSummary from './RegistrationSummary';

export default function RegistrationForm() { const registration = useRegistration();

const { form, step, fields, loading, successData, updatePersonCount, toggleMemberStatus, nextStep, previousStep, goToStep, submit, } = registration;

if (successData) { return ( <RegistrationSuccess registration={successData} /> ); }

return ( <FormProvider {...form}>

  <form
    onSubmit={form.handleSubmit(submit)}
    className="space-y-6"
  >

    {/* STEP INDICATOR */}

    <div className="mb-6">
      <div className="flex justify-between text-sm font-medium">
        <span>Step {step} of 4</span>
        <span>{Math.round((step / 4) * 100)}% Completed</span>
      </div>

      <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
        <div
          className="h-2 rounded-full bg-blue-600 transition-all"
          style={{ width: `${(step / 4) * 100}%` }}
        />
      </div>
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

    {/* STEP 4 */}

    {step === 4 && (
      <RegistrationSummary
        onEditStep={goToStep}
      />
    )}

    {/* FORM ERROR */}

    {form.formState.errors.root && (
      <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
        {form.formState.errors.root.message}
      </p>
    )}

    {/* NAVIGATION */}

    <div className="flex justify-between pt-4">

      {step > 1 && (
        <button
          type="button"
          onClick={previousStep}
          disabled={loading}
          className="rounded-lg border border-gray-300 px-6 py-3 hover:bg-gray-50"
        >
          Previous
        </button>
      )}

      {step < 4 ? (
        <button
          type="button"
          onClick={nextStep}
          className="ml-auto rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          Continue
        </button>
      ) : (
        <button
          type="submit"
          disabled={loading}
          className="ml-auto rounded-lg bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700 disabled:opacity-50"
        >
          {loading
            ? 'Submitting...'
            : 'Confirm Registration'}
        </button>
      )}

    </div>

  </form>

</FormProvider>


); }