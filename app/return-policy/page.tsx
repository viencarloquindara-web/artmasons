'use client';

import React from 'react';
import Breadcrumbs from '../components/Breadcrumbs';


export default function ReturnPolicyPage() {
  return (
    <main className="min-h-screen bg-art-texture text-black">
      {/* Linen Canvas Background Pattern */}
      <style jsx global>{`
        .bg-art-texture {
          background-color: #fdfbf7;
          background-image: url("data:image/svg+xml,%3Csvg width='6' height='6' viewBox='0 0 6 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23800000' fill-opacity='0.03' fill-rule='evenodd'%3E%3Cpath d='M5 0h1L0 6V5zM6 5v1H5z'/%3E%3C/g%3E%3C/svg%3E");
        }
      `}</style>

      <div className="w-full px-4 py-12 relative z-10">

        <div className="mb-8">
          <Breadcrumbs items={[{ label: 'Exchange & Quality Assurance Policy', href: '/return-policy' }]} />
        </div>

        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-12 text-[#800000]">Exchange & Quality Assurance Policy</h1>

        <div className="font-serif space-y-8 text-gray-700 leading-relaxed bg-white/80 p-8 md:p-12 rounded-lg backdrop-blur-sm border border-[#800000]/10 shadow-sm">

          <p>
            At ART MASONS, every painting is created with meticulous care and inspected to ensure exceptional quality. Your confidence in our craftsmanship is paramount, and we stand behind every piece we produce.
          </p>

          <section>
            <h2 className="font-serif text-2xl font-bold mb-4 text-[#800000]">Pre-Shipment Approval</h2>
            <p>
              Upon request, we will provide detailed photographs of your completed artwork for approval prior to shipment. This ensures you are completely satisfied with the finished piece before it leaves the studio.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold mb-4 text-[#800000]">Condition Guarantee</h2>
            <p>
              We guarantee that your artwork will arrive in excellent condition. All shipments are handled by reputable international couriers such as DHL and Aramex to ensure secure and reliable delivery.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold mb-4 text-[#800000]">Quality Assurance Exchange</h2>
            <p className="mb-4">
              If you are unsatisfied with the quality of your artwork, we offer a complimentary exchange, provided photographic evidence is supplied of the artwork destroyed.
            </p>
            <p className="mb-2">Where appropriate, we may offer one of the following resolutions:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>A complimentary replacement</li>
              <li>Artistic refinements or improvements</li>
              <li>Account credit</li>
            </ul>
            <p className="mt-4">
              Each request is reviewed carefully to ensure a fair and prompt resolution.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold mb-4 text-[#800000]">Transit Damage Protection</h2>
            <p>
              In the unlikely event that your artwork is damaged during transportation, and photographic evidence is provided, we will arrange a replacement at no additional charge.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold mb-4 text-[#800000]">Contact Us</h2>
            <p>
              For any exchange or quality-related matters, please contact us at <a href="mailto:info@artmasons.com" className="text-[#800000] hover:underline font-normal">info@artmasons.com</a>. Our team will guide you through the process promptly and professionally to ensure a seamless resolution.
            </p>
          </section>

        </div>
      </div>
    </main>
  );
}