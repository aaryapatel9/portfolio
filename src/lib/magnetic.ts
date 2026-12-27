import type { PointerEvent } from "react";

export function moveMagnetic(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;

  const button = event.currentTarget;
  const rect = button.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  button.style.setProperty("--pull-x", `${x * 14}px`);
  button.style.setProperty("--pull-y", `${y * 8}px`);
}
