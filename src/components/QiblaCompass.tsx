import React, { useMemo } from 'react';
import { shortestAngleDelta } from '../lib/egyptPrayer';

interface QiblaCompassProps {
  qiblaBearing: number; // degrees clockwise from True North (0..360)
  deviceHeading: number; // current phone/manual heading clockwise from North (0..360)
  isLiveActive: boolean;
  isAligned: boolean;
}

export const QiblaCompass: React.FC<QiblaCompassProps> = ({
  qiblaBearing,
  deviceHeading,
  isLiveActive,
  isAligned,
}) => {
  // Dial rotates counter-clockwise by deviceHeading so True North stays pointed accurately
  const dialRotation = -deviceHeading;
  // Relative angle from device's top edge (phone heading) to Qibla
  const deltaToQibla = shortestAngleDelta(deviceHeading, qiblaBearing);

  // Precompute compass degree tick marks once
  const ticks = useMemo(() => {
    const arr: Array<{ angle: number; isMajor: boolean; isMid: boolean }> = [];
    for (let a = 0; a < 360; a += 5) {
      arr.push({
        angle: a,
        isMajor: a % 30 === 0,
        isMid: a % 15 === 0 && a % 30 !== 0,
      });
    }
    return arr;
  }, []);

  // Arc path highlighting shortest turn from 0° (device forward) to deltaToQibla
  const arcPath = useMemo(() => {
    const absDelta = Math.abs(deltaToQibla);
    if (absDelta < 1) return '';
    const r = 108;
    const cx = 160;
    const cy = 160;
    const startRad = -Math.PI / 2;
    const endRad = startRad + (deltaToQibla * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const sweepFlag = deltaToQibla >= 0 ? 1 : 0;
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 ${sweepFlag} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }, [deltaToQibla]);

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-[360px] mx-auto select-none">
      {/* Top fixed alignment pointer (Phone Forward Direction) */}
      <div className="flex flex-col items-center mb-1 z-10">
        <div
          className={`w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-t-[13px] transition-colors duration-200 ${
            isAligned ? 'border-t-emerald-600' : 'border-t-slate-700'
          }`}
          aria-hidden="true"
        />
      </div>

      {/* Compass Container */}
      <div
        className={`relative w-full aspect-square rounded-full transition-shadow duration-300 ${
          isAligned
            ? 'shadow-[0_0_0_6px_rgba(5,150,105,0.18),0_20px_50px_-15px_rgba(6,78,59,0.3)]'
            : 'shadow-[0_20px_50px_-20px_rgba(15,23,42,0.22)]'
        }`}
      >
        <svg
          viewBox="0 0 320 320"
          className="w-full h-full block"
          role="img"
          aria-label={`بوصلة اتجاه القبلة عند زاوية ${Math.round(qiblaBearing)} درجة`}
        >
          <defs>
            <radialGradient id="dialBg" cx="50%" cy="42%" r="60%">
              <stop offset="0%" stopColor="#0f2f28" />
              <stop offset="68%" stopColor="#071e1a" />
              <stop offset="100%" stopColor="#041210" />
            </radialGradient>
            <linearGradient id="brassRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5d58e" />
              <stop offset="50%" stopColor="#c5943c" />
              <stop offset="100%" stopColor="#8c6222" />
            </linearGradient>
            <linearGradient id="qiblaGold" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#b9872d" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
          </defs>

          {/* Outer Bezel */}
          <circle
            cx="160"
            cy="160"
            r="156"
            fill="url(#dialBg)"
            stroke={isAligned ? '#10b981' : 'url(#brassRing)'}
            strokeWidth={isAligned ? '4.5' : '3.5'}
          />

          {/* Inner Architectural Ring */}
          <circle
            cx="160"
            cy="160"
            r="142"
            fill="none"
            stroke="rgba(255,255,255,0.10)"
            strokeWidth="1"
          />

          {/* Fixed subtle forward crosshair line */}
          <line
            x1="160"
            y1="20"
            x2="160"
            y2="46"
            stroke={isAligned ? '#34d399' : 'rgba(255,255,255,0.35)'}
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Turn Guidance Arc (Fixed relative to phone forward) */}
          {arcPath && !isAligned && (
            <path
              d={arcPath}
              fill="none"
              stroke="rgba(251,191,36,0.45)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="4 6"
            />
          )}

          {/* Aligned full inner confirmation circle */}
          {isAligned && (
            <circle
              cx="160"
              cy="160"
              r="108"
              fill="none"
              stroke="rgba(52,211,153,0.55)"
              strokeWidth="3"
            />
          )}

          {/* Rotating Compass Rose (Ticks + Cardinal Labels + Qibla Pointer) */}
          <g
            style={{
              transform: `rotate(${dialRotation}deg)`,
              transformOrigin: '160px 160px',
              transition: isLiveActive ? 'transform 120ms linear' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Geometric 8-point subtle star watermark pattern */}
            <g opacity="0.07" stroke="#f5d58e" strokeWidth="1" fill="none">
              <rect x="106" y="106" width="108" height="108" rx="4" />
              <rect
                x="106"
                y="106"
                width="108"
                height="108"
                rx="4"
                transform="rotate(45 160 160)"
              />
            </g>

            {/* Degree Tick Marks */}
            {ticks.map(({ angle, isMajor, isMid }) => (
              <line
                key={angle}
                x1="160"
                y1={isMajor ? '22' : isMid ? '26' : '30'}
                x2="160"
                y2="37"
                stroke={
                  angle === 0
                    ? '#fb7185'
                    : isMajor
                    ? 'rgba(255,255,255,0.75)'
                    : 'rgba(255,255,255,0.22)'
                }
                strokeWidth={angle === 0 ? '2.5' : isMajor ? '1.8' : '1'}
                strokeLinecap="round"
                transform={`rotate(${angle} 160 160)`}
              />
            ))}

            {/* Cardinal Labels (Arabic: ش، ق، ج، غ) */}
            <text
              x="160"
              y="58"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#fda4af"
              fontSize="15"
              fontWeight="800"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              ش
            </text>
            <text
              x="262"
              y="160"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="rgba(255,255,255,0.82)"
              fontSize="14"
              fontWeight="700"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              ق
            </text>
            <text
              x="160"
              y="264"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="rgba(255,255,255,0.82)"
              fontSize="14"
              fontWeight="700"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              ج
            </text>
            <text
              x="58"
              y="160"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="rgba(255,255,255,0.82)"
              fontSize="14"
              fontWeight="700"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              غ
            </text>

            {/* Qibla Direction Needle & Kaaba Emblem */}
            <g transform={`rotate(${qiblaBearing} 160 160)`}>
              {/* Needle shaft */}
              <path
                d="M 155 160 L 160 52 L 165 160 Z"
                fill={isAligned ? '#34d399' : 'url(#qiblaGold)'}
              />
              {/* Counterweight tail */}
              <path
                d="M 156 160 L 160 220 L 164 160 Z"
                fill="rgba(255,255,255,0.18)"
              />

              {/* Kaaba Badge Icon at pointer tip */}
              <g transform="translate(160, 44)">
                <circle
                  cx="0"
                  cy="0"
                  r="15"
                  fill={isAligned ? '#059669' : '#111827'}
                  stroke={isAligned ? '#a7f3d0' : '#f5d58e'}
                  strokeWidth="2"
                />
                {/* Minimal Kaaba cube with golden Kiswah band */}
                <rect x="-7" y="-7" width="14" height="14" rx="1.5" fill="#0b0f14" stroke="#e5c171" strokeWidth="1" />
                <line x1="-7" y1="-2.5" x2="7" y2="-2.5" stroke="#fbbf24" strokeWidth="2" />
              </g>
            </g>
          </g>

          {/* Center Pivot Medallion */}
          <circle cx="160" cy="160" r="30" fill="#06201b" stroke="rgba(245,213,142,0.4)" strokeWidth="1.5" />
          <circle cx="160" cy="160" r="4.5" fill={isAligned ? '#34d399' : '#f5d58e'} />

          {/* Digital Heading Readout inside Center Ring (upright) */}
          <text
            x="160"
            y="148"
            textAnchor="middle"
            fill="rgba(255,255,255,0.65)"
            fontSize="9"
            fontWeight="600"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            {isAligned ? 'مطابق للقبلة' : 'اتجاهك'}
          </text>
          <text
            x="160"
            y="179"
            textAnchor="middle"
            fill={isAligned ? '#6ee7b7' : '#ffffff'}
            fontSize="13"
            fontWeight="800"
            style={{ fontFamily: 'ui-monospace, monospace' }}
          >
            {Math.round(((deviceHeading % 360) + 360) % 360)}°
          </text>
        </svg>
      </div>
    </div>
  );
};
