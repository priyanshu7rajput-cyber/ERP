'use client';

import React from 'react';
import worldData from '@svg-maps/world';

interface MapLocation {
  name: string;
  id: string;
  path: string;
}

export default function WorldMap() {
  // Exclude Antarctica ('aq') to focus on populated continents exactly like reference mockup
  const countries = React.useMemo(() => {
    const data = worldData as { locations: MapLocation[] };
    return data.locations.filter((loc: MapLocation) => loc.id !== 'aq');
  }, []);

  return (
    <div className="w-full h-full flex items-center justify-center relative select-none">
      <svg
        viewBox="30 70 950 515"
        className="w-full h-auto max-h-[220px] overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Soft drop shadow for country pins */}
          <filter id="map-pin-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="3.5" floodColor="#090d16" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* ======================================================== */}
        {/* REAL WORLD ATLAS VECTOR MAP (Detailed countries & borders)*/}
        {/* ======================================================== */}
        <g id="world-countries">
          {countries.map((country: MapLocation) => (
            <path
              key={country.id}
              id={country.id}
              d={country.path}
              fill="#d6dee6"
              stroke="#ffffff"
              strokeWidth="0.55"
              strokeLinejoin="round"
              className="hover:fill-[#c4cfdb] transition-colors cursor-pointer"
            >
              <title>{country.name}</title>
            </path>
          ))}
        </g>

        {/* ======================================================== */}
        {/* EXACT 4 COUNTRY CAPSULE PINS FROM REFERENCE IMAGE         */}
        {/* ======================================================== */}

        {/* 1. CANADA PIN (x: 165, y: 220) */}
        <g transform="translate(165, 215)" filter="url(#map-pin-shadow)" className="cursor-pointer">
          <rect
            x="0"
            y="0"
            width="74"
            height="22"
            rx="11"
            fill="#090d16"
          />
          {/* Canadian Flag Circular Icon */}
          <g transform="translate(4, 3)">
            <circle cx="8" cy="8" r="7" fill="#ef4444" />
            <rect x="5" y="1" width="6" height="14" fill="#ffffff" />
            <path d="M 8,4 L 9.5,8 L 8,12 L 6.5,8 Z" fill="#ef4444" />
          </g>
          <text
            x="25"
            y="15"
            fill="#ffffff"
            fontSize="10"
            fontWeight="700"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="0.02em"
          >
            Canada
          </text>
        </g>

        {/* 2. FINLAND PIN (x: 520, y: 195) */}
        <g transform="translate(515, 190)" filter="url(#map-pin-shadow)" className="cursor-pointer">
          <rect
            x="0"
            y="0"
            width="72"
            height="22"
            rx="11"
            fill="#090d16"
          />
          {/* Finnish Flag Circular Icon (White circle with blue nordic cross) */}
          <g transform="translate(4, 3)">
            <circle cx="8" cy="8" r="7" fill="#ffffff" />
            <rect x="1" y="6.5" width="14" height="3" fill="#2563eb" />
            <rect x="6" y="1" width="3" height="14" fill="#2563eb" />
          </g>
          <text
            x="25"
            y="15"
            fill="#ffffff"
            fontSize="10"
            fontWeight="700"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="0.02em"
          >
            Finland
          </text>
        </g>

        {/* 3. FRANCE PIN (x: 460, y: 305) */}
        <g transform="translate(455, 300)" filter="url(#map-pin-shadow)" className="cursor-pointer">
          <rect
            x="0"
            y="0"
            width="70"
            height="22"
            rx="11"
            fill="#090d16"
          />
          {/* French Flag Circular Icon (Blue, White, Red stripes) */}
          <g transform="translate(4, 3)">
            <clipPath id="fr-flag-clip">
              <circle cx="8" cy="8" r="7" />
            </clipPath>
            <g clipPath="url(#fr-flag-clip)">
              <rect x="1" y="1" width="4.7" height="14" fill="#2563eb" />
              <rect x="5.7" y="1" width="4.6" height="14" fill="#ffffff" />
              <rect x="10.3" y="1" width="4.7" height="14" fill="#ef4444" />
            </g>
          </g>
          <text
            x="25"
            y="15"
            fill="#ffffff"
            fontSize="10"
            fontWeight="700"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="0.02em"
          >
            France
          </text>
        </g>

        {/* 4. BRAZIL PIN (x: 290, y: 485) */}
        <g transform="translate(285, 480)" filter="url(#map-pin-shadow)" className="cursor-pointer">
          <rect
            x="0"
            y="0"
            width="68"
            height="22"
            rx="11"
            fill="#090d16"
          />
          {/* Brazilian Flag Circular Icon (Green circle with yellow rhombus and blue center) */}
          <g transform="translate(4, 3)">
            <circle cx="8" cy="8" r="7" fill="#16a34a" />
            <polygon points="8,2.5 13.5,8 8,13.5 2.5,8" fill="#facc15" />
            <circle cx="8" cy="8" r="2.8" fill="#2563eb" />
          </g>
          <text
            x="25"
            y="15"
            fill="#ffffff"
            fontSize="10"
            fontWeight="700"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="0.02em"
          >
            Brazil
          </text>
        </g>
      </svg>
    </div>
  );
}
