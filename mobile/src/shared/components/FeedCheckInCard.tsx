import { StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/shared/components/Avatar";
import { Card, Pill } from "@/shared/ui/components";
import { colors, fonts, space } from "@/shared/ui/theme";
import { timeAgo } from "@/shared/utils/timeAgo";

const AVATAR_SIZE = 44;

type FeedCheckInCardProps = {
  userName: string;
  spotName: string;
  /** ISO timestamp of when they checked in. */
  checkedInAt: string;
  /** True while they're still checked in. */
  isHereNow: boolean;
  note?: string | null;
};

export function FeedCheckInCard({ userName, spotName, checkedInAt, isHereNow, note }: FeedCheckInCardProps) {
  return (
    <Card style={[styles.card, isHereNow && styles.cardLive]}>
      <Avatar name={userName} size={AVATAR_SIZE} />
      <View style={styles.body}>
        <Text style={styles.message}>
          <Text style={styles.bold}>{userName}</Text>
          {isHereNow ? " is studying at " : " studied at "}
          <Text style={styles.bold}>{spotName}</Text>
        </Text>

        {note ? <Text style={styles.note}>“{note}”</Text> : null}

        <View style={styles.footer}>
          <Text style={styles.time}>{timeAgo(new Date(checkedInAt))}</Text>
          {isHereNow ? <Pill label="Here now" tone="success" dotColor={colors.success} /> : null}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", gap: space.md },
  cardLive: { borderLeftWidth: 4, borderLeftColor: colors.success },
  body: { flex: 1, gap: 6 },
  message: { ...fonts.body },
  bold: { fontWeight: "800" },
  note: { ...fonts.small, color: colors.inkSoft, fontStyle: "italic" },
  footer: { flexDirection: "row", alignItems: "center", gap: space.sm },
  time: { ...fonts.small },
});
