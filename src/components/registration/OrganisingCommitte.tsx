import { useState } from 'react';
import { UserRound } from 'lucide-react';

export interface CommitteeMember {
  id: string;
  name: string;
  designation: string;
  photoUrl?: string;
}

export interface CommitteeWing {
  id: string;
  title: string;
  subtitle: string;
  members: CommitteeMember[];
}

const COMMITTEE_WINGS: CommitteeWing[] = [
  {
    id: 'patrons',
    title: 'Chief Patrons & Advisory',
    subtitle: 'State & District Leadership',
    members: [
      { id: 'p1', name: 'Dr. Sunil Kumar P K', designation: 'State president', photoUrl: '/committee/p1.webp' },
      { id: 'p2', name: 'Dr. Jobin G Joseph', designation: 'State General secretary', photoUrl: '/committee/p2.webp' },
      { id: 'p3', name: 'Dr. Anoop V S', designation: 'State Treasurer', photoUrl: '/committee/p3.webp' },
      { id: 'p4', name: 'Dr. Muraleedharan M', designation: 'Managing Editor', photoUrl: '/committee/p4.webp' },
    ],
  },
  {
    id: 'executive',
    title: 'Organising Secretaries',
    subtitle: 'Core Conference Operations',
    members: [
      { id: 'e1', name: 'Dr. Jeevan K Nair', designation: 'Organising Chairman', photoUrl: '/committee/e1.webp' },
      { id: 'e2', name: 'Dr. Nishana Saif', designation: 'Organising vice chairman', photoUrl: '/committee/e2.webp' },
      { id: 'e3', name: 'Dr. Sreekumar S', designation: 'Organising secretary', photoUrl: '/committee/e3.webp' },
      { id: 'e4', name: 'Dr. Jaison Thomas ', designation: 'Organising Treasurer', photoUrl: '/committee/e4.webp' },
      { id: 'e5', name: 'Dr. Arun Jayaprakash', designation: 'Organising Treasurer', photoUrl: '/committee/e5.webp' },
    ],
  },
  {
    id: 'coordinators',
    title: 'Venue & Delegate Wings',
    subtitle: 'Reception, Hospitality & Media',
    members: [
      { id: 'c1', name: 'Dr. Bibin Sajan ', designation: 'Souvenir Editor', photoUrl: '/committee/c1.webp' },
      { id: 'c2', name: 'Dr. Praveen Kumar', designation: 'District president', photoUrl: '/committee/c2.webp' },
      { id: 'c3', name: 'Dr. Evin Abraham', designation: 'District Secretary', photoUrl: '/committee/c3.webp' },
      { id: 'c4', name: 'Dr. Nishor T', designation: 'District Treasurer', photoUrl: '/committee/c4.webp' },
    ],
  },
];

function FaceAvatar({ name, photoUrl }: { name: string; photoUrl?: string }) {
   // alert(photoUrl)
  const [broken, setBroken] = useState(false);

  if (!photoUrl || broken) {
    return (
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#EEF0FD] text-[#01499E] ring-2 ring-[#9BDEFB]">
        <UserRound className="h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="relative h-24 w-24 overflow-hidden rounded-full bg-[#EEF0FD] ring-2 ring-[#02B3DF]/70">
      <img
        src={`${import.meta.env.BASE_URL}${photoUrl}`}
        alt={name}
        loading="lazy"
        onError={() => setBroken(true)}
        className="h-full w-full object-cover object-[50%_18%] scale-110"
      />
    </div>
    
  );
}

export function OrganisingCommitteeSection({
  wings = COMMITTEE_WINGS,
}: {
  wings?: CommitteeWing[];
}) {
  const [activeWingId, setActiveWingId] = useState<string>('all');

  const visibleWings =
    activeWingId === 'all' ? wings : wings.filter((w) => w.id === activeWingId);

  return (
    <section id="committee" className="bg-[#b6e0eb] py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-10">
          <span className="inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#01499E] border border-[#9BDEFB]">
            KGMOA
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[#01499E]">
            Organising Team
          </h2>
          {/* <p className="mt-2 text-sm sm:text-base text-[#4A607A] max-w-2xl mx-auto">
            Three dedicated wings coordinating AARAVAM 2027 at Vijaya International Convention Centre.
          </p> */}

          {/* Part Filter Tabs */}
          {/* <div className="mt-6 inline-flex flex-wrap justify-center gap-2 rounded-2xl bg-white p-1.5 border border-[#9BDEFB]/70">
            <button
              type="button"
              onClick={() => setActiveWingId('all')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeWingId === 'all'
                  ? 'bg-[#01499E] text-white'
                  : 'text-[#01499E] hover:bg-[#EEF0FD]'
              }`}
            >
              All 3 Parts
            </button>
            {wings.map((wing, idx) => (
              <button
                key={wing.id}
                type="button"
                onClick={() => setActiveWingId(wing.id)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activeWingId === wing.id
                    ? 'bg-[#01499E] text-white'
                    : 'text-[#01499E] hover:bg-[#EEF0FD]'
                }`}
              >
                Part {idx + 1}: {wing.title}
              </button>
            ))}
          </div> */}
        </div>

        <div className="space-y-12">
          {visibleWings.map((wing, wingIndex) => (
            <div key={wing.id}>
              {/* <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#9BDEFB] pb-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#02B3DF]">
                    Part 0{wingIndex + 1}
                  </span>
                  <h3 className="text-xl font-bold text-[#0F2342]">{wing.title}</h3>
                </div>
                <span className="text-xs font-medium text-[#4A607A]">{wing.subtitle}</span>
              </div> */}

              {wing.members.length === 5 ? (
                <div className="flex flex-wrap justify-center gap-5">
                    {wing.members.map((member) => (
                    <article
                        key={member.id}
                        className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)] flex flex-col items-center rounded-2xl bg-[#faebcd] p-6 text-center border border-[#9BDEFB]/70 shadow-sm transition hover:-translate-y-0.5 hover:border-[#02B3DF]"
                    >
                        <FaceAvatar name={member.name} photoUrl={member.photoUrl} />
                        <h4 className="mt-4 text-base font-bold text-[#0F2342]">{member.name.trim()}</h4>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#01499E]">
                        {member.designation}
                        </p>
                    </article>
                    ))}
                </div>
                ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {wing.members.map((member) => (
                    <article
                        key={member.id}
                        className="flex flex-col items-center rounded-2xl bg-[#faebcd] p-6 text-center border border-[#9BDEFB]/70 shadow-sm transition hover:-translate-y-0.5 hover:border-[#02B3DF]"
                    >
                        <FaceAvatar name={member.name} photoUrl={member.photoUrl} />
                        <h4 className="mt-4 text-base font-bold text-[#0F2342]">{member.name.trim()}</h4>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#01499E]">
                        {member.designation}
                        </p>
                    </article>
                    ))}
                </div>
                )}

            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
