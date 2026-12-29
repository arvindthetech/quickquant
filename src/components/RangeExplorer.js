import React from "react";
import { clampNumber, normalizeRange } from "../utils/quizHelpers";

const RangeExplorer = ({
  idPrefix,
  min,
  max,
  range,
  onChange,
  buildItems,
  colClassName = "col-6 col-md-4 mb-4",
  showCards = true,
}) => {
  const effectiveRange = normalizeRange(range.start, range.end, min, max);

  const handleRangeChange = (field, rawValue) => {
    if (rawValue === "") {
      onChange((prev) => ({ ...prev, [field]: "" }));
      return;
    }
    const clamped = clampNumber(rawValue, min, max, min);
    onChange((prev) => ({ ...prev, [field]: clamped }));
  };

  return (
    <div>
      <div className="row justify-content-center mb-3">
        <div className={showCards ? "col-md-6" : "col-12"}>
          <div className="mb-3">
            <label htmlFor={`${idPrefix}-start`} className="form-label quiz-label">
              Start Range ({min}-{max}):
            </label>
            <input
              type="number"
              id={`${idPrefix}-start`}
              className="form-control quiz-input"
              value={range.start}
              min={min}
              max={max}
              onChange={(e) => handleRangeChange("start", e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label htmlFor={`${idPrefix}-end`} className="form-label quiz-label">
              End Range ({min}-{max}):
            </label>
            <input
              type="number"
              id={`${idPrefix}-end`}
              className="form-control quiz-input"
              value={range.end}
              min={min}
              max={max}
              onChange={(e) => handleRangeChange("end", e.target.value)}
            />
          </div>
        </div>
      </div>

      {showCards && buildItems && (
        <div className="row">
          {buildItems(effectiveRange).map((item) => (
            <div key={item.key} className={colClassName}>
              <div className="card quiz-card h-100">
                <div className="card-body text-center">
                  <h5 className="card-title">{item.title}</h5>
                  {item.subtitle && <p className="card-text">{item.subtitle}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RangeExplorer;
