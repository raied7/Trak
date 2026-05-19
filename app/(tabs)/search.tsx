import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CTA_STATIONS, searchStations } from '@/data/ctaStations';
import { lineColors, colors, spacing } from '@/theme';

export default function SearchScreen() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const results = useMemo(() => searchStations(q), [q]);

  return (
    <View style={styles.container}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search stations or lines"
        placeholderTextColor={colors.textDim}
        autoCorrect={false}
        autoCapitalize="none"
        style={styles.input}
      />
      <FlatList
        data={results}
        keyExtractor={(s) => s.mapid}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No matches. Phase 1 ships a curated subset of CTA stations; full
            catalog import is coming.
          </Text>
        }
        ListFooterComponent={
          <Text style={styles.footer}>
            Showing {results.length} of {CTA_STATIONS.length} stations
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => router.push(`/stop/${item.mapid}`)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <View style={styles.lines}>
                {item.lines.map((l) => (
                  <View
                    key={l}
                    style={[
                      styles.pill,
                      { backgroundColor: lineColors[l] ?? colors.surfaceAlt },
                    ]}
                  >
                    <Text style={styles.pillText}>{l}</Text>
                  </View>
                ))}
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  input: {
    margin: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: 12,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  lines: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, gap: 6 },
  pill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  pillText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  chevron: { color: colors.textDim, fontSize: 24 },
  empty: {
    color: colors.textDim,
    padding: spacing.lg,
    textAlign: 'center',
  },
  footer: {
    color: colors.textDim,
    padding: spacing.lg,
    textAlign: 'center',
    fontSize: 12,
  },
});
