'use client';

import React from 'react';
import Breadcrumbs from '../components/Breadcrumbs';


export default function DeliveryInfoPage() {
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
          <Breadcrumbs items={[{ label: 'Delivery Information', href: '/delivery-information' }]} />
        </div>

        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-12 text-[#800000]">Delivery Information</h1>

        <div className="font-serif space-y-12 text-gray-700 leading-relaxed bg-white/80 p-8 md:p-12 rounded-lg backdrop-blur-sm border border-[#800000]/10 shadow-sm">

          <section>
            <h2 className="font-serif text-2xl font-bold mb-4 text-[#800000]">Free Standard Delivery</h2>
            <p>
              Delivery within 7 working days once your painting has been completed and fully dried.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold mb-4 text-[#800000]">Please Note</h2>
            <p>
              Shipping time is in addition to the 8-week period required for payment clearance, creation, and the natural drying process of your hand-painted artwork.
            </p>
          </section>

        </div>
      </div>
    </main>
  );
}