import { T } from "@constants";
import { mediaStyles as styles } from "./MediaGridWidget.styles";

export function MediaGridWidget({ widget }) {
  const items = widget.data.items || [];

  return (
    <div style={styles.container}>
      {items.map((item) => (
        <div
          key={item.id}
          style={styles.card}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = `${T.lime}50`;
            e.currentTarget.style.background = T.overlay;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = T.subtle;
            e.currentTarget.style.background = T.raised;
          }}
        >
          <p style={styles.quote}>"{item.text}"</p>
          <p style={styles.source}>— {item.source}</p>
        </div>
      ))}
    </div>
  );
}
