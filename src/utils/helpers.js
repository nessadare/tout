import { T } from "@constants";

// focusRing based on tile color for better consistency across themes, with a fallback to T.focus if tile color is unavailable

export const focusProps = (color) => ({
  onFocus: (e) => {
    e.currentTarget.style.borderColor = color ? `${color}50` : T.focus;
    e.currentTarget.style.boxShadow = color
      ? `0 0 0 1px ${color}40, 0 0 18px ${color}14`
      : T.focusRing;
  },
  onBlur: (e) => {
    e.currentTarget.style.borderColor = T.subtle;
    e.currentTarget.style.boxShadow = "none";
  },
});

