// Curves share a moving spine. Each strand has its own phase, spread and colour.
export function animateLight(canvas: HTMLCanvasElement, core: HTMLElement, paused: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const glow = document.createElement('canvas')
  const haze = glow.getContext('2d')!
  const scene = canvas.parentElement!
  const hero = scene.closest('section')!
  let width = 0, height = 0, unit = 1, cx = 0, cy = 0
  let targetX = 0, targetY = 0, mx = 0, my = 0
  let frame = 0, time = 0, last = 0, visible = false
  let seed = 101
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const dust = Array.from({length: 590}, () => ({
    x: random(), y: random(), speed: random(), r: random() ** 4, phase: random() * Math.PI * 2,
  }))
  const threads = Array.from({length: 96}, (_, i) => ({
    group: i % 3, offset: (random() - .5) ** 3 * 8, phase: random() * 6,
    alpha: i < 6 ? .85 : .06 + .31 * random(), thin: .35 + random() * .85,
  }))
  // Distances in units of the central illustration, independent of viewport ratio.
  function curve(x: number, group: number, offset: number, phase: number, scroll: number) {
    const t = time * .55
    const twist = Math.sin(4 * x + t + group * 1.1)
    const spine = -.54 * x - .17 * Math.sin(4.8 * x - 2.1 + .32 * Math.sin(t))
    const drift = .038 * Math.cos(x * 6 + phase + t) + .12 * offset * twist
    const fold = group === 0 ? -.14 : group === 1 ? .09 : .29 + .13 * Math.sin(4.1 * x + t)
    return cy + unit * (spine + fold + drift + offset * .08 + .04 * Math.sin(t + group) +
      scroll * (.45 * Math.sin(x * 3 + scroll * 3) - x * .62)) + my * 24
  }

  function strand(xStart: number, group: number, offset: number, phase: number, scroll: number) {
    const path = new Path2D()
    const end = (width - cx) / unit + .08
    for (let x = xStart; x <= end; x += .016) {
      path.lineTo(cx + x * unit, curve(x, group, offset, phase, scroll))
    }
    return path
  }

  const draw = (now: number) => {
    if (!paused && visible) frame = requestAnimationFrame(draw)
    if (last && now - last < 1000 / 32) return
    if (last) time += Math.min(60, now - last) / 1000
    last = now
    const scroll = paused ? 0 : Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight))
    mx += (targetX - mx) * .075
    my += (targetY - my) * .075
    const shift = Math.sin(time * 1.1) * 9 + my * 12 + scroll * unit * .36
    core.style.transform = `translate3d(${mx * 17}px,${shift}px,0) rotate(${mx * 3 + scroll * 24}deg) scale(${1 - scroll * .4})`
    ctx.clearRect(0, 0, width, height)
    haze.clearRect(0, 0, width, height)
    const start = Math.max(-cx / unit - .1, -1.7)
    const colors = [
      ['#185dff','#00c9f6','#2fffb1'],
      ['#085aff','#03ffff','#00fbc3'],
      ['#323bff','#0070ff','#00acff'],
    ]
    const gradients = colors.map(([left, middle, right]) => {
      const gradient = ctx.createLinearGradient(cx - unit * 1.6, 0, cx + unit * .8, 0)
      gradient.addColorStop(0, 'transparent')
      gradient.addColorStop(.27, left)
      gradient.addColorStop(.58, middle)
      gradient.addColorStop(1, right)
      return gradient
    })
    // Render the bloom at low resolution, keeping the fine filaments sharp.
    for (let g = 0; g < 3; g++) {
      const path = strand(start, g, 0, g, scroll)
      haze.strokeStyle = gradients[g]
      for (const size of [.48, .24, .095, .04]) {
        haze.globalAlpha = size > .3 ? .09 : .18
        haze.lineWidth = unit * size
        haze.stroke(path)
      }
    }
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = .9
    ctx.drawImage(glow, 0, 0, width, height)
    for (const {group, offset, phase, alpha, thin} of threads) {
      const path = strand(start, group, offset, phase, scroll)
      ctx.strokeStyle = gradients[group]
      ctx.globalAlpha = alpha
      ctx.lineWidth = thin
      ctx.stroke(path)
      if (alpha > .27) {
        ctx.globalAlpha = alpha * .09
        ctx.lineWidth = thin * 9
        ctx.stroke(path)
      }
    }
    dust.forEach(({x, y, phase, speed, r}, i) => {
      const along = i < 250
      const u = (x + time * (.02 + speed * .036)) % 1
      const k = start + u * ((width - cx) / unit - start)
      const px = along ? cx + k * unit : x * width + Math.sin(time * speed + phase) * 16
      const py = along ? curve(k, i % 3, (y - .5) * 2, phase, scroll) : y * height + Math.cos(time * speed + phase) * 15
      const fade = along ? Math.min(1, u * 9, (1-u) * 18) : .75
      ctx.globalAlpha = fade * (.6 + .4 * Math.sin(phase + time * 1.8))
      ctx.fillStyle = i % 4 ? '#58baff' : '#54ffd9'
      const radius = (.5 + 1.55 * r) * Math.min(1, unit / 440)
      ctx.beginPath()
      ctx.arc(px, py, radius, 0, Math.PI * 2)
      ctx.fill()
      if (r > .96 && !along) {
        ctx.fillStyle = '#b6faff'
        ctx.fillRect(px - radius * 4, py - .45, radius * 8, .9)
        ctx.fillRect(px - .45, py - radius * 4, .9, radius * 8)
      }
      if (r > .8) {
        ctx.globalAlpha *= .17
        ctx.beginPath()
        ctx.arc(px, py, radius * 2.6, 0, Math.PI * 2)
        ctx.fill()
      }
    })
  }

  const resize = () => {
    width = scene.clientWidth
    height = scene.clientHeight
    unit = core.offsetWidth
    if (!unit || !height) return
    cx = core.offsetLeft
    cy = core.offsetTop - unit * .03
    const ratio = Math.min(devicePixelRatio, 1.6, Math.sqrt(2500000 / (width * height)))
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.scale(ratio, ratio)
    glow.width = Math.ceil(width / 18)
    glow.height = Math.ceil(height / 18)
    haze.scale(glow.width / width, glow.height / height)
    haze.globalCompositeOperation = 'lighter'
    haze.filter = 'blur(1.25px)'
    cancelAnimationFrame(frame)
    last = 0
    draw(performance.now())
  }
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    targetX = event.clientX / innerWidth * 2 - 1
    targetY = event.clientY / innerHeight * 2 - 1
  }
  const reset = () => { targetX = targetY = 0 }
  const sizes = new ResizeObserver(resize)
  sizes.observe(scene)
  sizes.observe(core)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    cancelAnimationFrame(frame)
    if (visible && !paused) {
      last = 0
      frame = requestAnimationFrame(draw)
    }
  })
  observer.observe(scene)
  if (!paused) {
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', reset)
  }
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    sizes.disconnect()
    hero.removeEventListener('pointermove', move)
    hero.removeEventListener('pointerleave', reset)
  }
}
