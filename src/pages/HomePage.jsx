import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { axiosInstance } from '../api/axiosInstance';
import { ChevronRight, Download } from 'lucide-react';
import HeroSlider from '../components/HeroSlider';
import ProductCard from '../components/ProductCard';

import exploreBanner from '../assets/images/explore-banner.jpg';
import popularDonut from '../assets/images/popular-donut.jpg';
import popularScooter from '../assets/images/popular-scooter.jpg';
import popularBurger from '../assets/images/popular-burger.jpg';

import productIceCream from '../assets/images/product-icecream.png';
import productApples from '../assets/images/product-apples.png';
import productMeat from '../assets/images/product-meat.png';
import productStewMeat from '../assets/images/product-stew-meat.jpg';
import productTrailMix from '../assets/images/product-trailmix.jpg';

import brand1 from '../assets/images/brand-1.svg';
import brand2 from '../assets/images/brand-2.svg';
import brand3 from '../assets/images/brand-3.svg';
import brand4 from '../assets/images/brand-4.svg';
import brand5 from '../assets/images/brand-5.svg';
import brand6 from '../assets/images/brand-6.svg';

import blogStreet from '../assets/images/blog-street.jpg';
import blogCar from '../assets/images/blog-car.jpg';
import blogUmbrellas from '../assets/images/blog-umbrellas.jpg';

const storeLinks = [
  { to: '/about', image: blogStreet, title: 'About Bandage', description: 'Discover the store and the project behind it.' },
  { to: '/team', image: blogCar, title: 'Meet our team', description: 'Meet the people who build and manage the storefront.' },
  { to: '/contact', image: blogUmbrellas, title: 'Contact us', description: 'Get help with the store or share feedback with the team.' },
];

const HomePage = () => {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    axiosInstance.get('/products', { params: { limit: 10 }, signal: controller.signal })
      .then(({ data }) => setFeatured(data.products))
      .catch(error => {
        if (!controller.signal.aborted) console.error('Failed to load featured products:', error);
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="flex flex-col w-full bg-white">
      {/* 1. Hero Slider */}
      <HeroSlider />

      {/* 2. Category Section (Cards) */}
      <section className="w-full flex justify-center py-20 px-12 md:px-24 bg-[#FAFAFA]">
        <div className="max-w-[1440px] w-full flex flex-col md:flex-row gap-8 justify-center">
          
          <div className="flex-1 bg-white border border-[#E8E8E8] flex flex-row items-center p-8 h-[220px] relative overflow-hidden transition-shadow hover:shadow-md cursor-pointer">
             <div className="z-10 flex flex-col justify-center relative pointer-events-none">
                <span className="text-[#737373] text-sm font-bold mb-2">Your Space</span>
                <h3 className="text-[#252B42] text-2xl md:text-3xl font-bold mb-4">Unique<br/>Life</h3>
                <Link to="/shop" className="text-[#737373] text-sm font-bold pointer-events-auto hover:text-[#23A6F0]">Explore items</Link>
             </div>
             <div className="absolute right-0 top-0 bottom-0 py-4 w-[65%] flex items-center justify-end">
                <img src={productIceCream} alt="Unique Life" className="w-full h-full object-contain object-right pr-2" />
             </div>
          </div>

          <div className="flex-1 bg-white border border-[#E8E8E8] flex flex-row items-center p-8 h-[220px] relative overflow-hidden transition-shadow hover:shadow-md cursor-pointer">
             <div className="z-10 flex flex-col justify-center relative pointer-events-none">
                <span className="text-[#737373] text-sm font-bold mb-2">Ends Today</span>
                <h3 className="text-[#252B42] text-2xl md:text-3xl font-bold mb-4">Elements<br/>Style</h3>
                <Link to="/shop" className="text-[#737373] text-sm font-bold pointer-events-auto hover:text-[#23A6F0]">Explore items</Link>
             </div>
             <div className="absolute right-0 top-0 bottom-0 py-4 w-[75%] flex items-center justify-end">
                <img src={productApples} alt="Elements Style" className="w-full h-full object-contain object-right" />
             </div>
          </div>

          <div className="flex-1 bg-white border border-[#E8E8E8] flex flex-row items-center p-8 h-[220px] relative overflow-hidden transition-shadow hover:shadow-md cursor-pointer">
             <div className="z-10 flex flex-col justify-center relative pointer-events-none">
                <span className="text-[#737373] text-sm font-bold mb-2">Ends Today</span>
                <h3 className="text-[#252B42] text-2xl md:text-3xl font-bold mb-4">Elements<br/>Style</h3>
                <Link to="/shop" className="text-[#737373] text-sm font-bold pointer-events-auto hover:text-[#23A6F0]">Explore items</Link>
             </div>
             <div className="absolute right-[-10%] top-0 bottom-0 py-4 w-[85%] flex items-center justify-end">
                <img src={productMeat} alt="Elements Style" className="w-full h-[110%] object-contain object-center" />
             </div>
          </div>

        </div>
      </section>

      {/* 3. BESTSELLER PRODUCTS Section 1 */}
      <section className="w-full flex justify-center py-10 px-12 md:px-24">
        <div className="max-w-[1440px] w-full flex flex-col lg:flex-row gap-8">
           {/* Left Banner */}
           <div className="w-full lg:w-[35%] relative border border-[#E8E8E8] flex">
              <img src={exploreBanner} className="w-full h-full object-cover" alt="Furniture" />
              <div className="absolute top-0 left-0 p-10 z-10">
                <h4 className="text-[#252B42] font-bold text-sm mb-1 uppercase">FURNITURE</h4>
                <p className="text-[#737373] text-xs font-bold">5 Items</p>
              </div>
           </div>

           {/* Right Products */}
           <div className="w-full lg:w-[65%] flex flex-col">
              <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-[#E8E8E8] pb-6">
                 <h3 className="text-[#252B42] font-bold text-xl uppercase">BESTSELLER PRODUCTS</h3>
                 <Link to="/shop" className="text-sm font-bold text-[#23856D] hover:underline">Shop all products</Link>
              </div>
              <div className="flex flex-wrap gap-6 gap-y-12 [&>*]:w-full sm:[&>*]:w-[calc(50%-0.75rem)] md:[&>*]:w-[calc(33.333%-1rem)]">
                 {featured.slice(0, 6).map(p => <ProductCard key={p.id} product={p} />)}
              </div>
           </div>
        </div>
      </section>

      {/* 4. MOST POPULAR Banner */}
      <section className="w-full flex justify-center py-20 px-12 md:px-24">
        <div className="max-w-[1440px] w-full flex flex-col">
           
           <div className="w-full flex flex-col lg:flex-row">
               {/* Left Scooter */}
               <div className="w-full lg:w-[65%] relative flex">
                  <img src={popularScooter} alt="Delivery" className="w-full h-full object-cover" />
               </div>

               {/* Right Meat */}
               <div className="w-full lg:w-[35%] flex flex-col items-center justify-center p-12 py-20 bg-[#FAFAFA]">
                  <h3 className="text-[#252B42] font-bold text-xl uppercase mb-4 text-center">MOST POPULAR</h3>
                  <p className="text-[#737373] font-semibold text-xs text-center mb-10 max-w-[220px]">
                    We focus on ergonomics and meeting you where you work. It's only a keystroke away.
                  </p>
                  <div className="flex flex-col items-center">
                     <div className="mb-6 w-full flex justify-center">
                        <img src={productStewMeat} alt="Stew Meat" className="w-[180px] h-[180px] object-contain" />
                     </div>
                     <h5 className="text-[#252B42] font-bold text-sm mb-2 text-center">English Department</h5>
                     <div className="flex items-center gap-2 mt-1">
                        <span className="text-[#BDBDBD] font-bold line-through">$16.48</span>
                        <span className="text-[#23856D] font-bold">$6.48</span>
                     </div>
                  </div>
               </div>
           </div>

           {/* Bottom Numbers Row */}
           <div className="w-full bg-white p-12 flex flex-wrap gap-8 [&>*]:w-full sm:[&>*]:w-[calc(50%-1rem)] md:[&>*]:w-[calc(25%-1.5rem)]">
              {[1,2,3,4].map(num => (
                <div key={num} className="flex flex-row gap-4 items-start">
                   <span className="text-[#E74040] text-4xl font-bold leading-none">{num}.</span>
                   <div className="flex flex-col">
                      <h5 className="text-[#252B42] font-bold text-sm mb-1">Easy to use</h5>
                      <p className="text-[#737373] text-[11px] font-semibold leading-relaxed max-w-[140px]">Things on a very small that you have any direct</p>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* 5. BESTSELLER PRODUCTS Section 2 */}
      <section className="w-full flex justify-center py-10 px-12 md:px-24">
        <div className="max-w-[1440px] w-full flex flex-col-reverse lg:flex-row gap-8">
           
           {/* Left Products */}
           <div className="w-full lg:w-[65%] flex flex-col">
              <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-[#E8E8E8] pb-6">
                 <h3 className="text-[#252B42] font-bold text-xl uppercase">BESTSELLER PRODUCTS</h3>
                 <Link to="/shop" className="text-sm font-bold text-[#23856D] hover:underline">Shop all products</Link>
              </div>
              <div className="flex flex-wrap gap-6 gap-y-12 [&>*]:w-full sm:[&>*]:w-[calc(50%-0.75rem)] md:[&>*]:w-[calc(33.333%-1rem)]">
                 {featured.slice(0, 6).map(p => <ProductCard key={p.id} product={p} />)}
              </div>
           </div>

           {/* Right Banner (Donut) */}
           <div className="w-full lg:w-[35%] relative border border-[#E8E8E8] flex">
              <img src={popularDonut} className="w-full h-full object-cover" alt="Furniture Donut" />
              <div className="absolute top-0 left-0 p-10 z-10">
                <h4 className="text-[#252B42] font-bold text-sm mb-1 uppercase">FURNITURE</h4>
                <p className="text-[#737373] text-xs font-bold">5 Items</p>
              </div>
           </div>

        </div>
      </section>

      {/* 6. MOST POPULAR Banner 2 */}
      <section className="w-full flex justify-center py-20 px-12 md:px-24">
        <div className="max-w-[1440px] w-full flex flex-col lg:flex-row">
           
           {/* Left Product Info */}
           <div className="w-full lg:w-[35%] flex flex-col items-center justify-center p-12 py-20 bg-[#FAFAFA]">
              <h3 className="text-[#252B42] font-bold text-xl uppercase mb-4 text-center">MOST POPULAR</h3>
              <p className="text-[#737373] font-semibold text-xs text-center mb-10 max-w-[220px]">
                We focus on ergonomics and meeting you where you work. It's only a keystroke away.
              </p>
              <div className="flex flex-col items-center">
                 <div className="mb-6 w-full flex justify-center">
                    <img src={productTrailMix} alt="Trail Mix" className="w-[200px] h-[200px] object-contain" />
                 </div>
                 <h5 className="text-[#252B42] font-bold text-sm mb-3 text-center">English Department</h5>
                 
                 <div className="flex items-center gap-2 mb-4 text-[#737373]">
                   <Download className="w-4 h-4" />
                   <span className="text-xs font-bold">15 Sales</span>
                 </div>

                 <div className="flex items-center gap-2 mb-4">
                    <span className="text-[#BDBDBD] font-bold line-through">$16.48</span>
                    <span className="text-[#23856D] font-bold">$6.48</span>
                 </div>

                 <div className="flex items-center gap-2 mt-2">
                   <div className="w-4 h-4 rounded-full bg-[#23A6F0]"></div>
                   <div className="w-4 h-4 rounded-full bg-[#23856D]"></div>
                   <div className="w-4 h-4 rounded-full bg-[#E77C40]"></div>
                   <div className="w-4 h-4 rounded-full bg-[#252B42]"></div>
                 </div>
              </div>
           </div>

           {/* Right Burger Woman */}
           <div className="w-full lg:w-[65%] relative flex">
              <img src={popularBurger} alt="Woman eating burger" className="w-full h-full object-cover" />
           </div>

        </div>
      </section>
      {/* 7. BESTSELLER PRODUCTS Section 3 */}
      <section className="w-full flex justify-center py-20 px-12 md:px-24 bg-[#FAFAFA]">
        <div className="max-w-[1440px] w-full flex flex-col">
           <h3 className="text-[#252B42] font-bold text-2xl uppercase mb-6">BESTSELLER PRODUCTS</h3>
           <div className="w-full border-b border-[#E8E8E8] mb-12"></div>
           <div className="flex flex-wrap gap-8 [&>*]:w-full sm:[&>*]:w-[calc(50%-1rem)] md:[&>*]:w-[calc(25%-1.5rem)]">
              {featured.slice(6, 10).map(p => <ProductCard key={p.id} product={p} />)}
           </div>
        </div>
      </section>

      {/* 8. Brands Section */}
      <section className="w-full flex justify-center py-20 px-12 md:px-24 bg-[#FAFAFA]">
        <div className="max-w-[1440px] lg:px-[68px] w-full flex flex-col md:flex-row flex-wrap items-center justify-center md:justify-between gap-12 md:gap-8">
           <img src={brand1} alt="Hooli" className="h-12 w-auto object-contain" />
           <img src={brand2} alt="Lyft" className="h-12 w-auto object-contain" />
           <img src={brand3} alt="Hat Logo" className="h-12 w-auto object-contain" />
           <img src={brand4} alt="Stripe" className="h-12 w-auto object-contain" />
           <img src={brand5} alt="AWS" className="h-12 w-auto object-contain" />
           <img src={brand6} alt="Reddit" className="h-12 w-auto object-contain" />
        </div>
      </section>

      {/* 9. Featured Posts Section */}
      <section className="w-full flex justify-center py-20 px-12 md:px-24 bg-white">
        <div className="max-w-[1440px] w-full flex flex-col items-center">
           
           <h2 className="mb-8 text-3xl font-bold text-[#252B42]">Inside Bandage</h2>
           <div className="flex w-full flex-col gap-8 md:flex-row">
             {storeLinks.map(item => (
               <Link key={item.to} to={item.to} className="flex min-w-0 flex-1 flex-col overflow-hidden rounded border border-gray-200 bg-white hover:shadow-md">
                 <img src={item.image} alt="" className="aspect-[4/3] w-full object-cover" />
                 <div className="flex flex-col gap-2 p-5">
                   <h3 className="flex items-center justify-between text-xl font-bold">{item.title}<ChevronRight size={18} /></h3>
                   <p className="text-sm text-gray-600">{item.description}</p>
                 </div>
               </Link>
             ))}
           </div>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
