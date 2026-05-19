// src/components/widgets/TaskWidget.jsx
import { useState, useRef, useEffect } from "react";
import { T, FONTS } from "@constants";
import { ProgressBar } from "@components/ui/ProgressBar";
import { GhostItem } from "@components/ui/GhostItem";
import { taskStyles as styles } from "./TaskWidget.styles";

const PRIORITY_CYCLE = {
  undefined: "high",
  high: "medium",
  medium: "low",
  low: undefined,
};
const PRIORITY_COLORS = { high: T.rose, medium: T.gold, low: T.teal };
const RECUR_OPTIONS = [null, "daily", "weekly"];
const RECUR_LABELS = { null: "—", daily: "Daily", weekly: "Weekly" };

// Subtask list (read‑only version)
const SubtaskList = ({
  subtasks = [],
  onToggle,
  onAdd,
  onDelete,
  readOnly,
}) => {
  const [draft, setDraft] = useState("");
  const inputRef = useRef(null);

  if (readOnly) {
    return (
      <div
        style={{
          marginLeft: 28,
          marginTop: 6,
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {subtasks.map((s) => (
          <div
            key={s.id}
            style={{ display: "flex", alignItems: "center", gap: 8 }}
          >
            <div
              onClick={() => onToggle(s.id)}
              style={{
                width: 13,
                height: 13,
                borderRadius: 4,
                flexShrink: 0,
                border: `1.5px solid ${s.done ? T.violet : T.hairline}`,
                background: s.done ? T.violet : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {s.done && <span style={{ color: T.void, fontSize: 8 }}>✓</span>}
            </div>
            <span
              style={{
                flex: 1,
                fontSize: 12,
                color: s.done ? T.muted : T.secondary,
                textDecoration: s.done ? "line-through" : "none",
              }}
            >
              {s.text}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      style={{
        marginLeft: 28,
        marginTop: 6,
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      {subtasks.map((s) => (
        <div
          key={s.id}
          style={{ display: "flex", alignItems: "center", gap: 8 }}
        >
          <div
            onClick={() => onToggle(s.id)}
            style={{
              width: 13,
              height: 13,
              borderRadius: 4,
              flexShrink: 0,
              border: `1.5px solid ${s.done ? T.violet : T.hairline}`,
              background: s.done ? T.violet : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {s.done && (
              <span style={{ color: T.void, fontSize: 8, fontWeight: 800 }}>
                ✓
              </span>
            )}
          </div>
          <span
            style={{
              flex: 1,
              fontSize: 12,
              color: s.done ? T.muted : T.secondary,
              textDecoration: s.done ? "line-through" : "none",
            }}
          >
            {s.text}
          </span>
          <button
            onClick={() => onDelete(s.id)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: T.muted,
              fontSize: 13,
              padding: 0,
            }}
          >
            ×
          </button>
        </div>
      ))}
      <div style={{ display: "flex", gap: 5 }}>
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft.trim()) {
              onAdd(draft.trim());
              setDraft("");
              inputRef.current?.focus();
            }
          }}
          placeholder="Add subtask…"
          style={{
            flex: 1,
            background: T.raised,
            border: `1px solid ${T.hairline}`,
            borderRadius: 6,
            padding: "3px 8px",
            fontSize: 11.5,
            color: T.primary,
            outline: "none",
          }}
        />
      </div>
    </div>
  );
};

// Individual task row
const TaskItem = ({
  task,
  index,
  onToggle,
  onEdit,
  onDelete,
  onCyclePriority,
  onUpdateSubtasks,
  onSetDue,
  onSetRecur,
  onSetNote,
  dragHandlers,
  readOnly,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);
  const [hovered, setHovered] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing && !readOnly) inputRef.current?.focus();
  }, [editing, readOnly]);

  const commitEdit = () => {
    if (readOnly) return;
    setEditing(false);
    if (draft.trim() && draft.trim() !== task.text)
      onEdit(task.id, draft.trim());
    else setDraft(task.text);
  };

  const subtasks = task.subtasks || [];
  const subDone = subtasks.filter((s) => s.done).length;

  if (readOnly) {
    return (
      <div
        style={{
          borderRadius: 7,
          padding: "5px 6px",
          opacity: task.done ? 0.4 : 1,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              marginTop: 6,
              background: PRIORITY_COLORS[task.priority] || T.hairline,
            }}
          />
          <div
            onClick={() => onToggle(task.id)}
            style={{
              width: 16,
              height: 16,
              borderRadius: 5,
              marginTop: 1,
              border: `1.5px solid ${task.done ? T.violet : T.hairline}`,
              background: task.done ? T.violet : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {task.done && <span style={{ color: T.void, fontSize: 9 }}>✓</span>}
          </div>
          <span
            style={{
              flex: 1,
              fontSize: 13,
              color: T.primary,
              lineHeight: 1.4,
              fontFamily: FONTS.sans,
              textDecoration: task.done ? "line-through" : "none",
              cursor: "default",
            }}
          >
            {task.text}
            {subtasks.length > 0 && (
              <span style={{ fontSize: 10.5, color: T.muted, marginLeft: 6 }}>
                {subDone}/{subtasks.length}
              </span>
            )}
          </span>
          <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
            {task.due && (
              <span style={{ fontSize: 10, color: T.teal }}>{task.due}</span>
            )}
            {task.recur && (
              <span style={{ fontSize: 10, color: T.violet }}>
                ↻{task.recur[0].toUpperCase()}
              </span>
            )}
            {task.today && !task.done && (
              <span style={{ fontSize: 10, color: T.gold }}>Today</span>
            )}
          </div>
        </div>
        {expanded && (
          <div style={{ marginLeft: 16, marginTop: 8 }}>
            <SubtaskList
              subtasks={subtasks}
              onToggle={(sid) =>
                onUpdateSubtasks(
                  task.id,
                  (task.subtasks || []).map((s) =>
                    s.id === sid ? { ...s, done: !s.done } : s
                  )
                )
              }
              readOnly
            />
            {task.note && (
              <div style={{ fontSize: 12, color: T.secondary, marginTop: 4 }}>
                {task.note}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Editable version (includes drag & drop)
  return (
    <div
      draggable
      onDragStart={dragHandlers.onDragStart(index)}
      onDragOver={dragHandlers.onDragOver(index)}
      onDrop={dragHandlers.onDrop}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 7,
        padding: "5px 6px",
        opacity: task.done ? 0.4 : 1,
        transition: "opacity 0.2s",
        cursor: "grab",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <div
          style={{
            color: T.muted,
            fontSize: 14,
            marginTop: 2,
            cursor: "grab",
            userSelect: "none",
          }}
        >
          ⋮⋮
        </div>
        <button
          onClick={() => onCyclePriority(task.id)}
          title="Cycle priority"
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            flexShrink: 0,
            marginTop: 6,
            padding: 0,
            background: PRIORITY_COLORS[task.priority] || T.hairline,
            border: "none",
            cursor: "pointer",
            outline: "none",
          }}
        />
        <div
          onClick={() => onToggle(task.id)}
          style={{
            width: 16,
            height: 16,
            borderRadius: 5,
            flexShrink: 0,
            marginTop: 1,
            border: `1.5px solid ${task.done ? T.violet : T.hairline}`,
            background: task.done ? T.violet : "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          {task.done && (
            <span style={{ color: T.void, fontSize: 9, fontWeight: 800 }}>
              ✓
            </span>
          )}
        </div>
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitEdit();
              if (e.key === "Escape") {
                setDraft(task.text);
                setEditing(false);
              }
            }}
            style={{
              flex: 1,
              background: T.raised,
              border: `1px solid ${T.gold}`,
              borderRadius: 5,
              padding: "2px 7px",
              fontSize: 13,
              color: T.primary,
              outline: "none",
            }}
          />
        ) : (
          <span
            onDoubleClick={() => setEditing(true)}
            onClick={() => setExpanded((x) => !x)}
            style={{
              flex: 1,
              fontSize: 13,
              color: T.primary,
              lineHeight: 1.4,
              fontFamily: FONTS.sans,
              textDecoration: task.done ? "line-through" : "none",
              cursor: "pointer",
              userSelect: "none",
            }}
          >
            {task.text}
            {subtasks.length > 0 && (
              <span style={{ fontSize: 10.5, color: T.muted, marginLeft: 6 }}>
                {subDone}/{subtasks.length}
              </span>
            )}
          </span>
        )}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            flexShrink: 0,
          }}
        >
          {task.due && (
            <span style={{ fontSize: 10, color: T.teal, fontWeight: 600 }}>
              {task.due}
            </span>
          )}
          {task.recur && (
            <span style={{ fontSize: 10, color: T.violet, fontWeight: 500 }}>
              ↻{task.recur[0].toUpperCase()}
            </span>
          )}
          {task.today && !task.done && (
            <span style={{ fontSize: 10, color: T.gold, fontWeight: 600 }}>
              Today
            </span>
          )}
          {hovered && !editing && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: T.muted,
                fontSize: 15,
                padding: "0 2px",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = T.danger)}
              onMouseLeave={(e) => (e.currentTarget.style.color = T.muted)}
            >
              ×
            </button>
          )}
        </div>
      </div>
      {expanded && (
        <div
          style={{
            marginLeft: 16,
            marginTop: 8,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <SubtaskList
            subtasks={subtasks}
            onToggle={(sid) =>
              onUpdateSubtasks(
                task.id,
                (task.subtasks || []).map((s) =>
                  s.id === sid ? { ...s, done: !s.done } : s
                )
              )
            }
            onAdd={(text) =>
              onUpdateSubtasks(task.id, [
                ...(task.subtasks || []),
                { id: `s${Date.now()}`, text, done: false },
              ])
            }
            onDelete={(sid) =>
              onUpdateSubtasks(
                task.id,
                (task.subtasks || []).filter((s) => s.id !== sid)
              )
            }
            readOnly={false}
          />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <input
              type="date"
              value={task.due || ""}
              onChange={(e) => onSetDue(task.id, e.target.value)}
              style={styles.input}
            />
            <select
              value={task.recur || ""}
              onChange={(e) => onSetRecur(task.id, e.target.value || null)}
              style={styles.input}
            >
              {RECUR_OPTIONS.map((r) => (
                <option key={r} value={r || ""}>
                  {RECUR_LABELS[r]}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={task.note || ""}
            onChange={(e) => onSetNote(task.id, e.target.value)}
            placeholder="Task note…"
            rows={2}
            style={styles.input}
          />
        </div>
      )}
    </div>
  );
};

export function TaskWidget({ widget, onUpdate, readOnly = false }) {
  const [newTask, setNewTask] = useState("");
  const [asToday, setAsToday] = useState(false);
  const dragIndex = useRef(null);

  const tasks = widget.data?.tasks || [];
  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  const patch = (newTasks) =>
    onUpdate?.({ ...widget, data: { ...widget.data, tasks: newTasks } });

  // Only create drag handlers when not readOnly
  const dragHandlers = !readOnly
    ? {
        onDragStart: (i) => () => {
          dragIndex.current = i;
        },
        onDragOver: (i) => (e) => {
          e.preventDefault();
        },
        onDrop: (e) => {
          e.preventDefault();
          const from = dragIndex.current;
          const to = parseInt(e.currentTarget.dataset?.index);
          if (from == null || isNaN(to) || from === to) return;
          const arr = [...tasks];
          const [moved] = arr.splice(from, 1);
          arr.splice(to, 0, moved);
          patch(arr);
          dragIndex.current = null;
        },
      }
    : null;

  const addTask = () => {
    if (readOnly || !newTask.trim()) return;
    patch([
      ...tasks,
      {
        id: `k${Date.now()}`,
        text: newTask.trim(),
        done: false,
        today: asToday,
        priority: undefined,
        subtasks: [],
        due: null,
        recur: null,
        note: "",
      },
    ]);
    setNewTask("");
    setAsToday(false);
  };

  const mutateTask = (id, fn) =>
    patch(tasks.map((t) => (t.id === id ? fn(t) : t)));

  return (
    <div style={styles.container}>
      {tasks.length > 0 && (
        <div style={styles.progressSection}>
          <div style={styles.progressHeader}>
            <span style={styles.progressLabel}>Progress</span>
            <span style={styles.progressCount}>
              {done}/{tasks.length} · {pct}%
            </span>
          </div>
          <ProgressBar value={done} max={tasks.length} color={T.violet} />
        </div>
      )}

      {tasks.length === 0 && !readOnly && (
        <p
          style={{
            margin: "8px 6px",
            fontSize: 13,
            color: T.muted,
            fontStyle: "italic",
          }}
        >
          What do you need to get done?
        </p>
      )}
      {tasks.length === 0 && readOnly && (
        <p
          style={{
            margin: "8px 6px",
            fontSize: 13,
            color: T.muted,
            fontStyle: "italic",
          }}
        >
          No tasks
        </p>
      )}

      <div>
        {tasks.map((task, i) => (
          <div
            key={task.id}
            data-index={i}
            // Only add drop/over handlers when not readOnly and handlers exist
            onDrop={!readOnly ? dragHandlers.onDrop : undefined}
            onDragOver={!readOnly ? dragHandlers.onDragOver(i) : undefined}
          >
            <TaskItem
              task={task}
              index={i}
              dragHandlers={dragHandlers}
              readOnly={readOnly}
              onToggle={(id) =>
                mutateTask(id, (t) => ({ ...t, done: !t.done }))
              }
              onEdit={(id, text) => mutateTask(id, (t) => ({ ...t, text }))}
              onDelete={(id) => patch(tasks.filter((t) => t.id !== id))}
              onCyclePriority={(id) =>
                mutateTask(id, (t) => ({
                  ...t,
                  priority: PRIORITY_CYCLE[t.priority ?? "undefined"],
                }))
              }
              onUpdateSubtasks={(id, subtasks) =>
                mutateTask(id, (t) => ({ ...t, subtasks }))
              }
              onSetDue={(id, due) =>
                mutateTask(id, (t) => ({ ...t, due: due || null }))
              }
              onSetRecur={(id, recur) =>
                mutateTask(id, (t) => ({ ...t, recur }))
              }
              onSetNote={(id, note) => mutateTask(id, (t) => ({ ...t, note }))}
            />
          </div>
        ))}
      </div>

      {!readOnly && done > 0 && (
        <button
          onClick={() => patch(tasks.filter((t) => !t.done))}
          style={{
            marginTop: 4,
            alignSelf: "flex-start",
            ...styles.todayToggle(false),
          }}
        >
          Clear {done} completed
        </button>
      )}

      {!readOnly && (
        <div style={styles.inputRow}>
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTask();
            }}
            placeholder="Add a task…"
            style={styles.input}
          />
          <button
            onClick={() => setAsToday((s) => !s)}
            style={styles.todayToggle(asToday)}
          >
            {asToday ? "Today ✓" : "Today"}
          </button>
        </div>
      )}
    </div>
  );
}
