import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";

import { Button, Pill } from "@/shared/ui/components";
import { colors, fonts, radius, space } from "@/shared/ui/theme";
import { spotStatus, type SpotDetails } from "../utils/spotPresentation";

export function SpotDetailsModal({ spot, onClose }: { spot: SpotDetails | null; onClose: () => void }) {
  if (!spot) return null;
  const status = spotStatus(spot);
  const rows = [
    ["Building", spot.building],
    ["Type", spot.spotType],
    ["Open hours", spot.hours ?? "Not provided"],
    ["Cost", spot.isFree == null ? "Not provided" : spot.isFree ? "Free" : "Paid"],
    ["Checked in now", String(spot.activeCheckInCount)],
    [
      "Reported crowding",
      spot.busyness.occupancy == null ? "No recent reports" : `${Math.round(spot.busyness.occupancy * 100)}%`,
    ],
    ["Noise", spot.averageNoise == null ? "No recent reports" : `${spot.averageNoise}/10`],
    ["Rating", spot.averageRating == null ? "No ratings yet" : `${spot.averageRating}/5 (${spot.ratingCount})`],
  ];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text style={fonts.label}>{spot.spotType}</Text>
            <Text style={styles.title} accessibilityRole="header">
              {spot.name}
            </Text>
            <Pill label={status.label} dotColor={status.color} />
          </View>
          <ScrollView contentContainerStyle={styles.body}>
            {spot.description ? <Text style={styles.description}>{spot.description}</Text> : null}
            <View style={styles.table}>
              {rows.map(([label, value], i) => (
                <View style={[styles.row, i > 0 && styles.rowDivider]} key={label}>
                  <Text style={styles.label}>{label}</Text>
                  <Text style={styles.value}>{value}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.note}>
              Check-ins count people who haven&apos;t checked out. Busyness and noise use reports from the last 3 hours.
            </Text>
            <Button label="Close" variant="secondary" onPress={onClose} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(27,42,65,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: space.xl,
  },
  dialog: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "90%",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    overflow: "hidden",
  },
  header: { backgroundColor: colors.aquaSoft, padding: space.xl, gap: space.sm },
  title: { ...fonts.title, fontSize: 24 },
  body: { padding: space.xl, gap: space.lg },
  description: { ...fonts.body, color: colors.inkSoft },
  table: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.md },
  row: { flexDirection: "row", gap: space.lg, paddingVertical: 10 },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.aquaSoft },
  label: { width: 130, fontSize: 14, color: colors.muted },
  value: { flex: 1, fontSize: 14, fontWeight: "700", color: colors.ink },
  note: { ...fonts.small, fontSize: 12 },
});
