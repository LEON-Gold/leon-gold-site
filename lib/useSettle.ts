import { useLayoutEffect, useRef } from "react";
import { settle } from "@/design/silk/motion";

/** what a choice changes in place (another category, another month) fades in and settles: put the returned ref on that part.
    `key` names the choice; the first view and a change of anything else on the page do not move it. */
export function useSettle<T extends HTMLElement>(key: string) {
  const el = useRef<T>(null), was = useRef(key);
  useLayoutEffect(() => { if (was.current === key) return; was.current = key; settle(el.current); }, [key]);
  return el;
}
