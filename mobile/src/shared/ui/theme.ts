// One place for the app's look. Colors come from the Campus Connect slides:
// deep navy type on pale aqua, with aqua blocks and a little checkerboard.
// Use these instead of hard-coding hex values in screens.

export const colors = {
  // Text and the main brand color
  ink: "#1B2A41",
  inkSoft: "#3D4E66",
  muted: "#6A7B91",
  // Backgrounds
  page: "#EAF6FA",
  surface: "#FFFFFF",
  aqua: "#C3E5EE",
  aquaSoft: "#DDF0F5",
  // Lines
  line: "#C9DDE4",
  lineStrong: "#1B2A41",
  // Status
  success: "#2E8B60",
  successSoft: "#DDF3E8",
  danger: "#C2413A",
  dangerSoft: "#FBE4E2",
  // Busyness (quiet → full)
  quiet: "#2E8B60",
  moderate: "#D99A1E",
  busy: "#DD6532",
  full: "#B8322E",
  unknown: "#8796A8",
  white: "#FFFFFF",
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const fonts = {
  // Big, heavy, tight headings like the slide titles.
  display: { fontSize: 34, fontWeight: "900", letterSpacing: -0.8, color: colors.ink },
  title: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3, color: colors.ink },
  label: { fontSize: 12, fontWeight: "800", letterSpacing: 1.2, textTransform: "uppercase", color: colors.inkSoft },
  body: { fontSize: 15, lineHeight: 21, color: colors.ink },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
} as const;

// Content never gets wider than this on a computer screen.
export const MAX_CONTENT_WIDTH = 760;
