Your AARAVAM 2027 project has a good architectural foundation. However, I would not consider it production-ready yet.

There are some missing functional components, a few TypeScript issues, database security considerations, and important registration workflow decisions that should be settled before implementing the final UI.

My recommendation is to use tomorrow's session to continue from a clean, well-documented project specification rather than rebuilding anything.

1. Missing items in the current AARAVAM 2027 project

I've divided these into six areas.

A. Registration functionality

Feature | Status | Priority
Primary KGMOA member registration | Partially implemented | High
PEN number validation | Basic validation only | High
Institution details | Implemented | High
District selection | Implemented | High
KMC/TCMC number | Implemented | High
Phone validation | Basic validation only | High
WhatsApp number | Implemented | Medium
Email validation | Implemented | High
Accompanying persons | Partially implemented | High
KGMOA member/non-member selection | Implemented | High
Individual food preferences | Implemented | High
Arrival date | Implemented | High
Arrival mode | Implemented | High
Registration summary | Not completed | High
Declaration and consent | Missing | High
Registration confirmation | Basic implementation | High
Registration PDF | Missing | Medium
Email confirmation | Missing | Medium
Duplicate registration prevention | Missing | High

B. Accompanying persons – important improvements

This section needs particular attention.

Currently, you support:

- KGMOA members.
- Non-KGMOA members.
- Spouse.
- Children.
- Parents.
- Individual food preferences.

Additional considerations:

1. Preserve name and food preference when switching between member and non-member.
2. Validate every accompanying person's details.
3. Display individual validation errors.
4. Prevent accidental deletion of entered information.
5. Support adding and removing persons dynamically.
6. Display the total number of people.
7. Include accompanying KGMOA members in relevant member reports.
8. Ensure age is stored as a number, not an unknown value.

Important TypeScript correction

Your earlier error:

Type 'unknown' is not assignable to type 'number'

comes from the difference between Zod's input and output types.

Use separate input and output types:

typescript

export type RegistrationFormInput =
z.input<typeof registrationSchema>;

export type RegistrationFormData =
z.output<typeof registrationSchema>;

Then configure React Hook Form as:

typescript

const form = useForm<
RegistrationFormInput,
any,
RegistrationFormData

> ({
> resolver: zodResolver(registrationSchema),
> defaultValues: {

    // your existing defaults

}
});

Also ensure your schema uses z.coerce.number() for age and your age input uses valueAsNumber consistently.

This distinction is important because the form receives strings from HTML inputs, while Zod transforms some values into numbers.

C. Database improvements

Your existing database schema is a good starting point, but I recommend the following additions.

Missing feature | Purpose
Updated_at | Track modifications
Registration reference | Easy identification
Payment status | If registration involves payment
Payment reference | Transaction tracking
Declaration accepted | Record consent
Declaration timestamp | Audit trail
Admin notes | Administrative corrections
Registration source | Track registration channels
Cancellation timestamp | Cancellation tracking
Confirmation email status | Track notifications

One particularly important point:

Do not assume that every successful registration is automatically a paid registration.

If AARAVAM involves registration fees, keep payment status separate from registration status.

Suggested statuses:

- Registration: PENDING, CONFIRMED, CANCELLED.
- Payment: NOT_REQUIRED, PENDING, PAID, FAILED, REFUNDED.

Also, your SQL function needs additional production safeguards:

- Validate arrival date and arrival mode.
- Validate all accompanying-person fields.
- Validate the accompanying-person count against the actual array.
- Prevent malformed JSON from causing unexpected database errors.
- Protect the SECURITY DEFINER function against unauthorized execution.
- Add rate limiting and CAPTCHA verification.
- Consider duplicate registration rules.

There is also a subtle database issue: PostgreSQL does not automatically enforce that the stored accompanying-person count matches the number of child records. Your submission function should maintain that invariant.

D. Registration summary – missing functionality

This should be implemented before final submission.

The user should see a complete summary containing:

Primary Member

- Name
- PEN number
- Institution
- District
- KMC/TCMC number
- Phone
- WhatsApp
- Email

Accompanying Persons

- Person's name
- KGMOA member status
- Member or family details
- Relationship
- Age, where applicable
- Food preference

Arrival

- Arrival date
- Arrival mode

Food

- Primary member preference
- Individual accompanying-person preferences

The user should be able to return to any step and edit the information.

I would recommend the following workflow:

Registration → Accompanying Persons → Arrival Details → Summary → Final Confirmation → Success.

That means your current three-step form should become a four-step form, with the summary as the fourth step and actual submission occurring after confirmation.

E. Admin dashboard – not implemented

This is a major missing module.

I recommend building it as a separate administrative interface.

Suggested routes:

Route | Function
/admin/login | Admin authentication
/admin/dashboard | Registration statistics
/admin/registrations | All registrations
/admin/registrations/:id | Registration details
/admin/accommodation | Accommodation report
/admin/food-report | Catering report
/admin/district-report | District statistics
/admin/export | Excel/CSV exports
/admin/settings | Registration settings

Dashboard statistics should include:

- Total registrations.
- Total primary members.
- Total accompanying persons.
- Total KGMOA members.
- Total non-members.
- Total vegetarian meals.
- Total non-vegetarian meals.
- District-wise registration count.
- Arrival-mode statistics.

Food and accommodation reports should include accompanying KGMOA members as well as non-members.

F. Security and production readiness

These are essential before opening public registrations.

- Supabase Row Level Security.
- Admin-only access to registration records.
- Server-side validation.
- CAPTCHA/Cloudflare Turnstile.
- Submission rate limiting.
- Secure registration number generation.
- Duplicate registration protection.
- Database backups.
- Error logging.
- Privacy notice and consent.
- Data retention policy.
- Secure admin authentication.

One important correction to the earlier architecture: granting EXECUTE on a SECURITY DEFINER function to anonymous users requires particular care. The function must validate all inputs, use a fixed search path, and have appropriately restricted privileges. Ideally, public submissions should pass through a trusted Edge Function that verifies CAPTCHA and rate limits before invoking the database transaction.

2. Recommended final project architecture

I would freeze the architecture as follows:

text

AARAVAM 2027
│
├── PUBLIC WEBSITE
│ │
│ ├── Landing Page
│ ├── About AARAVAM
│ ├── Event Information
│ └── Registration
│ │
│ ├── Step 1: Primary Member
│ ├── Step 2: Accompanying Persons
│ ├── Step 3: Arrival Details
│ ├── Step 4: Registration Summary
│ ├── Declaration
│ └── Success
│
├── ADMIN APPLICATION
│ │
│ ├── Login
│ ├── Dashboard
│ ├── Registrations
│ ├── Registration Details
│ ├── Accommodation Reports
│ ├── Food Reports
│ ├── District Reports
│ ├── Excel Export
│ └── Settings
│
├── BUSINESS LOGIC
│ │
│ ├── useRegistration.ts
│ ├── registrationSchema.ts
│ ├── registrationService.ts
│ └── registrationTypes.ts
│
├── BACKEND
│ │
│ ├── Supabase Edge Functions
│ ├── PostgreSQL RPC
│ ├── Database Validation
│ ├── Row Level Security
│ └── Authentication
│
└── DATABASE
│
├── registrations
├── accompanying_persons
├── admin_users / roles
└── notification_logs

The landing-page design should remain independent of the registration engine.

3. The master prompt to paste tomorrow

I've prepared this as a standalone project handover document.

You do not need to provide the previous conversation. The prompt contains the project background, architecture, existing implementation, known issues and the development instructions.

Copy everything inside the following block.

AARAVAM 2027 – Master Project Continuation Prompt

AARAVAM 2027 – MASTER PROJECT CONTINUATION PROMPT

1. PROJECT BACKGROUND

I am developing the AARAVAM 2027 registration application.

The objective is to build a professional, reliable and scalable event registration platform.

The application must have two independent modules:

1. Public-facing event website and registration system.
2. Secure administrative dashboard.

The most important architectural requirement is that the registration business logic must remain independent of the website's visual design.

The landing page may be redesigned completely in the future without changing the database, validation logic or registration workflow.

Do not unnecessarily rebuild existing working functionality.

First understand the existing project and then improve it systematically.

2. TECHNOLOGY STACK

Use the following technology stack:

Frontend:

- React
- TypeScript
- Vite

Styling:

- Tailwind CSS

Form management:

- React Hook Form

Validation:

- Zod
- @hookform/resolvers

Backend:

- Supabase

Database:

- PostgreSQL

Backend functions:

- Supabase PostgreSQL RPC
- Supabase Edge Functions where appropriate

Authentication:

- Supabase Auth

Hosting:

- Vercel

Additional libraries:

- lucide-react
- Supabase JavaScript client

Use strict TypeScript typing.

Avoid unnecessary dependencies.

3. EXISTING PROJECT STRUCTURE

The current project follows this structure:

aaravam-2027/ │ ├── public/ │ ├── src/ │ ├── components/ │ │ ├── registration/ │ │ │ ├── RegistrationForm.tsx │ │ │ ├── MemberDetails.tsx │ │ │ ├── AccompanyingPersons.tsx │ │ │ ├── ArrivalDetails.tsx │ │ │ ├── RegistrationSummary.tsx │ │ │ └── RegistrationSuccess.tsx │ │ │ │ │ └── common/ │ │ │ ├── hooks/ │ │ └── useRegistration.ts │ │ │ ├── lib/ │ │ └── supabase.ts │ │ │ ├── schemas/ │ │ └── registrationSchema.ts │ │ │ ├── services/ │ │ └── registrationService.ts │ │ │ ├── types/ │ │ └── registration.ts │ │ │ ├── constants/ │ │ └── districts.ts │ │ │ ├── pages/ │ │ │ └── App.tsx │ └── package.json

The exact current project structure may differ.

Inspect the actual files before making changes.

Do not assume that all listed files already exist.

4. REGISTRATION WORKFLOW

Implement a four-step registration workflow.

STEP 1: PRIMARY KGMOA MEMBER

Collect:

- Member name
- PEN number
- Institution
- District
- KMC/TCMC registration number
- Phone number
- WhatsApp number
- Email address

STEP 2: ACCOMPANYING PERSONS

Allow the primary member to specify the number of accompanying persons.

Maximum: 20.

Each accompanying person must have:

- Name
- KGMOA membership status
- Food preference

If KGMOA MEMBER = YES:

Collect:

- Name
- PEN number
- Institution
- District
- KMC/TCMC number
- Food preference

If KGMOA MEMBER = NO:

Collect:

- Name
- Age
- Relationship
- Food preference

Allowed relationships:

- SPOUSE
- CHILDREN
- PARENTS

Each accompanying person must have an independent food preference.

Preserve the person's name and food preference when switching between member and non-member status.

Allow adding and removing accompanying persons dynamically.

STEP 3: ARRIVAL DETAILS

Collect:

- Arrival date
- Arrival mode

Arrival modes:

- TRAIN
- FLIGHT
- BUS
- PRIVATE_VEHICLE
- OTHER

Arrival date must be configurable.

Do not hardcode event dates throughout the application.

Use central configuration.

Collect the primary member's food preference if it has not already been collected in Step 1.

STEP 4: REGISTRATION SUMMARY

Display all entered information.

Allow editing any previous step.

Include a declaration checkbox:

"I hereby declare that the information provided above is correct."

The user must accept the declaration before final submission.

Only submit after explicit confirmation.

After successful submission, display:

- Registration success message
- Registration number
- Confirmation details

5. ZOD VALIDATION

Use a discriminated union for accompanying persons.

Use:

z.discriminatedUnion('is_kgmoa_member', [...])

The two variants are:

Member: is_kgmoa_member: true

Non-member: is_kgmoa_member: false

Use Zod input/output types correctly.

Example:

export type RegistrationFormInput = z.input<typeof registrationSchema>;

export type RegistrationFormData = z.output<typeof registrationSchema>;

React Hook Form should use:

useForm< RegistrationFormInput, any, RegistrationFormData

({ resolver: zodResolver(registrationSchema), });

IMPORTANT:

The previous implementation produced this TypeScript error:

Type 'unknown' is not assignable to type 'number'.

The problem is related to the difference between form input types and Zod transformed output types, especially for age.

Resolve this properly.

Do not solve TypeScript errors using:

- any everywhere
- Type assertions everywhere
- @ts-ignore
- Suppression of TypeScript errors

Use z.coerce.number() or an appropriate input transformation for age.

Ensure empty age fields are rejected rather than silently converted to zero.

Validate all fields and provide meaningful inline error messages.

6. DATABASE ARCHITECTURE

Use PostgreSQL through Supabase.

Main tables:

A. registrations

Fields:

- id UUID PRIMARY KEY
- registration_number TEXT UNIQUE
- member_name
- pen_number
- institution
- district
- kmc_tcmc_number
- phone
- whatsapp
- email
- arrival_date
- arrival_mode
- food_preference
- accompanying_person_count
- declaration_accepted
- declaration_accepted_at
- status
- created_at
- updated_at

B. accompanying_persons

Fields:

- id UUID PRIMARY KEY
- registration_id UUID FOREIGN KEY
- is_kgmoa_member BOOLEAN
- name
- pen_number
- institution
- district
- kmc_tcmc_number
- age
- relationship
- food_preference
- created_at

Enforce conditional member/non-member constraints in PostgreSQL.

A KGMOA member must have the required member details.

A non-member must have age and relationship.

The fields belonging to the opposite variant must be NULL.

Use database constraints wherever appropriate.

Add indexes for frequently searched fields.

Enable Row Level Security.

Never expose private registration records to public users.

7. REGISTRATION SUBMISSION

The frontend must submit one complete registration payload.

Use:

supabase.rpc( 'submit_aaravam_registration', { payload: registrationData } );

Alternatively, use a Supabase Edge Function as the public-facing submission endpoint.

Preferred production architecture:

React | Supabase Edge Function | CAPTCHA verification | Rate limiting | PostgreSQL transaction | Registration + accompanying persons | Registration number returned

The database transaction must:

1. Validate the complete payload.
2. Generate a unique registration number.
3. Insert the primary registration.
4. Insert accompanying persons.
5. Verify the accompanying-person count.
6. Return the registration number.

If any operation fails, the complete transaction must roll back.

Do not allow partially completed registrations.

Never expose the Supabase service-role key in frontend code.

Pay particular attention to SECURITY DEFINER function privileges and public execution permissions.

8. REGISTRATION NUMBER

Use a unique registration number.

Suggested format:

AARAVAM27-00001

The number must be generated safely by PostgreSQL.

Do not generate registration numbers in React.

Do not rely on timestamps or random numbers alone.

9. REGISTRATION STATUSES

Keep registration and payment statuses separate.

Registration statuses:

- PENDING
- CONFIRMED
- CANCELLED

Payment statuses, if payments are applicable:

- NOT_REQUIRED
- PENDING
- PAID
- FAILED
- REFUNDED

Do not assume that registration automatically means payment is complete.

10. REGISTRATION REPORTS

The database must support:

1. Total registrations.
2. Total primary members.
3. Total accompanying persons.
4. Total KGMOA members among accompanying persons.
5. Total non-members.
6. Total vegetarian meals.
7. Total non-vegetarian meals.
8. District-wise registrations.
9. Arrival-mode statistics.
10. Accommodation requirements.

Important:

Food reports must include the primary member and all accompanying persons.

Accommodation reports must include everyone.

Avoid double counting.

11. ADMIN DASHBOARD

Create a separate admin module.

Suggested routes:

/admin/login /admin/dashboard /admin/registrations /admin/registrations/:id /admin/accommodation /admin/food-report /admin/district-report /admin/export /admin/settings

Admin functionality:

- Secure admin login.
- Registration statistics.
- Search registrations.
- Filter by district.
- Filter by registration status.
- View complete registration.
- View accompanying persons.
- Edit registration where authorized.
- Cancel registration.
- Export registrations to Excel/CSV.
- Generate food reports.
- Generate accommodation reports.

Use Supabase Auth and role-based authorization.

Do not rely on hiding admin pages in React as a security measure.

Enforce authorization in the backend and database.

12. ADDITIONAL FEATURES

Plan for:

- Registration confirmation email.
- Downloadable registration confirmation PDF.
- WhatsApp confirmation, if an approved integration is available.
- CAPTCHA/Turnstile.
- Duplicate PEN number prevention, subject to registration policy.
- Submission rate limiting.
- Error logging.
- Database backup strategy.
- Privacy notice.
- Consent tracking.
- Data retention policy.

Implement these in priority order rather than adding everything at once.

13. DESIGN REQUIREMENTS

The public-facing UI must be independent of business logic.

Use reusable components.

Use React Hook Form FormProvider.

Keep the following files independent of visual design:

- useRegistration.ts
- registrationSchema.ts
- registrationService.ts
- registration types

A designer must be able to change:

- Colours
- Fonts
- Layout
- Cards
- Buttons
- Progress indicators
- Spacing
- Responsive design

without modifying registration business logic.

Use a professional, modern, responsive interface.

Ensure mobile, tablet and desktop compatibility.

14. DEVELOPMENT RULES

These instructions are important.

1. First inspect the existing project.
2. Identify existing working functionality.
3. Identify incomplete components.
4. Identify TypeScript errors.
5. Identify schema/database mismatches.
6. Do not rewrite everything unnecessarily.
7. Do not invent files or APIs without checking the project.
8. Provide complete working code when asked to implement a file.
9. Include correct import paths.
10. Maintain consistent TypeScript types.
11. Do not use unnecessary any types.
12. Keep frontend and backend validation consistent.
13. Do not expose sensitive credentials.
14. Explain database migrations before asking me to execute SQL.
15. Do not introduce breaking database changes without explaining them.
16. Test the registration workflow after implementation.
17. Make sure the project builds successfully.

When modifying an existing file, provide the complete revised file, not isolated fragments, unless I explicitly request a small patch.

When multiple files must change, identify all affected files and maintain consistency across them.

15. CURRENT DEVELOPMENT STATUS

The following functionality has already been planned or partially implemented:

- React + TypeScript + Vite project.
- Supabase client connection.
- Registration Zod schema.
- React Hook Form integration.
- useRegistration hook.
- Primary member form.
- Dynamic accompanying-person functionality.
- Member/non-member conditional fields.
- Individual food preferences.
- Arrival details.
- Registration submission service.
- PostgreSQL registrations table.
- PostgreSQL accompanying_persons table.
- PostgreSQL registration submission function.
- Registration success component.

Some components may still be incomplete or require corrections.

Do not assume they are production-ready.

Inspect the actual source code before proceeding.

16. FIRST TASK FOR THIS SESSION

Do not immediately start writing code.

First:

A. Understand the complete architecture described above.

B. Ask me to provide the current project files or inspect the available repository if connected.

C. Review the existing implementation.

D. Produce a gap analysis containing:

- Already implemented features.
- Incomplete features.
- TypeScript errors.
- Zod validation issues.
- React Hook Form issues.
- Database inconsistencies.
- Security issues.
- Missing components.

E. Identify the exact implementation order.

F. Recommend which issues must be fixed before proceeding to the UI design.

Do not redesign the landing page yet.

Our immediate objective is to establish a fully working and type-safe registration engine.

Once that is stable, we will implement the final UI and then the admin dashboard.

FINAL INSTRUCTION

Treat this as an ongoing production application, not a tutorial or a sample project.

Prioritize correctness, data integrity, security, maintainability and a clean separation between business logic and UI.

Do not skip steps.

Do not make assumptions about the existing code.

Work systematically, one module at a time.

Start by reviewing the existing project and preparing the gap analysis.

4. Recommended development order for tomorrow

I would follow this sequence rather than trying to implement everything together.

Order | Task | Expected result
1 | Inspect existing project | Identify actual code and issues
2 | Fix Zod and TypeScript types | No resolver type errors
3 | Complete MemberDetails | Primary member registration works
4 | Complete AccompanyingPersons | Dynamic member/family registration works
5 | Complete ArrivalDetails | Arrival information works
6 | Complete RegistrationSummary | Review and edit functionality
7 | Fix PostgreSQL RPC | Atomic registration submission
8 | Test complete registration | Database receives correct records
9 | Implement security | Safe public registration
10 | Implement final UI | Connect your landing-page design
11 | Build admin dashboard | Registration management
12 | Implement reports and exports | Operational reporting
13 | Deploy to Vercel | Production application

5. Five decisions you should settle before production

There are a few event-specific decisions that the technical architecture cannot determine automatically.

Question | My recommendation
Can one person register multiple times? | Prevent duplicate PEN registrations unless explicitly permitted
Can accompanying persons also be KGMOA members? | Yes, retain the current functionality
Is payment involved? | Keep payment functionality optional and independent
Can users edit after submission? | Allow changes through an authorized admin
Can registration be cancelled? | Yes, retain cancellation status and audit history

Also, decide whether the primary member's arrival date is sufficient or whether each accompanying person needs an independent arrival date. This affects accommodation and transport reporting.

6. My biggest recommendation

Do not start designing the landing page until the registration engine passes its tests.

The registration engine is the most important part of AARAVAM 2027.

I would establish these milestones:

- Milestone 1: Registration form works without TypeScript errors.
- Milestone 2: All conditional accompanying-person scenarios work.
- Milestone 3: Database saves the complete registration atomically.
- Milestone 4: Registration summary and confirmation work.
- Milestone 5: Admin can view and export registrations.
- Milestone 6: Final visual design and deployment.

One final suggestion: Keep this master prompt in a file named AARAVAM_PROJECT_CONTEXT.md in your GitHub repository. Update it whenever an architectural decision changes.

That way, even if you start a completely new ChatGPT conversation, you can upload that file and continue development without losing the project context.
