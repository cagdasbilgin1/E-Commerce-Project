const members = [
  { name: 'Gökhan Özdemir', role: 'Project Manager', initials: 'GÖ', color: 'bg-[#e2eee6] text-[#205c49]' },
  { name: 'Çağdaş Bilgin', role: 'Full Stack Developer', initials: 'ÇB', color: 'bg-[#f4e7da] text-[#80502c]' },
];

export default function TeamMembers() {
  return (
    <ul className="my-10 grid gap-5 sm:grid-cols-2">
      {members.map(member => (
        <li key={member.name} className="overflow-hidden rounded-lg border border-gray-200">
          <div aria-hidden="true" className={`flex h-36 items-center justify-center text-6xl font-bold md:h-48 ${member.color}`}>{member.initials}</div>
          <div className="p-5"><h2 className="text-xl font-bold">{member.name}</h2><p className="mt-1 text-gray-600">{member.role}</p></div>
        </li>
      ))}
    </ul>
  );
}
