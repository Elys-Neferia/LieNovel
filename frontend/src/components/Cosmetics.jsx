import { getImageUrl } from '../api/axiosClient';

export const COSMETIC_CATALOG = {
  avatarFrames: [
    { id: 'none', name: 'Không có' },
    { id: 'kitsune', name: 'Hồ Ly Kitsune' },
    { id: 'fallen-angel', name: 'Thiên Thần Sa Ngã' },
    { id: 'sakura-ring', name: 'Vòng Hoa Anh Đào' },
    { id: 'custom', name: 'Link GIF/PNG tùy chỉnh' },
  ],
  nameplates: [
    { id: 'none', name: 'Mặc định' },
    { id: 'sakura-drift', name: 'Hoa Anh Đào (Sakura)' },
    { id: 'moonlit-kitsune', name: 'Trăng Hồng Hồ Ly' },
    { id: 'fallen-eclipse', name: 'Sắc Đêm Thiên Thần' },
  ],
  nameEffects: [
    { id: 'none', name: 'Mặc định' },
    { id: 'kitsune', name: 'Hồng Tím Kitsune' },
    { id: 'sakura', name: 'Ánh Kim Sakura' },
    { id: 'angel', name: 'Bạc Tím Thiên Thần' },
  ],
  profileEffects: [
    { id: 'none', name: 'Không có' },
    { id: 'sakura-petals', name: 'Mưa Hoa Anh Đào' },
    { id: 'kitsune-moon', name: 'Trăng Hồng & Cửu Vĩ' },
    { id: 'fallen-feathers', name: 'Lông Vũ Sa Ngã' },
  ],
};

export function getNameEffectClass(effect) {
  if (effect === 'kitsune') return 'name-effect-kitsune';
  if (effect === 'sakura') return 'name-effect-sakura';
  if (effect === 'angel') return 'name-effect-angel';
  return '';
}

// Đồ họa SVG cho các Khung Avatar
function AvatarFrameSvg({ frame }) {
  if (frame === 'kitsune') {
    return (
      <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="kitsuneFur" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff66b2" />
            <stop offset="55%" stopColor="#f43f8e" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="kitsuneEarInner" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff0f6" />
            <stop offset="100%" stopColor="#9d174d" />
          </linearGradient>
          <filter id="kitsuneGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter="url(#kitsuneGlow)">
          {/* Lông tai hai bên */}
          <path d="M28 58 Q10 34 26 20 Q42 30 46 48 Z" fill="url(#kitsuneFur)" />
          <path d="M132 58 Q150 34 134 20 Q118 30 114 48 Z" fill="url(#kitsuneFur)" />

          {/* Đôi tai cáo trên đỉnh */}
          <path d="M40 42 Q34 12 56 14 Q68 24 68 38 Z" fill="#fff5fa" stroke="url(#kitsuneFur)" strokeWidth="2.5" />
          <path d="M45 37 Q42 20 55 21 Q62 27 62 35 Z" fill="url(#kitsuneEarInner)" />

          <path d="M120 42 Q126 12 104 14 Q92 24 92 38 Z" fill="#fff5fa" stroke="url(#kitsuneFur)" strokeWidth="2.5" />
          <path d="M115 37 Q118 20 105 21 Q98 27 98 35 Z" fill="url(#kitsuneEarInner)" />

          {/* Đuôi hồ ly cuộn phía dưới & hai bên */}
          <path d="M24 92 Q8 128 52 142 Q76 148 86 132 Q52 132 34 94 Z" fill="url(#kitsuneFur)" />
          <path d="M136 92 Q152 128 108 142 Q84 148 74 132 Q108 132 126 94 Z" fill="url(#kitsuneFur)" />
          <path d="M48 136 Q80 154 114 136 Q98 124 80 128 Q62 124 48 136 Z" fill="#ffb3d9" opacity="0.9" />

          {/* Vòng sáng viền */}
          <circle cx="80" cy="80" r="53" fill="none" stroke="url(#kitsuneFur)" strokeWidth="2.5" opacity="0.85" />
          {/* Đốm sao */}
          <circle cx="24" cy="48" r="2.2" fill="#ffffff" />
          <circle cx="138" cy="64" r="2" fill="#f9a8d4" />
          <circle cx="122" cy="134" r="2.2" fill="#ffffff" />
        </g>
      </svg>
    );
  }

  if (frame === 'fallen-angel') {
    return (
      <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="wingDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="35%" stopColor="#818cf8" />
            <stop offset="75%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <filter id="angelGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter="url(#angelGlow)">
          {/* Cánh trái */}
          <path
            d="M46 34 Q18 14 14 36 Q12 62 28 84 Q16 98 30 116 Q42 132 58 138 Q48 110 42 82 Q38 56 46 34 Z"
            fill="url(#wingDark)"
            stroke="#c7d2fe"
            strokeWidth="1.2"
          />
          <path d="M22 44 L40 52 M18 64 L38 70 M22 86 L42 88 M28 106 L48 106" stroke="#1e1b4b" strokeWidth="1.5" opacity="0.7" />

          {/* Cánh phải */}
          <path
            d="M114 34 Q142 14 146 36 Q148 62 132 84 Q144 98 130 116 Q118 132 102 138 Q112 110 118 82 Q122 56 114 34 Z"
            fill="url(#wingDark)"
            stroke="#c7d2fe"
            strokeWidth="1.2"
          />
          <path d="M138 44 L120 52 M142 64 L122 70 M138 86 L118 88 M132 106 L112 106" stroke="#1e1b4b" strokeWidth="1.5" opacity="0.7" />

          {/* Viền sáng */}
          <circle cx="80" cy="80" r="53" fill="none" stroke="#a5b4fc" strokeWidth="2" opacity="0.8" />
          {/* Lông vũ */}
          <path d="M108 140 Q114 146 110 152 Q104 146 108 140 Z" fill="#94a3b8" />
        </g>
      </svg>
    );
  }

  if (frame === 'sakura-ring') {
    return (
      <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="sakuraRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffd1e8" />
            <stop offset="50%" stopColor="#ff66b2" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r="55" fill="none" stroke="url(#sakuraRingGrad)" strokeWidth="4" />
        <circle cx="80" cy="80" r="61" fill="none" stroke="#ff85c0" strokeWidth="1.2" strokeDasharray="6 6" />
        {/* Hoa anh đào nhỏ góc trên phải & dưới trái */}
        <g transform="translate(122, 34)">
          <circle cx="0" cy="-6" r="5" fill="#ffb3d9" />
          <circle cx="6" cy="-1" r="5" fill="#ff85c0" />
          <circle cx="4" cy="6" r="5" fill="#ffb3d9" />
          <circle cx="-4" cy="6" r="5" fill="#ff85c0" />
          <circle cx="-6" cy="-1" r="5" fill="#ffb3d9" />
          <circle cx="0" cy="1" r="2.5" fill="#fff0f6" />
        </g>
        <g transform="translate(36, 124) scale(0.85)">
          <circle cx="0" cy="-6" r="5" fill="#ffb3d9" />
          <circle cx="6" cy="-1" r="5" fill="#ff85c0" />
          <circle cx="4" cy="6" r="5" fill="#ffb3d9" />
          <circle cx="-4" cy="6" r="5" fill="#ff85c0" />
          <circle cx="-6" cy="-1" r="5" fill="#ffb3d9" />
          <circle cx="0" cy="1" r="2.5" fill="#fff0f6" />
        </g>
      </svg>
    );
  }

  return null;
}

// Component hiển thị Avatar + Khung trang trí 
export function UserAvatar({ user, size = 'md', previewOverride = null }) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-ui-small',
    md: 'w-10 h-10 text-ui-small',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-28 h-28 md:w-32 md:h-32 text-4xl',
  };

  const avatarUrl = previewOverride?.avatar_url ?? user?.avatar_url;
  const frame = previewOverride?.avatar_frame ?? user?.avatar_frame ?? 'none';
  const customUrl = previewOverride?.custom_frame_url ?? user?.custom_frame_url;
  const name = user?.display_name || user?.username || 'L';

  return (
    <div className={`relative inline-flex items-center justify-center flex-shrink-0 ${sizeClasses[size] || sizeClasses.md}`}>
      <div className="w-full h-full rounded-full overflow-hidden bg-surface-container-high border-2 border-surface-container flex items-center justify-center shadow-md">
        {avatarUrl ? (
          <img src={getImageUrl(avatarUrl)} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="font-bold text-primary">{name.charAt(0).toUpperCase()}</span>
        )}
      </div>

      {frame === 'custom' && customUrl ? (
        <img
          src={customUrl}
          alt="Avatar Decoration"
          style={{ width: '144%', height: '144%', left: '-22%', top: '-22%' }}
          className="absolute pointer-events-none z-10 object-contain"
        />
      ) : frame && frame !== 'none' ? (
        <div
          style={{ width: '148%', height: '148%', left: '-24%', top: '-24%' }}
          className="absolute pointer-events-none z-10"
        >
          <AvatarFrameSvg frame={frame} />
        </div>
      ) : null}
    </div>
  );
}

// Component Nameplate hoa anh đào 
export function NameplateBar({ theme = 'none', children, className = '' }) {
  if (!theme || theme === 'none') {
    return <div className={className}>{children}</div>;
  }

  const bgStyles = {
    'sakura-drift': 'linear-gradient(90deg, rgba(31,27,36,0.95) 0%, rgba(77,26,59,0.92) 55%, rgba(138,44,92,0.95) 100%)',
    'moonlit-kitsune': 'linear-gradient(90deg, rgba(19,21,38,0.95) 0%, rgba(59,32,84,0.92) 55%, rgba(115,52,112,0.95) 100%)',
    'fallen-eclipse': 'linear-gradient(90deg, rgba(18,19,30,0.95) 0%, rgba(42,39,68,0.92) 60%, rgba(79,70,135,0.92) 100%)',
  };

  return (
    <div
      style={{ background: bgStyles[theme] || bgStyles['sakura-drift'] }}
      className={`relative overflow-hidden rounded-xl border border-white/10 shadow-md ${className}`}
    >
      {/* Họa tiết góc phải mờ dần sang trái */}
      <div
        className="absolute inset-y-0 right-0 w-44 pointer-events-none opacity-90"
        style={{ maskImage: 'linear-gradient(to left, black 45%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to left, black 45%, transparent 100%)' }}
      >
        {theme === 'sakura-drift' && (
          <svg viewBox="0 0 200 80" className="w-full h-full">
            <path d="M200 10 Q150 22 105 18" stroke="#581c46" strokeWidth="4" fill="none" />
            <g fill="#ff85c0">
              <circle cx="170" cy="18" r="8" />
              <circle cx="184" cy="26" r="7" fill="#ffb3d9" />
              <circle cx="152" cy="14" r="7" fill="#ffb3d9" />
              <circle cx="136" cy="24" r="6" />
              <circle cx="164" cy="36" r="6" fill="#ffd1e8" />
              <circle cx="188" cy="46" r="5" />
              <circle cx="122" cy="16" r="5" fill="#ffd1e8" />
            </g>
            <circle cx="98" cy="48" r="2" fill="#ffd1e8" />
            <circle cx="145" cy="58" r="2.5" fill="#ff85c0" />
          </svg>
        )}
        {theme === 'moonlit-kitsune' && (
          <svg viewBox="0 0 200 80" className="w-full h-full">
            <circle cx="158" cy="28" r="20" fill="#ffd1e8" opacity="0.9" />
            <ellipse cx="150" cy="48" rx="34" ry="12" fill="#a855f7" opacity="0.55" />
            <ellipse cx="172" cy="44" rx="26" ry="10" fill="#f472b6" opacity="0.6" />
            <circle cx="115" cy="20" r="1.5" fill="#ffffff" />
            <circle cx="128" cy="54" r="2" fill="#fbcfe8" />
          </svg>
        )}
        {theme === 'fallen-eclipse' && (
          <svg viewBox="0 0 200 80" className="w-full h-full">
            <path d="M195 4 Q145 20 130 75 Q162 55 195 48 Z" fill="#818cf8" opacity="0.45" />
            <path d="M185 12 Q158 30 148 70" stroke="#e2e8f0" strokeWidth="1.5" fill="none" opacity="0.6" />
            <circle cx="120" cy="25" r="1.8" fill="#c7d2fe" />
          </svg>
        )}
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
}

// Component Hiệu ứng phủ toàn khung Hồ sơ (Profile Effects)
const PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${(i * 6.5 + 3) % 96}%`,
  delay: `${(i * 0.45) % 4}s`,
  duration: `${4.5 + (i % 4) * 1.2}s`,
  size: 8 + (i % 4) * 3,
}));

export function ProfileEffectOverlay({ effect = 'none' }) {
  if (!effect || effect === 'none') return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {/* Cành hoa anh đào trên góc trên phải */}
      {effect === 'sakura-petals' && (
        <>
          <svg
            viewBox="0 0 500 180"
            className="absolute top-0 right-0 w-full max-w-[520px] h-auto opacity-95"
          >
            <defs>
              <filter id="sakuraGlow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g filter="url(#sakuraGlow)">
              <path d="M500 20 Q360 45 210 15" stroke="#4a153b" strokeWidth="6" fill="none" />
              <path d="M410 34 Q350 75 280 95" stroke="#4a153b" strokeWidth="3.5" fill="none" />
              {/* Cụm hoa phát sáng */}
              {[
                [465, 28, 13], [435, 42, 11], [480, 56, 10], [395, 26, 12],
                [360, 48, 10], [320, 30, 11], [335, 72, 9], [285, 92, 8],
                [255, 22, 10], [215, 18, 9], [440, 75, 9], [385, 72, 10],
              ].map(([cx, cy, r], idx) => (
                <g key={idx} transform={`translate(${cx}, ${cy})`}>
                  <circle cx="0" cy={-r * 0.4} r={r * 0.5} fill="#ffd1e8" />
                  <circle cx={r * 0.45} cy="0" r={r * 0.5} fill="#ff85c0" />
                  <circle cx="0" cy={r * 0.45} r={r * 0.5} fill="#ffb3d9" />
                  <circle cx={-r * 0.45} cy="0" r={r * 0.5} fill="#ff85c0" />
                  <circle cx="0" cy="0" r={r * 0.28} fill="#ffffff" />
                </g>
              ))}
            </g>
          </svg>

          {PARTICLES.map((p) => (
            <div
              key={p.id}
              style={{
                left: p.left,
                animationDelay: p.delay,
                animationDuration: p.duration,
                width: `${p.size}px`,
                height: `${p.size * 0.65}px`,
                boxShadow: '0 0 8px rgba(255, 102, 178, 0.85)',
              }}
              className="absolute -top-6 rounded-full bg-gradient-to-br from-[#fff0f6] to-[#ff66b2] animate-lumie-fall"
            />
          ))}
        </>
      )}

      {/* Trăng hồng & Mây tím & Bụi sao */}
      {effect === 'kitsune-moon' && (
        <>
          <svg
            viewBox="0 0 300 180"
            className="absolute top-2 right-2 w-72 h-auto animate-lumie-float"
          >
            <defs>
              <radialGradient id="pinkMoon" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff5fa" />
                <stop offset="70%" stopColor="#fbcfe8" />
                <stop offset="100%" stopColor="#f472b6" />
              </radialGradient>
              <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f9a8d4" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
              <filter id="moonGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <circle cx="205" cy="58" r="36" fill="url(#pinkMoon)" filter="url(#moonGlow)" />
            <ellipse cx="185" cy="96" rx="52" ry="18" fill="url(#cloudGrad)" opacity="0.85" />
            <ellipse cx="225" cy="88" rx="44" ry="15" fill="#fbcfe8" opacity="0.7" />
            <ellipse cx="110" cy="60" rx="22" ry="6" fill="#e879f9" opacity="0.65" />
          </svg>

          {PARTICLES.map((p) => (
            <div
              key={p.id}
              style={{
                left: p.left,
                animationDelay: p.delay,
                animationDuration: p.duration,
                width: `${Math.max(4, p.size * 0.45)}px`,
                height: `${Math.max(4, p.size * 0.45)}px`,
                boxShadow: '0 0 10px rgba(244, 114, 182, 0.9)',
              }}
              className="absolute -top-4 rounded-full bg-pink-200 animate-lumie-fall"
            />
          ))}
        </>
      )}

      {/* Lông vũ Thiên Thần Sa Ngã */}
      {effect === 'fallen-feathers' &&
        PARTICLES.map((p) => (
          <svg
            key={p.id}
            viewBox="0 0 24 24"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              width: `${p.size + 4}px`,
              height: `${p.size + 4}px`,
              filter: 'drop-shadow(0 0 6px rgba(129, 140, 248, 0.8))',
            }}
            className="absolute -top-6 animate-lumie-fall"
          >
            <path
              d="M20 4 Q10 6 4 20 Q14 16 20 4 Z"
              fill={p.id % 2 === 0 ? '#c7d2fe' : '#6366f1'}
            />
          </svg>
        ))}
    </div>
  );
}