import type { BingePaceResult } from '../lib/binge-calculator';
import { formatDate, formatRelative } from '../lib/time-formatter';

interface TimelineChartProps {
  readonly paceResults: readonly BingePaceResult[];
  readonly selectedPaceId: string;
  readonly customPace?: BingePaceResult;
}

export default function TimelineChart({ paceResults, selectedPaceId, customPace }: TimelineChartProps) {
  const allResults = customPace ? [...paceResults, customPace] : paceResults;
  const maxDays = Math.max(...allResults.map((r) => r.daysToFinish));

  return (
    <div className="space-y-3">
      {allResults.map((result) => {
        const isSelected = result.preset.id === selectedPaceId;
        const widthPct = maxDays > 0 ? Math.max((result.daysToFinish / maxDays) * 100, 8) : 100;

        return (
          <div
            key={result.preset.id}
            className={`glass-card p-4 transition-all ${
              isSelected ? 'ring-1' : 'opacity-70'
            }`}
            style={{
              borderColor: isSelected ? result.preset.color : undefined,
              ringColor: isSelected ? result.preset.color : undefined,
              ...(isSelected ? { boxShadow: `0 0 0 1px ${result.preset.color}` } : {}),
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: result.preset.color }}
                />
                <span className="text-sm font-medium text-text-primary">
                  {result.preset.name}
                </span>
                <span className="text-xs text-text-muted">
                  {result.preset.episodesPerDay} ep/day
                </span>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-text-primary">
                  {result.totalDaysFormatted}
                </span>
                <span className="text-xs text-text-muted ml-2">
                  {formatRelative(result.finishDate)}
                </span>
              </div>
            </div>

            {/* Bar */}
            <div className="h-2 rounded-full bg-bg-tertiary overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: result.preset.color,
                  opacity: isSelected ? 1 : 0.6,
                }}
              />
            </div>

            {isSelected && (
              <div className="flex items-center justify-between mt-2 text-xs text-text-muted">
                <span>{result.hoursPerDay}h/day of watching</span>
                <span>Done {formatDate(result.finishDate)}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
