import { ArrowUpRight, MessageSquare, Package, Users } from 'lucide-react';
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
      <section className="py-10 md:py-16" aria-labelledby="contact-options">
        <h2 id="contact-options" className="mb-7 text-center text-3xl font-bold">How can we help?</h2>
        <div className="flex flex-col items-stretch md:flex-row md:items-center">
          <Link to="/orders" className="flex flex-1 flex-col items-center gap-3 border border-gray-200 p-8 text-center hover:bg-gray-50">
            <Package aria-hidden="true" size={32} className="text-[#23856D]" /><h3 className="text-xl font-bold">Order details</h3>
            <p className="text-sm">Find the items and total for a past purchase.</p>
            <span className="font-semibold text-[#176951] underline">Previous orders</span>
          </Link>
          <a href="https://github.com/cagdasbilgin1/E-Commerce-Project/issues" className="flex flex-1 flex-col items-center gap-3 bg-[#252B42] px-8 py-12 text-center text-white">
            <MessageSquare aria-hidden="true" size={32} /><h3 className="text-xl font-bold">Storefront support</h3>
            <p className="text-sm">Check reported problems and follow project updates.</p>
            <span className="font-semibold underline">Browse project issues</span>
          </a>
          <Link to="/team" className="flex flex-1 flex-col items-center gap-3 border border-gray-200 p-8 text-center hover:bg-gray-50">
            <Users aria-hidden="true" size={32} className="text-[#23856D]" /><h3 className="text-xl font-bold">Our team</h3>
            <p className="text-sm">Find out who builds and manages the store.</p>
            <span className="font-semibold text-[#176951] underline">Meet the team</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
