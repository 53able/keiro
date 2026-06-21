import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { metricsSummaryRows } from '@/domain/format/format-metrics';
import type { Metrics } from '@/domain/metrics/metrics';

type MetricsSummaryProps = Readonly<{
  metrics: Metrics;
  compact?: boolean;
}>;

/** 指標サマリのラベル付き一覧 */
export const MetricsSummary = ({ metrics, compact = false }: MetricsSummaryProps) => {
  const rows = metricsSummaryRows(metrics).filter(({ label }) =>
    compact ? ['距離', '時間', '平均速度', '平均ペース'].includes(label) : true,
  );

  return (
    <VStack space="sm">
      {rows.map(({ label, value }) => (
        <Box key={label} className="flex-row items-center justify-between">
          <Text className="text-typography-500">{label}</Text>
          <Text className="font-semibold text-typography-900">{value}</Text>
        </Box>
      ))}
    </VStack>
  );
};
