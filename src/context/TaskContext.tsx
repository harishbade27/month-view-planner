import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { addDays, isAfter, isBefore, parseISO } from "date-fns";
import { Category, Task, TimeFilter } from "../types/task";
import { todayISO } from "../utils/dateHelpers";

interface TaskContextType {
    tasks: Task[];
    addTask: (t: Task) => void;
    updateTask: (id: string, update: (t: Task) => Task) => void;
    filteredTasks: Task[];
    search: string;
    setSearch: (v: string) => void;
    categoryFilter: Category[];
    toggleCategory: (c: Category) => void;
    timeFilter: TimeFilter;
    setTimeFilter: (v: TimeFilter) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const categories: Category[] = [
    "To Do",
    "In Progress",
    "Review",
    "Completed",
];

export const TaskProvider = ({ children }: { children: React.ReactNode }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<Category[]>([]);
    const [timeFilter, setTimeFilter] = useState<TimeFilter>(0);

    console.log("tasks", tasks)

    // Load tasks from localStorage once
    useEffect(() => {
        const saved = localStorage.getItem("tasks");
        if (saved) {
            try {
                const parsed = JSON.parse(saved) as Task[];
                setTasks(parsed);
            } catch {
                console.error("Invalid tasks in localStorage");
            }
        }
    }, []);

    // Persist tasks to localStorage
    useEffect(() => {
        if (tasks.length > 0) {
            localStorage.setItem("tasks", JSON.stringify(tasks));
        }
    }, [tasks]);


    const addTask = (t: Task) => setTasks((prev) => [...prev, t]);

    const updateTask = (id: string, update: (t: Task) => Task) => {
        setTasks((prev) => prev.map((t) => (t.id === id ? update(t) : t)));
    };

    const toggleCategory = (c: Category) =>
        setCategoryFilter((prev) =>
            prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
        );

    const filteredTasks = useMemo(
        () =>
            tasks.filter((t) => {
                if (search.trim() && !t.name.toLowerCase().includes(search.toLowerCase()))
                    return false;

                if (categoryFilter.length && !categoryFilter.includes(t.category))
                    return false;

                if (timeFilter) {
                    const today = parseISO(todayISO);
                    const limit = addDays(today, timeFilter);
                    const start = parseISO(t.startDate);
                    const end = parseISO(t.endDate);

                    if (isAfter(start, limit) || isBefore(end, today)) return false;
                }

                return true;
            }),
        [tasks, search, categoryFilter, timeFilter]
    );

    return (
        <TaskContext.Provider
            value={{
                tasks,
                addTask,
                updateTask,
                filteredTasks,
                search,
                setSearch,
                categoryFilter,
                toggleCategory,
                timeFilter,
                setTimeFilter,
            }}
        >
            {children}
        </TaskContext.Provider>
    );
};

export const useTasks = () => {
    const ctx = useContext(TaskContext);
    if (!ctx) throw new Error("useTasks must be used in TaskProvider");
    return ctx;
};
