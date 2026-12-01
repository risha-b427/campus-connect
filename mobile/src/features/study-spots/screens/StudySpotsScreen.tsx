import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";

import type { ApiSpot } from "@/shared/lib/api";
import { BusynessLegend } from "../components/BusynessLegend";
import { SpotDetailsModal } from "../components/SpotDetailsModal";
import SpotFilters from "../components/SpotFilters";
import StudySpotCard from "../components/StudySpotCard";
import { StudySpotsMap } from "../components/StudySpotsMap";
import { filterSpots, NO_FILTERS, type SpotFilterValues } from "../filterSpots";
import { useSpots } from "../hooks/useSpots";
import { FAKE_USER_LOCATION } from "@/shared/data/mockStudySpots";
import { distanceInMiles, sortByDistance } from "@/shared/utils/distance";
import {
  EmptyState,
  ErrorNotice,
  listContentStyle,
  Loading,
  Screen,
  ScreenHeader,
} from "@/shared/ui/components";
import { colors, radius, space } from "@/shared/ui/theme";

// FAKE location (the Main Quad) until we use the phone's GPS with expo-location.
const userLocation = FAKE_USER_LOCATION;

export function StudySpotsScreen() {
  const { spots, loading, error, reload } = useSpots();
  const [filters, setFilters] = useState<SpotFilterValues>(NO_FILTERS);
  // The spot whose details popup is open (tap a pin or a card).
  const [selected, setSelected] = useState<ApiSpot | null>(null);
  const filteredSpots = filterSpots(spots, filters);
  const visibleSpots = filters.nearYou
    ? sortByDistance(filteredSpots, userLocation)
    : filteredSpots;

  const subtitle =
    loading || error
      ? "Find a place to study around campus."
      : visibleSpots.length === spots.length
        ? `${spots.length} places to study around campus.`
        : `Showing ${visibleSpots.length} of ${spots.length} places.`;

  return (
    <Screen scroll={false}>
      <FlatList
        data={loading || error ? [] : visibleSpots}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setSelected(item)}
            accessibilityRole="button"
            accessibilityLabel={`Details for ${item.name}`}
          >
            <StudySpotCard
              spot={item}
              distanceMiles={filters.nearYou ? distanceInMiles(userLocation, item) : undefined}
            />
          </Pressable>
        )}
        contentContainerStyle={listContentStyle}
        ListHeaderComponent={
          <View style={styles.heading}>
            <ScreenHeader title="Study spots" subtitle={subtitle} />
            <View style={styles.mapBox}>
              <StudySpotsMap spots={visibleSpots} onSelect={setSelected} />
            </View>
            <BusynessLegend />
            {error ? <ErrorNotice message={`Couldn't load study spots: ${error}`} onRetry={reload} /> : null}
            {!loading && !error ? <SpotFilters value={filters} onChange={setFilters} /> : null}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <Loading />
          ) : error ? undefined : (
            <EmptyState
              title={spots.length === 0 ? "No study spots found" : "No spots match these filters"}
              message={spots.length === 0 ? undefined : "Try a different type or noise level."}
            />
          )
        }
      />
      <SpotDetailsModal spot={selected} onClose={() => setSelected(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: space.lg,
    marginBottom: space.sm,
  },
  mapBox: {
    height: 300,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    overflow: "hidden",
  },
});
