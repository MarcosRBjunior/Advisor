import { useEffect, useRef } from "react";

/** Reveals the element when it becomes active. */
export function useScrollIntoView<Element extends HTMLElement>(
  isActive: boolean,
) {
  const ref = useRef<Element>(null);

  useEffect(() => {
    if (isActive) ref.current?.scrollIntoView({ block: "nearest" });
  }, [isActive]);

  return ref;
}
