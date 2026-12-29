"use client";
// What an order's card and a piece of work share: the piece's photo, its measures in words, and whether its day has passed.
import { useEffect, useState } from "react";
import { dayNum, faDigits, gram, photoUrl, today } from "@/lib/hesab";

// a line item's own photo, fetched with this party's token; quietly absent if it fails, never a broken image
export function Photo({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let u = ""; let dead = false;
    photoUrl(id).then(r => { if (dead) return; u = r; setUrl(r); }).catch(() => {});
    return () => { dead = true; if (u) URL.revokeObjectURL(u); };
  }, [id]);
  return url ? <img className="hs-photo" src={url} alt="" /> : null;
}

export const late = (due: string, status: string) => status !== "done" && status !== "cancel" && dayNum(due) > 0 && dayNum(due) < today();
export const spec = (x: { qty: number; weight: number; carat: number }) => [x.qty > 1 ? faDigits(x.qty) + " عدد" : "", x.weight ? gram(x.weight) + " گرم" : "", x.carat ? "عیار " + faDigits(x.carat) : ""].filter(Boolean).join(" · ");
