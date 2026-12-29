// The brake for a wheel or a trackpad: the page stands still at the price and at the showcase, however hard the push; a little more push goes on.
// It never moves the page. It only says how much of a push may pass, before Lenis carries it out (components/Motion.tsx). On a phone the browser
// itself holds the page (scroll snap, app/tale.css): the first brake put the page back in every picture, and Safari on the iPhone, whose own
// momentum runs beside the page, fought it: it shook for seconds at every stop (owner, 2026-12-29: «گیر میکنه … جا میذاره»).
export const GATE = ({ height, stops, follower, clock = () => performance.now() }) => {
  let held = null, heldAt = 0, sum = null, last = -Infinity, size = 0, steady = 0, was = 0, wasAt = -Infinity;
  /** delta: the push; target: where the page is on its way to. Gives back what may pass of it */
  return (delta, target) => {
    if (!delta) return delta; const now = clock(), s = Math.abs(delta);
    steady = s >= size && s > 10 ? steady + 1 : 0;                                   // momentum only shrinks: four pushes that do not are a hand
    if (now - last > 110) wasAt = -Infinity; let kept = false; if (now - wasAt > 400) { kept = s > 2 && s >= was * .8 && wasAt > 0; was = s; wasAt = now; }      // … and so is a soft push that has not shrunk in .4 seconds
    const hand = now - last > 110 || s > size * 1.6 + 3 || steady > 3 || kept; last = now; size = s;
    if (held && Math.abs(target - held.px) > 2) held = null;                         // a key, a link or the bar moved the page
    if (held) {
      if (now - heldAt < 180 || Math.abs(follower() - held.v) > .2 * height()) { sum = null; return 0; }      // the story has not arrived yet
      if (hand && sum === null) sum = 0; if (sum === null) return 0;
      if (sum * delta < 0) sum = 0; sum += delta; if (Math.abs(sum) <= 56) return 0;
      held = null; sum = null;                                                       // goes on, but not past the next station
    }
    const next = target + delta, on = delta > 0 ? stops().find(p => target < p.px - 1 && p.px <= next) : stops().findLast(p => target > p.px + 1 && p.px >= next);
    if (!on) return delta; held = on; heldAt = now; sum = null; return on.px - target;
  };
};
