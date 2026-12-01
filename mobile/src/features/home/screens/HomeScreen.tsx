import { router } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/features/auth/AuthProvider";
import { useCheckIns } from "@/features/check/context/CheckInContext";
import { useFeed } from "@/features/feed/useFeed";
import { Avatar } from "@/shared/components/Avatar";
import { BUSYNESS_DOT, BusynessBadge } from "@/shared/components/BusynessBadge";
import type { ApiSpot } from "@/shared/lib/api";
import {
  Button,
  Card,
  Dot,
  EmptyState,
  ErrorNotice,
  Loading,
  Screen,
  ScreenHeader,
  SectionHeader,
} from "@/shared/ui/components";
import { colors, fonts, radius, space } from "@/shared/ui/theme";
import { formatPercent, getBusynessLevel } from "@/shared/utils/busyness";
import { timeAgo } from "@/shared/utils/timeAgo";

const LIST_LIMIT = 6;

function HeaderIcon({ name, label, href }: { name: SymbolViewProps["name"]; label: string; href: "/search" | "/notifications" }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.7 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => router.push(href)}
    >
      <SymbolView name={name} size={20} tintColor={colors.ink} />
    </Pressable>
  );
}

// Spots with a recent report first (least busy at the top), then the rest by name.
function sortByCalmest(spots: ApiSpot[]) {
  return [...spots].sort((a, b) => {
    const oa = a.busyness?.occupancy;
    const ob = b.busyness?.occupancy;
    if (oa == null && ob == null) return a.name.localeCompare(b.name);
    if (oa == null) return 1;
    if (ob == null) return -1;
    return oa - ob;
  });
}

function levelOf(spot: ApiSpot) {
  const occupancy = spot.busyness?.occupancy;
  return occupancy == null ? null : getBusynessLevel(occupancy);
}

export function HomeScreen() {
  const { session } = useAuth();
  const { spots, checkIns, myCheckIn, loading, error, refresh } = useCheckIns();
  const feed = useFeed();

  const firstName = session?.user.email?.split("@")[0] ?? "there";
  const studyingNow = checkIns.length;
  const sorted = sortByCalmest(spots);
  // Best pick: the calmest spot with a recent report that isn't full.
  const pick = sorted.find((spot) => {
    const level = levelOf(spot);
    return level !== null && level !== "full";
  });
  const friendsHere = feed.items.filter((item) => item.isActive);
  const mySpot = myCheckIn ? spots.find((s) => s.id === myCheckIn.spotId) : undefined;

  return (
    <Screen>
      <ScreenHeader
        title={`Hi, ${firstName}`}
        subtitle={
          studyingNow > 0
            ? `${studyingNow} ${studyingNow === 1 ? "person is" : "people are"} studying on campus right now.`
            : "Find a good place to study on campus."
        }
        right={
          <>
            <HeaderIcon name={{ ios: "magnifyingglass", android: "search", web: "search" }} label="Search" href="/search" />
            <HeaderIcon
              name={{ ios: "bell", android: "notifications", web: "notifications" }}
              label="Notifications"
              href="/notifications"
            />
          </>
        }
      />

      {error ? <ErrorNotice message={error} onRetry={refresh} /> : null}

      {/* Where you are now, or our best suggestion */}
      {mySpot ? (
        <Card emphasis style={styles.hero}>
          <Text style={styles.heroLabel}>You&apos;re checked in</Text>
          <Text style={styles.heroTitle}>{mySpot.name}</Text>
          <Text style={styles.heroMeta}>{mySpot.building}</Text>
          <Button label="View check-in" variant="secondary" small onPress={() => router.push("/check-in")} />
        </Card>
      ) : pick ? (
        <Card emphasis style={styles.hero}>
          <Text style={styles.heroLabel}>Best bet right now</Text>
          <Text style={styles.heroTitle}>{pick.name}</Text>
          <Text style={styles.heroMeta}>
            {pick.building} · {formatPercent(pick.busyness.occupancy ?? 0)} full
          </Text>
          <View style={styles.heroRow}>
            <BusynessBadge level={levelOf(pick)} />
            <Button label="Check in" small onPress={() => router.push("/check-in")} />
          </View>
        </Card>
      ) : null}

      <View>
        <SectionHeader
          title="Friends studying now"
          right={
            <Pressable onPress={() => router.push("/feed")} accessibilityRole="link" hitSlop={8}>
              <Text style={styles.link}>See feed</Text>
            </Pressable>
          }
        />
        {feed.loading ? (
          <Loading />
        ) : friendsHere.length === 0 ? (
          <Card>
            <Text style={styles.muted}>None of your connections are checked in right now.</Text>
          </Card>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.friendRow}>
            {friendsHere.map((item) => (
              <Card key={item.id} style={styles.friendCard}>
                <Avatar name={item.user.name} size={40} />
                <Text style={styles.friendName} numberOfLines={1}>
                  {item.user.name}
                </Text>
                <Text style={styles.friendSpot} numberOfLines={2}>
                  {item.spot.name}
                </Text>
                <Text style={styles.friendTime}>{timeAgo(new Date(item.checkedInAt))}</Text>
              </Card>
            ))}
          </ScrollView>
        )}
      </View>

      <View>
        <SectionHeader
          title="How busy is it?"
          right={
            <Pressable onPress={() => router.push("/spots")} accessibilityRole="link" hitSlop={8}>
              <Text style={styles.link}>All spots</Text>
            </Pressable>
          }
        />
        {loading && spots.length === 0 ? (
          <Loading />
        ) : spots.length === 0 ? (
          <EmptyState title="No spots yet" />
        ) : (
          <Card style={styles.listCard}>
            {sorted.slice(0, LIST_LIMIT).map((spot, index) => {
              const level = levelOf(spot);
              return (
                <View key={spot.id} style={[styles.row, index > 0 && styles.rowDivider]}>
                  <Dot color={level ? BUSYNESS_DOT[level] : colors.unknown} />
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {spot.name}
                    </Text>
                    <Text style={styles.rowMeta} numberOfLines={1}>
                      {spot.activeCheckInCount > 0
                        ? `${spot.activeCheckInCount} checked in · ${spot.building}`
                        : spot.building}
                    </Text>
                  </View>
                  <Text style={styles.rowPercent}>
                    {spot.busyness?.occupancy == null ? "—" : formatPercent(spot.busyness.occupancy)}
                  </Text>
                </View>
              );
            })}
          </Card>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  hero: { gap: space.xs + 2, backgroundColor: colors.aquaSoft },
  heroLabel: { ...fonts.label },
  heroTitle: { ...fonts.title, fontSize: 24 },
  heroMeta: { ...fonts.small, color: colors.inkSoft, marginBottom: space.sm },
  heroRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  link: { fontSize: 14, fontWeight: "800", color: colors.ink, textDecorationLine: "underline" },
  muted: { ...fonts.small },
  friendRow: { gap: space.md, paddingRight: space.lg },
  friendCard: { width: 150, gap: 6 },
  friendName: { fontSize: 15, fontWeight: "800", color: colors.ink, marginTop: space.xs },
  friendSpot: { ...fonts.small, color: colors.inkSoft },
  friendTime: { fontSize: 12, fontWeight: "700", color: colors.success },
  listCard: { paddingVertical: space.xs },
  row: { flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.aquaSoft },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: "700", color: colors.ink },
  rowMeta: { ...fonts.small, marginTop: 1 },
  rowPercent: { fontSize: 15, fontWeight: "800", color: colors.ink, fontVariant: ["tabular-nums"] },
});
