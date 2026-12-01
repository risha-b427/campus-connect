import { FlatList, StyleSheet, View } from "react-native";

import { useFeed } from "@/features/feed/useFeed";
import { FeedCheckInCard } from "@/shared/components/FeedCheckInCard";
import {
  Button,
  EmptyState,
  ErrorNotice,
  listContentStyle,
  Loading,
  Screen,
  ScreenHeader,
} from "@/shared/ui/components";
import { space } from "@/shared/ui/theme";

export function FeedScreen() {
  const { items, loading, refreshing, error, refresh } = useFeed();
  const hereNow = items.filter((item) => item.isActive).length;

  return (
    <Screen scroll={false}>
      <FlatList
        data={loading ? [] : items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <FeedCheckInCard
            userName={item.user.name}
            spotName={item.spot.name}
            checkedInAt={item.checkedInAt}
            isHereNow={item.isActive}
          />
        )}
        // Pull down to refresh on phones.
        refreshing={refreshing}
        onRefresh={refresh}
        contentContainerStyle={listContentStyle}
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeader
              title="Feed"
              subtitle={
                hereNow > 0
                  ? `${hereNow} of your connections ${hereNow === 1 ? "is" : "are"} studying right now.`
                  : "Check-ins from your connections in the last 7 days."
              }
              right={
                <Button label={refreshing ? "Refreshing…" : "Refresh"} onPress={refresh} variant="secondary" small disabled={refreshing} />
              }
            />
            {error ? <ErrorNotice message={error} onRetry={refresh} /> : null}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <Loading />
          ) : error ? undefined : (
            <EmptyState title="No recent check-ins" message="When your connections check in somewhere, it shows up here." />
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.lg, marginBottom: space.sm },
});
