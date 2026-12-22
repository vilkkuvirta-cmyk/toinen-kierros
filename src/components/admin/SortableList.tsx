"use client";
import { useId } from "react";
import { DndContext, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

/** Raahattava lista: hiiri, kosketus ja näppäimistö. Raahaus alkaa kahvasta, joten sivun vieritys toimii normaalisti. */
export function SortableList<T extends { id: string }>({ items, onReorder, label, children }: {
  items: T[]; onReorder: (ids: string[]) => void; label: (item: T) => string; children: (item: T, index: number) => React.ReactNode;
}) {
  const id = useId();
  const ids = items.map((i) => i.id);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 80, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };
  return (
    <DndContext id={id} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className="space-y-2">
          {items.map((item, i) => <Row key={item.id} id={item.id} label={label(item)}>{children(item, i)}</Row>)}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function Row({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={`relative flex items-center gap-1 rounded-2xl bg-white pr-2 ${isDragging ? "z-10 shadow-xl ring-2 ring-ink" : ""}`}>
      <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Siirrä: ${label}`} className="grid h-14 w-11 shrink-0 cursor-grab touch-none select-none place-items-center text-neutral-400 active:cursor-grabbing">
        <GripVertical className="size-5" />
      </button>
      {children}
    </li>
  );
}
