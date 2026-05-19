import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getRouteStatuses, RouteStatus } from '@/api/ctaAlerts';
import { colors, spacing } from '@/theme';

export default function AlertsScreen() {
  const [statuses, setStatuses] = useState<RouteStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatuses(await getRouteStatuses());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <FlatList
      data={statuses}
      keyExtractor={(r) => r.routeId}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.accent} />
      }
      ListHeaderComponent={
        error ? <Text style={styles.error}>{error}</Text> : null
      }
      ListEmptyComponent={
        !loading && !error ? (
          <Text style={styles.empty}>No alerts available.</Text>
        ) : null
      }
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View
            style={[styles.swatch, { backgroundColor: `#${item.routeColorCode}` }]}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.routeName}</Text>
            <Text
              style={[
                styles.status,
                statusColor(item.routeStatus) && {
                  color: statusColor(item.routeStatus)!,
                },
              ]}
            >
              {item.routeStatus}
            </Text>
          </View>
        </View>
      )}
    />
  );
}

function statusColor(status: string): string | null {
  const s = status.toLowerCase();
  if (s.includes('normal')) return colors.success;
  if (s.includes('planned')) return colors.warning;
  if (s.includes('significant') || s.includes('major')) return colors.danger;
  return null;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  swatch: { width: 12, height: 36, borderRadius: 3, marginRight: spacing.md },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  status: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  empty: { color: colors.textDim, padding: spacing.xl, textAlign: 'center' },
  error: { color: colors.danger, padding: spacing.lg, textAlign: 'center' },
});
