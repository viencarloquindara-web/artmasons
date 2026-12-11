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

      {/* --- TEXT --- */}
      <div className="w-full max-w-4xl text-center mx-auto">
        <p className="text-lg md:text-xl font-serif text-gray-800 leading-relaxed">
          The founder holds an art history degree from <strong className="text-[#880000] font-bold">Sorbonne Université</strong>, an institution synonymous with academic prestige since 1257. Renowned for its distinguished legacy in Paris, France, the university is a global leader in the study of humanities and the fine arts.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 w-full">
        {/* --- THE FRAME (VIDEO) --- */}
        <div className="relative drop-shadow-2xl hover:scale-[1.01] transition-transform duration-500 ease-in-out w-full lg:flex-1 max-w-3xl">
          <div className="bg-[#000] p-4 rounded-sm shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]">
            <div className="bg-[#880000] p-1 shadow-md">
              <div className="bg-[#fdfbf7] p-2 md:p-3 shadow-[inset_0_2px_10px_rgba(0,0,0,0.15)]">
                <div className="relative aspect-video shadow-inner border border-gray-200 bg-black overflow-hidden">
                  <iframe
                    className="absolute top-0 left-0 w-full h-full"
                    src="https://www.youtube.com/embed/O2TDVrsQIAo"
                    title="YouTube video player"
                    loading="lazy"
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

        {/* --- DIVIDER --- */}
        <div className="hidden lg:block w-px bg-gradient-to-b from-transparent via-[#880000]/50 to-transparent self-stretch mx-2"></div>
        <div className="block lg:hidden w-full h-px bg-gradient-to-r from-transparent via-[#880000]/50 to-transparent my-2"></div>

        {/* --- THE FRAME (CERTIFICATE) --- */}
        <div className="relative drop-shadow-2xl hover:scale-[1.01] transition-transform duration-500 ease-in-out w-full lg:flex-1 max-w-3xl">
          <div className="bg-[#000] p-4 rounded-sm shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]">
            <div className="bg-[#880000] p-1 shadow-md">
              <div className="bg-[#fdfbf7] p-2 md:p-3 shadow-[inset_0_2px_10px_rgba(0,0,0,0.15)]">
                <div className="relative aspect-video shadow-inner border border-gray-200 bg-black overflow-hidden flex items-center justify-center">
                  <img
                    src="/image/profile/sorbonne-certificate.webp"
                    alt="Sorbonne University Art History Certificate"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.onerror = null;
                      target.src = '/image/profile/sorbonne-certificate.png';
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
};

export default EducatedMastery;
