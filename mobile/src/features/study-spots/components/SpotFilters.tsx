import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Chip } from "@/shared/ui/components";
import { fonts, space } from "@/shared/ui/theme";
import { SPOT_TYPES, type SpotFilterValues } from "../filterSpots";
import { NOISE_LEVELS } from "../noise";

type SpotFiltersProps = {
  value: SpotFilterValues;
  onChange: (value: SpotFilterValues) => void;
};

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {children}
      </ScrollView>
    </View>
  );
}

// Type and noise filters for the study spots list. This only shows the
// choices; the screen keeps the selected values and does the filtering.
export default function SpotFilters({ value, onChange }: SpotFiltersProps) {
  return (
    <View style={styles.container}>
      <FilterRow label="Type">
        <Chip label="All" selected={value.type === null} onPress={() => onChange({ ...value, type: null })} />
        {SPOT_TYPES.map((type) => (
          <Chip key={type} label={type} selected={value.type === type} onPress={() => onChange({ ...value, type })} />
        ))}
      </FilterRow>

      <FilterRow label="Noise">
        <Chip label="All" selected={value.noise === null} onPress={() => onChange({ ...value, noise: null })} />
        {NOISE_LEVELS.map((noise) => (
          <Chip key={noise} label={noise} selected={value.noise === noise} onPress={() => onChange({ ...value, noise })} />
        ))}
      </FilterRow>

      <FilterRow label="Sort">
        <Chip label="A–Z" selected={!value.nearYou} onPress={() => onChange({ ...value, nearYou: false })} />
        <Chip label="Near you" selected={value.nearYou} onPress={() => onChange({ ...value, nearYou: true })} />
      </FilterRow>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space.md },
  group: { gap: space.sm },
  label: { ...fonts.label },
  row: { flexDirection: "row", gap: space.sm, paddingBottom: 2 },
});
