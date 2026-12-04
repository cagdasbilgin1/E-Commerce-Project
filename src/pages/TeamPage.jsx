import { Link } from 'react-router-dom';
import TeamMembers from '../components/TeamMembers';

export default function TeamPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-12 text-[#252B42] md:py-16">
      <h1 className="text-4xl font-bold tracking-tight md:text-6xl">Meet our team</h1>
      <TeamMembers />
      <Link to="/contact" className="inline-block rounded bg-[#176951] px-5 py-3 font-bold text-white">Contact the team</Link>
    </section>
  );
}
