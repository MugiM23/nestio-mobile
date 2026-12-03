import { MoonStar, Sun } from 'lucide-react-native';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { useTheme } from '@/theme';

export function ThemeToggle() {
  const { colorScheme, toggle } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      onPress={toggle}
      accessibilityLabel="Toggle colour theme"
      className="rounded-full"
    >
      <Icon as={colorScheme === 'dark' ? Sun : MoonStar} size={22} />
    </Button>
  );
}
