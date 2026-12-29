import React from "react";
import { clampNumber, normalizeRange } from "../utils/quizHelpers";

const RangeExplorer = ({
  idPrefix,
  min,
  max,
  range,
  onChange,
  showInputs = true,
}) => {
  const handleRangeChange = (field, rawValue) => {
    if (rawValue === "") {
      onChange((prev) => ({ ...prev, [field]: "" }));
      return;
    }
    const clamped = clampNumber(rawValue, min, max, min);
    onChange((prev) => ({ ...prev, [field]: clamped }));
  };

  if (!showInputs) return null;

  return (
    <div className="row g-3 justify-content-center mb-3">
      <div className="col-6">
        <label htmlFor={`${idPrefix}-start`} className="quiz-label">
          Start ({min}-{max})
        </label>
        <input
          type="number"
          id={`${idPrefix}-start`}
          className="form-control quiz-input text-center tabular-nums"
          value={range.start}
          min={min}
          max={max}
          onChange={(e) => handleRangeChange("start", e.target.value)}
        />
      </div>
      <div className="col-6">
        <label htmlFor={`${idPrefix}-end`} className="quiz-label">
          End ({min}-{max})
        </label>
        <input
          type="number"
          id={`${idPrefix}-end`}
          className="form-control quiz-input text-center tabular-nums"
          value={range.end}
          min={min}
          max={max}
          onChange={(e) => handleRangeChange("end", e.target.value)}
        />
      </div>
    </div>
  );
};

export { normalizeRange };
export default RangeExplorer;
