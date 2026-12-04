import { ArrowUpRight, Package, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import umbrellas from '../assets/images/blog-umbrellas.jpg';

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10 text-[#252B42] md:py-16">
      <section className="grid overflow-hidden rounded-xl bg-[#edf5f2] md:grid-cols-[3fr_2fr]">
        <div className="self-center p-7 md:p-14">
          <h1 className="text-4xl font-bold md:text-6xl">Contact us</h1>
          <p className="my-6 max-w-md leading-relaxed">Have a question about the Bandage storefront or found something that needs fixing? Get in touch with the project team on GitHub.</p>
          <a href="https://github.com/cagdasbilgin1/E-Commerce-Project/issues/new" className="inline-flex items-center gap-2 rounded bg-[#176951] px-5 py-3 font-bold text-white">
            Open a project issue <ArrowUpRight size={18} />
          </a>
          <p className="mt-3 text-sm text-gray-600">Issues are public. Keep order and payment details private.</p>
        </div>
        <img src={umbrellas} alt="Colorful umbrellas above a pedestrian street" className="h-52 w-full object-cover md:h-full md:max-h-96" />
      </section>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link to="/orders" className="rounded-lg border border-gray-200 p-6 hover:border-[#23856D]">
          <Package aria-hidden="true" className="mb-3 text-[#23856D]" /><h2 className="text-xl font-bold">Previous orders</h2>
          <p className="mt-1 text-gray-600">View your order total and the items you purchased.</p>
        </Link>
        <Link to="/team" className="rounded-lg border border-gray-200 p-6 hover:border-[#23856D]">
          <Users aria-hidden="true" className="mb-3 text-[#23856D]" /><h2 className="text-xl font-bold">Meet the team</h2>
          <p className="mt-1 text-gray-600">Find out who works on Bandage.</p>
        </Link>
      </div>
    </div>
  );
}
