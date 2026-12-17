import { useLocale } from "@calcom/lib/hooks/useLocale";
import { useId } from "react";

export const getDurationTagKey = (mins: number) => {
  if (mins <= 15) return "duration_slider_tag_quick_hello";
  if (mins <= 30) return "duration_slider_tag_real_conversation";
  if (mins <= 55) return "duration_slider_tag_working_session";
  return "duration_slider_tag_deep_dive";
};

// The slider moves by index so it can only ever land on a length the event type allows;
// the booking service rejects any length outside metadata.multipleDuration.
export const getNearestDurationIndex = (durations: number[], value: number) => {
  let nearestIndex = 0;
  for (let i = 1; i < durations.length; i++) {
    if (Math.abs(durations[i] - value) < Math.abs(durations[nearestIndex] - value)) nearestIndex = i;
  }
  return nearestIndex;
};

export const DurationSlider = ({
  durations,
  selectedDuration,
  onChange,
  formatDuration,
  disabled,
}: {
  durations: number[];
  selectedDuration: number;
  onChange: (duration: number) => void;
  formatDuration: (mins: number) => string | null;
  disabled?: boolean;
}) => {
  const { t } = useLocale();
  const inputId = useId();
  const sorted = [...durations].sort((a, b) => a - b);
  const index = getNearestDurationIndex(sorted, selectedDuration);
  const current = sorted[index];
  const lastIndex = sorted.length - 1;
  const filledPercent = lastIndex === 0 ? 100 : (index / lastIndex) * 100;

  return (
    <div
      className="border-default bg-default mr-5 w-full rounded-md border p-3"
      data-testid="duration-slider">
      <label htmlFor={inputId} className="text-subtle mb-2 block text-sm">
        {t("duration_slider_label")}
      </label>
      <div className="mb-3 flex items-baseline gap-2">
        <span className="text-emphasis text-2xl font-semibold leading-none">{formatDuration(current)}</span>
        <span className="text-subtle text-sm">{t(getDurationTagKey(current))}</span>
      </div>
      <input
        id={inputId}
        type="range"
        min={0}
        max={lastIndex}
        step={1}
        value={index}
        disabled={disabled}
        aria-valuetext={formatDuration(current) ?? undefined}
        onChange={(e) => onChange(sorted[Number(e.target.value)])}
        className="h-2 appearance-auto rounded-full accent-[var(--cal-brand)] w-full cursor-pointer disabled:cursor-not-allowed"
        style={{
          background: `linear-gradient(to right, var(--cal-brand) ${filledPercent}%, var(--cal-bg-emphasis) ${filledPercent}%)`,
        }}
      />
      <div className="text-subtle mt-1 flex justify-between text-xs">
        <span>{formatDuration(sorted[0])}</span>
        <span>{formatDuration(sorted[lastIndex])}</span>
      </div>
    </div>
  );
};
