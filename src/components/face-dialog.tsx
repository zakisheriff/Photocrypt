"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { boxBetween, moveBox, resizeBox, type Box } from "@/lib/boxes";
import type { StagedPhoto } from "@/lib/types";
import styles from "./face-dialog.module.css";
import { CloseIcon, PlusIcon } from "./icons";

const MIDDLE: Box = { x: 0.3, y: 0.2, width: 0.4, height: 0.4 };
const KEY_STEP = 0.02;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

type Drag = { x: number; y: number; index: number; box?: Box; resizing: boolean };
type Props = { photo: StagedPhoto; onDone: (faces: Box[]) => void; onClose: () => void };

export function FaceDialog({ photo, onDone, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag>(undefined);
  const [boxes, setBoxes] = useState(photo.faces);
  const [unreadable, setUnreadable] = useState(false);

  useEffect(() => dialog.current?.showModal(), []);

  const showPhoto = useCallback(
    (image: HTMLImageElement) => {
      const url = URL.createObjectURL(photo.file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [photo.file],
  );

  const position = (event: PointerEvent) => {
    const { left, top, width, height } = area.current!.getBoundingClientRect();
    return { x: (event.clientX - left) / width, y: (event.clientY - top) / height };
  };
  const replace = (index: number, box: Box) =>
    setBoxes((current) => {
      const next = [...current];
      next[index] = box;
      return next;
    });

  const start = (event: PointerEvent, index = boxes.length, resizing = false) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    area.current!.setPointerCapture(event.pointerId);
    drag.current = { ...position(event), index, box: boxes[index], resizing };
  };
  const move = (event: PointerEvent) => {
    if (!drag.current) return;
    const { x, y, index, box, resizing } = drag.current;
    const now = position(event);
    const next = !box
      ? boxBetween(x, y, now.x, now.y)
      : (resizing ? resizeBox : moveBox)(box, now.x - x, now.y - y);
    if (next) replace(index, next);
  };
  const stop = () => {
    drag.current = undefined;
  };

  return (
    <dialog
      ref={dialog}
      data-theme="dark"
      className={styles.dialog}
      aria-label={`Mark faces in ${photo.file.name}`}
      onClose={onClose}
    >
      <div className={styles.bar}>
        <h2>Draw a box over each face</h2>
        <GlassButton
          icon={<CloseIcon />}
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        />
      </div>
      <div className={styles.stage}>
        {unreadable ? (
          <p>This browser can&apos;t show this photo. Convert it to JPEG or PNG and add it again.</p>
        ) : (
          <div
            ref={area}
            className={styles.area}
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={stop}
            onPointerCancel={stop}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local file, nothing to optimize */}
            <img ref={showPhoto} alt="" draggable={false} onError={() => setUnreadable(true)} />
            {boxes.map((box, index) => (
              <div
                key={index}
                role="group"
                tabIndex={0}
                className={styles.box}
                aria-label={`Face ${index + 1}. Arrow keys move it, Shift and arrow keys resize it.`}
                style={{
                  left: `${box.x * 100}%`,
                  top: `${box.y * 100}%`,
                  width: `${box.width * 100}%`,
                  height: `${box.height * 100}%`,
                }}
                onPointerDown={(event) => start(event, index)}
                onKeyDown={(event) => {
                  const arrow = ARROWS[event.key];
                  if (!arrow) return;
                  event.preventDefault();
                  replace(index, (event.shiftKey ? resizeBox : moveBox)(box, ...arrow));
                }}
              >
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={`Remove face ${index + 1}`}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => setBoxes(boxes.filter((_, other) => other !== index))}
                >
                  <CloseIcon />
                </button>
                <span
                  className={styles.corner}
                  onPointerDown={(event) => start(event, index, true)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
      <p className={styles.explain}>
        Cover the whole head, including hair and ears. Drag a box to move it, or its corner to resize
        it.
      </p>
      <div className={styles.bottom}>
        <GlassButton icon={<PlusIcon />} onClick={() => setBoxes([...boxes, MIDDLE])}>
          Add a Box
        </GlassButton>
        <GlassButton variant="filled" disabled={!boxes.length} onClick={() => onDone(boxes)}>
          Done
        </GlassButton>
      </div>
    </dialog>
  );
}
