import React, { useId } from 'react'

export interface BrandMarkProps {
  initials?: string
  size?: number
  className?: string
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  initials = 'LM',
  size = 42,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '')
  const bgGradId = `lm-shield-bg-${uid}`
  const strokeGradId = `lm-shield-stroke-${uid}`
  const limeGradId = `lm-lime-accent-${uid}`

  return (
    <div
      className={`brand-mark group-hover:scale-105 transition-all duration-200 ${className}`}
      style={{ width: size, height: Math.round(size * 1.12) }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 44 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={bgGradId} x1="22" y1="2" x2="22" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#162638" />
            <stop offset="55%" stopColor="#0D1722" />
            <stop offset="100%" stopColor="#070D14" />
          </linearGradient>
          <linearGradient id={strokeGradId} x1="6" y1="2" x2="38" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C7FF00" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#84CC16" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C7FF00" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id={limeGradId} x1="12" y1="6" x2="32" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D9FF4D" />
            <stop offset="100%" stopColor="#A3E635" />
          </linearGradient>
        </defs>

        {/* Outer Shield Base */}
        <path
          d="M22 2L40 8.5V23.5C40 34.5 32.2 43.2 22 48C11.8 43.2 4 34.5 4 23.5V8.5L22 2Z"
          fill={`url(#${bgGradId})`}
          stroke={`url(#${strokeGradId})`}
          strokeWidth="1.75"
          strokeLinejoin="round"
        />

        {/* Inner Bevel Frame */}
        <path
          d="M22 5.2L36.8 10.6V23.2C36.8 32.3 30.3 39.6 22 44C13.7 39.6 7.2 32.3 7.2 23.2V10.6L22 5.2Z"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Top Crown / Chevron Accent */}
        <path
          d="M14.5 11.8L22 8.8L29.5 11.8L27.2 13.6L22 11.5L16.8 13.6L14.5 11.8Z"
          fill={`url(#${limeGradId})`}
        />

        {/* Monogram */}
        <text
          x="22"
          y="30.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight="900"
          fontSize="16"
          letterSpacing="0.8"
        >
          {initials}
        </text>

        {/* Bottom Pitch / Power Accent Line */}
        <path
          d="M15.5 35.5H28.5L26.5 37.8H17.5L15.5 35.5Z"
          fill="#C7FF00"
          fillOpacity="0.9"
        />
      </svg>
    </div>
  )
}

export default BrandMark
