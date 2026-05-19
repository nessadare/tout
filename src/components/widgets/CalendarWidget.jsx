// src/components/widgets/CalendarWidget.jsx
import { useState } from "react";
import { T, FONTS } from "@constants";
import { calendarStyles as CS } from "./CalendarWidget.styles";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EVENT_COLORS = [T.gold, T.teal, T.violet, T.rose];

const EventDots = ({ events }) => (
  <div style={CS.dotsRow}>
    {events.slice(0, 3).map((ev, i) => (
      <div key={i} style={CS.dot(ev.color || T.gold)} />
    ))}
  </div>
);

export function CalendarWidget({ widget, onUpdate, readOnly = false }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("month");
  const [text, setText] = useState("");
  const [time, setTime] = useState("");
  const [eventColor, setEventColor] = useState(T.gold);

  const events = widget.data?.events || [];
  const todayY = now.getFullYear(),
    todayM = now.getMonth(),
    todayD = now.getDate();

  const totalDays = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay();

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
    setSelected(null);
  };
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
    setSelected(null);
  };
  const goToday = () => {
    setYear(todayY);
    setMonth(todayM);
    setSelected(null);
  };

  const eventsForDay = (day, m = month, y = year) => {
    const label = `${MONTHS[m]} ${day}, ${y}`;
    return events.filter((ev) => ev.date === label);
  };

  const addEvent = () => {
    if (readOnly || !text.trim() || !selected) return;
    const label = `${MONTHS[selected.month]} ${selected.day}, ${selected.year}`;
    onUpdate?.({
      ...widget,
      data: {
        ...widget.data,
        events: [
          ...events,
          {
            id: `ev${Date.now()}`,
            title: text.trim(),
            date: label,
            time: time || null,
            color: eventColor,
          },
        ],
      },
    });
    setText("");
    setTime("");
  };

  const cells = [
    ...Array(startDay).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  // Week view
  const weekDays = (() => {
    const base = selected
      ? new Date(year, selected.month, selected.day)
      : new Date(year, month, todayD);
    const dow = base.getDay();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() - dow + i);
      return d;
    });
  })();

  // Mini agenda
  const agenda = (() => {
    const result = [];
    for (let i = 0; i <= 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      const evs = eventsForDay(d.getDate(), d.getMonth(), d.getFullYear());
      if (evs.length) result.push({ date: d, events: evs });
    }
    return result;
  })();

  const selectedEvents = selected ? eventsForDay(selected.day) : [];

  return (
    <div style={CS.container}>
      <div style={CS.header}>
        <button onClick={prevMonth} style={CS.navBtn}>
          ‹
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={CS.monthLabel}>
            {MONTHS[month]} {year}
          </span>
          <button
            onClick={goToday}
            style={{ padding: "2px 7px", ...CS.navBtn }}
          >
            Today
          </button>
          <button
            onClick={() => setView(view === "month" ? "week" : "month")}
            style={{
              ...CS.navBtn,
              background: view === "week" ? `${T.violet}18` : "none",
              color: view === "week" ? T.violet : T.muted,
            }}
          >
            {view === "month" ? "Week" : "Month"}
          </button>
        </div>
        <button onClick={nextMonth} style={CS.navBtn}>
          ›
        </button>
      </div>

      {view === "month" ? (
        <>
          <div style={CS.weekdaysGrid}>
            {WEEKDAYS.map((d) => (
              <div key={d} style={CS.weekdayCell}>
                {d[0]}
              </div>
            ))}
          </div>
          <div style={CS.daysGrid}>
            {cells.map((day, i) => {
              if (day === null) return <div key={`e${i}`} />;
              const isToday =
                day === todayD && month === todayM && year === todayY;
              const isSel = selected?.day === day;
              const dayEvs = eventsForDay(day);
              return (
                <div
                  key={day}
                  onClick={() =>
                    setSelected(isSel ? null : { day, month, year })
                  }
                  style={CS.dayCell(isToday, isSel)}
                >
                  <span style={CS.dayNumber(isToday)}>{day}</span>
                  {dayEvs.length > 0 && <EventDots events={dayEvs} />}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 4,
          }}
        >
          {weekDays.map((d, i) => {
            const isToday =
              d.getDate() === todayD &&
              d.getMonth() === todayM &&
              d.getFullYear() === todayY;
            const dayEvs = eventsForDay(
              d.getDate(),
              d.getMonth(),
              d.getFullYear()
            );
            return (
              <div
                key={i}
                onClick={() =>
                  setSelected({
                    day: d.getDate(),
                    month: d.getMonth(),
                    year: d.getFullYear(),
                  })
                }
                style={{
                  borderRadius: 8,
                  padding: "8px 4px",
                  background: isToday ? `${T.gold}18` : T.raised,
                  border: `1px solid ${isToday ? T.gold : T.hairline}`,
                  cursor: "pointer",
                  minHeight: 60,
                }}
              >
                <div
                  style={{
                    textAlign: "center",
                    fontSize: 10,
                    color: T.muted,
                    marginBottom: 3,
                  }}
                >
                  {WEEKDAYS[d.getDay()]}
                </div>
                <div
                  style={{
                    textAlign: "center",
                    fontSize: 13,
                    fontWeight: isToday ? 700 : 400,
                    color: isToday ? T.gold : T.primary,
                  }}
                >
                  {d.getDate()}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    marginTop: 4,
                  }}
                >
                  {dayEvs.map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        fontSize: 9.5,
                        background: `${ev.color || T.gold}28`,
                        color: ev.color || T.gold,
                        borderRadius: 4,
                        padding: "1px 4px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {ev.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <div style={CS.dayPanel}>
          <div style={CS.dayPanelHeader}>
            <span style={CS.dayPanelTitle}>
              {MONTHS[selected.month]} {selected.day}, {selected.year}
            </span>
            <button onClick={() => setSelected(null)} style={CS.closeBtn}>
              ×
            </button>
          </div>
          {selectedEvents.length === 0 && (
            <p style={CS.noEvents}>Nothing here yet.</p>
          )}
          {selectedEvents.map((ev) => (
            <div key={ev.id} style={CS.eventRow}>
              <div style={CS.eventDot(ev.color || T.gold)} />
              <span style={CS.eventTitle}>{ev.title}</span>
              {ev.time && (
                <span
                  style={{ fontSize: 11, color: T.muted, marginLeft: "auto" }}
                >
                  {ev.time}
                </span>
              )}
            </div>
          ))}
          {!readOnly && (
            <>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addEvent();
                    if (e.key === "Escape") setSelected(null);
                  }}
                  placeholder="Add event…"
                  style={CS.addEventInput}
                />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  style={CS.addEventInput}
                />
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {EVENT_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setEventColor(c)}
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      background: c,
                      border:
                        eventColor === c ? `2px solid ${T.primary}` : "none",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  />
                ))}
                <button
                  onClick={addEvent}
                  style={{
                    ...CS.navBtn,
                    marginLeft: "auto",
                    padding: "4px 14px",
                    background: T.gold,
                    color: T.void,
                    border: "none",
                  }}
                >
                  Add
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {agenda.length > 0 && (
        <div
          style={{
            marginTop: 4,
            borderTop: `1px solid ${T.hairline}`,
            paddingTop: 8,
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: T.muted,
              fontWeight: 600,
              marginBottom: 5,
            }}
          >
            Upcoming
          </div>
          {agenda.map(({ date, events: evs }) => (
            <div
              key={date.toISOString()}
              style={{ display: "flex", gap: 10, marginBottom: 5 }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: T.muted,
                  width: 40,
                  flexShrink: 0,
                }}
              >
                {MONTHS[date.getMonth()].slice(0, 3)} {date.getDate()}
              </span>
              <div style={{ flex: 1 }}>
                {evs.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      marginBottom: 2,
                    }}
                  >
                    <div
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: "50%",
                        background: ev.color || T.gold,
                      }}
                    />
                    <span style={{ fontSize: 11.5, color: T.primary }}>
                      {ev.title}
                    </span>
                    {ev.time && (
                      <span style={{ fontSize: 10.5, color: T.muted }}>
                        {ev.time}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
