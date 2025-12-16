import React, { useMemo, useState } from "react";
import {
    addDays,
    differenceInCalendarDays,
    format,
    isSameDay,
    isSameMonth,
    isWithinInterval,
    parseISO,
} from "date-fns";
import { useTasks } from "../context/TaskContext";
import { Category, Task } from "../types/task";
import { getMonthGridDays, todayISO, toISO } from "../utils/dateHelpers";
import TaskModal from "./TaskModal";

const categoryColors: Record<Category, string> = {
    "To Do": "#3b82f6",
    "In Progress": "#f97316",
    Review: "#a855f7",
    Completed: "#22c55e",
};

type ModalMode = "create" | "edit";

const CalendarGrid: React.FC = () => {
    const { filteredTasks, addTask, updateTask } = useTasks();
    const [currentMonth, setCurrentMonth] = useState(new Date());

    // selection
    const [selectStart, setSelectStart] = useState<string | null>(null);
    const [selectEnd, setSelectEnd] = useState<string | null>(null);
    const [isSelecting, setIsSelecting] = useState(false);

    // move / resize
    const [movingTaskId, setMovingTaskId] = useState<string | null>(null);
    const [moveOriginISO, setMoveOriginISO] = useState<string | null>(null);
    const [resizingTaskId, setResizingTaskId] = useState<string | null>(null);
    const [resizeSide, setResizeSide] = useState<"start" | "end" | null>(null);

    // modal
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<ModalMode>("create");
    const [modalTaskId, setModalTaskId] = useState<string | null>(null);
    const [modalRange, setModalRange] = useState<{ start: string; end: string } | null>(
        null
    );
    const [modalName, setModalName] = useState("");
    const [modalCategory, setModalCategory] = useState<Category | "">("");

    // tooltip
    const [tooltip, setTooltip] = useState({
        text: "",
        x: 0,
        y: 0,
        visible: false,
    });

    const { days, label: monthLabel } = useMemo(
        () => getMonthGridDays(currentMonth),
        [currentMonth]
    );

    const tasksForDay = (iso: string) => {
        const d = parseISO(iso);
        return filteredTasks.filter((t) =>
            isWithinInterval(d, {
                start: parseISO(t.startDate),
                end: parseISO(t.endDate),
            })
        );
    };

    const beginSelection = (iso: string) => {
        setIsSelecting(true);
        setSelectStart(iso);
        setSelectEnd(iso);
    };

    const extendSelection = (iso: string) => {
        if (isSelecting && selectStart) setSelectEnd(iso);
    };

    const finishSelection = () => {
        if (!isSelecting || !selectStart || !selectEnd) return;

        const start = selectStart < selectEnd ? selectStart : selectEnd;
        const end = selectEnd > selectStart ? selectEnd : selectStart;

        setModalMode("create");
        setModalTaskId(null);
        setModalRange({ start, end });
        setModalName("");
        setModalCategory("");
        setModalOpen(true);
        setIsSelecting(false);
    };

    const beginMove = (id: string, iso: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setMovingTaskId(id);
        setMoveOriginISO(iso);
    };

    const beginResize = (
        id: string,
        side: "start" | "end",
        iso: string,
        e: React.MouseEvent
    ) => {
        e.stopPropagation();
        setResizingTaskId(id);
        setResizeSide(side);
    };

    const dropOnDay = (iso: string) => {
        if (isSelecting) {
            finishSelection();
            return;
        }

        if (movingTaskId && moveOriginISO) {
            const diff = differenceInCalendarDays(parseISO(iso), parseISO(moveOriginISO));
            updateTask(movingTaskId, (t) => ({
                ...t,
                startDate: toISO(addDays(parseISO(t.startDate), diff)),
                endDate: toISO(addDays(parseISO(t.endDate), diff)),
            }));
            setMovingTaskId(null);
            setMoveOriginISO(null);
            return;
        }

        if (resizingTaskId && resizeSide) {
            updateTask(resizingTaskId, (t) => {
                if (resizeSide === "start") {
                    return { ...t, startDate: iso < t.endDate ? iso : t.endDate };
                } else {
                    return { ...t, endDate: iso > t.startDate ? iso : t.startDate };
                }
            });
            setResizingTaskId(null);
            setResizeSide(null);
        }
    };

    const handleSaveModal = () => {
        if (!modalRange || !modalCategory) return alert("Select category");
        if (!modalName.trim()) return alert("Enter task name");

        if (modalMode === "edit" && modalTaskId) {
            updateTask(modalTaskId, (t) => ({
                ...t,
                name: modalName.trim(),
                category: modalCategory as Category,
                startDate: modalRange.start,
                endDate: modalRange.end,
            }));
        } else {
            addTask({
                id: Date.now().toString(),
                name: modalName.trim(),
                category: modalCategory as Category,
                startDate: modalRange.start,
                endDate: modalRange.end,
            });
        }

        setModalOpen(false);
    };

    const openEdit = (task: Task, e: React.MouseEvent) => {
        e.stopPropagation();
        setModalMode("edit");
        setModalTaskId(task.id);
        setModalRange({ start: task.startDate, end: task.endDate });
        setModalName(task.name);
        setModalCategory(task.category);
        setModalOpen(true);
    };

    const cancelAll = () => {
        setIsSelecting(false);
        setMovingTaskId(null);
        setResizingTaskId(null);
        setResizeSide(null);
    };

    const prevMonth = () =>
        setCurrentMonth(
            addDays(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1), -1)
        );
    const nextMonth = () =>
        setCurrentMonth(
            addDays(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0),
                1
            )
        );

    return (
        <div style={{ flex: 1 }} onMouseUp={cancelAll} onMouseLeave={cancelAll}>
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 14,
                    alignItems: "center",
                }}
            >
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button onClick={prevMonth}>◀</button>
                    <button onClick={nextMonth}>▶</button>
                    <h2 style={{ margin: 0 }}>{monthLabel}</h2>
                </div>
                <small style={{ color: "#6b7280" }}>
                    ● Click or drag to create • Drag to move • Resize from ends • Double click to edit
                </small>
            </div>

            {/* Weekdays */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    textAlign: "center",
                    marginBottom: 6,
                    color: "#6b7280",
                    fontSize: 13,
                }}
            >
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                    <div key={d}>{d}</div>
                ))}
            </div>

            {/* Grid */}
            <div
                style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 10,
                    overflow: "hidden",
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    cursor: "pointer",
                }}
            >
                {days.map((day) => {
                    const iso = toISO(day);
                    const isToday = iso === todayISO;
                    const inMonth = isSameMonth(day, currentMonth);
                    const tasks = tasksForDay(iso);

                    const highlight =
                        isSelecting &&
                        selectStart &&
                        selectEnd &&
                        isWithinInterval(parseISO(iso), {
                            start: selectStart < selectEnd ? parseISO(selectStart) : parseISO(selectEnd),
                            end: selectStart < selectEnd ? parseISO(selectEnd) : parseISO(selectStart),
                        });

                    return (
                        <div
                            key={iso}
                            onMouseDown={() => beginSelection(iso)}
                            onMouseEnter={() => extendSelection(iso)}
                            onMouseUp={() => dropOnDay(iso)}
                            style={{
                                borderRight: "1px solid #e2e8f0",
                                borderBottom: "1px solid #e2e8f0",
                                padding: 6,
                                minHeight: 95,
                                background: highlight ? "#dbebff" : "#fff",
                                transition: "background 0.15s ease",
                            }}
                            onMouseOver={(e) => {
                                if (!highlight) e.currentTarget.style.background = "#f1f5f9";
                            }}
                            onMouseOut={(e) => {
                                if (!highlight) e.currentTarget.style.background = "#fff";
                            }}
                        >
                            <div>
                                <span
                                    style={{
                                        fontWeight: isToday ? 700 : 500,
                                        background: isToday ? "#0957D0" : "",
                                        color: isToday ? "white" : inMonth ? "#111827" : "#9ca3af",
                                        padding: "2px 7px",
                                        borderRadius: 50,
                                    }}
                                >
                                    {format(day, "d")}
                                </span>
                            </div>

                            <div
                                style={{
                                    marginTop: 3,
                                    display: "flex",
                                    flexDirection: "column",
                                }}
                            >
                                {tasks.map((t) => {
                                    const isStart = isSameDay(day, parseISO(t.startDate));
                                    const isEnd = isSameDay(day, parseISO(t.endDate));

                                    const tooltipText = `${t.name} • ${t.category}\n${format(
                                        parseISO(t.startDate),
                                        "dd MMM"
                                    )} - ${format(parseISO(t.endDate), "dd MMM")}`;

                                    return (
                                        <div
                                            key={t.id}
                                            onMouseEnter={(e) =>
                                                setTooltip({
                                                    text: tooltipText,
                                                    x: e.clientX,
                                                    y: e.clientY,
                                                    visible: true,
                                                })
                                            }
                                            onMouseMove={(e) =>
                                                setTooltip((prev) => ({
                                                    ...prev,
                                                    x: e.clientX,
                                                    y: e.clientY,
                                                }))
                                            }
                                            onMouseLeave={() =>
                                                setTooltip((prev) => ({ ...prev, visible: false }))
                                            }
                                            onMouseDown={(e) => beginMove(t.id, iso, e)}
                                            onDoubleClick={(e) => openEdit(t, e)}
                                            style={{
                                                background: categoryColors[t.category],
                                                fontSize: 14,
                                                color: "white",
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 4,
                                                cursor: "grab",
                                                width: "calc(100% + 12px)",
                                                marginLeft: "-6px",
                                                marginRight: "-6px",
                                                padding: "3px 6px",
                                                marginTop: 2,
                                                borderRadius:
                                                    isStart && isEnd
                                                        ? 20
                                                        : isStart
                                                            ? "20px 0 0 20px"
                                                            : isEnd
                                                                ? "0 20px 20px 0"
                                                                : 0,
                                            }}
                                        >
                                            {isStart && (
                                                <span
                                                    onMouseDown={(e) => beginResize(t.id, "start", iso, e)}
                                                    style={{
                                                        width: 7,
                                                        height: 12,
                                                        background: "rgba(255,255,255,0.85)",
                                                        borderRadius: 3,
                                                        cursor: "ew-resize",
                                                    }}
                                                />
                                            )}

                                            <span
                                                style={{
                                                    flex: 1,
                                                    whiteSpace: "nowrap",
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    visibility: isStart ? "visible" : "hidden",
                                                }}
                                            >
                                                {t.name}
                                            </span>

                                            {isEnd && (
                                                <span
                                                    onMouseDown={(e) => beginResize(t.id, "end", iso, e)}
                                                    style={{
                                                        width: 7,
                                                        height: 12,
                                                        background: "rgba(255,255,255,0.85)",
                                                        borderRadius: 3,
                                                        cursor: "ew-resize",
                                                    }}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Tooltip */}
            {tooltip.visible && (
                <div
                    style={{
                        position: "fixed",
                        top: tooltip.y + 12,
                        left: tooltip.x + 12,
                        background: "#111827",
                        color: "white",
                        padding: "6px 10px",
                        borderRadius: 6,
                        fontSize: 12,
                        lineHeight: 1.35,
                        whiteSpace: "pre-line",
                        pointerEvents: "none",
                        boxShadow: "0px 4px 12px rgba(0,0,0,0.25)",
                        animation: "fadeIn 0.15s ease",
                        zIndex: 999,
                    }}
                >
                    {tooltip.text}
                </div>
            )}

            {/* Modal */}
            <TaskModal
                isOpen={modalOpen}
                title={modalMode === "edit" ? "Edit Task" : "Create Task"}
                range={modalRange}
                name={modalName}
                category={modalCategory}
                onNameChange={setModalName}
                onCategoryChange={setModalCategory}
                onSave={handleSaveModal}
                onClose={() => setModalOpen(false)}
            />
        </div>
    );
};

export default CalendarGrid;
