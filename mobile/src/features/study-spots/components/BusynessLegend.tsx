import { StyleSheet, Text, View } from "react-native";

import { Dot } from "@/shared/ui/components";
import { colors, fonts, space } from "@/shared/ui/theme";
import { BUSYNESS_LABELS, BUSYNESS_LEVELS, getBusynessRange } from "@/shared/utils/busyness";
import { BUSYNESS_COLORS, UNKNOWN_COLOR } from "../utils/spotPresentation";

export function BusynessLegend() {
  return (
    <View style={styles.container}>
      <View style={styles.items}>
        {BUSYNESS_LEVELS.map((level) => (
          <View key={level} style={styles.item}>
            <Dot color={BUSYNESS_COLORS[level]} />
            <Text style={styles.text}>
              {BUSYNESS_LABELS[level]} <Text style={styles.range}>{getBusynessRange(level)}</Text>
            </Text>
          </View>
        ))}
        <View style={styles.item}>
          <Dot color={UNKNOWN_COLOR} />
          <Text style={styles.text}>No reports</Text>
        </View>
      </View>
      <Text style={styles.note}>Based on check-in reports from the last 3 hours.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space.sm },
  items: { flexDirection: "row", flexWrap: "wrap", columnGap: space.lg, rowGap: space.sm },
  item: { flexDirection: "row", alignItems: "center", gap: 6 },
  text: { fontSize: 13, fontWeight: "700", color: colors.ink },
  range: { fontWeight: "500", color: colors.muted },
  note: { ...fonts.small, fontSize: 12 },
});
