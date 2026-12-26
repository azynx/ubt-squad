import { useEffect, useRef, useState } from "react";
/** Prop-driven motion; cleans up on unmount/prop changes and honors live OS preference. */
export function useAnimatedNumber(target: number, animate = true) {
  const [value, setValue] = useState(target),
    current = useRef(target);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      start: number | undefined,
      from = current.current;
    const settle = () => {
      cancelAnimationFrame(frame);
      current.current = target;
      setValue(target);
    };
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / 360),
        next = from + (target - from) * (1 - (1 - t) ** 3);
      current.current = next;
      setValue(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    if (!animate || media.matches) settle();
    else frame = requestAnimationFrame(step);
    const changed = () => {
      if (media.matches) settle();
    };
    media.addEventListener("change", changed);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", changed);
    };
  }, [target, animate]);
  return value;
}
