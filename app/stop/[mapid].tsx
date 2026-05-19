import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Arrival } from '@/types';
import { getArrivalsByStation } from '@/api/cta';
import { findStation } from '@/data/ctaStations';
import { ArrivalRow } from '@/components/ArrivalRow';
import { addFavorite, isFavorite, removeFavorite } from '@/db/favorites';
import { colors, spacing } from '@/theme';

const REFRESH_MS = 20_000;

export default function StopScreen() {
  const { mapid } = useLocalSearchParams<{ mapid: string }>();
  const station = mapid ? findStation(mapid) : undefined;

  const [arrivals, setArrivals] = useState<Arrival[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [starred, setStarred] = useState(false);
  const favoriteId = `cta-train:${mapid}:*`;

  const load = useCallback(async () => {
    if (!mapid) return;
    setError(null);
    try {
      const list = await getArrivalsByStation(mapid, { max: 10 });
      list.sort((a, b) => a.arrivalTime.getTime() - b.arrivalTime.getTime());
      setArrivals(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load arrivals');
    }
  }, [mapid]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
    const interval = setInterval(load, REFRESH_MS);
    const ticker = setInterval(() => setNow(Date.now()), 5_000);
    return () => {
      clearInterval(interval);
      clearInterval(ticker);
    };
  }, [load]);

  useEffect(() => {
    isFavorite(favoriteId).then(setStarred);
  }, [favoriteId]);

  const toggleStar = useCallback(async () => {
    if (!station || !mapid) return;
    if (starred) {
      await removeFavorite(favoriteId);
      setStarred(false);
    } else {
      await addFavorite({
        agency: 'cta-train',
        stationId: mapid,
        name: station.name,
      });
      setStarred(true);
    }
  }, [favoriteId, mapid, starred, station]);

  if (!station) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Unknown stop' }} />
        <Text style={styles.errorText}>
          Station {mapid} not found in the catalog.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen
        options={{
          title: station.name,
          headerRight: () => (
            <Pressable onPress={toggleStar} hitSlop={12}>
              <Text style={[styles.star, starred && { color: colors.warning }]}>
                {starred ? '★' : '☆'}
              </Text>
            </Pressable>
          ),
        }}
      />
      {loading && arrivals.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={arrivals}
          keyExtractor={(a) => a.id}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={async () => {
                setLoading(true);
                await load();
                setLoading(false);
              }}
              tintColor={colors.accent}
            />
          }
          ListHeaderComponent={
            error ? <Text style={styles.errorText}>{error}</Text> : null
          }
          ListEmptyComponent={
            !loading && !error ? (
              <Text style={styles.empty}>No upcoming arrivals.</Text>
            ) : null
          }
          renderItem={({ item }) => <ArrivalRow arrival={item} now={now} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  errorText: {
    color: colors.danger,
    textAlign: 'center',
    padding: spacing.lg,
  },
  empty: {
    color: colors.textDim,
    textAlign: 'center',
    padding: spacing.xl,
  },
  star: {
    color: colors.textDim,
    fontSize: 24,
    paddingHorizontal: spacing.md,
  },
});
