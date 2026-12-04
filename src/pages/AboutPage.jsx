import { Link } from 'react-router-dom';
import TeamMembers from '../components/TeamMembers';
import street from '../assets/images/blog-street.jpg';

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10 text-[#252B42] md:py-16">
      <section className="grid overflow-hidden rounded-xl bg-[#f6f1eb] md:grid-cols-2">
        <div className="self-center p-7 md:p-12">
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">About Bandage</h1>
          <p className="my-6 max-w-md leading-relaxed">Bandage is an e-commerce graduation project. Browse the clothing collections and try the full shopping experience, from choosing a product to reviewing an order.</p>
          <Link to="/shop" className="inline-block rounded bg-[#252B42] px-5 py-3 font-bold text-white">Explore the shop</Link>
        </div>
        <img src={street} alt="A street lined with colorful storefronts" className="h-64 w-full object-cover md:h-full" />
      </section>
      <section className="mt-12 grid gap-4 md:grid-cols-2">
        <h2 className="text-2xl font-bold">Inside the project</h2>
        <div className="max-w-lg leading-relaxed text-gray-700">
          <p>The store uses the Workintech catalog and a demonstration checkout. Orders are saved to your account. Use test card details when trying checkout.</p>
        </div>
      </section>
      <section className="mt-12 border-t border-gray-200 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl font-bold">Meet our team</h2>
          <Link to="/team" className="font-semibold text-[#176951] underline">Team page</Link>
        </div>
        <TeamMembers />
      </section>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-[#252B42] p-7 text-white md:p-10">
        <h2 className="text-2xl font-bold">Questions about Bandage?</h2>
        <Link to="/contact" className="rounded border border-white px-5 py-3 font-bold hover:bg-white hover:text-[#252B42]">Contact us</Link>
      </section>
    </div>
  );
}
