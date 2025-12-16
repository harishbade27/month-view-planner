import React from "react";
import { Category } from "../types/task";
import { categories } from "../context/TaskContext";
import { format, parseISO } from "date-fns";

interface Props {
  isOpen: boolean;
  range: { start: string; end: string } | null;
  title: string;
  name: string;
  category: Category | "";
  onNameChange: (value: string) => void;
  onCategoryChange: (value: Category | "") => void;
  onSave: () => void;
  onClose: () => void;
}

const TaskModal: React.FC<Props> = ({
  isOpen,
  range,
  title,
  name,
  category,
  onNameChange,
  onCategoryChange,
  onSave,
  onClose,
}) => {
  if (!isOpen || !range) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.35)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 30,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "white",
          padding: 18,
          width: 320,
          borderRadius: 10,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <h3 style={{ margin: 0 }}>{title}</h3>

        <input
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Task name"
          style={{
            padding: 8,
            borderRadius: 6,
            border: "1px solid #d2d5da",
            fontSize: 14,
          }}
        />

        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as Category)}
          style={{
            padding: 8,
            borderRadius: 6,
            border: "1px solid #d2d5da",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          <option value="" disabled>
            -- Select Category --
          </option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <small style={{ color: "#6b7280" }}>
          {format(parseISO(range.start), "dd MMM yyyy")} –{" "}
          {format(parseISO(range.end), "dd MMM yyyy")}
        </small>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              padding: "7px 12px",
              borderRadius: 6,
              background: "#e5e7eb",
              cursor: "pointer",
              border: "1px solid #cbd5e1",
              fontSize: 13,
            }}
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            style={{
              padding: "7px 12px",
              borderRadius: 6,
              background: "#0957D0",
              color: "white",
              cursor: "pointer",
              border: "none",
              fontSize: 13,
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
