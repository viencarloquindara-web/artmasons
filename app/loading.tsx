import Image from 'next/image';

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center">
        <div className="relative w-20 h-20 mx-auto mb-4" style={{ animation: 'pulse 2s ease-in-out infinite' }}>
          <Image
            src="/artmasons_logo.webp"
            alt="Art Masons"
            fill
            sizes="80px"
            className="object-contain"
            priority
          />
        </div>
        <div className="flex justify-center gap-1.5 mt-3">
          <span className="w-2 h-2 bg-[#800000] rounded-full" style={{ animation: 'bounce 0.6s ease-in-out infinite' }}></span>
          <span className="w-2 h-2 bg-[#800000] rounded-full" style={{ animation: 'bounce 0.6s ease-in-out 0.2s infinite' }}></span>
          <span className="w-2 h-2 bg-[#800000] rounded-full" style={{ animation: 'bounce 0.6s ease-in-out 0.4s infinite' }}></span>
        </div>
        <style>{`
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.6; }
          }
        `}</style>
      </div>
    </div>
  );
}
