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
