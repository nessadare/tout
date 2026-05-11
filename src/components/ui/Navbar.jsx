import { useState, useRef } from "react";
import { T, ALL_TAGS } from "@constants";
import { focusProps } from "@utils/helpers";
import { TagChip } from "./TagChip";

export function Navbar({
  activeLens,
  setLens,
  setCmdOpen,
  setSandboxOpen,
  sandbox,
  tiles, // new
  setTiles, // new
  setSandbox, // new
}) {
  // Build mutable lenses from ALL_TAGS + "Everything"
  const initialLenses = [
    {
      id: "everything",
      name: "Everything",
      deletable: false,
      renameable: false,
    },
    ...ALL_TAGS.map((tag, idx) => ({
      id: `tag-${idx}`,
      name: tag,
      deletable: true,
      renameable: true,
    })),
  ];
  const [lenses, setLenses] = useState(initialLenses);
  const [isEditingLenses, setIsEditingLenses] = useState(false);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [dropIndex, setDropIndex] = useState(null);
  const [draggedId, setDraggedId] = useState(null);
  const dragSourceRef = useRef(null);

  const handleEditToggle = () => {
    setIsEditingLenses((v) => !v);
    setRenamingId(null);
  };

  const handleStartRename = (lens) => {
    if (!lens.renameable) return;
    setRenamingId(lens.id);
    setRenameValue(lens.name);
  };

  const handleConfirmRename = (newName) => {
    if (!renamingId) return;
    const oldLens = lenses.find((l) => l.id === renamingId);
    if (!oldLens) return;
    const trimmed = newName.trim();
    if (!trimmed) {
      setRenamingId(null);
      return;
    }
    const oldTag = oldLens.name;
    const newTag = trimmed;

    // Update tiles: replace old tag with new tag
    setTiles((prev) =>
      prev.map((tile) => ({
        ...tile,
        tags: tile.tags.map((t) => (t === oldTag ? newTag : t)),
      }))
    );

    // Update sandbox items that have this tag
    setSandbox((prev) =>
      prev.map((item) =>
        item.tag === oldTag ? { ...item, tag: newTag } : item
      )
    );

    // Update active lens if it contains the old tag
    if (activeLens.includes(oldTag)) {
      setLens((prev) => prev.map((t) => (t === oldTag ? newTag : t)));
    }

    // Update local lenses list
    setLenses((prev) =>
      prev.map((l) => (l.id === renamingId ? { ...l, name: trimmed } : l))
    );

    setRenamingId(null);
  };

    const handleDeleteLens = (lens) => {
      if (!lens.deletable) return;
      const tagToDelete = lens.name;

      // Remove tag from all tiles
      setTiles((prev) =>
        prev.map((tile) => ({
          ...tile,
          tags: tile.tags.filter((t) => t !== tagToDelete),
        }))
      );

      // Remove tag from sandbox items
      setSandbox((prev) =>
        prev.map((item) =>
          item.tag === tagToDelete ? { ...item, tag: undefined } : item
        )
      );

      // Remove from active lens
      setLens((prev) => prev.filter((t) => t !== tagToDelete));

      // Remove from local lenses list
      setLenses((prev) => prev.filter((l) => l.id !== lens.id));
    };


  const handleReorder = (fromIdx, toIdx) => {
    if (fromIdx === toIdx) return;
    setLenses((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleDragStart = (e, idx, lens) => {
    if (!lens.deletable) return;
    dragSourceRef.current = idx;
    setDraggedId(lens.id);
    e.dataTransfer.setData("text/plain", idx.toString());
    e.dataTransfer.effectAllowed = "move";

    // Clone the chip for drag image
    const chip = e.target.closest('[draggable="true"]');
    if (chip) {
      const clone = chip.cloneNode(true);
      clone.style.position = "absolute";
      clone.style.top = "-1000px";
      // clone.style.background = T.gold;
      clone.style.color = T.void;
      // clone.style.border = `1px solid ${T.gold}`;
      clone.style.width = `${chip.offsetWidth}px`;
      document.body.appendChild(clone);
      e.dataTransfer.setDragImage(clone, 10, 10);
      setTimeout(() => document.body.removeChild(clone), 0);
    }

    e.currentTarget.style.opacity = "0.4";
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = "";
    setDraggedId(null);
    dragSourceRef.current = null;
    document.querySelectorAll('[draggable="true"]').forEach((el) => {
      el.style.opacity = "";
      el.style.transform = "";
    });
  };

  const handleDragOver = (e, idx) => {
    e.preventDefault();
    if (dragSourceRef.current !== null && dropIndex !== idx) {
      setDropIndex(idx);
    }
  };

  const handleDragLeave = () => {
    setDropIndex(null);
  };

  const handleDrop = (e, targetIdx) => {
    e.preventDefault();
    const fromIdx = parseInt(e.dataTransfer.getData("text/plain"));
    if (!isNaN(fromIdx) && fromIdx !== targetIdx) {
      handleReorder(fromIdx, targetIdx);
    }
    setDropIndex(null);
    document.querySelectorAll('[draggable="true"]').forEach((el) => {
      el.style.opacity = "";
    });
  };

  const handleLensClick = (lens) => {
    if (isEditingLenses) return;
    if (lens.name === "Everything") {
      setLens([]);
    } else {
      setLens((prev) =>
        prev.includes(lens.name)
          ? prev.filter((t) => t !== lens.name)
          : [...prev, lens.name]
      );
    }
  };



  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 30,
        background: `${T.base}EC`,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: `1px solid ${T.hairline}`,
        padding: "16px 32px",
        display: "flex",
        alignItems: "center",
        gap: 20,
      }}
    >
      {/* Logo (unchanged) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: `linear-gradient(135deg,${T.gold},${T.violet})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            fontWeight: 900,
            color: T.void,
            fontFamily: "'Syne',sans-serif",
          }}
        >
          T
        </div>
        <div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 900,
              letterSpacing: "0.15em",
              color: T.primary,
              fontFamily: "'Syne',sans-serif",
            }}
          >
            TOUT
          </div>
          <div
            style={{
              fontSize: 8.5,
              color: T.muted,
              letterSpacing: "0.08em",
              marginTop: -1,
              fontFamily: "monospace",
            }}
          >
            LIFE OS
          </div>
        </div>
      </div>

      {/* Lenses area */}
      <div
        style={{
          display: "flex",
          gap: 6,
          flex: 1,
          flexWrap: "wrap",
          padding: "0 16px",
          alignItems: "center",
        }}
      >
        {lenses.map((lens, idx) => {
          const isActive =
            lens.name === "Everything"
              ? activeLens.length === 0
              : activeLens.includes(lens.name);
          const isRenaming = renamingId === lens.id;
          const draggable = isEditingLenses && lens.deletable;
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
              style={{
                position: "relative",
                marginLeft: dropIndex === idx && dropIndex !== 0 ? "4px" : 0,
              }}
            >
              {/* Display a yellow insertion marker */}
              {dropIndex === idx && (
                <div
                  style={{
                    position: "absolute",
                    left: -6,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 3,
                    height: 20,
                    background: T.gold,
                    borderRadius: 2,
                    boxShadow: `0 0 6px ${T.gold}`,
                    pointerEvents: "none",
                  }}
                />
              )}
              <TagChip
                tag={lens.name}
                active={isActive}
                onClick={() => handleLensClick(lens)}
                xs={false}
                isEditing={isEditingLenses}
                isRenaming={isRenaming}
                renameValue={renameValue}
                onRenameChange={setRenameValue}
                onRenameConfirm={handleConfirmRename}
                onRenameCancel={() => setRenamingId(null)}
                onDelete={
                  lens.deletable ? () => handleDeleteLens(lens) : undefined
                }
                dragHandle={isEditingLenses && lens.deletable}
                onDoubleClick={
                  isEditingLenses ? () => handleStartRename(lens) : undefined
                }
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                // extra: apply a glowing yellow outline when dropIndex matches
                styleOverride={dragStyle}
              />
            </div>
          );
        })}

        {/* Edit toggle button */}
        <button
          onClick={handleEditToggle}
          style={{
            fontSize: 11,
            color: isEditingLenses ? T.gold : T.muted,
            opacity: isEditingLenses ? 1 : 0.6,
            background: "none",
            border: "none",
            cursor: "pointer",
            fontFamily: "monospace",
            padding: "4px 8px",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = T.gold)}
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = isEditingLenses ? T.gold : T.muted)
          }
        >
          {isEditingLenses ? "Done" : "✎"}
        </button>
      </div>

      {/* Right buttons (unchanged) */}
      <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
        <button
          onClick={() => setCmdOpen(true)}
          {...focusProps}
          style={{
            background: T.surface,
            border: `1px solid ${T.subtle}`,
            borderRadius: 9,
            padding: "8px 14px",
            color: T.secondary,
            cursor: "pointer",
            fontSize: 11,
            fontFamily: "monospace",
            outline: "none",
            transition: "border-color 0.15s",
          }}
        >
          ⌘K
        </button>
        <button
          onClick={() => setSandboxOpen(true)}
          {...focusProps}
          style={{
            background: T.gold10,
            border: `1px solid ${T.gold}35`,
            borderRadius: 9,
            padding: "8px 16px",
            color: T.gold,
            cursor: "pointer",
            fontSize: 10.5,
            fontFamily: "monospace",
            fontWeight: 800,
            letterSpacing: "0.06em",
            display: "flex",
            alignItems: "center",
            gap: 7,
            outline: "none",
            transition: "background 0.15s",
          }}
        >
          ◈ SANDBOX
          {sandbox.length > 0 && (
            <span
              style={{
                background: T.gold,
                color: T.void,
                borderRadius: 999,
                padding: "2px 7px",
                fontSize: 9.5,
                fontWeight: 900,
              }}
            >
              {sandbox.length}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
