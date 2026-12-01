import { Pill } from "@/shared/ui/components";
import { colors } from "@/shared/ui/theme";
import { BUSYNESS_LABELS, type BusynessLevel } from "@/shared/utils/busyness";

export const BUSYNESS_DOT: Record<BusynessLevel, string> = {
  quiet: colors.quiet,
  moderate: colors.moderate,
  busy: colors.busy,
  full: colors.full,
};

type BusynessBadgeProps = {
  // null = no recent reports
  level: BusynessLevel | null;
};

export function BusynessBadge({ level }: BusynessBadgeProps) {
  if (!level) return <Pill label="No reports" dotColor={colors.unknown} />;
  return <Pill label={BUSYNESS_LABELS[level]} dotColor={BUSYNESS_DOT[level]} />;
}
