// src/components/ui/Navbar.jsx
import { T, ALL_TAGS } from "@constants";
import { focusProps } from "@utils/helpers";
import { TagChip } from "./TagChip";
import { navbarStyles as styles } from "./Navbar.styles";
import { useLensManager } from "@hooks/useLensManager";

// ----- Subcomponents -----
const Logo = () => (
  <div style={styles.logoContainer}>
    <div style={styles.logoBox}>T</div>
    <div>
      <div style={styles.toutTitle}>TOUT</div>
      <div style={styles.toutSub}>LIFE OS</div>
    </div>
  </div>
);

const RightButtons = ({ setCmdOpen, setSandboxOpen, sandboxLength }) => (
  <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
    <button
      onClick={() => setCmdOpen(true)}
      {...focusProps}
      style={styles.cmdButton}
    >
      ⌘K
    </button>
    <button
      onClick={() => setSandboxOpen(true)}
      {...focusProps}
      style={styles.sandboxButton}
    >
      ◈ SANDBOX
      {sandboxLength > 0 && (
        <span style={styles.sandboxBadge}>{sandboxLength}</span>
      )}
    </button>
  </div>
);

// ----------------------------------------------------------------------
export function Navbar({
  activeLens,
  setLens,
  setCmdOpen,
  setSandboxOpen,
  sandbox,
  tiles,
  setTiles,
  setSandbox,
  // lens props from AppInner – aliased to original expected names
  lenses,
  isEditingLenses: isEditing,
  renamingId,
  renameValue,
  setRenameValue,
  dragOverIndex,
  draggedId,
  onEditToggle: handleEditToggle,
  onStartRename: handleStartRename,
  onConfirmRename: handleConfirmRename,
  onDeleteLens: handleDeleteLens,
  onDragStart: handleDragStart,
  onDragEnd: handleDragEnd,
  onDragOver: handleDragOver,
  onDragLeave: handleDragLeave,
  onDrop: handleDrop,
  onLensClick: handleLensClick,
  onAddLens,
}) {
  const handleLensClickWrapper = (lens) => {
    // Note: onLensClick already handles Everything vs normal.
    // But we need to adapt: onLensClick expects lens object.
    onLensClick(lens);
  };

  return (
    <header style={styles.header}>
      <Logo />

      <div style={styles.lensesArea}>
        {lenses.map((lens, idx) => {
          const isActive =
            lens.name === "Everything"
              ? activeLens.length === 0
              : activeLens.includes(lens.name);
          const isRenaming = renamingId === lens.id;
          const draggable = isEditing && lens.deletable;
          const isDraggingThis = draggedId === lens.id;
          const dragStyle = isDraggingThis
            ? {
                opacity: 0.5,
                transform: "scale(0.94)",
                transition: "all 0.1s ease",
              }
            : {};

          return (
            <div
              key={lens.id}
              draggable={draggable}
              onDragStart={(e) => draggable && handleDragStart(e, idx, lens)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => draggable && handleDragOver(e, idx)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => draggable && handleDrop(e, idx)}
              style={styles.lensWrapper(
                dragOverIndex === idx && dragOverIndex !== 0 ? "4px" : 0
              )}
            >
              {dragOverIndex === idx && <div style={styles.dropMarker} />}
              <TagChip
                tag={lens.name}
                active={isActive}
                onClick={() => handleLensClick(lens)}
                xs={false}
                isEditing={isEditing}
                isRenaming={isRenaming}
                renameValue={renameValue}
                onRenameChange={setRenameValue}
                onRenameConfirm={handleConfirmRename}
                onRenameCancel={() => setRenamingId(null)}
                onDelete={
                  lens.deletable ? () => handleDeleteLens(lens) : undefined
                }
                dragHandle={draggable}
                onDoubleClick={
                  isEditing ? () => handleStartRename(lens) : undefined
                }
                styleOverride={dragStyle}
              />
            </div>
          );
        })}
        {isEditing && (
          <button
            onClick={onAddLens}
            style={styles.addLensButton}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = T.overlay;
              e.currentTarget.style.borderColor = T.gold;
              e.currentTarget.style.color = T.gold;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = T.overlay;
              e.currentTarget.style.borderColor = T.hairline;
              e.currentTarget.style.color = T.secondary;
            }}
            title="Add new lens"
          >
            +
          </button>
        )}{" "}
        {isEditing ? (
          <button
            onClick={handleEditToggle}
            style={styles.editButton(isEditing)}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = 0.6;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = 1;
            }}
          >
            Done
          </button>
        ) : (
          <button
            onClick={handleEditToggle}
            style={styles.editButton(isEditing)}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = T.secondary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = T.muted;
            }}
          >
            ✎
          </button>
        )}
      </div>

      <RightButtons
        setCmdOpen={setCmdOpen}
        setSandboxOpen={setSandboxOpen}
        sandboxLength={sandbox.length}
      />
    </header>
  );
}
