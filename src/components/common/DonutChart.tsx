import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Text } from '@/components/ui/text';
import { hsl, palettes, useTheme } from '@/theme';

export type DonutSlice = { value: number; color: string };

const R = 38;
const C = 2 * Math.PI * R;

/** Ring chart with a centred label, matching the design's category donut. */
export function DonutChart({
  slices,
  size = 112,
  label,
  value,
}: {
  slices: DonutSlice[];
  size?: number;
  label: string;
  value: string;
}) {
  const { colorScheme } = useTheme();
  const total = slices.reduce((s, x) => s + x.value, 0);
  let offset = 0;

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityRole="image"
      accessibilityLabel={`${label} ${value}`}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        style={{ transform: [{ rotate: '-90deg' }] }}
      >
        <Circle
          cx={50}
          cy={50}
          r={R}
          fill="none"
          stroke={hsl(palettes[colorScheme].border)}
          strokeWidth={14}
        />
        {total > 0 &&
          slices.map((s, i) => {
            const len = (s.value / total) * C;
            const el = (
              <Circle
                key={i}
                cx={50}
                cy={50}
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth={14}
                strokeDasharray={`${len} ${C}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return el;
          })}
      </Svg>
      <View className="absolute inset-0 items-center justify-center">
        <Text className="text-muted-foreground text-[10px]">{label}</Text>
        <Text className="text-caption font-semibold">{value}</Text>
      </View>
    </View>
  );
}
