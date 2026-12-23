import { useFormContext } from 'react-hook-form';

import type { RegistrationFormInput, } from '../../schemas/registrationSchema';

import { districts } from '../../constants/districts';

export default function MemberDetails() { const { register, formState: { errors }, } = useFormContext<RegistrationFormInput>();

const inputClass = 'w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100';

const labelClass = 'mb-2 block text-sm font-medium text-gray-700';

const errorClass = 'mt-1 text-sm text-red-600';

return ( <div className="space-y-6">

  {/* Section Heading */}
  <div>
    <h2 className="text-xl font-bold text-gray-900">
      Primary Member Details
    </h2>

    <p className="mt-1 text-sm text-gray-500">
      Please provide the details of the KGMOA member.
    </p>
  </div>

  {/* Member Name */}
  <div>
    <label className={labelClass}>
      Full Name <span className="text-red-500">*</span>
    </label>

    <input
      {...register('member_name')}
      type="text"
      placeholder="Enter full name"
      className={inputClass}
    />

    {errors.member_name && (
      <p className={errorClass}>
        {errors.member_name.message}
      </p>
    )}
  </div>

  {/* PEN Number */}
  <div>
    <label className={labelClass}>
      PEN Number <span className="text-red-500">*</span>
    </label>

    <input
      {...register('pen_number')}
      type="text"
      placeholder="Enter PEN number"
      className={inputClass}
    />

    {errors.pen_number && (
      <p className={errorClass}>
        {errors.pen_number.message}
      </p>
    )}
  </div>

  {/* Institution */}
  <div>
    <label className={labelClass}>
      Institution <span className="text-red-500">*</span>
    </label>

    <input
      {...register('institution')}
      type="text"
      placeholder="Enter institution name"
      className={inputClass}
    />

    {errors.institution && (
      <p className={errorClass}>
        {errors.institution.message}
      </p>
    )}
  </div>

  {/* District */}
  <div>
    <label className={labelClass}>
      District <span className="text-red-500">*</span>
    </label>

    <select
      {...register('district')}
      className={inputClass}
    >
      <option value="">
        Select District
      </option>

      {districts.map((district) => (
        <option
          key={district}
          value={district}
        >
          {district}
        </option>
      ))}
    </select>

    {errors.district && (
      <p className={errorClass}>
        {errors.district.message}
      </p>
    )}
  </div>

  {/* KMC / TCMC Number */}
  <div>
    <label className={labelClass}>
      KMC / TCMC Registration Number
      <span className="text-red-500"> *</span>
    </label>

    <input
      {...register('kmc_tcmc_number')}
      type="text"
      placeholder="Enter medical registration number"
      className={inputClass}
    />

    {errors.kmc_tcmc_number && (
      <p className={errorClass}>
        {errors.kmc_tcmc_number.message}
      </p>
    )}
  </div>

  {/* Phone */}
  <div>
    <label className={labelClass}>
      Mobile Number <span className="text-red-500">*</span>
    </label>

    <input
      {...register('phone')}
      type="tel"
      inputMode="numeric"
      maxLength={10}
      placeholder="10-digit mobile number"
      className={inputClass}
    />

    {errors.phone && (
      <p className={errorClass}>
        {errors.phone.message}
      </p>
    )}
  </div>

  {/* WhatsApp */}
  <div>
    <label className={labelClass}>
      WhatsApp Number
    </label>

    <input
      {...register('whatsapp')}
      type="tel"
      inputMode="numeric"
      placeholder="Enter WhatsApp number"
      className={inputClass}
    />

    {errors.whatsapp && (
      <p className={errorClass}>
        {errors.whatsapp.message}
      </p>
    )}
  </div>

  {/* Email */}
  <div>
    <label className={labelClass}>
      Email Address <span className="text-red-500">*</span>
    </label>

    <input
      {...register('email')}
      type="email"
      placeholder="example@email.com"
      className={inputClass}
    />

    {errors.email && (
      <p className={errorClass}>
        {errors.email.message}
      </p>
    )}
  </div>

  {/* Required Field Note */}
  <p className="text-xs text-gray-500">
    <span className="text-red-500">*</span>
    {' '}Fields marked with an asterisk are mandatory.
  </p>

</div>

); }