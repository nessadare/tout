// src/components/widgets/TaskWidget.jsx
import { useState } from "react";
import { T } from "@constants";
import { ProgressBar } from "@components/ui/ProgressBar";
import { GhostItem } from "@components/ui/GhostItem";
import { taskStyles as styles } from "./TaskWidget.styles";

// ----- Subcomponents -----
const ProgressSection = ({ tasks }) => {
  const done = tasks.filter((t) => t.done).length;
  const total = tasks.length;

  return (
    <div style={styles.progressSection}>
      <div style={styles.progressHeader}>
        <span style={styles.progressLabel}>PROGRESS</span>
        <span style={styles.progressCount}>
          {done}/{total}
        </span>
      </div>
      <ProgressBar value={done} max={total} color={T.violet} />
    </div>
  );
};

const TaskItem = ({ task, onToggle }) => (
  <div onClick={() => onToggle(task.id)} style={styles.taskItem}>
    <div style={styles.checkbox(task.done)}>
      {task.done && <span style={styles.checkmark}>✓</span>}
    </div>
    <span style={styles.taskText(task.done)}>{task.text}</span>
  </div>
);

const GhostSuggestions = ({ ghosts, onAccept, onDismiss }) => (
  <div style={styles.ghostsSection}>
    <div style={styles.ghostsLabel}>✦ AI SUGGESTIONS</div>
    {ghosts.map((g) => (
      <GhostItem
        key={g.id}
        ghost={g}
        onAccept={() => onAccept(g)}
        onDismiss={() => onDismiss(g.id)}
      />
    ))}
  </div>
);

const AddTaskInput = ({ value, onChange, onSubmit }) => (
  <div style={styles.inputWrapper}>
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && onSubmit()}
      placeholder="Add task..."
      style={styles.input}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = T.violet;
        e.currentTarget.style.boxShadow = T.violetFocusRing;
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = T.subtle;
        e.currentTarget.style.boxShadow = "none";
      }}
    />
  </div>
);

// ----- Main Component -----
export function TaskWidget({ widget, onUpdate }) {
  const [newTask, setNewTask] = useState("");
  const tasks = widget.data.tasks || [];
  const ghosts = (widget.ghosts || []).filter((g) => g.status === "proposed");

  const toggleTask = (id) => {
    onUpdate({
      ...widget,
      data: {
        ...widget.data,
        tasks: tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      },
    });
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    onUpdate({
      ...widget,
      data: {
        ...widget.data,
        tasks: [
          ...tasks,
          { id: `k${Date.now()}`, text: newTask.trim(), done: false },
        ],
      },
    });
    setNewTask("");
  };

  const acceptGhost = (ghost) => {
    onUpdate({
      ...widget,
      data: {
        ...widget.data,
        tasks: [
          ...tasks,
          { id: `k${Date.now()}`, text: ghost.text, done: false },
        ],
      },
      ghosts: (widget.ghosts || []).filter((g) => g.id !== ghost.id),
    });
  };

  const dismissGhost = (ghostId) => {
    onUpdate({
      ...widget,
      ghosts: (widget.ghosts || []).filter((g) => g.id !== ghostId),
    });
  };

  return (
    <div style={styles.container}>
      {tasks.length > 0 && <ProgressSection tasks={tasks} />}

      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onToggle={toggleTask} />
      ))}

      {ghosts.length > 0 && (
        <GhostSuggestions
          ghosts={ghosts}
          onAccept={acceptGhost}
          onDismiss={dismissGhost}
        />
      )}

      <AddTaskInput value={newTask} onChange={setNewTask} onSubmit={addTask} />
    </div>
  );
}
