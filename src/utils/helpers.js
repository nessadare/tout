import { T } from "@constants";

export const focusProps = {
  onFocus: (e) => (e.currentTarget.style.boxShadow = T.focusRing),
  onBlur: (e) => (e.currentTarget.style.boxShadow = "none"),
};
