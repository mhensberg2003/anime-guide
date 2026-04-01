import { useState, useMemo } from 'react';
import {
  calculateAllPaces,
  calculateCustomPace,
  type BingePaceResult,
} from '../lib/binge-calculator';
import { formatDuration, formatDurationLong, formatDate, formatRelative, formatHoursPerDay } from '../lib/time-formatter';
import { PACE_PRESETS, MIN_EPISODES_PER_DAY, MAX_EPISODES_PER_DAY } from '../lib/pace-presets';
import PaceSelector from './PaceSelector';
import TimelineChart from './TimelineChart';

interface BingeCalculatorProps {
  readonly totalRuntimeMinutes: number;
  readonly totalEpisodes: number;
  readonly averageEpisodeMinutes: number;
  readonly animeName: string;
}

export default function BingeCalculator({
  totalRuntimeMinutes,
  totalEpisodes,
  averageEpisodeMinutes,
  animeName,
}: BingeCalculatorProps) {
  const [selectedPaceId, setSelectedPaceId] = useState<string>('moderate');
  const [customEpisodesPerDay, setCustomEpisodesPerDay] = useState(3);

  const today = useMemo(() => new Date(), []);

  const allPaceResults = useMemo(
    () => calculateAllPaces(totalRuntimeMinutes, totalEpisodes, today),
    [totalRuntimeMinutes, totalEpisodes, today],
  );

  const isCustom = selectedPaceId === 'custom';

  const activePace: BingePaceResult = useMemo(() => {
    if (isCustom) {
      return calculateCustomPace(totalRuntimeMinutes, totalEpisodes, customEpisodesPerDay, today);
    }
    return allPaceResults.find((r) => r.preset.id === selectedPaceId) ?? allPaceResults[0];
  }, [selectedPaceId, isCustom, customEpisodesPerDay, totalRuntimeMinutes, totalEpisodes, today, allPaceResults]);

  const handlePaceSelect = (paceId: string) => {
    setSelectedPaceId(paceId);
    const preset = PACE_PRESETS.find((p) => p.id === paceId);
    if (preset) {
      setCustomEpisodesPerDay(preset.episodesPerDay);
    }
  };

  const handleSliderChange = (value: number) => {
    setCustomEpisodesPerDay(value);
    // Check if it matches a preset
    const matchingPreset = PACE_PRESETS.find((p) => p.episodesPerDay === value);
    setSelectedPaceId(matchingPreset ? matchingPreset.id : 'custom');
  };

  return (
    <div className="space-y-8">
      {/* Total runtime banner */}
      <div className="glass-card p-6 text-center">
        <p className="text-text-muted text-sm mb-1">Total Watch Time</p>
        <p className="text-3xl font-bold text-text-primary">
          {formatDurationLong(totalRuntimeMinutes)}
        </p>
        <p className="text-text-muted text-sm mt-1">
          {totalEpisodes} episodes &middot; ~{averageEpisodeMinutes} min each
        </p>
      </div>

      {/* Pace selector */}
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Choose Your Pace</h3>
        <PaceSelector
          selectedId={selectedPaceId}
          onSelect={handlePaceSelect}
          customValue={customEpisodesPerDay}
          onCustomChange={handleSliderChange}
        />
      </div>

      {/* Active pace result */}
      <div className="glass-card p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-text-muted text-sm mb-1">Watch Time Per Day</p>
            <p className="text-2xl font-bold" style={{ color: activePace.preset.color }}>
              {formatHoursPerDay(activePace.hoursPerDay)}
            </p>
            <p className="text-text-muted text-xs mt-1">
              {activePace.preset.episodesPerDay} ep/day
            </p>
          </div>
          <div className="text-center">
            <p className="text-text-muted text-sm mb-1">Days to Finish</p>
            <p className="text-2xl font-bold text-text-primary">
              {activePace.totalDaysFormatted}
            </p>
          </div>
          <div className="text-center">
            <p className="text-text-muted text-sm mb-1">Finish Date</p>
            <p className="text-2xl font-bold text-text-primary">
              {formatDate(activePace.finishDate)}
            </p>
            <p className="text-text-muted text-xs mt-1">
              {formatRelative(activePace.finishDate, today)}
            </p>
          </div>
        </div>
      </div>

      {/* Timeline comparison */}
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Pace Comparison</h3>
        <TimelineChart
          paceResults={allPaceResults}
          selectedPaceId={selectedPaceId}
          customPace={isCustom ? activePace : undefined}
        />
      </div>
    </div>
  );
}
