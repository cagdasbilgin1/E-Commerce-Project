import { Link } from 'react-router-dom';

const members = [
  { name: 'Gökhan Özdemir', role: 'Project Manager', initials: 'GÖ', color: 'bg-[#e2eee6] text-[#205c49]' },
  { name: 'Çağdaş Bilgin', role: 'Full Stack Developer', initials: 'ÇB', color: 'bg-[#f4e7da] text-[#80502c]' },
];

export default function TeamPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-12 text-[#252B42] md:py-16">
      <h1 className="text-4xl font-bold tracking-tight md:text-6xl">Meet our team</h1>
      <ul className="my-10 grid gap-5 sm:grid-cols-2">
        {members.map(member => (
          <li key={member.name} className="overflow-hidden rounded-lg border border-gray-200">
            <div aria-hidden="true" className={`flex h-36 items-center justify-center text-6xl font-bold md:h-48 ${member.color}`}>{member.initials}</div>
            <div className="p-5"><h2 className="text-xl font-bold">{member.name}</h2><p className="mt-1 text-gray-600">{member.role}</p></div>
          </li>
        ))}
      </ul>
      <Link to="/contact" className="inline-block rounded bg-[#176951] px-5 py-3 font-bold text-white">Contact the team</Link>
    </section>
  );
}
