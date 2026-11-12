'use client';

import * as React from 'react';
import { Box, BoxProps } from '@mui/material';
import Image from 'next/image';
import { ProductIllustrationType } from '@/types/product';

interface ProductIllustrationProps extends BoxProps {
  type: ProductIllustrationType | string;
  size?: number | string;
  color?: string;
  image?: string;
  alt?: string;
}

export const ProductIllustration = React.memo(function ProductIllustration({
  type,
  size = 140,
  color,
  image,
  alt,
  sx,
  ...props
}: ProductIllustrationProps) {
  if (image) {
    return (
      <Box
        sx={{
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          filter: 'drop-shadow(0px 8px 16px rgba(42, 30, 30, 0.08))',
          transition: 'transform 0.3s ease',
          ...sx,
        }}
        {...props}
      >
        <Image
          src={image}
          alt={alt || type}
          fill
          sizes={`${typeof size === 'number' ? size * 2 : 280}px`}
          style={{ objectFit: 'contain' }}
        />
      </Box>
    );
  }
  const renderSvg = () => {
    switch (type) {
      case 'lipstick':
        return (
          <svg
            viewBox="0 0 100 160"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Lipstick Bullet */}
            <path
              d="M38 52 C38 32, 62 20, 62 20 C62 20, 62 52, 62 52 Z"
              fill={color || '#B5485D'}
            />
            <path
              d="M38 52 L62 52 L62 70 L38 70 Z"
              fill={color || '#9A3A4D'}
            />
            {/* Inner Metallic Tube / Trim */}
            <rect x="36" y="70" width="28" height="12" rx="2" fill="#D9C2BA" />
            <rect x="37" y="74" width="26" height="3" fill="#B8935A" />
            {/* Outer Case Base */}
            <rect x="33" y="82" width="34" height="64" rx="4" fill="#2A1E1E" />
            {/* Gold Accents */}
            <rect x="33" y="86" width="34" height="2" fill="#B8935A" opacity="0.6" />
            <line x1="50" y1="92" x2="50" y2="140" stroke="#3D2D2D" strokeWidth="1" />
          </svg>
        );

      case 'serum':
        return (
          <svg
            viewBox="0 0 100 160"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Dropper Pipette Bulb */}
            <path
              d="M44 22 C44 14, 56 14, 56 22 L56 32 L44 32 Z"
              fill={color || '#B5485D'}
            />
            {/* Dropper Cap */}
            <rect x="42" y="32" width="16" height="8" rx="2" fill="#2A1E1E" />
            <rect x="40" y="40" width="20" height="6" rx="1" fill="#E3CFC7" />
            {/* Bottle Shoulder & Body */}
            <path
              d="M34 52 C34 46, 42 46, 42 46 L58 46 C58 46, 66 46, 66 52 L66 128 C66 134, 60 138, 50 138 C40 138, 34 134, 34 128 Z"
              fill="#FFFFFF"
              stroke="#2A1E1E"
              strokeWidth="2.5"
            />
            {/* Bottle Label */}
            <rect
              x="38"
              y="66"
              width="24"
              height="40"
              rx="3"
              fill="#FBF4F1"
              stroke="#E3CFC7"
              strokeWidth="1"
            />
            <line x1="43" y1="76" x2="57" y2="76" stroke="#2A1E1E" strokeWidth="2" strokeLinecap="round" />
            <line x1="45" y1="84" x2="55" y2="84" stroke="#6B5A57" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="47" y1="91" x2="53" y2="91" stroke="#B8935A" strokeWidth="1" strokeLinecap="round" />
          </svg>
        );

      case 'cream':
        return (
          <svg
            viewBox="0 0 120 120"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Jar Cap */}
            <rect
              x="26"
              y="32"
              width="68"
              height="16"
              rx="4"
              fill="#2A1E1E"
              stroke="#2A1E1E"
              strokeWidth="2"
            />
            {/* Jar Body */}
            <path
              d="M30 48 L90 48 L86 96 C86 102, 80 106, 60 106 C40 106, 34 102, 34 96 Z"
              fill="#FFFFFF"
              stroke="#2A1E1E"
              strokeWidth="2.5"
            />
            {/* Label */}
            <rect
              x="38"
              y="60"
              width="44"
              height="26"
              rx="2"
              fill="#FBF4F1"
              stroke="#E3CFC7"
              strokeWidth="1"
            />
            <line x1="46" y1="70" x2="74" y2="70" stroke={color || '#B5485D'} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="50" y1="77" x2="70" y2="77" stroke="#6B5A57" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'sunscreen':
        return (
          <svg
            viewBox="0 0 100 160"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Tube Crimp Top */}
            <rect x="30" y="24" width="40" height="6" rx="2" fill="#D9C2BA" stroke="#2A1E1E" strokeWidth="1.5" />
            {/* Squeeze Tube Body */}
            <path
              d="M32 30 L68 30 L64 116 L36 116 Z"
              fill="#FFFFFF"
              stroke="#2A1E1E"
              strokeWidth="2.5"
            />
            {/* Sunscreen Badge / Sun Icon */}
            <circle cx="50" cy="62" r="10" stroke="#B8935A" strokeWidth="2" fill="none" />
            <circle cx="50" cy="62" r="4" fill="#B8935A" />
            <line x1="42" y1="84" x2="58" y2="84" stroke="#2A1E1E" strokeWidth="2" strokeLinecap="round" />
            <line x1="45" y1="92" x2="55" y2="92" stroke="#6B5A57" strokeWidth="1.5" strokeLinecap="round" />
            {/* Flip Cap */}
            <rect x="36" y="116" width="28" height="18" rx="3" fill="#B5485D" stroke="#2A1E1E" strokeWidth="2" />
          </svg>
        );

      case 'blush':
        return (
          <svg
            viewBox="0 0 120 120"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Outer Compact */}
            <rect
              x="25"
              y="25"
              width="70"
              height="70"
              rx="16"
              fill="#FFFFFF"
              stroke="#2A1E1E"
              strokeWidth="2.5"
            />
            {/* Inner Pan */}
            <rect
              x="35"
              y="35"
              width="50"
              height="50"
              rx="12"
              fill={color || '#F0DDE0'}
              stroke="#E3CFC7"
              strokeWidth="1.5"
            />
            {/* Blush Powder Swirl */}
            <circle cx="60" cy="60" r="14" fill={color || '#B5485D'} opacity="0.85" />
            <circle cx="60" cy="60" r="6" fill="#FDF6E9" opacity="0.5" />
          </svg>
        );

      case 'cleanser':
        return (
          <svg
            viewBox="0 0 100 160"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Pump Head */}
            <path
              d="M48 20 L58 20 L66 24 L66 28 L58 28 L58 36 L48 36 Z"
              fill="#2A1E1E"
            />
            <rect x="46" y="36" width="14" height="10" rx="2" fill="#E3CFC7" stroke="#2A1E1E" strokeWidth="1.5" />
            {/* Tall Bottle Body */}
            <rect
              x="32"
              y="46"
              width="42"
              height="96"
              rx="12"
              fill="#FFFFFF"
              stroke="#2A1E1E"
              strokeWidth="2.5"
            />
            {/* Foam Bubble Accents */}
            <circle cx="53" cy="74" r="9" stroke="#E3CFC7" strokeWidth="1.5" fill="#FBF4F1" />
            <circle cx="45" cy="84" r="6" stroke="#E3CFC7" strokeWidth="1.5" fill="#FBF4F1" />
            <line x1="42" y1="104" x2="64" y2="104" stroke="#2A1E1E" strokeWidth="2" strokeLinecap="round" />
            <line x1="46" y1="112" x2="60" y2="112" stroke="#6B5A57" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'perfume':
        return (
          <svg
            viewBox="0 0 100 160"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Atomizer Cap */}
            <rect x="42" y="22" width="16" height="18" rx="2" fill="#2A1E1E" stroke="#B8935A" strokeWidth="1.5" />
            <rect x="40" y="40" width="20" height="8" rx="1" fill="#B8935A" />
            {/* Glass Bottle Body */}
            <path
              d="M32 50 C32 48, 48 48, 50 48 C52 48, 68 48, 68 50 L70 126 C70 134, 64 138, 50 138 C36 138, 30 134, 30 126 Z"
              fill="#FFFFFF"
              stroke="#2A1E1E"
              strokeWidth="2.5"
            />
            {/* Perfume Liquid */}
            <rect
              x="36"
              y="68"
              width="28"
              height="36"
              rx="2"
              fill="#FDF6E9"
              stroke="#B8935A"
              strokeWidth="1"
            />
            <line x1="50" y1="48" x2="50" y2="128" stroke="#D9C2BA" strokeWidth="1.5" />
            <line x1="42" y1="84" x2="58" y2="84" stroke="#2A1E1E" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'haircare':
        return (
          <svg
            viewBox="0 0 100 160"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Hair Oil Dropper / Pump */}
            <rect x="46" y="24" width="8" height="14" rx="1" fill="#2A1E1E" />
            <rect x="40" y="38" width="20" height="10" rx="2" fill="#2A1E1E" />
            {/* Amber Bottle Body */}
            <rect
              x="30"
              y="48"
              width="40"
              height="92"
              rx="8"
              fill="#FFFFFF"
              stroke="#2A1E1E"
              strokeWidth="2.5"
            />
            {/* Label */}
            <rect
              x="36"
              y="66"
              width="28"
              height="46"
              rx="2"
              fill="#FBF4F1"
              stroke="#E3CFC7"
              strokeWidth="1"
            />
            <line x1="42" y1="80" x2="58" y2="80" stroke="#B8935A" strokeWidth="2" strokeLinecap="round" />
            <line x1="44" y1="88" x2="56" y2="88" stroke="#2A1E1E" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="46" y1="96" x2="54" y2="96" stroke="#6B5A57" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      default:
        return (
          <svg
            viewBox="0 0 100 160"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="30"
              y="40"
              width="40"
              height="80"
              rx="8"
              fill="#FFFFFF"
              stroke="#2A1E1E"
              strokeWidth="2.5"
            />
            <circle cx="50" cy="80" r="12" fill={color || '#B5485D'} />
          </svg>
        );
    }
  };

  return (
    <Box
      sx={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        filter: 'drop-shadow(0px 8px 16px rgba(42, 30, 30, 0.08))',
        transition: 'transform 0.3s ease',
        ...sx,
      }}
      {...props}
    >
      {renderSvg()}
    </Box>
  );
});

