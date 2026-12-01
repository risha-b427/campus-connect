import { StyleSheet, Text, View } from "react-native";

import { BusynessBadge } from "@/shared/components/BusynessBadge";
import { Card, Pill } from "@/shared/ui/components";
import { colors, fonts, space } from "@/shared/ui/theme";
import { getBusynessLevel } from "@/shared/utils/busyness";
import { formatMiles } from "@/shared/utils/distance";
import type { Spot } from "../api";
import { getNoiseLevel } from "../noise";

type StudySpotCardProps = {
  spot: Spot;
  // Shown as "0.3 mi away" when given.
  distanceMiles?: number;
};

function peopleHereText(count: number): string {
  if (count === 0) return "No one here now";
  if (count === 1) return "1 person here now";
  return `${count} people here now`;
}

export default function StudySpotCard({ spot, distanceMiles }: StudySpotCardProps) {
  const occupancy = spot.busyness?.occupancy;
  const level = occupancy == null ? null : getBusynessLevel(occupancy);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.name}>{spot.name}</Text>
        <Pill label={spot.spotType} tone="aqua" />
      </View>

      <Text style={styles.building}>
        {spot.building}
        {distanceMiles !== undefined ? ` · ${formatMiles(distanceMiles)} away` : ""}
      </Text>

      {spot.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {spot.description}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <BusynessBadge level={level} />
        <Text style={styles.meta}>
          Noise: {getNoiseLevel(spot)} · {peopleHereText(spot.activeCheckInCount)}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm },
  header: { flexDirection: "row", alignItems: "flex-start", gap: space.md },
  name: { ...fonts.title, fontSize: 18, flex: 1 },
  building: { ...fonts.small, color: colors.inkSoft },
  description: { ...fonts.small },
  footer: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: space.sm, marginTop: space.xs },
  meta: { fontSize: 13, fontWeight: "700", color: colors.ink },
});
