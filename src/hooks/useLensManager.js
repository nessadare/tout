// src/hooks/useLensManager.js
import { useState, useRef, useCallback } from "react";
import { T, ALL_TAGS } from "@constants";

export function useLensManager(
  initialLenses,
  activeLens,
  setLens,
  setTiles,
  setSandbox
) {
  const [lenses, setLenses] = useState(initialLenses);
  const [isEditing, setIsEditing] = useState(false);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [draggedId, setDraggedId] = useState(null);
  const dragSourceRef = useRef(null);

  const handleEditToggle = useCallback(() => {
    setIsEditing((v) => !v);
    setRenamingId(null);
  }, []);

  const handleStartRename = useCallback((lens) => {
    if (!lens.renameable) return;
    setRenamingId(lens.id);
    setRenameValue(lens.name);
  }, []);

  const handleConfirmRename = useCallback(
    (newName) => {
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

      // Update tiles
      setTiles((prev) =>
        prev.map((tile) => ({
          ...tile,
          tags: tile.tags.map((t) => (t === oldTag ? newTag : t)),
        }))
      );
      // Update sandbox
      setSandbox((prev) =>
        prev.map((item) =>
          item.tag === oldTag ? { ...item, tag: newTag } : item
        )
      );
      // Update active lens
      if (activeLens.includes(oldTag)) {
        setLens((prev) => prev.map((t) => (t === oldTag ? newTag : t)));
      }
      // Update local lenses
      setLenses((prev) =>
        prev.map((l) => (l.id === renamingId ? { ...l, name: trimmed } : l))
      );
      setRenamingId(null);
    },
    [renamingId, lenses, setTiles, setSandbox, activeLens, setLens]
  );

  const handleDeleteLens = useCallback(
    (lens) => {
      if (!lens.deletable) return;
      const tagToDelete = lens.name;
      // Remove tag from tiles
      setTiles((prev) =>
        prev.map((tile) => ({
          ...tile,
          tags: tile.tags.filter((t) => t !== tagToDelete),
        }))
      );
      // Remove tag from sandbox
      setSandbox((prev) =>
        prev.map((item) =>
          item.tag === tagToDelete ? { ...item, tag: undefined } : item
        )
      );
      // Remove from active lens
      setLens((prev) => prev.filter((t) => t !== tagToDelete));
      // Remove from local list
      setLenses((prev) => prev.filter((l) => l.id !== lens.id));
    },
    [setTiles, setSandbox, setLens]
  );

  const handleReorder = useCallback((fromIdx, toIdx) => {
    if (fromIdx === toIdx) return;
    setLenses((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }, []);

  const handleDragStart = useCallback((e, idx, lens) => {
    if (!lens.deletable) return;
    dragSourceRef.current = idx;
    setDraggedId(lens.id);
    e.dataTransfer.setData("text/plain", idx.toString());
    e.dataTransfer.effectAllowed = "move";

    const chip = e.target.closest('[draggable="true"]');
    if (chip) {
      const clone = chip.cloneNode(true);
      clone.style.position = "absolute";
      clone.style.top = "-1000px";
      clone.style.color = T.void;
      clone.style.width = `${chip.offsetWidth}px`;
      document.body.appendChild(clone);
      e.dataTransfer.setDragImage(clone, 10, 10);
      setTimeout(() => document.body.removeChild(clone), 0);
    }
    e.currentTarget.style.opacity = "0.4";
  }, []);

  const handleDragEnd = useCallback((e) => {
    e.currentTarget.style.opacity = "";
    setDraggedId(null);
    dragSourceRef.current = null;
    document.querySelectorAll('[draggable="true"]').forEach((el) => {
      el.style.opacity = "";
      el.style.transform = "";
    });
  }, []);

  const handleDragOver = useCallback(
    (e, idx) => {
      e.preventDefault();
      if (dragSourceRef.current !== null && dragOverIndex !== idx) {
        setDragOverIndex(idx);
      }
    },
    [dragOverIndex]
  );

  const handleDragLeave = useCallback(() => {
    setDragOverIndex(null);
  }, []);

  const handleDrop = useCallback(
    (e, targetIdx) => {
      e.preventDefault();
      const fromIdx = parseInt(e.dataTransfer.getData("text/plain"));
      if (!isNaN(fromIdx) && fromIdx !== targetIdx) {
        handleReorder(fromIdx, targetIdx);
      }
      setDragOverIndex(null);
      document.querySelectorAll('[draggable="true"]').forEach((el) => {
        el.style.opacity = "";
      });
    },
    [handleReorder]
  );

  const handleLensClick = useCallback(
    (lens) => {
      if (isEditing) return;
      if (lens.name === "Everything") {
        setLens([]);
      } else {
        setLens((prev) =>
          prev.includes(lens.name)
            ? prev.filter((t) => t !== lens.name)
            : [...prev, lens.name]
        );
      }
    },
    [isEditing, setLens]
  );

  const handleAddLens = useCallback(() => {
    setLenses((prev) => {
      const newId = `tag-${Date.now()}`;
      // Generate unique name: "Tag X" where X is next number
      const nextNumber =
        prev.filter((l) => l.name.startsWith("Tag ")).length + 1;
      const newTag = `Tag ${nextNumber}`;
      const newLens = {
        id: newId,
        name: newTag,
        deletable: true,
        renameable: true,
      };
      // Immediately set rename mode for the new lens
      setRenamingId(newId);
      setRenameValue(newTag);
      return [...prev, newLens];
    });
  }, []);
  
  return {
    lenses,
    isEditing,
    renamingId,
    renameValue,
    setRenameValue,
    dragOverIndex,
    draggedId,
    handleEditToggle,
    handleStartRename,
    handleConfirmRename,
    handleDeleteLens,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleLensClick,
    handleAddLens,
  };
}
