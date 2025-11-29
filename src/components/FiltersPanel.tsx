import React from "react";
import { useTasks, categories } from "../context/TaskContext";
import { TimeFilter } from "../types/task";

const FiltersPanel: React.FC = () => {
  const {
    search,
    setSearch,
    categoryFilter,
    toggleCategory,
    timeFilter,
    setTimeFilter,
  } = useTasks();

  const timeOptions: TimeFilter[] = [0, 7, 14, 21];

  return (
    <div
      className="panel"
      style={{ width: 260, display: "flex", flexDirection: "column", gap: 16 }}
    >
      <input
        placeholder="🔍 Search task..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          padding: 8,
          borderRadius: 6,
          border: "1px solid #d2d5da",
          fontSize: 14,
        }}
      />

      <section>
        <strong style={{ fontSize: 14 }}>Category</strong>
        {categories.map((c) => (
          <label
            key={c}
            style={{
              display: "flex",
              gap: 8,
              marginTop: 6,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            <input
              type="checkbox"
              checked={categoryFilter.includes(c)}
              onChange={() => toggleCategory(c)}
            />
            {c}
          </label>
        ))}
      </section>

      <section>
        <strong style={{ fontSize: 14 }}>Time Range</strong>
        {timeOptions.map((t) => (
          <label
            key={t}
            style={{
              display: "flex",
              gap: 8,
              marginTop: 6,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            <input
              type="radio"
              checked={timeFilter === t}
              onChange={() => setTimeFilter(t)}
            />
            {t === 0 ? "All tasks" : `Within ${t / 7} week(s)`}
          </label>
        ))}
      </section>
    </div>
  );
};

export default FiltersPanel;
