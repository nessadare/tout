import { DragProvider } from "@contexts/DragContext";
import { AppInner } from "./components/AppInner";

export default function App() {
  return (
    <DragProvider>
      <AppInner />
    </DragProvider>
  );
}
