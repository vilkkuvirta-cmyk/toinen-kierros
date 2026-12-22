"use client";
import Image from "next/image";
import { useId, useRef } from "react";
import { DndContext, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Camera, ImagePlus, Loader2, X } from "lucide-react";
import { IMAGE_ACCEPT } from "@/lib/upload";

/** Tuotteen kuvat: raahaa järjestykseen (ensimmäinen on pääkuva), poista, kuvaa tai valitse uusia. */
export function ImageStrip({ images, busy, name, onChange, onFiles }: {
  images: string[]; busy: boolean; name: string; onChange: (images: string[]) => void; onFiles: (files: File[]) => void;
}) {
  const id = useId();
  const camera = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const take = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length) onFiles(files);
  };
  const btn = "flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:opacity-50";
  return (
    <div>
      {images.length > 0 && (
        <DndContext id={id} sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
          if (over && active.id !== over.id) onChange(arrayMove(images, images.indexOf(String(active.id)), images.indexOf(String(over.id))));
        }}>
          <SortableContext items={images} strategy={rectSortingStrategy}>
            <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {images.map((src, i) => <Thumb key={src} src={src} n={i + 1} name={name} disabled={busy} onRemove={() => onChange(images.filter((x) => x !== src))} />)}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={() => camera.current?.click()} className={`${btn} bg-ink text-white`}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />} {busy ? "Tallennetaan…" : "Ota kuva"}
        </button>
        <button type="button" disabled={busy} onClick={() => picker.current?.click()} className={`${btn} border border-line bg-white`}><ImagePlus className="size-4" /> Valitse kuvia</button>
      </div>
      <input ref={camera} type="file" accept={IMAGE_ACCEPT} capture="environment" hidden onChange={take} aria-label={`Ota kuva: ${name}`} />
      <input ref={picker} type="file" accept={IMAGE_ACCEPT} multiple hidden onChange={take} aria-label={`Valitse kuvia: ${name}`} />
    </div>
  );
}

function Thumb({ src, n, name, disabled, onRemove }: { src: string; n: number; name: string; disabled: boolean; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: src, disabled });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={`relative aspect-square ${isDragging ? "z-10" : ""}`}>
      <button type="button" {...attributes} {...listeners} aria-label={`Siirrä kuva ${n}: ${name}`}
        className={`relative block size-full cursor-grab touch-manipulation select-none overflow-hidden rounded-xl bg-soft [-webkit-touch-callout:none] ${isDragging ? "shadow-xl ring-2 ring-ink" : ""}`}>
        <Image src={src} alt="" fill sizes="160px" draggable={false} className="pointer-events-none object-cover" />
        {n === 1 && <span className="absolute bottom-1.5 left-1.5 rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-white">Pääkuva</span>}
      </button>
      <button type="button" disabled={disabled} onClick={onRemove} aria-label={`Poista kuva ${n}: ${name}`} className="absolute right-0 top-0 grid size-11 place-items-start justify-end p-1.5">
        <span className="grid size-7 place-items-center rounded-full bg-white shadow"><X className="size-4" /></span>
      </button>
    </li>
  );
}
