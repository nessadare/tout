import { useState } from "react";
import { T } from "@constants";
import { ProgressBar } from "@components/ui/ProgressBar";
import { GhostItem } from "@components/ui/GhostItem";

export function TaskWidget({ widget, onUpdate }) {
  const [newTask, setNewTask] = useState("");
  const tasks = widget.data.tasks || [];
  const done = tasks.filter((t) => t.done).length;
  const ghosts = (widget.ghosts || []).filter((g) => g.status === "proposed");

  const toggleTask = (id) =>
    onUpdate({
      ...widget,
      data: {
        ...widget.data,
        tasks: tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      },
    });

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

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {tasks.length > 0 && (
        <div style={{ marginBottom: 4 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 4,
            }}
          >
            <span
              style={{
                fontSize: 9,
                color: T.muted,
                fontFamily: "monospace",
                letterSpacing: "0.06em",
              }}
            >
              PROGRESS
            </span>
            <span
              style={{ fontSize: 9, color: T.muted, fontFamily: "monospace" }}
            >
              {done}/{tasks.length}
            </span>
          </div>
          <ProgressBar value={done} max={tasks.length} color={T.violet} />
        </div>
      )}

      {tasks.map((task) => (
        <div
          key={task.id}
          onClick={() => toggleTask(task.id)}
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 8,
            padding: "4px 0",
            cursor: "pointer",
            opacity: task.done ? 0.38 : 1,
            transition: "opacity 0.2s",
          }}
        >
          <div
            style={{
              width: 13,
              height: 13,
              borderRadius: 3,
              flexShrink: 0,
              marginTop: 2,
              border: `1.5px solid ${task.done ? T.violet : T.active}`,
              background: task.done ? T.violet : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.15s",
            }}
          >
            {task.done && <span style={{ color: "#fff", fontSize: 8 }}>✓</span>}
          </div>
          <span
            style={{
              fontSize: 12,
              color: T.primary,
              lineHeight: 1.45,
              textDecoration: task.done ? "line-through" : "none",
            }}
          >
            {task.text}
          </span>
        </div>
      ))}

      {ghosts.length > 0 && (
        <div
          style={{
            marginTop: 4,
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <div
            style={{
              fontSize: 9,
              color: T.gold,
              fontFamily: "monospace",
              letterSpacing: "0.08em",
              opacity: 0.8,
            }}
          >
            ✦ AI SUGGESTIONS
          </div>
          {ghosts.map((g) => (
            <GhostItem
              key={g.id}
              ghost={g}
              onAccept={() =>
                onUpdate({
                  ...widget,
                  data: {
                    ...widget.data,
                    tasks: [
                      ...tasks,
                      { id: `k${Date.now()}`, text: g.text, done: false },
                    ],
                  },
                  ghosts: (widget.ghosts || []).filter((x) => x.id !== g.id),
                })
              }
              onDismiss={() =>
                onUpdate({
                  ...widget,
                  ghosts: (widget.ghosts || []).filter((x) => x.id !== g.id),
                })
              }
            />
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="Add task..."
          style={{
            flex: 1,
            background: T.raised,
            border: `1px solid ${T.subtle}`,
            borderRadius: 7,
            padding: "5px 9px",
            fontSize: 11.5,
            color: T.primary,
            outline: "none",
            fontFamily: "inherit",
            transition: "border-color 0.15s, box-shadow 0.15s",
          }}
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
    </div>
  );
}
