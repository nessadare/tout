import { useMemo, useState, useLayoutEffect, useRef } from "react";
import { computeLayout } from "@utils/layoutEngine";

export function useGridLayout(tiles, activeLens, placeholderTile = false) {
  const gridRef = useRef(null);
  const [containerW, setContainerW] = useState(900);

  useLayoutEffect(() => {
    if (!gridRef.current) return;

    const updateWidth = () => {
      if (gridRef.current) {
        const width = gridRef.current.offsetWidth;
        if (width > 0) {
          setContainerW(width);
        }
      }
    };

    const ro = new ResizeObserver(() => {
      updateWidth();
    });

    ro.observe(gridRef.current);
    updateWidth(); // Initial measurement

    return () => ro.disconnect();
  }, []);

  const layout = useMemo(() => {
    // Only compute if we have valid data
    if (!tiles || tiles.length === 0 || containerW < 300) {
      return new Map([["__height__", { height: 600 }]]);
    }
    return computeLayout(tiles, activeLens, containerW, placeholderTile);
  }, [tiles, activeLens, containerW, placeholderTile]);

  return { gridRef, layout };
}
