"use client";

import React from 'react';

const EducatedMastery = () => {
  return (
    <section className="w-full max-w-7xl mx-auto p-4 md:p-12 flex flex-col items-center justify-center gap-12 md:gap-16">

      {/* --- TITLE --- */}
      <div className="w-full text-center space-y-2">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-[#880000] tracking-tight">
          The Founder's Message
        </h2>
        <p className="text-[#000000] font-bold tracking-widest uppercase text-sm">
          Art Masons
        </p>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-16 w-full">
        {/* --- THE FRAME (VIDEO) --- */}
        <div className="relative shrink-0 drop-shadow-2xl hover:scale-[1.01] transition-transform duration-500 ease-in-out w-full lg:w-1/2 max-w-3xl">
          <div className="bg-[#000] p-4 rounded-sm shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]">
            <div className="bg-[#880000] p-1 shadow-md">
              <div className="bg-[#fdfbf7] p-2 md:p-3 shadow-[inset_0_2px_10px_rgba(0,0,0,0.15)]">
                <div className="relative aspect-video shadow-inner border border-gray-200 bg-black overflow-hidden">
                  <iframe
                    className="absolute top-0 left-0 w-full h-full"
                    src="https://www.youtube.com/embed/O2TDVrsQIAo"
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    style={{ transform: 'translate3d(0, 0, 0)' }}
                  ></iframe>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- CERTIFICATE & TEXT --- */}
        <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left space-y-8 max-w-2xl">
          <p className="text-lg md:text-xl font-serif text-gray-800 leading-relaxed">
            The founder is a proud holder of a certification from <strong className="text-[#880000] font-bold">Sorbonne University</strong>, a globally renowned institution with over 750 years of academic excellence in the study of art, located in the heart of Paris, France.
          </p>
          
          <div className="relative w-full max-w-lg drop-shadow-xl hover:scale-[1.02] transition-transform duration-500">
            {/* Simple matte frame for the certificate */}
            <div className="bg-white p-3 border border-gray-200 shadow-md rounded-sm">
              <div className="border border-gray-100 bg-gray-50 aspect-[1.414/1] relative flex items-center justify-center overflow-hidden">
                <img 
                  src="/image/profile/sorbonne-certificate.png" 
                  alt="Sorbonne University Art History Certificate" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.onerror = null; 
                    target.src = 'https://via.placeholder.com/800x565/f8f9fa/880000?text=Please+Upload+sorbonne-certificate.png';
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
};

export default EducatedMastery;
