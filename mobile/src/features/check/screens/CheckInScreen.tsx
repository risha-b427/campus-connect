import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { useCheckIns } from "@/features/check/context/CheckInContext";
import { BUSYNESS_DOT } from "@/shared/components/BusynessBadge";
import {
  Button,
  Card,
  Dot,
  ErrorNotice,
  Loading,
  Pill,
  Screen,
  ScreenHeader,
  SectionHeader,
} from "@/shared/ui/components";
import { colors, fonts, radius, space } from "@/shared/ui/theme";
import { getBusynessLevel } from "@/shared/utils/busyness";

function peopleLabel(count: number) {
  if (count === 0) return "No one here yet";
  if (count === 1) return "1 person here now";
  return `${count} people here now`;
}

// A row of tappable numbers from 1 to max
function NumberRow({
  label,
  hint,
  max,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  max: number;
  value: number | null;
  onChange: (n: number) => void;
}) {
  return (
    <View style={styles.ratingRow}>
      <View style={styles.ratingHead}>
        <Text style={styles.ratingLabel}>{label}</Text>
        {hint ? <Text style={styles.ratingHint}>{hint}</Text> : null}
      </View>
      <View style={styles.ratingButtons}>
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <Pressable
            key={n}
            style={({ pressed }) => [
              styles.ratingButton,
              value === n && styles.ratingSelected,
              pressed && { opacity: 0.8 },
            ]}
            onPress={() => onChange(n)}
            accessibilityRole="button"
            accessibilityLabel={`${label} ${n}`}
            accessibilityState={{ selected: value === n }}
          >
            <Text style={[styles.ratingText, value === n && styles.ratingTextSelected]}>{n}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function CheckInScreen() {
  const { spots, checkIns, myCheckIn, loading, error, refresh, checkIn, checkOut } =
    useCheckIns();

  // Check-in form
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [busyness, setBusyness] = useState<number | null>(null);
  const [noise, setNoise] = useState<number | null>(null);

  // Checkout form
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [outBusyness, setOutBusyness] = useState<number | null>(null);
  const [outNoise, setOutNoise] = useState<number | null>(null);
  const [overall, setOverall] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);

  const countFor = (spotId: string) =>
    checkIns.filter((c) => c.spotId === spotId).length;

  const spotName = (spotId: string) =>
    spots.find((s) => s.id === spotId)?.name ?? "this spot";

  // Popular right now: most people first, then by name
  const popularSpots = [...spots].sort(
    (a, b) => countFor(b.id) - countFor(a.id) || a.name.localeCompare(b.name),
  );

  async function handleCheckIn() {
    if (!selectedSpotId || !busyness || !noise) return;
    setSaving(true);
    const ok = await checkIn(selectedSpotId, note, busyness, noise);
    setSaving(false);
    if (ok) {
      setSelectedSpotId(null);
      setNote("");
      setBusyness(null);
      setNoise(null);
    }
  }

  function startCheckOut() {
    // Start from the scores given at check-in
    setOutBusyness(myCheckIn?.busyness ?? null);
    setOutNoise(myCheckIn?.noise ?? null);
    setOverall(null);
    setIsCheckingOut(true);
  }

  async function handleSubmitCheckOut() {
    if (!outBusyness || !outNoise) return;
    setSaving(true);
    const ok = await checkOut(outBusyness, outNoise, overall ?? undefined);
    setSaving(false);
    if (ok) setIsCheckingOut(false);
  }

  const errorBox = error ? <ErrorNotice message={error} onRetry={refresh} /> : null;

  const dotFor = (spotId: string) => {
    const occupancy = spots.find((s) => s.id === spotId)?.busyness?.occupancy;
    return occupancy == null ? colors.unknown : BUSYNESS_DOT[getBusynessLevel(occupancy)];
  };

  // First load
  if (loading && spots.length === 0) {
    return (
      <Screen>
        <ScreenHeader title="Check in" />
        <Loading />
      </Screen>
    );
  }

  // View shown after checking in
  if (myCheckIn) {
    const canSubmit = !!outBusyness && !!outNoise && !saving;
    return (
      <Screen>
        <ScreenHeader title="Check in" subtitle="Check out when you leave so the numbers stay accurate." />
        {errorBox}

        <Card emphasis style={styles.hero}>
          <Pill label="Checked in" tone="success" dotColor={colors.success} />
          <Text style={styles.heroTitle}>{spotName(myCheckIn.spotId)}</Text>
          <Text style={styles.heroMeta}>{peopleLabel(countFor(myCheckIn.spotId))}</Text>
          {myCheckIn.note ? <Text style={styles.heroNote}>Working on: {myCheckIn.note}</Text> : null}
        </Card>

        {isCheckingOut ? (
          <Card style={styles.form}>
            <SectionHeader title="Before you go" />
            <NumberRow label="Busyness" hint="1 = empty, 10 = packed" max={10} value={outBusyness} onChange={setOutBusyness} />
            <NumberRow label="Noise" hint="1 = silent, 10 = loud" max={10} value={outNoise} onChange={setOutNoise} />
            <NumberRow label="Rate this spot" hint="optional" max={5} value={overall} onChange={setOverall} />
            <Button
              label={saving ? "Saving..." : "Submit and check out"}
              onPress={handleSubmitCheckOut}
              disabled={!canSubmit}
              loading={saving}
            />
            <Button label="Cancel" variant="secondary" onPress={() => setIsCheckingOut(false)} />
          </Card>
        ) : (
          <Button label="Check out" variant="secondary" onPress={startCheckOut} />
        )}
      </Screen>
    );
  }

  // View shown before checking in
  const canCheckIn = !!selectedSpotId && !!busyness && !!noise && !saving;
  return (
    <Screen>
      <ScreenHeader title="Check in" subtitle="Pick where you're studying and tell others what it's like." />
      {errorBox}

      <View>
        <SectionHeader title="1. Pick a spot" />
        <View style={styles.spotList}>
          {popularSpots.map((spot) => {
            const selected = selectedSpotId === spot.id;
            return (
              <Pressable
                key={spot.id}
                style={({ pressed }) => [styles.spot, selected && styles.spotSelected, pressed && { opacity: 0.85 }]}
                onPress={() => setSelectedSpotId(spot.id)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Dot color={dotFor(spot.id)} />
                <View style={styles.spotText}>
                  <Text style={styles.spotTitle}>{spot.name}</Text>
                  <Text style={styles.count}>{peopleLabel(countFor(spot.id))}</Text>
                </View>
                <View style={[styles.radio, selected && styles.radioOn]} />
              </Pressable>
            );
          })}
        </View>
      </View>

      <Card style={styles.form}>
        <SectionHeader title="2. How is it?" />
        <NumberRow label="How busy is it?" hint="1 = empty, 10 = packed" max={10} value={busyness} onChange={setBusyness} />
        <NumberRow label="How noisy is it?" hint="1 = silent, 10 = loud" max={10} value={noise} onChange={setNoise} />
        <View>
          <Text style={styles.ratingLabel}>What are you working on?</Text>
          <TextInput
            style={styles.input}
            placeholder="Optional, e.g. CS 374 homework"
            placeholderTextColor={colors.muted}
            value={note}
            onChangeText={setNote}
            maxLength={200}
          />
        </View>
      </Card>

      <Button
        label={saving ? "Checking in..." : selectedSpotId ? `Check in at ${spotName(selectedSpotId)}` : "Check in"}
        onPress={handleCheckIn}
        disabled={!canCheckIn}
        loading={saving}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: space.sm, backgroundColor: colors.aquaSoft },
  heroTitle: { ...fonts.title, fontSize: 24 },
  heroMeta: { ...fonts.body, color: colors.inkSoft },
  heroNote: { ...fonts.small, color: colors.inkSoft, fontStyle: "italic" },
  form: { gap: space.lg },
  spotList: { gap: space.sm },
  spot: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.md + 2,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  spotSelected: { borderColor: colors.lineStrong, borderWidth: 1.5, backgroundColor: colors.aquaSoft },
  spotText: { flex: 1 },
  spotTitle: { fontSize: 15, fontWeight: "800", color: colors.ink },
  count: { ...fonts.small, marginTop: 1 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: colors.line },
  radioOn: { borderColor: colors.ink, borderWidth: 5 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: space.md,
    marginTop: space.sm,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.page,
  },
  ratingRow: { gap: space.sm },
  ratingHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: space.sm },
  ratingLabel: { fontSize: 15, fontWeight: "800", color: colors.ink },
  ratingHint: { ...fonts.small, fontSize: 12 },
  ratingButtons: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  ratingButton: {
    width: 38,
    height: 38,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  ratingSelected: { backgroundColor: colors.ink, borderColor: colors.ink },
  ratingText: { fontSize: 15, fontWeight: "700", color: colors.ink },
  ratingTextSelected: { color: colors.white },
});
