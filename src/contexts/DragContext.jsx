import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";

const DragCtx = createContext(null);

export function DragProvider({ children }) {
  const [isDragging, setDragging] = useState(false);
  const [dragType, setDragType] = useState(null);
  const [hotTileId, setHotTileId] = useState(null);
  const dragPayloadRef = useRef(null);

  const startDrag = useCallback((type, payload) => {
    setDragging(true);
    setDragType(type);
    dragPayloadRef.current = payload;
  }, []);

  const endDrag = useCallback(() => {
    setDragging(false);
    setDragType(null);
    setHotTileId(null);
    dragPayloadRef.current = null;
  }, []);

  const value = useMemo(
    () => ({
      isDragging,
      dragType,
      hotTileId,
      setHotTileId,
      startDrag,
      endDrag,
      dragPayloadRef,
    }),
    [isDragging, dragType, hotTileId, startDrag, endDrag],
  );

  return <DragCtx.Provider value={value}>{children}</DragCtx.Provider>;
}

export const useDrag = () => useContext(DragCtx);
