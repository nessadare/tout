import { T } from "@constants";
import { calendarStyles as styles } from "./CalendarWidget.styles";

const weekdays = ["S", "M", "T", "W", "T", "F", "S"];

export function CalendarWidget() {
  const today = new Date().getDate();

  return (
    <div style={styles.container}>
      <div style={styles.weekdaysGrid}>
        {weekdays.map((d, i) => (
          <div key={i} style={styles.weekdayCell}>
            {d}
          </div>
        ))}
      </div>
      <div style={styles.daysGrid}>
        {Array.from({ length: 28 }, (_, i) => {
          const day = i + 1;
          const isToday = day === today;
          return (
            <div
              key={i}
              style={styles.dayCell(isToday)}
              onMouseEnter={(e) => {
                if (!isToday) e.currentTarget.style.borderColor = T.active;
              }}
              onMouseLeave={(e) => {
                if (!isToday) e.currentTarget.style.borderColor = T.subtle;
              }}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}
