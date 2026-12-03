import { useNavigation } from '@react-navigation/native';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

/** Bottom padding that clears the floating tab bar. */
export const TAB_BAR_CLEARANCE = 112;

type HeaderProps = {
  title?: string;
  /** Custom title block; replaces `title` / `subtitle`. */
  titleContent?: React.ReactNode;
  subtitle?: string;
  /** Shows a back button that pops the current screen. */
  back?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  children?: React.ReactNode;
};

/** Sticky top bar: optional back button, title + subtitle, trailing slot. */
export function ScreenHeader({
  title,
  titleContent,
  subtitle,
  back,
  leading,
  trailing,
  children,
}: HeaderProps) {
  const navigation = useNavigation();
  return (
    <View className="bg-background border-border gap-3 border-b px-4 pb-3 pt-2">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1 flex-row items-center gap-3">
          {back ? (
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Go back"
              className="bg-card border-border h-9 w-9 items-center justify-center rounded-full border active:opacity-70"
            >
              <Icon as={ArrowLeft} size={20} />
            </Pressable>
          ) : null}
          {leading}
          {titleContent ?? (
            <View className="flex-1">
              <Text
                role="heading"
                className="text-title-lg font-semibold"
                numberOfLines={1}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  className="text-muted-foreground text-caption"
                  numberOfLines={1}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
          )}
        </View>
        {trailing}
      </View>
      {children}
    </View>
  );
}

/**
 * Standard screen: safe-area top, fixed header, scrolling body with the
 * design's 16px page margin and 24px section gap.
 */
export function ScreenLayout({
  header,
  children,
  withTabBar = true,
  contentClassName,
}: {
  header?: React.ReactNode;
  children: React.ReactNode;
  /** Leave room for the floating tab bar (tab screens). */
  withTabBar?: boolean;
  contentClassName?: string;
}) {
  return (
    <SafeAreaView edges={['top']} className="bg-background flex-1">
      {header}
      <ScrollView
        className="flex-1"
        contentContainerClassName={cn('gap-6 px-4 pt-4', contentClassName)}
        contentContainerStyle={withTabBar ? styles.tabPad : styles.plainPad}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabPad: { paddingBottom: TAB_BAR_CLEARANCE },
  plainPad: { paddingBottom: 32 },
});
