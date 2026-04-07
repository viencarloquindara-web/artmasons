import React from 'react';
import Image from 'next/image';

const FRAMES = [
  { id: 'matte-black', name: 'Matte Black', src: '/image/frames/matte-black.png' },
  { id: 'raw-oak', name: 'Raw Oak', src: '/image/frames/raw-oak.png' },
  { id: 'matte-white', name: 'Matte White', src: '/image/frames/matte-white.png' },
  { id: 'metallic-champagne', name: 'Metallic Champagne', src: '/image/frames/metallic-champagne.png' },
];

export default function FrameSelection() {
  return (
    <div className="mt-8 mb-4">
      <h3 className="text-xl font-serif text-[#701010] mb-4 text-center">Available Frame Styles</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {FRAMES.map((frame) => (
          <div key={frame.id} className="flex flex-col items-center">
            <div className="relative w-full aspect-square mb-2 overflow-hidden bg-gray-50 rounded-md shadow-sm border border-gray-100 flex items-center justify-center">
              <Image
                src={frame.src}
                alt={frame.name}
                fill
                className="object-contain p-2"
              />
            </div>
            <span className="text-sm font-medium text-gray-800 text-center">{frame.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
