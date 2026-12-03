import { simulateTimeline, startTimeline } from "@jspsych/test-utils";

import { findWordBoundaries, roundToOneDecimal } from "./utils";
import jsPsychMouseReading from ".";

jest.useFakeTimers();

describe("mouse-reading plugin", () => {
  test("should load", async () => {
    jest.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 500,
      bottom: 240,
      x: 0,
      y: 0,
      width: 500,
      height: 240,
      toJSON: () => ({}),
    });
    const { expectFinished, getHTML, getData, displayElement, jsPsych } = await startTimeline([
      {
        type: jsPsychMouseReading,
        text_lines: ["The quick brown fox"],
        text_offset: [50, 50],
        aperture_shape: "rectangular",
        aperture_width: 60,
        aperture_height: 30,
        aperture_blur: 2, // try 10 for smoother transition
        button_offset: [30, 10],
        button_size: 40,
        font_family: "Times New Roman",
        font_size: "28px",
        font_colour: "black",
        canvas_colour: "#EEEEEE",
        aperture_colour: "pink",
        store_image_data: false,
      },
    ]);
    const width = "The quick brown fox".length; // what the canvas mock returns
    const startButton = [50 - 30, 50 - 10];
    const stopButton = [50 + width + 30, 50 - 10];

    document.dispatchEvent(
      new MouseEvent("mousedown", { clientX: startButton[0], clientY: startButton[1] })
    );
    document.dispatchEvent(new MouseEvent("mousemove", { clientX: 60, clientY: 45 }));
    // stop button: last word right + offset; compute from your mocked widths
    document.dispatchEvent(
      new MouseEvent("mousedown", { clientX: stopButton[0], clientY: stopButton[1] })
    );

    await expectFinished();
    const data = getData().values()[0];
    expect(data.mouse_data.length).toBeGreaterThan(0);
  });
});

describe("mouse-reading pixel ratio", () => {
  test("scales canvas pixels but keeps CSS size and logged coordinates", async () => {
    jest.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 500,
      bottom: 240,
      x: 0,
      y: 0,
      width: 500,
      height: 240,
      toJSON: () => ({}),
    });
    const { expectFinished, getData, displayElement } = await startTimeline([
      {
        type: jsPsychMouseReading,
        text_lines: ["The quick brown fox"],
        text_offset: [50, 50],
        button_offset: [30, 10],
        pixel_ratio: 2,
      },
    ]);
    await jest.advanceTimersByTimeAsync(0);

    const canvas = displayElement.querySelector("canvas");
    expect(canvas.width).toBe(1000);
    expect(canvas.height).toBe(480);
    expect(canvas.style.width).toBe("500px");
    expect(canvas.style.height).toBe("240px");

    const width = "The quick brown fox".length; // width returned by the canvas mock
    document.dispatchEvent(new MouseEvent("mousedown", { clientX: 20, clientY: 40 }));
    document.dispatchEvent(new MouseEvent("mousemove", { clientX: 60, clientY: 45 }));
    document.dispatchEvent(new MouseEvent("mousedown", { clientX: 50 + width + 30, clientY: 40 }));

    await expectFinished();
    const data = getData().values()[0];
    expect(data.pixel_ratio).toBe(2);
    expect(data.start_button).toEqual([20, 40]);
    // coordinates stay in CSS pixels
    expect(data.mouse_data.some((p) => p.x === 60 && p.y === 45)).toBe(true);
  });
});

describe("mouse-reading parameter validation", () => {
  // validateTrial runs first in trial() and simulate(), so it is exercised directly here:
  // errors thrown inside a running jsPsych timeline do not reject startTimeline().
  const validate = (overrides: Record<string, unknown>) => {
    const defaults = Object.fromEntries(
      Object.entries(jsPsychMouseReading.info.parameters).map(([k, v]) => [k, (v as any).default])
    );
    const trial = { ...defaults, text_lines: ["Some text"], ...overrides };
    (new jsPsychMouseReading({} as any) as any).validateTrial(trial);
  };

  test.each([[[10]], [[10, 10, 10]], [[10, 10, 10, 10, 10]], [[]]])(
    "rejects button_offset %j",
    (button_offset) => {
      expect(() => validate({ button_offset })).toThrow(
        "button_offset should have 2 or 4 elements"
      );
    }
  );

  test.each([[[10, 10]], [[10, 10, 20, 20]]])("accepts button_offset %j", (button_offset) => {
    expect(() => validate({ button_offset })).not.toThrow();
  });

  test("rejects an unknown aperture_shape", () => {
    expect(() => validate({ aperture_shape: "triangle" })).toThrow(
      'Invalid aperture_shape "triangle"'
    );
  });

  test.each(["circular", "rectangular", "roundrectangular", "elliptical"])(
    "accepts aperture_shape %s",
    (aperture_shape) => {
      expect(() => validate({ aperture_shape })).not.toThrow();
    }
  );
});

describe("mouse-reading simulation", () => {
  test("data mode works", async () => {
    const { expectFinished, getData } = await simulateTimeline(
      [
        {
          type: jsPsychMouseReading,
          text_lines: ["A very short text."],
        },
      ],
      "data-only"
    );
    await jest.advanceTimersByTimeAsync(0); // lets the waitForFont promise resolve under fake timers
    await expectFinished();

    const data = getData().values()[0];
    expect(data.word_boxes).toHaveLength(1); // one line
    expect(data.word_boxes[0]).toHaveLength(4); // four words
    expect(data.mouse_data.length).toBeGreaterThan(1);

    // the path starts at the start button and ends at the stop button
    const first = data.mouse_data[0];
    const last = data.mouse_data.at(-1);
    expect(first.t).toBe(0);
    expect([first.x, first.y]).toEqual(data.start_button);
    expect([last.x, last.y]).toEqual(data.stop_button);

    // times increase and reading_time matches the last sample
    for (let i = 1; i < data.mouse_data.length; i++) {
      expect(data.mouse_data[i].t).toBeGreaterThan(data.mouse_data[i - 1].t);
    }
    expect(data.reading_time).toBe(last.t);
  });
});

describe("findWordBoundaries", () => {
  test("finds start and exclusive end of each word", () => {
    expect(findWordBoundaries("The cat sat")).toEqual({ start: [0, 4, 8], end: [3, 7, 11] });
  });

  test("ignores leading, trailing and repeated spaces", () => {
    expect(findWordBoundaries("  The   cat ")).toEqual({ start: [2, 8], end: [5, 11] });
  });

  test("returns empty arrays for empty or space-only text", () => {
    expect(findWordBoundaries("")).toEqual({ start: [], end: [] });
    expect(findWordBoundaries("   ")).toEqual({ start: [], end: [] });
  });

  test("handles a single word with no spaces", () => {
    expect(findWordBoundaries("Hello")).toEqual({ start: [0], end: [5] });
  });

  test("treats tabs as part of a word", () => {
    expect(findWordBoundaries("a\tb c")).toEqual({ start: [0, 4], end: [3, 5] });
  });

  test("indices work with slice", () => {
    const s = " quick  brown fox ";
    const { start, end } = findWordBoundaries(s);
    expect(start.map((st, i) => s.slice(st, end[i]))).toEqual(["quick", "brown", "fox"]);
  });
});

describe("roundToOneDecimal", () => {
  test("rounds to one decimal place", () => {
    expect(roundToOneDecimal(3.14159)).toBe(3.1);
    expect(roundToOneDecimal(2.96)).toBe(3);
    expect(roundToOneDecimal(7)).toBe(7);
  });

  test("handles negative numbers and negative zero", () => {
    expect(roundToOneDecimal(-3.14159)).toBe(-3.1);
    expect(Object.is(roundToOneDecimal(-0.04), 0)).toBe(true);
  });

  test("leaves non-finite values unchanged", () => {
    expect(roundToOneDecimal(NaN)).toBeNaN();
    expect(roundToOneDecimal(Infinity)).toBe(Infinity);
  });
});
