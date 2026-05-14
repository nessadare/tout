// src/components/widgets/CalendarWidget.styles.js
import { T, FONTS } from "@constants";

export const calendarStyles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  weekdaysGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(7,1fr)",
    gap: 2,
    marginBottom: 1,
  },
  weekdayCell: {
    textAlign: "center",
    fontSize: 8,
    color: T.muted,
    fontFamily: FONTS.sans, // was monospace
  },
  daysGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(7,1fr)",
    gap: 2,
  },
  dayCell: (isToday) => ({
    height: 22,
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 9.5,
    fontFamily: FONTS.sans, // was monospace
    color: isToday ? T.void : T.secondary,
    background: isToday ? T.rose : "transparent",
    border: `1px solid ${isToday ? T.rose : T.subtle}`,
    fontWeight: isToday ? 800 : 400,
    cursor: "pointer",
    transition: "border-color 0.12s",
  }),
};
