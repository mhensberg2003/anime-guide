import { PACE_PRESETS, MIN_EPISODES_PER_DAY, MAX_EPISODES_PER_DAY } from '../lib/pace-presets';

interface PaceSelectorProps {
  readonly selectedId: string;
  readonly onSelect: (id: string) => void;
  readonly customValue: number;
  readonly onCustomChange: (value: number) => void;
}

export default function PaceSelector({
  selectedId,
  onSelect,
  customValue,
  onCustomChange,
}: PaceSelectorProps) {
  return (
    <div className="space-y-4">
      {/* Preset buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {PACE_PRESETS.map((preset) => {
          const isActive = selectedId === preset.id;
          return (
            <button
              key={preset.id}
              onClick={() => onSelect(preset.id)}
              className="relative px-3 py-3 rounded-lg border text-sm font-medium transition-all text-left"
              style={{
                borderColor: isActive ? preset.color : 'var(--color-border)',
                backgroundColor: isActive ? `${preset.color}15` : 'var(--color-bg-secondary)',
                color: isActive ? preset.color : 'var(--color-text-secondary)',
              }}
            >
              <span className="block font-semibold">{preset.name}</span>
              <span className="block text-xs opacity-70 mt-0.5">
                {preset.episodesPerDay} ep/day
              </span>
            </button>
          );
        })}
      </div>

      {/* Custom slider */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="pace-slider" className="text-sm text-text-secondary">
            Custom pace
          </label>
          <span className="text-sm font-semibold text-accent tabular-nums">
            {customValue} ep/day
          </span>
        </div>
        <input
          id="pace-slider"
          type="range"
          min={MIN_EPISODES_PER_DAY}
          max={MAX_EPISODES_PER_DAY}
          value={customValue}
          onChange={(e) => onCustomChange(parseInt(e.target.value, 10))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, var(--color-accent) 0%, var(--color-accent) ${
              ((customValue - MIN_EPISODES_PER_DAY) / (MAX_EPISODES_PER_DAY - MIN_EPISODES_PER_DAY)) * 100
            }%, var(--color-border) ${
              ((customValue - MIN_EPISODES_PER_DAY) / (MAX_EPISODES_PER_DAY - MIN_EPISODES_PER_DAY)) * 100
            }%, var(--color-border) 100%)`,
          }}
        />
        <div className="flex justify-between text-xs text-text-muted mt-1">
          <span>{MIN_EPISODES_PER_DAY}</span>
          <span>{MAX_EPISODES_PER_DAY}</span>
        </div>
      </div>
    </div>
  );
}
