import { StyleSheet, View } from "react-native";

import { colors } from "./theme";

// The checkerboard corner from the slides. Purely decorative.
// Each row is a string: "x" = filled square, "." = empty.
const DEFAULT_PATTERN = ["x.x.x", ".x.x.", "x.x..", ".x..."];

type CheckerProps = {
  pattern?: string[];
  size?: number;
  color?: string;
};

export function Checker({ pattern = DEFAULT_PATTERN, size = 9, color = colors.aqua }: CheckerProps) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none">
      {pattern.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.split("").map((cell, c) => (
            <View
              key={c}
              style={{ width: size, height: size, backgroundColor: cell === "x" ? color : "transparent" }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

// The "+++" mark from the slides.
export function PlusMarks({ color = colors.ink }: { color?: string }) {
  return (
    <View style={styles.plusRow} accessible={false} importantForAccessibility="no-hide-descendants">
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.plus}>
          <View style={[styles.plusH, { backgroundColor: color }]} />
          <View style={[styles.plusV, { backgroundColor: color }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  plusRow: { flexDirection: "row", gap: 3 },
  plus: { width: 10, height: 10, alignItems: "center", justifyContent: "center" },
  plusH: { position: "absolute", width: 10, height: 1.5 },
  plusV: { position: "absolute", width: 1.5, height: 10 },
});
