import { useState, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/features/auth/AuthProvider";
import { useCheckIns } from "@/features/check/context/CheckInContext";
import { useFeed } from "@/features/feed/useFeed";
import { Avatar } from "@/shared/components/Avatar";
import { Button, Card, Dot, Pill, Screen, ScreenHeader, SectionHeader } from "@/shared/ui/components";
import { colors, fonts, radius, space } from "@/shared/ui/theme";
import { supabase } from "@/shared/lib/supabase";
import { mockStudySpots } from "@/shared/data/mockStudySpots";
import { mockCheckIns } from "@/shared/data/mockCheckIns";
import type { CheckIn } from "@/shared/types";

// SAMPLE DATA: check-in history and stats below still come from mockCheckIns
// until the backend has a "my check-ins" endpoint. Name, current check-in and
// connections are real.
const DEMO_USER_ID = "u1";

// Only show the newest few so the list stays short for heavy users.
const RECENT_LIMIT = 5;
const TOP_SPOTS_LIMIT = 3;

type Connection = {
  id: string;
  name: string;
  // Where they are checked in right now, if anywhere.
  studyingAt: string | null;
};

type SpotStats = {
  spotId: string;
  visits: number;
  minutes: number;
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getSpot(spotId: string) {
  return mockStudySpots.find((spot) => spot.id === spotId);
}

function getSpotName(spotId: string): string {
  return getSpot(spotId)?.name ?? "Unknown spot";
}

// A check-in with no endedAt is still going, so count it up to now.
function getMinutes(checkIn: CheckIn, now: number): number {
  const start = new Date(checkIn.startedAt).getTime();
  const end = checkIn.endedAt ? new Date(checkIn.endedAt).getTime() : now;
  return Math.max(0, Math.round((end - start) / 60_000));
}

function sortNewestFirst(checkIns: CheckIn[]): CheckIn[] {
  return [...checkIns].sort(
    (a, b) =>
      new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
  );
}

// Groups check-ins by spot, then ranks spots by visits. On a tie, the spot
// with more time spent there wins.
function getTopSpots(checkIns: CheckIn[], now: number): SpotStats[] {
  const statsBySpot = checkIns.reduce<Record<string, SpotStats>>(
    (stats, checkIn) => {
      const current = stats[checkIn.spotId] ?? {
        spotId: checkIn.spotId,
        visits: 0,
        minutes: 0,
      };
      stats[checkIn.spotId] = {
        ...current,
        visits: current.visits + 1,
        minutes: current.minutes + getMinutes(checkIn, now),
      };
      return stats;
    },
    {},
  );

  return Object.values(statsBySpot).sort(
    (a, b) => b.visits - a.visits || b.minutes - a.minutes,
  );
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const period = hours < 12 ? "AM" : "PM";

  return `${MONTHS[date.getMonth()]} ${date.getDate()} · ${hours % 12 || 12}:${minutes} ${period}`;
}

function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

function pluralize(count: number, word: string): string {
  return `${count} ${count === 1 ? word : `${word}s`}`;
}

type SectionProps = {
  title: string;
  children: ReactNode;
};

function Section({ title, children }: SectionProps) {
  return (
    <View>
      <SectionHeader title={title} />
      <View style={styles.section}>{children}</View>
    </View>
  );
}

type StatTileProps = {
  label: string;
  value: string;
};

function StatTile({ label, value }: StatTileProps) {
  return (
    <Card style={styles.statTile}>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  );
}

type TopSpotRowProps = {
  rank: number;
  stats: SpotStats;
};

function TopSpotRow({ rank, stats }: TopSpotRowProps) {
  const spot = getSpot(stats.spotId);

  return (
    <Card style={styles.row}>
      <View style={styles.rank}>
        <Text style={styles.rankText}>{rank}</Text>
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {spot?.area ?? spot?.name ?? "Unknown spot"}
        </Text>
        {spot?.area ? (
          <Text style={styles.rowSubtitle} numberOfLines={1}>
            {spot.name}
          </Text>
        ) : null}
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.rowRightValue}>
          {pluralize(stats.visits, "visit")}
        </Text>
        <Text style={styles.rowSubtitle}>{formatDuration(stats.minutes)}</Text>
      </View>
    </Card>
  );
}

type CheckInRowProps = {
  checkIn: CheckIn;
  now: number;
};

function CheckInRow({ checkIn, now }: CheckInRowProps) {
  const isActive = !checkIn.endedAt;

  return (
    <Card style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {getSpotName(checkIn.spotId)}
        </Text>
        <Text style={styles.rowSubtitle}>
          {formatTimestamp(checkIn.startedAt)}
        </Text>
        {checkIn.note ? (
          <Text style={styles.note} numberOfLines={2}>
            {checkIn.note}
          </Text>
        ) : null}
      </View>
      <Pill
        label={isActive ? "Here now" : formatDuration(getMinutes(checkIn, now))}
        tone={isActive ? "success" : "neutral"}
      />
    </Card>
  );
}

type ConnectionRowProps = {
  connection: Connection;
};

function ConnectionRow({ connection }: ConnectionRowProps) {
  return (
    <Card style={styles.row}>
      <Avatar name={connection.name} size={40} />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {connection.name}
        </Text>
        <Text style={styles.rowSubtitle} numberOfLines={1}>
          {connection.studyingAt ? `Studying at ${connection.studyingAt}` : "Not checked in"}
        </Text>
      </View>
      {connection.studyingAt ? <Dot color={colors.success} /> : null}
    </Card>
  );
}

export function ProfileScreen() {
  const { session } = useAuth();
  const { spots, myCheckIn } = useCheckIns();
  const feed = useFeed();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    const { error } = await supabase.auth.signOut();
    // On success the app notices the log out and sends you back to the login
    // screen. If it failed, let the user try again.
    if (error) setLoggingOut(false);
  };

  // Read the clock once so "Here now" times stay steady between re-renders.
  const [now] = useState(() => Date.now());

  const email = session?.user.email ?? "";
  const displayName = email.split("@")[0] || "You";
  const currentSpot = myCheckIn ? spots.find((s) => s.id === myCheckIn.spotId)?.name : undefined;

  // Real connections: everyone who shows up in the feed, newest first.
  const connections: Connection[] = [];
  for (const item of feed.items) {
    if (connections.some((c) => c.id === item.user.id)) continue;
    connections.push({ id: item.user.id, name: item.user.name, studyingAt: item.isActive ? item.spot.name : null });
  }

  const myCheckIns = sortNewestFirst(
    mockCheckIns.filter((checkIn) => checkIn.userId === DEMO_USER_ID),
  );
  const recentCheckIns = myCheckIns.slice(0, RECENT_LIMIT);
  const topSpots = getTopSpots(myCheckIns, now);
  const totalMinutes = myCheckIns.reduce(
    (total, checkIn) => total + getMinutes(checkIn, now),
    0,
  );
  const averageMinutes =
    myCheckIns.length > 0 ? Math.round(totalMinutes / myCheckIns.length) : 0;

  return (
    <Screen>
      <ScreenHeader title="Profile" />

      <Card emphasis style={styles.profileCard}>
        <Avatar name={displayName} size={72} />
        <View style={styles.profileText}>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{email}</Text>
          {currentSpot ? (
            <Pill label={`Studying at ${currentSpot}`} tone="success" dotColor={colors.success} />
          ) : (
            <Pill label="Not checked in" />
          )}
        </View>
      </Card>

      <Section title={`My connections${connections.length ? ` (${connections.length})` : ""}`}>
        {connections.length > 0 ? (
          connections.map((connection) => <ConnectionRow key={connection.id} connection={connection} />)
        ) : (
          <Text style={styles.empty}>{feed.loading ? "Loading…" : "No connections yet."}</Text>
        )}
      </Section>

      <Text style={styles.sampleNote}>
        Stats, top spots and history below are sample data until check-in history is connected.
      </Text>
      <View style={styles.statsGrid}>
        <StatTile label="Check-ins" value={String(myCheckIns.length)} />
        <StatTile label="Hours studied" value={formatDuration(totalMinutes)} />
        <StatTile label="Spots visited" value={String(topSpots.length)} />
        <StatTile label="Avg. session" value={formatDuration(averageMinutes)} />
      </View>


      <Section title="Top spots">
        {topSpots.length > 0 ? (
          topSpots
            .slice(0, TOP_SPOTS_LIMIT)
            .map((stats, index) => <TopSpotRow key={stats.spotId} rank={index + 1} stats={stats} />)
        ) : (
          <Text style={styles.empty}>No spots yet.</Text>
        )}
      </Section>

      <Section title="Recent check-ins">
        {recentCheckIns.length > 0 ? (
          recentCheckIns.map((checkIn) => <CheckInRow key={checkIn.id} checkIn={checkIn} now={now} />)
        ) : (
          <Text style={styles.empty}>No check-ins yet.</Text>
        )}
      </Section>

      <Button label="Log out" variant="danger" onPress={handleLogout} loading={loggingOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: { flexDirection: "row", alignItems: "center", gap: space.lg, backgroundColor: colors.aquaSoft },
  profileText: { flex: 1, gap: 4 },
  name: { ...fonts.title, fontSize: 24 },
  email: { ...fonts.small, marginBottom: space.xs },
  sampleNote: { ...fonts.small, fontSize: 12, fontStyle: "italic", marginBottom: -space.md },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: space.md },
  statTile: {
    // two tiles per row, minus half the gap between them
    flexBasis: "47%",
    flexGrow: 1,
  },
  statValue: { fontSize: 28, fontWeight: "900", letterSpacing: -0.5, color: colors.ink },
  statLabel: { ...fonts.label, fontSize: 11, marginTop: 4 },
  section: { gap: space.sm },
  row: { flexDirection: "row", alignItems: "center", gap: space.md },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: "800", color: colors.ink },
  rowSubtitle: { ...fonts.small, marginTop: 2 },
  rowRight: { alignItems: "flex-end" },
  rowRightValue: { fontSize: 14, fontWeight: "800", color: colors.ink },
  note: { ...fonts.small, color: colors.ink, marginTop: 6 },
  rank: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  rankText: { fontSize: 15, fontWeight: "900", color: colors.white },
  empty: { ...fonts.small, textAlign: "center", paddingVertical: space.lg },
});
