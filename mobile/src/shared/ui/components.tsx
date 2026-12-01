import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Checker, PlusMarks } from "./Checker";
import { colors, MAX_CONTENT_WIDTH, radius, space, fonts } from "./theme";

// Shared building blocks so every screen looks like the same app.
// Screens should use these instead of making their own cards and buttons.

// ---------- Page layout ----------

type ScreenProps = {
  children: ReactNode;
  // Set false when the screen has its own FlatList that scrolls.
  scroll?: boolean;
};

export function Screen({ children, scroll = true }: ScreenProps) {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.column}>{children}</View>
        </ScrollView>
      ) : (
        children
      )}
    </SafeAreaView>
  );
}

// Use as contentContainerStyle on a screen's own FlatList.
export const listContentStyle: StyleProp<ViewStyle> = {
  paddingHorizontal: space.lg + 4,
  paddingBottom: space.xxl * 2,
  width: "100%",
  maxWidth: MAX_CONTENT_WIDTH,
  alignSelf: "center",
  gap: space.md,
};

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  // Buttons on the right, e.g. search or refresh.
  right?: ReactNode;
};

export function ScreenHeader({ title, subtitle, right }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <PlusMarks />
        <View style={styles.headerRight}>
          <Checker pattern={["x.x.", ".x.x", "x.x."]} size={8} />
          {right}
        </View>
      </View>
      <Text style={styles.headerTitle} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function SectionHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionMark} />
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {right}
    </View>
  );
}

// ---------- Surfaces ----------

type CardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  // A navy outline, like the boxes on the slides. Use for the one thing that matters most.
  emphasis?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function Card({ children, style, emphasis, onPress, accessibilityLabel }: CardProps) {
  const cardStyle = [styles.card, emphasis && styles.cardEmphasis, style];
  if (!onPress) return <View style={cardStyle}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [cardStyle, pressed && styles.cardPressed]}
    >
      {children}
    </Pressable>
  );
}

// ---------- Buttons and chips ----------

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
};

export function Button({ label, onPress, variant = "primary", disabled, loading, small }: ButtonProps) {
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        variant === "primary" && styles.buttonPrimary,
        variant === "secondary" && styles.buttonSecondary,
        variant === "danger" && styles.buttonDanger,
        pressed && !inactive && styles.buttonPressed,
        inactive && styles.buttonDisabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? colors.white : colors.ink} />
      ) : (
        <Text
          style={[
            styles.buttonText,
            small && styles.buttonTextSmall,
            variant === "primary" && { color: colors.white },
            variant === "danger" && { color: colors.danger },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export function Chip({ label, selected = false, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.cardPressed]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

// ---------- Small labels ----------

type PillTone = "neutral" | "aqua" | "success" | "danger";

const PILL_TONES: Record<PillTone, { bg: string; fg: string }> = {
  neutral: { bg: colors.aquaSoft, fg: colors.inkSoft },
  aqua: { bg: colors.aqua, fg: colors.ink },
  success: { bg: colors.successSoft, fg: colors.success },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
};

export function Pill({ label, tone = "neutral", dotColor }: { label: string; tone?: PillTone; dotColor?: string }) {
  const t = PILL_TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      <Text style={[styles.pillText, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

export function Dot({ color, size = 10 }: { color: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}

// ---------- States ----------

export function ErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.error} accessibilityRole="alert">
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? <Button label="Try again" onPress={onRetry} variant="secondary" small /> : null}
    </View>
  );
}

export function EmptyState({ title, message }: { title: string; message?: string }) {
  return (
    <View style={styles.empty}>
      <Checker pattern={["x.x", ".x.", "x.x"]} size={10} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyMessage}>{message}</Text> : null}
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.ink} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  scrollContent: { paddingBottom: space.xxl * 2 },
  column: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    paddingHorizontal: space.lg + 4,
    gap: space.xl,
  },

  header: { paddingTop: space.lg, paddingBottom: space.xs, gap: space.sm },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 44 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: space.md },
  headerTitle: { ...fonts.display },
  headerSubtitle: { ...fonts.body, color: colors.inkSoft },

  sectionHeader: { flexDirection: "row", alignItems: "center", gap: space.sm, marginBottom: space.md },
  sectionMark: { width: 10, height: 10, backgroundColor: colors.ink },
  sectionTitle: { ...fonts.title, flex: 1 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.lg,
  },
  cardEmphasis: { borderWidth: 1.5, borderColor: colors.lineStrong },
  cardPressed: { opacity: 0.85 },

  button: {
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space.lg,
  },
  buttonSmall: { minHeight: 36, paddingHorizontal: space.md, alignSelf: "flex-start" },
  buttonPrimary: { backgroundColor: colors.ink },
  buttonSecondary: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.ink },
  buttonDanger: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.danger },
  buttonPressed: { transform: [{ translateY: 1 }], opacity: 0.9 },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { fontSize: 16, fontWeight: "800", color: colors.ink },
  buttonTextSmall: { fontSize: 14 },

  chip: {
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipSelected: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 14, fontWeight: "700", color: colors.ink },
  chipTextSelected: { color: colors.white },

  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: { fontSize: 12, fontWeight: "800" },
  dot: { width: 8, height: 8, borderRadius: 4 },

  error: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: space.lg,
    gap: space.md,
  },
  errorText: { color: colors.danger, fontWeight: "700", fontSize: 15 },

  empty: { alignItems: "center", gap: space.sm, paddingVertical: space.xxl },
  emptyTitle: { ...fonts.title, fontSize: 18, marginTop: space.sm },
  emptyMessage: { ...fonts.small, textAlign: "center", maxWidth: 320 },

  loading: { paddingVertical: space.xxl, alignItems: "center" },
});
