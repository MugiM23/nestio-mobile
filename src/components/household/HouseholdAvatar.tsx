import FastImage from '@d11/react-native-fast-image';
import { House } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import { Icon } from '@/components/ui/icon';

/** Household photo, or a house icon tile when there is none. */
export function HouseholdAvatar({
  uri,
  name,
  size = 40,
}: {
  uri?: string;
  name: string;
  size?: number;
}) {
  const [failed, setFailed] = React.useState(false);
  const box = { width: size, height: size, borderRadius: size * 0.28 };

  if (uri && !failed) {
    return (
      <FastImage
        source={{ uri }}
        style={box}
        resizeMode={FastImage.resizeMode.cover}
        onError={() => setFailed(true)}
        accessibilityLabel={`${name} photo`}
      />
    );
  }
  return (
    <View
      className="bg-chip items-center justify-center"
      style={box}
      accessibilityLabel={name}
    >
      <Icon
        as={House}
        size={Math.round(size * 0.5)}
        className="text-chip-foreground"
      />
    </View>
  );
}
