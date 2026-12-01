import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from "react-native";

import { Checker, PlusMarks } from "@/shared/ui/Checker";
import { colors, space } from "@/shared/ui/theme";

// The Campus Connect wordmark shown at the top of every login/sign-up screen.
function Brand() {
  return (
    <View style={styles.brand}>
      <Checker pattern={["x.x", ".x.", "x.x"]} size={8} color={colors.ink} />
      <Text style={styles.brandText}>Campus Connect</Text>
      <PlusMarks />
    </View>
  );
}

type EntranceProps = {
  children: React.ReactNode;
  // Pass the error message here: the screen shakes when it changes to a new one.
  shake?: string | null;
};

// Slides and fades its content in when the screen opens, and shakes on errors.
// If the phone has "Reduce Motion" turned on, it skips the movement.
export function Entrance({ children, shake }: EntranceProps) {
  const [progress] = useState(() => new Animated.Value(0));
  const [shakeX] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      setReduceMotion(reduce);
      if (reduce) {
        progress.setValue(1);
        return;
      }
      Animated.timing(progress, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });
  }, [progress]);

  useEffect(() => {
    if (!shake || reduceMotion) return;
    const step = (toValue: number) =>
      Animated.timing(shakeX, { toValue, duration: 55, useNativeDriver: true });
    Animated.sequence([step(10), step(-10), step(7), step(-7), step(0)]).start();
  }, [shake, reduceMotion, shakeX]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [24, 0],
            }),
          },
          { translateX: shakeX },
        ],
      }}
    >
      <Brand />
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: "row", alignItems: "center", gap: space.md, marginBottom: space.xxl },
  brandText: { flex: 1, fontSize: 18, fontWeight: "900", letterSpacing: -0.3, color: colors.ink },
});
