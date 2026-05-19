import { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Link, useFocusEffect, useRouter } from 'expo-router';
import { Favorite } from '@/types';
import { listFavorites, removeFavorite } from '@/db/favorites';
import { colors, spacing } from '@/theme';

export default function FavoritesScreen() {
  const router = useRouter();
  const [favs, setFavs] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setFavs(await listFavorites());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  if (favs.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>No favorites yet</Text>
        <Text style={styles.emptyBody}>
          Search for a station and tap the star to pin it here for quick access.
        </Text>
        <Link href="/search" asChild>
          <Pressable style={styles.cta}>
            <Text style={styles.ctaLabel}>Find a station</Text>
          </Pressable>
        </Link>
      </View>
    );
  }

  return (
    <FlatList
      data={favs}
      keyExtractor={(f) => f.id}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.accent} />
      }
      renderItem={({ item }) => (
        <Pressable
          style={styles.row}
          onPress={() => router.push(`/stop/${item.stationId}`)}
          onLongPress={async () => {
            await removeFavorite(item.id);
            reload();
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.sub}>
              {item.agency === 'cta-train' ? 'CTA Train' : item.agency}
              {item.routeFilter ? ` · ${item.routeFilter}` : ''}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  emptyBody: {
    color: colors.textDim,
    fontSize: 15,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  cta: {
    marginTop: spacing.lg,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 999,
  },
  ctaLabel: { color: '#0B1220', fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  sub: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  chevron: { color: colors.textDim, fontSize: 24 },
});
