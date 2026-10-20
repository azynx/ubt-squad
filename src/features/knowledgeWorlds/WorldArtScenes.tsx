import React from 'react';

interface WorldSceneProps {
  subjectId: string;
  className?: string;
  compact?: boolean;
}

/**
 * Custom lightweight SVG scenes providing unique visual identities for each Knowledge World.
 * Cosmic Academy × Soft Learning × Skill Universe aesthetic.
 */
export const WorldArtScene: React.FC<WorldSceneProps> = ({ subjectId, className = '', compact = false }) => {
  switch (subjectId) {
    case 'cs':
      // Digital Valley / Cyber City: isometric grid, data cubes, neon violet & mint flow
      return (
        <div className={`relative w-full overflow-hidden select-none ${className}`}>
          <svg
            viewBox="0 0 600 240"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="cs_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B1020" />
                <stop offset="60%" stopColor="#121834" />
                <stop offset="100%" stopColor="#1E194D" />
              </linearGradient>
              <linearGradient id="cs_grid_grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8577FF" stopOpacity="0" />
                <stop offset="100%" stopColor="#8577FF" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="cs_neon_beam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#8577FF" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#8CDEBD" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.8" />
              </linearGradient>
              <radialGradient id="cs_glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#8577FF" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#8577FF" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Backdrop */}
            <rect width="600" height="240" fill="url(#cs_sky)" />

            {/* Distant stars and data particles */}
            <circle cx="80" cy="40" r="1.5" fill="#8CDEBD" opacity="0.7" />
            <circle cx="160" cy="70" r="1.2" fill="#FFFFFF" opacity="0.5" />
            <circle cx="320" cy="30" r="2" fill="#8577FF" opacity="0.8" />
            <circle cx="480" cy="55" r="1.5" fill="#38BDF8" opacity="0.7" />
            <circle cx="540" cy="25" r="1.2" fill="#FFFFFF" opacity="0.6" />

            {/* Horizon Glow Orb */}
            <circle cx="300" cy="150" r="90" fill="url(#cs_glow)" />

            {/* Isometric Grid Floor */}
            <g stroke="url(#cs_grid_grad)" strokeWidth="1" opacity="0.75">
              <line x1="0" y1="160" x2="600" y2="160" />
              <line x1="0" y1="180" x2="600" y2="180" />
              <line x1="0" y1="205" x2="600" y2="205" />
              <line x1="0" y1="235" x2="600" y2="235" />
              <line x1="300" y1="150" x2="-50" y2="240" />
              <line x1="300" y1="150" x2="50" y2="240" />
              <line x1="300" y1="150" x2="150" y2="240" />
              <line x1="300" y1="150" x2="250" y2="240" />
              <line x1="300" y1="150" x2="350" y2="240" />
              <line x1="300" y1="150" x2="450" y2="240" />
              <line x1="300" y1="150" x2="550" y2="240" />
              <line x1="300" y1="150" x2="650" y2="240" />
            </g>

            {/* Glowing Monoliths (Servers & Digital Pillars) */}
            <path d="M120 180 L120 120 L145 105 L170 120 L170 180 Z" fill="#171F38" stroke="#8577FF" strokeWidth="1.5" />
            <path d="M145 105 L145 165" stroke="#8577FF" strokeWidth="1" strokeDasharray="2,2" opacity="0.6" />

            <path d="M260 170 L260 90 L300 70 L340 90 L340 170 Z" fill="#1C2448" stroke="#8CDEBD" strokeWidth="2" />
            <path d="M300 70 L300 150" stroke="#8CDEBD" strokeWidth="1.5" strokeDasharray="3,2" />
            <circle cx="300" cy="70" r="4" fill="#8CDEBD" />

            <path d="M430 185 L430 135 L455 120 L480 135 L480 185 Z" fill="#171F38" stroke="#38BDF8" strokeWidth="1.5" />

            {/* Floating Binary Data Streams */}
            <path d="M50 110 Q 180 80, 300 110 T 550 90" fill="none" stroke="url(#cs_neon_beam)" strokeWidth="2" opacity="0.8" />
            <circle cx="210" cy="94" r="3" fill="#8CDEBD" />
            <circle cx="410" cy="100" r="3.5" fill="#8577FF" />

            {/* Floating Crystalline Code Cube */}
            <g transform="translate(460, 50)">
              <polygon points="0,-16 16,-7 16,11 0,2 0,-16" fill="#8577FF" opacity="0.7" />
              <polygon points="0,-16 -16,-7 -16,11 0,2 0,-16" fill="#6366F1" opacity="0.9" />
              <polygon points="0,-16 16,-7 0,2 -16,-7" fill="#8CDEBD" opacity="0.85" />
            </g>
          </svg>
        </div>
      );

    case 'math':
      // Algebra Kingdom / Golden Ratio / Polyhedra
      return (
        <div className={`relative w-full overflow-hidden select-none ${className}`}>
          <svg
            viewBox="0 0 600 240"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="math_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B1020" />
                <stop offset="60%" stopColor="#1E1728" />
                <stop offset="100%" stopColor="#2E2018" />
              </linearGradient>
              <linearGradient id="math_gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F4D39C" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
              <radialGradient id="math_core_glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="600" height="240" fill="url(#math_sky)" />
            <circle cx="300" cy="120" r="110" fill="url(#math_core_glow)" />

            {/* Coordinate Sine Curves */}
            <path
              d="M0 140 C 100 80, 200 200, 300 140 C 400 80, 500 200, 600 140"
              fill="none"
              stroke="#F4D39C"
              strokeWidth="2"
              opacity="0.85"
            />
            <path
              d="M0 150 C 120 220, 240 60, 360 150 C 480 240, 540 100, 600 130"
              fill="none"
              stroke="#8577FF"
              strokeWidth="1.5"
              strokeDasharray="4,4"
              opacity="0.6"
            />

            {/* Golden Ratio Spiral / Arch */}
            <path
              d="M300 140 A 20 20 0 0 1 320 160 A 40 40 0 0 1 280 200 A 80 80 0 0 1 200 120 A 140 140 0 0 1 340 -20"
              fill="none"
              stroke="url(#math_gold)"
              strokeWidth="2.2"
              opacity="0.75"
            />

            {/* Floating 3D Polyhedron (Icosahedron Facets) */}
            <g transform="translate(300, 110)">
              <polygon points="0,-45 39,-22 39,22 0,45 -39,22 -39,-22" fill="#1C1832" stroke="#F4D39C" strokeWidth="2" opacity="0.9" />
              <polygon points="0,-45 0,15 39,-22" fill="#F4D39C" opacity="0.25" stroke="#F4D39C" strokeWidth="1" />
              <polygon points="0,-45 0,15 -39,-22" fill="#8577FF" opacity="0.3" stroke="#8577FF" strokeWidth="1" />
              <polygon points="0,15 39,-22 39,22" fill="#F59E0B" opacity="0.3" stroke="#F4D39C" strokeWidth="1" />
              <polygon points="0,15 -39,-22 -39,22" fill="#F4D39C" opacity="0.2" stroke="#F4D39C" strokeWidth="1" />
              <polygon points="0,15 39,22 0,45" fill="#8577FF" opacity="0.2" stroke="#8577FF" strokeWidth="1" />
              <polygon points="0,15 -39,22 0,45" fill="#F4D39C" opacity="0.35" stroke="#F4D39C" strokeWidth="1" />
              <circle cx="0" cy="15" r="3.5" fill="#FFFFFF" />
            </g>

            {/* Geometric Axis Monoliths */}
            <g opacity="0.5">
              <line x1="300" y1="20" x2="300" y2="220" stroke="#F4D39C" strokeWidth="1" strokeDasharray="3,3" />
              <line x1="40" y1="140" x2="560" y2="140" stroke="#F4D39C" strokeWidth="1" strokeDasharray="3,3" />
            </g>

            {/* Mathematical Symbols */}
            <text x="140" y="70" fill="#F4D39C" opacity="0.75" fontSize="22" fontFamily="serif" fontStyle="italic">∑</text>
            <text x="460" y="80" fill="#F4D39C" opacity="0.75" fontSize="22" fontFamily="serif" fontStyle="italic">∫</text>
            <text x="210" y="200" fill="#8577FF" opacity="0.8" fontSize="20" fontFamily="serif" fontStyle="italic">π</text>
            <text x="400" y="200" fill="#8CDEBD" opacity="0.8" fontSize="18" fontFamily="serif">∞</text>
          </svg>
        </div>
      );

    case 'history':
      // Ұлы Дала Өркениеті: Steppe mounds, ancient yurt silhouette, starry sky, golden Saka emblem
      return (
        <div className={`relative w-full overflow-hidden select-none ${className}`}>
          <svg
            viewBox="0 0 600 240"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="hist_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B0D1A" />
                <stop offset="50%" stopColor="#1A1838" />
                <stop offset="100%" stopColor="#312228" />
              </linearGradient>
              <linearGradient id="hist_mound1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2E1C22" />
                <stop offset="100%" stopColor="#150E16" />
              </linearGradient>
              <linearGradient id="hist_mound2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3F2622" />
                <stop offset="100%" stopColor="#1B1116" />
              </linearGradient>
              <radialGradient id="hist_sun_disc" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.85" />
                <stop offset="60%" stopColor="#D97706" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#B45309" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="600" height="240" fill="url(#hist_sky)" />

            {/* Steppe Star Constellations */}
            <circle cx="100" cy="40" r="1.5" fill="#FDE68A" />
            <circle cx="150" cy="30" r="1.2" fill="#FFFFFF" />
            <circle cx="210" cy="55" r="1.8" fill="#F59E0B" />
            <line x1="100" y1="40" x2="150" y2="30" stroke="#FDE68A" strokeWidth="0.8" opacity="0.4" />
            <line x1="150" y1="30" x2="210" y2="55" stroke="#FDE68A" strokeWidth="0.8" opacity="0.4" />

            <circle cx="450" cy="45" r="1.5" fill="#FFFFFF" />
            <circle cx="510" cy="35" r="2" fill="#FDE68A" />

            {/* Rising Golden Saka Solar Emblem */}
            <circle cx="300" cy="115" r="45" fill="url(#hist_sun_disc)" />
            <g stroke="#F59E0B" strokeWidth="1.5" opacity="0.7">
              <line x1="300" y1="60" x2="300" y2="50" />
              <line x1="300" y1="170" x2="300" y2="180" />
              <line x1="245" y1="115" x2="235" y2="115" />
              <line x1="355" y1="115" x2="365" y2="115" />
              <line x1="261" y1="76" x2="253" y2="68" />
              <line x1="339" y1="154" x2="347" y2="162" />
              <line x1="261" y1="154" x2="253" y2="162" />
              <line x1="339" y1="76" x2="347" y2="68" />
            </g>

            {/* Distant Steppe Horizon Mounds (Қорғандар) */}
            <path d="M-20 200 Q 140 140, 280 200 T 620 185 L620 240 L-20 240 Z" fill="url(#hist_mound1)" opacity="0.8" />
            <path d="M50 215 Q 220 160, 420 210 T 640 200 L640 240 L50 240 Z" fill="url(#hist_mound2)" />

            {/* Ancient Kazakh Yurt Silhouette */}
            <g transform="translate(190, 160)">
              <ellipse cx="40" cy="24" rx="36" ry="20" fill="#17121E" stroke="#F59E0B" strokeWidth="1.2" />
              <ellipse cx="40" cy="8" rx="8" ry="4" fill="#F59E0B" />
              <rect x="34" y="24" width="12" height="18" fill="#F59E0B" opacity="0.85" rx="1" />
            </g>

            {/* Nomad Campfire Warm Ember */}
            <circle cx="280" cy="195" r="4" fill="#EF4444" opacity="0.9" />
            <circle cx="280" cy="195" r="10" fill="#F59E0B" opacity="0.3" />

            {/* Historical Heritage Pillar */}
            <path d="M430 210 L435 155 L445 155 L450 210 Z" fill="#1C182A" stroke="#F59E0B" strokeWidth="1.2" />
            <polygon points="440,145 447,155 433,155" fill="#F59E0B" />
          </svg>
        </div>
      );

    case 'math_literacy':
      // Mathematical Literacy: Data matrices, logic prisms, charts, cyan & mint
      return (
        <div className={`relative w-full overflow-hidden select-none ${className}`}>
          <svg
            viewBox="0 0 600 240"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="ml_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B1020" />
                <stop offset="60%" stopColor="#0E1E34" />
                <stop offset="100%" stopColor="#142B46" />
              </linearGradient>
              <linearGradient id="ml_cyan_bar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#0284C7" />
              </linearGradient>
            </defs>

            <rect width="600" height="240" fill="url(#ml_sky)" />

            <circle cx="300" cy="120" r="90" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3,3" opacity="0.3" />
            <circle cx="300" cy="120" r="60" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3,3" opacity="0.45" />
            <circle cx="300" cy="120" r="30" fill="none" stroke="#34D399" strokeWidth="1.5" opacity="0.6" />

            <rect x="150" y="130" width="28" height="60" rx="4" fill="url(#ml_cyan_bar)" opacity="0.8" />
            <rect x="190" y="100" width="28" height="90" rx="4" fill="#34D399" opacity="0.85" />
            <rect x="230" y="70" width="28" height="120" rx="4" fill="#FBBF24" opacity="0.9" />

            <g transform="translate(420, 120)">
              <circle cx="0" cy="0" r="45" fill="#10233B" stroke="#38BDF8" strokeWidth="2" />
              <polygon points="0,-35 8,0 0,35 -8,0" fill="#38BDF8" opacity="0.8" />
              <circle cx="0" cy="0" r="5" fill="#FBBF24" />
            </g>

            <path d="M120 170 L164 125 L204 95 L244 65 L360 85 L480 50" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
            <circle cx="480" cy="50" r="5" fill="#FBBF24" />
          </svg>
        </div>
      );

    case 'physics':
      // Physics: Atomic rings, momentum pendulum, cosmic core
      return (
        <div className={`relative w-full overflow-hidden select-none ${className}`}>
          <svg
            viewBox="0 0 600 240"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="phys_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B1020" />
                <stop offset="60%" stopColor="#141E38" />
                <stop offset="100%" stopColor="#1A293E" />
              </linearGradient>
              <radialGradient id="phys_core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.9" />
                <stop offset="40%" stopColor="#38BDF8" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#8577FF" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="600" height="240" fill="url(#phys_sky)" />

            <g transform="translate(300, 120)">
              <circle cx="0" cy="0" r="85" fill="url(#phys_core)" />
              <ellipse cx="0" cy="0" rx="140" ry="45" fill="none" stroke="#38BDF8" strokeWidth="1.5" transform="rotate(-25)" opacity="0.75" />
              <circle cx="120" cy="-35" r="4" fill="#38BDF8" />

              <ellipse cx="0" cy="0" rx="140" ry="45" fill="none" stroke="#4ADE80" strokeWidth="1.5" transform="rotate(35)" opacity="0.75" />
              <circle cx="-110" cy="40" r="4.5" fill="#4ADE80" />

              <ellipse cx="0" cy="0" rx="140" ry="35" fill="none" stroke="#A855F7" strokeWidth="1.5" transform="rotate(85)" opacity="0.65" />
              <circle cx="0" cy="0" r="14" fill="#FFFFFF" />
            </g>

            <path d="M0 200 Q 150 160, 300 200 T 600 200" fill="none" stroke="#8CDEBD" strokeWidth="2" opacity="0.6" />
          </svg>
        </div>
      );

    case 'biology':
      // Biology: Luminous DNA strand, bio-cells, leaf energy
      return (
        <div className={`relative w-full overflow-hidden select-none ${className}`}>
          <svg
            viewBox="0 0 600 240"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="bio_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B1516" />
                <stop offset="60%" stopColor="#102522" />
                <stop offset="100%" stopColor="#15362E" />
              </linearGradient>
            </defs>

            <rect width="600" height="240" fill="url(#bio_sky)" />

            <path d="M50 80 Q 150 160, 250 80 T 450 80 T 650 80" fill="none" stroke="#10B981" strokeWidth="2.5" opacity="0.8" />
            <path d="M50 160 Q 150 80, 250 160 T 450 160 T 650 160" fill="none" stroke="#38BDF8" strokeWidth="2.5" opacity="0.8" />

            {[100, 150, 200, 250, 300, 350, 400, 450, 500].map((x, i) => (
              <line
                key={i}
                x1={x}
                y1={120 + Math.sin(x * 0.03) * 35}
                x2={x}
                y2={120 - Math.sin(x * 0.03) * 35}
                stroke="#8CDEBD"
                strokeWidth="1.5"
                opacity="0.6"
              />
            ))}

            <circle cx="160" cy="60" r="16" fill="#10B981" opacity="0.3" stroke="#8CDEBD" strokeWidth="1.5" />
            <circle cx="480" cy="180" r="22" fill="#38BDF8" opacity="0.25" stroke="#38BDF8" strokeWidth="1.5" />
            <circle cx="480" cy="180" r="6" fill="#8CDEBD" />
          </svg>
        </div>
      );

    case 'chemistry':
      // Chemistry: Benzene rings, orbital shells, crystal bonds
      return (
        <div className={`relative w-full overflow-hidden select-none ${className}`}>
          <svg
            viewBox="0 0 600 240"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="chem_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#140B1E" />
                <stop offset="60%" stopColor="#251230" />
                <stop offset="100%" stopColor="#35183A" />
              </linearGradient>
            </defs>

            <rect width="600" height="240" fill="url(#chem_sky)" />

            <g transform="translate(300, 120)">
              <polygon points="0,-50 43,-25 43,25 0,50 -43,25 -43,-25" fill="#20132A" stroke="#EC4899" strokeWidth="2" />
              <polygon points="0,-38 33,-19 33,19 0,38 -33,19 -33,-19" fill="none" stroke="#F472B6" strokeWidth="1.5" strokeDasharray="6,4" />
              <circle cx="0" cy="-50" r="5" fill="#EC4899" />
              <circle cx="43" cy="-25" r="5" fill="#8577FF" />
              <circle cx="43" cy="25" r="5" fill="#EC4899" />
              <circle cx="0" cy="50" r="5" fill="#8577FF" />
              <circle cx="-43" cy="25" r="5" fill="#EC4899" />
              <circle cx="-43" cy="-25" r="5" fill="#8577FF" />
            </g>

            <line x1="160" y1="80" x2="257" y2="95" stroke="#EC4899" strokeWidth="2" />
            <circle cx="160" cy="80" r="14" fill="#8577FF" opacity="0.8" />
            <line x1="343" y1="145" x2="440" y2="170" stroke="#8577FF" strokeWidth="2" />
            <circle cx="440" cy="170" r="16" fill="#EC4899" opacity="0.8" />
          </svg>
        </div>
      );

    default:
      // Default / Cosmic Academy Celestial Atlas: Deep space, meridian lines, glowing constellation
      return (
        <div className={`relative w-full overflow-hidden select-none ${className}`}>
          <svg
            viewBox="0 0 600 240"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="def_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B1020" />
                <stop offset="60%" stopColor="#151D3A" />
                <stop offset="100%" stopColor="#202A50" />
              </linearGradient>
              <radialGradient id="def_star" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#8577FF" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#8577FF" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="600" height="240" fill="url(#def_sky)" />
            <circle cx="300" cy="120" r="100" fill="url(#def_star)" />

            <circle cx="200" cy="80" r="3" fill="#8CDEBD" />
            <circle cx="280" cy="60" r="4" fill="#FFFFFF" />
            <circle cx="360" cy="100" r="3.5" fill="#8577FF" />
            <circle cx="420" cy="160" r="3" fill="#F4D39C" />
            <circle cx="250" cy="170" r="3.5" fill="#38BDF8" />

            <line x1="200" y1="80" x2="280" y2="60" stroke="#8CDEBD" strokeWidth="1" opacity="0.6" />
            <line x1="280" y1="60" x2="360" y2="100" stroke="#8577FF" strokeWidth="1" opacity="0.6" />
            <line x1="360" y1="100" x2="420" y2="160" stroke="#F4D39C" strokeWidth="1" opacity="0.6" />
            <line x1="360" y1="100" x2="250" y2="170" stroke="#38BDF8" strokeWidth="1" opacity="0.6" />
            <line x1="250" y1="170" x2="200" y2="80" stroke="#8CDEBD" strokeWidth="1" opacity="0.6" />

            <ellipse cx="300" cy="160" rx="220" ry="60" fill="none" stroke="#8577FF" strokeWidth="1" strokeDasharray="4,4" opacity="0.4" />
          </svg>
        </div>
      );
  }
};
