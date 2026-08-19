import React from 'react';

interface RwandaMapLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const RwandaMapLogo: React.FC<RwandaMapLogoProps> = ({
  size = 'md',
  showText = false,
  className = ''
}) => {
  const sizeMap = {
    sm: { container: 'w-8 h-8', svg: 'w-7 h-7', text: 'text-sm' },
    md: { container: 'w-11 h-11', svg: 'w-10 h-10', text: 'text-xl sm:text-2xl' },
    lg: { container: 'w-14 h-14', svg: 'w-12 h-12', text: 'text-2xl sm:text-3xl' },
    xl: { container: 'w-20 h-20', svg: 'w-16 h-16', text: 'text-3xl sm:text-4xl' }
  };

  const { container, svg, text } = sizeMap[size];

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Detailed Rwanda Map Vector Emblem */}
      <div className={`relative ${container} rounded-2xl bg-slate-900 border border-slate-700/60 p-1 flex items-center justify-center shadow-md shadow-emerald-950/30 overflow-hidden shrink-0 group-hover:border-emerald-500/80 transition-all`}>
        {/* Ambient Rwanda Flag Glow Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-600/20 via-amber-500/15 to-emerald-600/20 opacity-80" />

        <svg
          viewBox="0 0 120 120"
          className={`${svg} relative z-10 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Map Defs for Tri-Color Rwanda Flag Gradient & Sun Rays */}
          <defs>
            <linearGradient id="rwandaFlagGrad" x1="0" y1="0" x2="0" y2="100%">
              <stop offset="0%" stopColor="#00A3E0" />
              <stop offset="48%" stopColor="#008ecc" />
              <stop offset="50%" stopColor="#FAD201" />
              <stop offset="74%" stopColor="#e5be00" />
              <stop offset="75%" stopColor="#20603D" />
              <stop offset="100%" stopColor="#144d2d" />
            </linearGradient>

            <linearGradient id="rwandaBorderGrad" x1="0" y1="0" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#4ade80" />
            </linearGradient>

            <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF275" stopOpacity="1" />
              <stop offset="60%" stopColor="#FAD201" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.3" />
            </radialGradient>
          </defs>

          {/* Authentic Geographic Contour of Rwanda (Heart of Africa) */}
          <path
            d="M 45 14 
               C 55 10, 68 11, 78 18 
               C 86 23, 98 25, 104 33 
               C 108 39, 106 48, 100 56 
               C 95 62, 98 70, 96 79 
               C 93 88, 86 98, 77 103 
               C 68 107, 56 108, 48 102 
               C 42 98, 38 91, 33 93 
               C 27 96, 21 104, 15 100 
               C 11 96, 16 88, 17 80 
               C 18 72, 13 65, 15 57 
               C 17 48, 23 44, 27 37 
               C 31 30, 29 23, 34 18 
               Z"
            fill="url(#rwandaFlagGrad)"
            stroke="url(#rwandaBorderGrad)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Lake Kivu Contour Accent on Western Border */}
          <path
            d="M 17 80 C 18 72, 13 65, 15 57 C 17 48, 23 44, 26 38"
            stroke="#93c5fd"
            strokeWidth="1.5"
            strokeDasharray="2 2"
            strokeLinecap="round"
          />

          {/* Golden 24-Rayed Rwanda Sun Symbol (Official Coat of Arms / Flag element) in Eastern Sky */}
          <g transform="translate(82, 34)">
            <circle cx="0" cy="0" r="6.5" fill="url(#sunGlow)" />
            {/* Sun rays */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => (
              <line
                key={deg}
                x1="0"
                y1="-8"
                x2="0"
                y2="-12"
                stroke="#FAD201"
                strokeWidth="1.2"
                strokeLinecap="round"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>

          {/* Kigali Heart Star Landmark */}
          <g transform="translate(56, 56)">
            <circle cx="0" cy="0" r="3.5" fill="#ffffff" />
            <circle cx="0" cy="0" r="2" fill="#00A3E0" />
          </g>
        </svg>

        {/* Small Republic of Rwanda badge text */}
        <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 text-[6px] text-center text-emerald-400 font-bold uppercase tracking-wider py-0.5 border-t border-slate-800/80">
          Rwanda
        </div>
      </div>

      {showText && (
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className={`${text} font-black tracking-tight text-slate-900 leading-none`}>
              MADE IN <span className="text-emerald-700">RWANDA</span>
            </h1>
          </div>
          <p className="text-[11px] text-slate-500 font-medium tracking-tight mt-0.5">
            Authentic Products, Brands & Enterprise
          </p>
        </div>
      )}
    </div>
  );
};
