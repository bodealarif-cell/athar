import React, { useState } from 'react';

interface AtharLogoProps {
  size?: number;
  className?: string;
  decorative?: boolean;
}

export const AtharLogo: React.FC<AtharLogoProps> = ({
  size = 34,
  className = '',
  decorative = false,
}) => {
  const [pulsing, setPulsing] = useState(false);

  const triggerPulse = () => {
    setPulsing(false);
    requestAnimationFrame(() => setPulsing(true));
  };

  return (
    <span
      className={`athar-logo ${pulsing ? 'is-pulsing' : ''} ${className}`}
      style={{ width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={triggerPulse}
      aria-hidden={decorative || undefined}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle className="athar-wave athar-wave--3" cx="32" cy="32" r="22" />
        <circle className="athar-wave athar-wave--2" cx="32" cy="32" r="14.5" />
        <circle className="athar-wave athar-wave--1" cx="32" cy="32" r="7.5" />
        <circle className="athar-core" cx="32" cy="32" r="3" />
      </svg>

      <style>{`
        .athar-logo {
          cursor: pointer;
          user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .athar-wave {
          transform-origin: 32px 32px;
          fill: none;
          stroke: var(--royal-mid);
          stroke-linecap: round;
        }
        .athar-wave--1 {
          stroke: var(--royal-deep);
          stroke-width: 2.3;
          opacity: 0.88;
          animation: athar-ripple 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .athar-wave--2 {
          stroke-width: 1.9;
          opacity: 0.52;
          animation: athar-ripple 4.8s cubic-bezier(0.22, 1, 0.36, 1) 0.9s infinite;
        }
        .athar-wave--3 {
          stroke-width: 1.4;
          opacity: 0.24;
          animation: athar-ripple 4.8s cubic-bezier(0.22, 1, 0.36, 1) 1.8s infinite;
        }
        .athar-core {
          fill: var(--royal-deep);
          transform-origin: 32px 32px;
          transition: transform 240ms var(--ease-calm);
        }
        .athar-logo:hover .athar-core {
          transform: scale(1.12);
        }
        .athar-logo.is-pulsing .athar-wave--1 {
          animation: athar-click-pulse 680ms var(--ease-calm) 1, athar-ripple 4.8s var(--ease-calm) 680ms infinite;
        }
        .athar-logo.is-pulsing .athar-wave--2 {
          animation: athar-click-pulse 780ms var(--ease-calm) 80ms 1, athar-ripple 4.8s var(--ease-calm) 900ms infinite;
        }
        @keyframes athar-ripple {
          0%, 100% { transform: scale(0.95); stroke-width: 2.2; }
          50% { transform: scale(1.06); stroke-width: 1.35; }
        }
        @keyframes athar-click-pulse {
          0% { transform: scale(0.88); opacity: 0.95; }
          100% { transform: scale(1.16); opacity: 0.25; }
        }
        @media (prefers-reduced-motion: reduce) {
          .athar-wave--1,
          .athar-wave--2,
          .athar-wave--3,
          .athar-logo.is-pulsing .athar-wave--1,
          .athar-logo.is-pulsing .athar-wave--2 {
            animation: none;
          }
        }
      `}</style>
    </span>
  );
};