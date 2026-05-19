import { StyleSheet, Text, View } from 'react-native';
import { Arrival } from '@/types';
import { colors, lineColors, spacing } from '@/theme';

export function ArrivalRow({ arrival, now }: { arrival: Arrival; now: number }) {
  const minutesAway = Math.max(
    0,
    Math.round((arrival.arrivalTime.getTime() - now) / 60000),
  );
  const lineColor = lineColors[arrival.route] ?? colors.accent;

  const etaLabel = arrival.isApproaching
    ? 'Due'
    : minutesAway === 0
      ? '<1 min'
      : `${minutesAway} min`;

  return (
    <View style={styles.row}>
      <View style={[styles.lineDot, { backgroundColor: lineColor }]} />
      <View style={styles.middle}>
        <Text style={styles.dest} numberOfLines={1}>
          {arrival.destination}
        </Text>
        <Text style={styles.meta}>
          {arrival.routeLabel} Line
          {arrival.runNumber ? ` · Run ${arrival.runNumber}` : ''}
          {arrival.isScheduled ? ' · Scheduled' : ''}
          {arrival.isDelayed ? ' · Delayed' : ''}
        </Text>
      </View>
      <Text
        style={[
          styles.eta,
          arrival.isApproaching && { color: colors.success },
          arrival.isDelayed && { color: colors.warning },
        ]}
      >
        {etaLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  lineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: spacing.md,
  },
  middle: { flex: 1 },
  dest: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  eta: {
    color: colors.text,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
    marginLeft: spacing.md,
  },
});
