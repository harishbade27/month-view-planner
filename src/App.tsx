import React from "react";
import { TaskProvider } from "./context/TaskContext";
import FiltersPanel from "./components/FiltersPanel";
import CalendarGrid from "./components/CalendarGrid";
import "./styles/global.css";

const App = () => {
  return (
    <TaskProvider>
      <div className="page-wrapper">
        <FiltersPanel />
        <CalendarGrid />
      </div>
    </TaskProvider>
  );
};

export default App;
