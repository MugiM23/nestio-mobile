import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { cn } from '@/lib/utils';
import { useTheme } from '@/theme';

type LogoProps = { size?: number; className?: string };

/** Nestio mark — same artwork as assets/logo.svg (used by the splash screen). */
export function Logo({ size = 72, className }: LogoProps) {
  const { colors } = useTheme();
  const icon = size * 0.62;
  return (
    <View
      className={cn('bg-primary items-center justify-center', className)}
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
    >
      <Svg width={icon} height={icon} viewBox="0 0 100 100" fill="none">
        <Path
          d="M14 50 L50 18 L86 50"
          stroke={colors['primary-foreground']}
          strokeWidth={9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M26 44 V78 a6 6 0 0 0 6 6 H68 a6 6 0 0 0 6 -6 V44"
          stroke={colors['primary-foreground']}
          strokeWidth={9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={50} cy={62} r={8} fill={colors['primary-foreground']} />
      </Svg>
    </View>
  );
}
