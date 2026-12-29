// The brake: whoever comes to a place of the menu by finger or wheel stands still there, however hard the push; a little more push lets go.
// sure: nobody goes on before the follower has reached the stop (here the page itself leaves behind the last one, which must not happen in the middle of a picture)
export const BRAKE = ({ height, scroll, jump, sure = false, signal }) => {
  let there = true
  let held = null, left = null, approaching = false
  let finger = false, inputAt = -Infinity, heldAt, direction
  let pushing = false, origin, startRaw, previous, still
  let wheelAt = -Infinity, lastSize = 0, steady = 0, sum = null

  function leave() {
    left = held
    approaching = true
    held = null
    pushing = false
    sum = null
  }

  function release() {
    held = left = null
    finger = pushing = false
    inputAt = wheelAt = -Infinity
    lastSize = 0
    sum = null
  }

  const on = (name, fn) => window.addEventListener(name, fn, { passive: true, signal })
  on('keydown', ({ key }) => {
    if (/^(Tab|Arrow(Up|Down|Left|Right)|PageUp|PageDown|Home|End| |Space|Spacebar)$/.test(key)) release()
  })
  on('touchstart', () => {
    finger = true
    inputAt = performance.now()
    sum = null
    if (!held) return
    jump(held.px)
    pushing = true
    previous = origin = held.px
    startRaw = held.v
    still = 0
  })
  function lift() {
    if (finger) inputAt = performance.now()
    finger = false
  }
  on('touchend', lift)
  on('touchcancel', lift)
  on('wheel', ({ deltaY, deltaMode }) => {
    const delta = deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? height() : 1)
    if (!delta) return
    const now = performance.now(), size = Math.abs(delta)
        // inertia only shrinks: four events that do not are a hand
    steady = size >= lastSize && size > 12 ? steady + 1 : 0
    const fresh = now - wheelAt > 110 || size > lastSize * 1.6 + 3 || steady > 3
    inputAt = wheelAt = now
    lastSize = size
    finger = pushing = false
    if (!held || now - heldAt < 180) return
    if (!there) { sum = null; return }
    if (fresh && sum === null) sum = 0
    if (sum === null) return
    if (sum * delta < 0) sum = 0
    sum += delta
    if (Math.abs(sum) > 70) leave()
  })

  function target(raw, y, stations, now) {
    const h = height(), px = scroll()
    there = !sure || !held || Math.abs(y - held.v) <= .2 * h
    if (!there && finger) { origin = px; startRaw = raw }
    if (held && (finger || pushing)) {
      const distance = (px - origin) * direction
      if (pushing ? Math.abs(distance) > .12 * h : distance > .30 * h || distance < -.12 * h) {
        leave()
      } else {
        still = !finger && px === previous ? still + 1 : 0
        previous = px
        if (still < 8) {
          const give = .3 * (raw - startRaw)
          return held.v + Math.max(-.05 * h, Math.min(.05 * h, give))
        }
        pushing = false
      }
    }

    // A fast push can release before the follower even reaches the stop.
    if (left) {
      const gap = Math.abs(y - left.v)
      if (gap <= .08 * h || (y - left.v) * direction >= 0 || (raw - left.v) * direction < 0) {
        approaching = false
      }
      if (!approaching && gap > .08 * h) left = null
    }
    if (!held && (finger || now - inputAt <= 2500)) {
      const down = raw > y
      const crosses = s => s.v !== left?.v && (down
        ? y < s.v && s.v <= raw
        : y > s.v && s.v >= raw)
      held = (down ? stations.find(crosses) : stations.findLast(crosses)) || null
      if (held) {
        direction = down ? 1 : -1
        heldAt = now
        origin = px
        startRaw = raw
        still = 0
      }
    }
    if (!held) return raw
    if (!finger && Math.abs(px - held.px) > 1) jump(held.px)
    return held.v
  }

  return { target, release, get held() { return held } }
}
