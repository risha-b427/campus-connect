import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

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

  return (
    <View style={styles.screen}>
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
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.heading}>
            <Text style={styles.title}>Find a Study Spot</Text>

            {!loading && !error ? (
              <Text style={styles.subtitle}>
                {visibleSpots.length === spots.length
                  ? `Explore ${spots.length} places to study around campus.`
                  : `Showing ${visibleSpots.length} of ${spots.length} places.`}
              </Text>
            ) : null}

            <View style={styles.mapBox}>
              <StudySpotsMap spots={visibleSpots} onSelect={setSelected} />
            </View>
            <BusynessLegend />

            {!loading && !error ? (
              <SpotFilters value={filters} onChange={setFilters} />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={styles.loading} />
          ) : error ? (
            <View style={styles.messageBox}>
              <Text style={styles.errorText}>Couldn&apos;t load study spots: {error}</Text>
              <Pressable
                onPress={reload}
                accessibilityRole="button"
                style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.messageBox}>
              <Text style={styles.messageText}>
                {spots.length === 0 ? "No study spots found." : "No spots match these filters."}
              </Text>
            </View>
          )
        }
      />
      <SpotDetailsModal spot={selected} onClose={() => setSelected(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F4F6FA",
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  heading: {
    marginBottom: 20,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#172033",
  },
  subtitle: {
    fontSize: 15,
    color: "#475569",
  },
  mapBox: {
    height: 300,
    borderRadius: 16,
    overflow: "hidden",
  },
  loading: {
    marginTop: 40,
  },
  messageBox: {
    alignItems: "center",
    gap: 12,
    marginTop: 40,
  },
  messageText: {
    fontSize: 15,
    color: "#475569",
  },
  errorText: {
    fontSize: 15,
    color: "#B91C1C",
    textAlign: "center",
  },
  retryButton: {
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: "#172033",
  },
  retryButtonPressed: {
    opacity: 0.8,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
