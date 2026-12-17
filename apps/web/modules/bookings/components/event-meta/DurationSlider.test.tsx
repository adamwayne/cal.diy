import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DurationSlider, getDurationTagKey, getNearestDurationIndex } from "./DurationSlider";

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({ t: (key: string) => key }),
}));

const formatDuration = (mins: number) => `${mins}m`;
const durations = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90];

describe("getNearestDurationIndex", () => {
  it("returns the exact index when the value is allowed", () => {
    expect(getNearestDurationIndex(durations, 20)).toBe(2);
  });

  it("snaps a value that is not allowed to the closest allowed length", () => {
    expect(getNearestDurationIndex([15, 30, 60], 40)).toBe(1);
    expect(getNearestDurationIndex([15, 30, 60], 500)).toBe(2);
  });
});

describe("getDurationTagKey", () => {
  it.each([
    [10, "duration_slider_tag_quick_hello"],
    [15, "duration_slider_tag_quick_hello"],
    [30, "duration_slider_tag_real_conversation"],
    [55, "duration_slider_tag_working_session"],
    [60, "duration_slider_tag_deep_dive"],
  ])("tags %i minutes as %s", (mins, key) => {
    expect(getDurationTagKey(mins)).toBe(key);
  });
});

describe("DurationSlider", () => {
  it("shows the selected length and the range ends", () => {
    render(
      <DurationSlider
        durations={durations}
        selectedDuration={20}
        onChange={vi.fn()}
        formatDuration={formatDuration}
      />
    );
    expect(screen.getByText("20m")).toBeInTheDocument();
    expect(screen.getByText("10m")).toBeInTheDocument();
    expect(screen.getByText("90m")).toBeInTheDocument();
    expect(screen.getByRole("slider")).toHaveValue("2");
  });

  it("reports the allowed length at the new slider position", () => {
    const onChange = vi.fn();
    render(
      <DurationSlider
        durations={[60, 15, 30]}
        selectedDuration={15}
        onChange={onChange}
        formatDuration={formatDuration}
      />
    );
    fireEvent.change(screen.getByRole("slider"), { target: { value: "2" } });
    expect(onChange).toHaveBeenCalledWith(60);
  });
});
