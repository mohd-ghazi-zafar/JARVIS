import React, { useState, useEffect } from 'react';

export type MissMinutesMood = 'cheerful' | 'focus' | 'ticking' | 'warning' | 'celebrate';

interface MissMinutesAvatarProps {
  size?: number;
  mood?: MissMinutesMood;
  quote?: string;
  onClick?: () => void;
  showSpeechBubble?: boolean;
}

export const MissMinutesAvatar: React.FC<MissMinutesAvatarProps> = ({
  size = 130,
  mood = 'cheerful',
  quote,
  onClick,
  showSpeechBubble = true,
}) => {
  const [isBlinking, setIsBlinking] = useState(false);

  // Periodic natural cartoon blink
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3800);
    return () => clearInterval(blinkInterval);
  }, []);

  const defaultQuotes: Record<MissMinutesMood, string> = {
    cheerful: "Hey y'all! Miss Minutes here, watchin' over your Sacred Timeline!",
    focus: "Hush now, we're loggin' deep focus! Every second counts!",
    ticking: "Tick-tock, tick-tock! Keep your momentum flowin'!",
    warning: "Hold your horses, honey! Bedtime is approachin'!",
    celebrate: "Hot dog! Another glorious block logged for the timeline!",
  };

  const currentSpeech = quote || defaultQuotes[mood];

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
      }}
    >
      {/* Cartoon Speech Bubble */}
      {showSpeechBubble && (
        <div
          style={{
            backgroundColor: '#FFFDF9',
            border: '2px solid #E87A36',
            borderRadius: '16px',
            padding: '7px 14px',
            maxWidth: '280px',
            textAlign: 'center',
            fontSize: '11.5px',
            fontWeight: 600,
            color: '#34261C',
            boxShadow: '0 4px 14px rgba(232, 122, 54, 0.12)',
            marginBottom: '6px',
            position: 'relative',
            animation: 'floatGently 3s ease-in-out infinite',
            lineHeight: 1.35,
          }}
        >
          {currentSpeech}
          {/* Bubble Tail */}
          <div
            style={{
              position: 'absolute',
              bottom: '-6px',
              left: '50%',
              transform: 'translateX(-50%) rotate(45deg)',
              width: '10px',
              height: '10px',
              backgroundColor: '#FFFDF9',
              borderRight: '2px solid #E87A36',
              borderBottom: '2px solid #E87A36',
            }}
          />
        </div>
      )}

      {/* High Quality Vector Outline Miss Minutes Clock */}
      <svg
        width={size}
        height={size * 1.12}
        viewBox="0 0 200 224"
        style={{
          overflow: 'visible',
          filter: 'drop-shadow(0 6px 16px rgba(232, 122, 54, 0.16))',
          transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <defs>
          {/* Warm Vintage Miss Minutes Orange Gradient */}
          <linearGradient id="mmBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFA654" />
            <stop offset="50%" stopColor="#F28236" />
            <stop offset="100%" stopColor="#DC6920" />
          </linearGradient>

          {/* Clock Face Parchment / Cream */}
          <radialGradient id="mmFaceGrad" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#FFFDF7" />
            <stop offset="85%" stopColor="#FAF2E1" />
            <stop offset="100%" stopColor="#EFE3CD" />
          </radialGradient>

          {/* Subtle Glow */}
          <filter id="softOutlineGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#9C4410" floodOpacity="0.2" />
          </filter>
        </defs>

        {/* 1. TVA Alarm Bell Ring On Top */}
        <g stroke="#2C1D11" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="#FFA654">
          {/* Top handle arch */}
          <path d="M 75 32 C 75 14, 125 14, 125 32" fill="none" strokeWidth="3.2" />
          {/* Left twin bell */}
          <path d="M 46 44 C 36 32, 52 18, 66 26 Z" />
          {/* Right twin bell */}
          <path d="M 154 44 C 164 32, 148 18, 134 26 Z" />
        </g>

        {/* 2. Cartoon Boots / Feet */}
        <g stroke="#2C1D11" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="#F8B133">
          {/* Left Leg & Boot */}
          <path d="M 78 180 L 74 198 L 56 200 C 50 200, 50 212, 60 212 L 84 212 C 90 212, 92 202, 90 196 L 90 182 Z" />
          {/* Right Leg & Boot */}
          <path d="M 122 180 L 126 198 L 144 200 C 150 200, 150 212, 140 212 L 116 212 C 110 212, 108 202, 110 196 L 110 182 Z" />
        </g>

        {/* 3. Cartoon Gloves / Hands */}
        <g stroke="#2C1D11" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="#FFFFFF">
          {/* Left Waving Arm & 4-Finger Glove */}
          <path d="M 28 114 C 16 100, 12 76, 26 62 C 34 54, 44 64, 40 76 C 36 88, 42 104, 52 116 Z" />
          <path d="M 22 66 C 18 64, 16 70, 20 74" fill="none" />
          <path d="M 26 62 C 24 56, 30 52, 34 58" fill="none" />

          {/* Right Arm resting on hip */}
          <path d="M 172 114 C 184 122, 190 138, 178 152 C 172 158, 160 152, 162 142 C 164 134, 158 126, 148 116 Z" />
        </g>

        {/* 4. Main Clock Body (Outer Orange Casing) */}
        <circle
          cx="100"
          cy="112"
          r="78"
          fill="url(#mmBodyGrad)"
          stroke="#2C1D11"
          strokeWidth="3.4"
          filter="url(#softOutlineGlow)"
        />

        {/* 5. Inner Clock Casing Rim Line */}
        <circle
          cx="100"
          cy="112"
          r="72"
          fill="none"
          stroke="#FFA654"
          strokeWidth="1.8"
          strokeDasharray="4 2"
          opacity="0.85"
        />

        {/* 6. Clock Face Dial (Cream / Parchment) */}
        <circle
          cx="100"
          cy="112"
          r="66"
          fill="url(#mmFaceGrad)"
          stroke="#2C1D11"
          strokeWidth="2.8"
        />

        {/* 7. Retro 12-Hour Procedural Ticks */}
        <g stroke="#4A3423" strokeWidth="1.8" strokeLinecap="round">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const isCardinal = deg % 90 === 0;
            const r1 = isCardinal ? 57 : 60;
            const r2 = 64;
            const rad = (deg - 90) * (Math.PI / 180);
            const x1 = 100 + r1 * Math.cos(rad);
            const y1 = 112 + r1 * Math.sin(rad);
            const x2 = 100 + r2 * Math.cos(rad);
            const y2 = 112 + r2 * Math.sin(rad);
            return (
              <line
                key={`mm-tick-${deg}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth={isCardinal ? 2.5 : 1.5}
                stroke={isCardinal ? '#2C1D11' : '#73523B'}
              />
            );
          })}
        </g>

        {/* 8. Rosy Cheeks */}
        <ellipse cx="68" cy="124" rx="9" ry="5.5" fill="#F49575" opacity="0.65" />
        <ellipse cx="132" cy="124" rx="9" ry="5.5" fill="#F49575" opacity="0.65" />

        {/* 9. Expressive Vintage Eyes */}
        {isBlinking ? (
          /* Blinking Eyes (Happy arcs) */
          <g stroke="#2C1D11" strokeWidth="3.2" strokeLinecap="round" fill="none">
            <path d="M 64 96 Q 74 104 84 96" />
            <path d="M 116 96 Q 126 104 136 96" />
          </g>
        ) : (
          /* Open Eyes with Eyelashes & Gloss Highlights */
          <g>
            {/* Eyelashes Left */}
            <path d="M 66 78 L 62 70" stroke="#2C1D11" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 75 74 L 75 66" stroke="#2C1D11" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 83 78 L 87 70" stroke="#2C1D11" strokeWidth="2.2" strokeLinecap="round" />

            {/* Left Eye White & Outline */}
            <ellipse cx="75" cy="94" rx="13" ry="17" fill="#FFFFFF" stroke="#2C1D11" strokeWidth="2.8" />
            {/* Left Pupil (Pie-Cut Vintage Pupil) */}
            <ellipse cx="78" cy="95" rx="8" ry="11" fill="#2C1D11" />
            {/* Highlight Gleams */}
            <circle cx="75" cy="90" r="3" fill="#FFFFFF" />
            <circle cx="81" cy="99" r="1.5" fill="#FFFFFF" />

            {/* Eyelashes Right */}
            <path d="M 117 78 L 113 70" stroke="#2C1D11" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 125 74 L 125 66" stroke="#2C1D11" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 134 78 L 138 70" stroke="#2C1D11" strokeWidth="2.2" strokeLinecap="round" />

            {/* Right Eye White & Outline */}
            <ellipse cx="125" cy="94" rx="13" ry="17" fill="#FFFFFF" stroke="#2C1D11" strokeWidth="2.8" />
            {/* Right Pupil */}
            <ellipse cx="122" cy="95" rx="8" ry="11" fill="#2C1D11" />
            {/* Highlight Gleams */}
            <circle cx="119" cy="90" r="3" fill="#FFFFFF" />
            <circle cx="125" cy="99" r="1.5" fill="#FFFFFF" />
          </g>
        )}

        {/* 10. Cute Button Nose & Clock Hands Hub */}
        <circle cx="100" cy="107" r="5.5" fill="#F28236" stroke="#2C1D11" strokeWidth="2.4" />

        {/* 11. Vintage Clock Hands (Hour & Minute Hands) */}
        {/* Hour Hand pointing towards 10 o'clock */}
        <path
          d="M 100 107 L 80 82"
          stroke="#2C1D11"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Minute Hand pointing towards 2 o'clock */}
        <path
          d="M 100 107 L 130 76"
          stroke="#2C1D11"
          strokeWidth="3.0"
          strokeLinecap="round"
        />

        {/* 12. Signature Big Miss Minutes Smile */}
        <g stroke="#2C1D11" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Upper Lip Smile Curve */}
          <path d="M 76 128 Q 100 148 124 128" fill="#FFFFFF" />
          {/* Open Mouth with Tongue */}
          <path
            d="M 80 131 Q 100 156 120 131 Z"
            fill="#8B2516"
          />
          {/* Cute Pink Tongue */}
          <path
            d="M 90 144 Q 100 136 110 144 Q 100 155 90 144 Z"
            fill="#F47B6E"
          />
        </g>
      </svg>
    </div>
  );
};
