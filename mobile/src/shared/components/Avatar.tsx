import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/shared/ui/theme";

// Placeholder profile picture: a rounded square with the person's initials.
// Swap in a real photo once users have profile pictures.
const COLORS = [colors.ink, "#2D6A86", "#3E8E9E", "#5B6FA8", "#B5654A", "#7A5C99"];

// The same name always gets the same colour.
function colorForName(name: string) {
  let hash = 0;
  for (const char of name) {
    hash = (hash + char.charCodeAt(0)) % COLORS.length;
  }
  return COLORS[hash];
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

type AvatarProps = {
  name: string;
  size?: number;
};

export function Avatar({ name, size = 64 }: AvatarProps) {
  return (
    <View
      style={[
        styles.box,
        { width: size, height: size, borderRadius: size * 0.3, backgroundColor: colorForName(name) },
      ]}
    >
      <Text style={[styles.initial, { fontSize: size * 0.38 }]}>{initials(name) || "?"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center" },
  initial: { color: colors.white, fontWeight: "800" },
});
