import { T } from "@constants";
import { GhostItem } from "@components/ui/GhostItem";
import { resourceStyles as styles } from "./ResourceWidget.styles";

const ResourceItem = ({ item }) => (
  <div
    style={styles.itemCard}
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = `${T.teal}50`;
      e.currentTarget.style.background = T.overlay;
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = T.subtle;
      e.currentTarget.style.background = T.raised;
    }}
  >
    <div style={styles.itemContent}>
      <div style={styles.itemTitle}>{item.title}</div>
      <div style={styles.itemSubtitle}>{item.subtitle}</div>
    </div>
    <div style={styles.itemMeta}>
      {item.tag && <span style={styles.tag}>{item.tag}</span>}
      {item.rating > 0 && (
        <span style={styles.stars(item.rating)}>
          {"★".repeat(item.rating)}
          {"☆".repeat(5 - item.rating)}
        </span>
      )}
      <span style={styles.linkIcon}>↗</span>
    </div>
  </div>
);

export function ResourceWidget({ widget, onUpdate }) {
  const items = widget.data.items || [];
  const ghosts = (widget.ghosts || []).filter((g) => g.status === "proposed");

  const acceptGhost = (ghost) => {
    onUpdate({
      ...widget,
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
      {items.map((item) => (
        <ResourceItem key={item.id} item={item} />
      ))}

      {ghosts.length > 0 && (
        <div style={styles.ghostsSection}>
          <div style={styles.ghostsLabel}>Suggestions</div>
          {ghosts.map((g) => (
            <GhostItem
              key={g.id}
              ghost={g}
              onAccept={() => acceptGhost(g)}
              onDismiss={() => dismissGhost(g.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
