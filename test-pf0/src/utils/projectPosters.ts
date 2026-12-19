/* src/utils/projectPosters.ts - Bespoke procedural cover art for every project.
 *
 * Zero network assets: each poster is drawn once on a 2D canvas (1200x750 logical
 * px, rendered at 2x for crisp hi-DPI), encoded to a JPEG data-URL and cached.
 * Motifs are deterministic (seeded RNG) so a reload always paints the same art.
 *
 *   aether      concentric audio / mood waves        (3D / Creative)
 *   nexus       AST code-graph under an aurora       (AI code reviewer)
 *   syncboard   live node grid + isometric Kanban    (real-time collab)
 *   pulsecloud  glowing Kubernetes cluster topology  (DevOps)
 *   fintrack    precision double-entry ledger waves  (PERN ledger)
 *   visionpulse neural heat-scan concentric grid     (medical AI)
 */

const W = 1200
const H = 750
const SCALE = 2
const BONE = '#EAE5E1'

type Ctx = CanvasRenderingContext2D
type Rand = () => number

/* ---------- Helpers ---------- */

function makeRng(seed: number): Rand {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

function rgba(hex: string, a: number): string {
  const [r, g, b] = rgb(hex)
  return `rgba(${r},${g},${b},${a})`
}

function glow(ctx: Ctx, x: number, y: number, r: number, hex: string, a: number): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, rgba(hex, a))
  g.addColorStop(1, rgba(hex, 0))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function hexagon(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 6
    const px = x + Math.cos(a) * r
    const py = y + Math.sin(a) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/* Obsidian ground + tinted bloom + faint technical grid */
function paintBase(ctx: Ctx, accent: string, focusX: number, focusY: number): void {
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#0B0B0C')
  bg.addColorStop(1, '#060607')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  glow(ctx, focusX, focusY, 520, accent, 0.2)
  glow(ctx, focusX, focusY, 240, accent, 0.12)

  ctx.strokeStyle = 'rgba(234,229,225,0.045)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let x = 0; x <= W; x += 48) {
    ctx.moveTo(x + 0.5, 0)
    ctx.lineTo(x + 0.5, H)
  }
  for (let y = 0; y <= H; y += 48) {
    ctx.moveTo(0, y + 0.5)
    ctx.lineTo(W, y + 0.5)
  }
  ctx.stroke()
}

/* Corner ticks, bottom-left legibility shade, edge vignette and fine grain */
function paintFinish(ctx: Ctx, rand: Rand): void {
  // Text-safe shade where card titles sit
  const shade = ctx.createLinearGradient(0, H, 0, H * 0.38)
  shade.addColorStop(0, 'rgba(4,4,5,0.78)')
  shade.addColorStop(1, 'rgba(4,4,5,0)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, W, H)

  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.75)
  vig.addColorStop(0, 'rgba(0,0,0,0)')
  vig.addColorStop(1, 'rgba(0,0,0,0.55)')
  ctx.fillStyle = vig
  ctx.fillRect(0, 0, W, H)

  // Registration ticks in the corners
  ctx.strokeStyle = 'rgba(234,229,225,0.28)'
  ctx.lineWidth = 1.2
  const m = 26
  const t = 16
  ctx.beginPath()
  ctx.moveTo(m, m + t)
  ctx.lineTo(m, m)
  ctx.lineTo(m + t, m)
  ctx.moveTo(W - m - t, m)
  ctx.lineTo(W - m, m)
  ctx.lineTo(W - m, m + t)
  ctx.moveTo(m, H - m - t)
  ctx.lineTo(m, H - m)
  ctx.lineTo(m + t, H - m)
  ctx.moveTo(W - m - t, H - m)
  ctx.lineTo(W - m, H - m)
  ctx.lineTo(W - m, H - m - t)
  ctx.stroke()

  // Film grain
  for (let i = 0; i < 4200; i++) {
    const a = 0.025 + rand() * 0.05
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.4})`
    ctx.fillRect(rand() * W, rand() * H, 1, 1)
  }
}

/* ---------- 1. Aether: concentric audio / mood waves ---------- */
function drawAether(ctx: Ctx, accent: string, rand: Rand): void {
  const cx = 800
  const cy = 335
  paintBase(ctx, accent, cx, cy)

  const rings = 38
  for (let i = 0; i < rings; i++) {
    const t = i / rings
    const base = 30 + i * 8.6
    const amp = 1.4 + i * 0.3
    const k = 3 + (i % 4)
    const phase = rand() * Math.PI * 2
    const ivory = i % 6 === 0
    ctx.beginPath()
    for (let a = 0; a <= 360; a += 1.5) {
      const th = (a * Math.PI) / 180
      const r = base + amp * Math.sin(th * k + phase) + amp * 0.22 * Math.sin(th * (k + 3) - phase * 1.7)
      const x = cx + Math.cos(th) * r
      const y = cy + Math.sin(th) * r * 0.78
      if (a === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.lineWidth = ivory ? 1.4 : 1.1
    ctx.strokeStyle = ivory ? rgba(BONE, 0.5 * (1 - t * 0.6)) : rgba(accent, 0.78 * (1 - t * 0.74))
    ctx.stroke()
  }

  glow(ctx, cx, cy, 120, accent, 0.55)
  ctx.fillStyle = rgba('#FFFFFF', 0.92)
  ctx.beginPath()
  ctx.arc(cx, cy, 3.5, 0, Math.PI * 2)
  ctx.fill()

  // Orbiting beads on three of the rings
  for (let i = 0; i < 3; i++) {
    const th = rand() * Math.PI * 2
    const r = 110 + i * 80
    const x = cx + Math.cos(th) * r
    const y = cy + Math.sin(th) * r * 0.78
    glow(ctx, x, y, 22, accent, 0.5)
    ctx.fillStyle = BONE
    ctx.beginPath()
    ctx.arc(x, y, 2.6, 0, Math.PI * 2)
    ctx.fill()
  }

  // Mood equaliser along the lower right
  for (let i = 0; i < 46; i++) {
    const x = 560 + i * 12.5
    const h = 14 + (Math.sin(i * 0.55) * 0.5 + 0.5) * 70 * (0.4 + 0.6 * Math.sin(i * 0.17 + 1) ** 2) + rand() * 10
    ctx.fillStyle = rgba(i % 7 === 0 ? BONE : accent, 0.14 + 0.4 * (h / 100))
    ctx.fillRect(x, H - 84 - h, 5, h)
  }
}

/* ---------- 2. Nexus: AST code-graph under an aurora ---------- */
function drawNexus(ctx: Ctx, accent: string, rand: Rand): void {
  paintBase(ctx, accent, 780, 250)

  // Aurora curtains
  const bands = ['#7C93A0', '#22C55E', '#38BDF8', '#7C93A0', '#34D399']
  ctx.globalCompositeOperation = 'screen'
  bands.forEach((hex, b) => {
    const baseY = 170 + b * 62
    const phase = rand() * 6
    const g = ctx.createLinearGradient(0, baseY - 90, 0, baseY + 90)
    g.addColorStop(0, rgba(hex, 0))
    g.addColorStop(0.5, rgba(hex, 0.2))
    g.addColorStop(1, rgba(hex, 0))
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(0, baseY + 90)
    for (let x = 0; x <= W; x += 12) {
      const y = baseY + Math.sin(x / 170 + phase) * 44 + Math.sin(x / 63 + phase * 2) * 13
      ctx.lineTo(x, y - 60)
    }
    ctx.lineTo(W, baseY + 100)
    ctx.closePath()
    ctx.fill()
  })
  ctx.globalCompositeOperation = 'source-over'

  // Binary AST built level by level
  type Node = { x: number; y: number; level: number; parent: number }
  const nodes: Node[] = [{ x: 780, y: 120, level: 0, parent: -1 }]
  const spread = [0, 215, 112, 58, 30]
  for (let level = 1; level <= 4; level++) {
    const prev = nodes.filter((n) => n.level === level - 1)
    for (const p of prev) {
      const pi = nodes.indexOf(p)
      for (const dir of [-1, 1]) {
        if (level >= 3 && rand() < 0.28) continue
        nodes.push({
          x: p.x + dir * spread[level] * (0.8 + rand() * 0.35),
          y: p.y + 100 + rand() * 24,
          level,
          parent: pi,
        })
      }
    }
  }
  const findings = new Set<number>()
  while (findings.size < 3) findings.add(8 + Math.floor(rand() * (nodes.length - 8)))

  ctx.lineWidth = 1.2
  nodes.forEach((n) => {
    if (n.parent < 0) return
    const p = nodes[n.parent]
    ctx.strokeStyle = rgba(BONE, 0.2)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.quadraticCurveTo(p.x, (p.y + n.y) / 2 + 6, n.x, n.y)
    ctx.stroke()
  })
  nodes.forEach((n, i) => {
    const hot = findings.has(i)
    if (hot) {
      glow(ctx, n.x, n.y, 44, '#22C55E', 0.55)
      ctx.strokeStyle = rgba('#22C55E', 0.9)
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.arc(n.x, n.y, 12, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.fillStyle = hot ? '#22C55E' : rgba(BONE, 0.8)
    roundRect(ctx, n.x - 4.5, n.y - 4.5, 9, 9, 2)
    ctx.fill()
  })

  // Diff-style code lines on the left
  const lines = [140, 96, 188, 120, 76, 168, 110, 150]
  lines.forEach((w, i) => {
    const y = 150 + i * 26
    const kind = i === 2 ? '#22C55E' : i === 5 ? '#FF5C5C' : BONE
    ctx.fillStyle = rgba(kind, kind === BONE ? 0.2 : 0.7)
    roundRect(ctx, 78 + (i % 3) * 18, y, w, 6, 3)
    ctx.fill()
    ctx.fillStyle = rgba(BONE, 0.14)
    ctx.fillRect(52, y, 12, 6)
  })
}

/* ---------- 3. SyncBoard: live node grid + isometric Kanban ---------- */
function drawSyncBoard(ctx: Ctx, accent: string, rand: Rand): void {
  paintBase(ctx, accent, 760, 330)

  // Live node grid
  for (let gx = 0; gx < W; gx += 36) {
    for (let gy = 0; gy < H; gy += 36) {
      const near = Math.hypot(gx - 760, gy - 330) / 520
      ctx.fillStyle = rgba(BONE, Math.max(0.05, 0.3 - near * 0.3))
      ctx.fillRect(gx, gy, 1.6, 1.6)
    }
  }

  // Isometric board
  ctx.save()
  ctx.translate(700, 120)
  ctx.transform(0.866, 0.5, -0.866, 0.5, 0, 0)

  roundRect(ctx, 0, 0, 500, 330, 10)
  ctx.fillStyle = 'rgba(20,20,22,0.82)'
  ctx.fill()
  ctx.strokeStyle = rgba(accent, 0.5)
  ctx.lineWidth = 1.6
  ctx.stroke()

  const colX = [18, 178, 338]
  const cardCounts = [4, 3, 2]
  colX.forEach((cx0, c) => {
    ctx.fillStyle = rgba(accent, 0.22)
    roundRect(ctx, cx0, 16, 144, 22, 5)
    ctx.fill()
    for (let k = 0; k < cardCounts[c]; k++) {
      const y = 52 + k * 62
      const lifted = c === 1 && k === 1
      const lift = lifted ? 22 : 0
      if (lifted) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'
        roundRect(ctx, cx0 + 6, y + 6, 144, 50, 7)
        ctx.fill()
      }
      ctx.fillStyle = lifted ? rgba(accent, 0.95) : 'rgba(40,40,44,0.96)'
      roundRect(ctx, cx0 - lift, y - lift, 144, 50, 7)
      ctx.fill()
      ctx.strokeStyle = lifted ? rgba('#FFFFFF', 0.7) : rgba(BONE, 0.18)
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.fillStyle = lifted ? 'rgba(10,10,10,0.7)' : rgba(BONE, 0.28)
      roundRect(ctx, cx0 - lift + 12, y - lift + 14, 70 + rand() * 40, 6, 3)
      ctx.fill()
      roundRect(ctx, cx0 - lift + 12, y - lift + 28, 44 + rand() * 30, 5, 2.5)
      ctx.fill()
    }
  })
  ctx.restore()

  // Presence cursors with name tags
  const cursors: Array<[number, number, string]> = [
    [560, 330, accent],
    [930, 470, '#38BDF8'],
    [820, 215, BONE],
  ]
  cursors.forEach(([x, y, hex]) => {
    ctx.fillStyle = hex
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 15, y + 6)
    ctx.lineTo(x + 7, y + 9)
    ctx.lineTo(x + 5, y + 18)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = rgba(hex, 0.9)
    roundRect(ctx, x + 14, y + 12, 46, 14, 7)
    ctx.fill()
  })
}

/* ---------- 4. PulseCloud: Kubernetes cluster topology ---------- */
function drawPulseCloud(ctx: Ctx, accent: string, rand: Rand): void {
  const cx = 790
  const cy = 345
  paintBase(ctx, accent, cx, cy)

  // Radar rings
  for (let i = 1; i <= 5; i++) {
    ctx.strokeStyle = rgba(accent, 0.1 + (i === 3 ? 0.12 : 0))
    ctx.lineWidth = 1
    ctx.setLineDash(i % 2 ? [3, 7] : [])
    ctx.beginPath()
    ctx.arc(cx, cy, i * 78, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.setLineDash([])

  type N = { x: number; y: number; r: number }
  const nodes: N[] = []
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2
    nodes.push({ x: cx + Math.cos(a) * 170, y: cy + Math.sin(a) * 160, r: 24 })
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.7
    nodes.push({ x: cx + Math.cos(a) * 300, y: cy + Math.sin(a) * 235, r: 17 })
  }

  // Control-plane links with travelling packets
  nodes.forEach((n, i) => {
    const mx = (cx + n.x) / 2 + (rand() - 0.5) * 50
    const my = (cy + n.y) / 2 + (rand() - 0.5) * 50
    ctx.strokeStyle = rgba(accent, i < 8 ? 0.4 : 0.2)
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.quadraticCurveTo(mx, my, n.x, n.y)
    ctx.stroke()
    const t = rand()
    const px = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * mx + t * t * n.x
    const py = (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * my + t * t * n.y
    glow(ctx, px, py, 14, accent, 0.8)
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(px, py, 2.2, 0, Math.PI * 2)
    ctx.fill()
  })

  // Worker nodes and their pods
  nodes.forEach((n) => {
    glow(ctx, n.x, n.y, n.r * 2.6, accent, 0.28)
    hexagon(ctx, n.x, n.y, n.r)
    ctx.fillStyle = 'rgba(12,16,20,0.92)'
    ctx.fill()
    ctx.strokeStyle = rgba(accent, 0.85)
    ctx.lineWidth = 1.4
    ctx.stroke()
    const pods = 3 + Math.floor(rand() * 3)
    for (let p = 0; p < pods; p++) {
      const a = (p / pods) * Math.PI * 2
      ctx.fillStyle = p === 0 ? '#FFFFFF' : rgba(accent, 0.9)
      ctx.beginPath()
      ctx.arc(n.x + Math.cos(a) * n.r * 0.46, n.y + Math.sin(a) * n.r * 0.46, 2.1, 0, Math.PI * 2)
      ctx.fill()
    }
  })

  // Control plane
  glow(ctx, cx, cy, 120, accent, 0.5)
  hexagon(ctx, cx, cy, 44)
  ctx.fillStyle = 'rgba(8,12,16,0.95)'
  ctx.fill()
  ctx.strokeStyle = accent
  ctx.lineWidth = 2
  ctx.stroke()
  hexagon(ctx, cx, cy, 22)
  ctx.fillStyle = rgba(accent, 0.9)
  ctx.fill()
}

/* ---------- 5. FinTrack: double-entry ledger waveforms ---------- */
function drawFinTrack(ctx: Ctx, accent: string, rand: Rand): void {
  paintBase(ctx, accent, 780, 345)

  // Ledger rules with faint figures
  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace'
  for (let y = 70; y < H - 40; y += 30) {
    ctx.strokeStyle = 'rgba(234,229,225,0.055)'
    ctx.beginPath()
    ctx.moveTo(60, y + 0.5)
    ctx.lineTo(W - 60, y + 0.5)
    ctx.stroke()
    if (rand() > 0.45) {
      const v = (rand() * 9000 + 100).toFixed(2)
      ctx.fillStyle = rgba(BONE, 0.17)
      ctx.fillText(rand() > 0.5 ? v : `(${v})`, 70, y - 8)
    }
  }

  const baseline = 362
  const curve = (x: number, k: number, off: number) =>
    Math.sin(x / 95 + off) * 52 + Math.sin(x / 41 + off * 2) * 21 + Math.sin(x / 190 + k) * 38

  // Credits above the baseline, debits mirrored below
  ;[
    { sign: -1, hex: accent, off: 0.4, a: 0.38 },
    { sign: 1, hex: '#F5A3C7', off: 1.9, a: 0.26 },
  ].forEach(({ sign, hex, off, a }) => {
    const g = ctx.createLinearGradient(0, baseline - 150 * -sign, 0, baseline)
    g.addColorStop(0, rgba(hex, a))
    g.addColorStop(1, rgba(hex, 0))
    ctx.beginPath()
    ctx.moveTo(300, baseline)
    for (let x = 300; x <= 1140; x += 6) {
      const v = Math.abs(curve(x, 1, off)) + 24
      ctx.lineTo(x, baseline + sign * v * 1.35)
    }
    ctx.lineTo(1140, baseline)
    ctx.closePath()
    ctx.fillStyle = g
    ctx.fill()
    ctx.beginPath()
    for (let x = 300; x <= 1140; x += 3) {
      const v = Math.abs(curve(x, 1, off)) + 24
      const y = baseline + sign * v * 1.35
      if (x === 300) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = rgba(hex, 0.95)
    ctx.lineWidth = 1.8
    ctx.stroke()
  })

  // Baseline + audit-trail ticks
  ctx.strokeStyle = rgba(BONE, 0.4)
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(280, baseline + 0.5)
  ctx.lineTo(1160, baseline + 0.5)
  ctx.stroke()
  for (let x = 300; x <= 1140; x += 28) {
    ctx.fillStyle = rgba(BONE, x % 140 === 20 ? 0.55 : 0.25)
    ctx.fillRect(x, baseline + (x % 140 === 20 ? -9 : -4), 1.4, x % 140 === 20 ? 18 : 8)
  }

  // Crosshair on a posted entry
  const mx = 836
  const my = baseline - (Math.abs(curve(mx, 1, 0.4)) + 24) * 1.35
  ctx.setLineDash([4, 5])
  ctx.strokeStyle = rgba(BONE, 0.5)
  ctx.beginPath()
  ctx.moveTo(mx + 0.5, 110)
  ctx.lineTo(mx + 0.5, H - 90)
  ctx.stroke()
  ctx.setLineDash([])
  glow(ctx, mx, my, 38, accent, 0.7)
  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.arc(mx, my, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = rgba(accent, 0.95)
  roundRect(ctx, mx + 12, my - 30, 92, 20, 10)
  ctx.fill()
}

/* ---------- 6. VisionPulse: neural heat-scan concentric grid ---------- */
function drawVisionPulse(ctx: Ctx, accent: string, rand: Rand): void {
  const cx = 790
  const cy = 350
  const R = 250
  paintBase(ctx, accent, cx, cy)

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, Math.PI * 2)
  ctx.clip()

  const fill = ctx.createRadialGradient(cx, cy, 0, cx, cy, R)
  fill.addColorStop(0, 'rgba(10,26,22,0.95)')
  fill.addColorStop(1, 'rgba(6,12,11,0.95)')
  ctx.fillStyle = fill
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2)

  // Heat blobs: green -> amber -> red cores
  const blobs: Array<[number, number, number]> = [
    [cx - 70, cy - 40, 110],
    [cx + 80, cy + 60, 90],
    [cx + 30, cy - 120, 70],
    [cx - 110, cy + 100, 60],
  ]
  ctx.globalCompositeOperation = 'screen'
  blobs.forEach(([x, y, r], i) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, i === 0 ? 'rgba(255,90,60,0.85)' : 'rgba(251,191,36,0.7)')
    g.addColorStop(0.45, 'rgba(52,211,153,0.4)')
    g.addColorStop(1, 'rgba(52,211,153,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.globalCompositeOperation = 'source-over'

  // Sweep wedge
  const sweep = -0.9
  const wedge = ctx.createLinearGradient(cx, cy, cx + Math.cos(sweep) * R, cy + Math.sin(sweep) * R)
  wedge.addColorStop(0, rgba(accent, 0.0))
  wedge.addColorStop(1, rgba(accent, 0.5))
  ctx.fillStyle = wedge
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.arc(cx, cy, R, sweep - 0.55, sweep)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // Concentric grid + spokes
  for (let r = 25; r <= R; r += 25) {
    ctx.strokeStyle = rgba(accent, r % 100 === 0 ? 0.5 : 0.2)
    ctx.lineWidth = r % 100 === 0 ? 1.4 : 1
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.strokeStyle = rgba(accent, 0.18)
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R)
  }
  ctx.stroke()

  // Outer degree ticks
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2
    const len = i % 5 === 0 ? 14 : 6
    ctx.strokeStyle = rgba(BONE, i % 5 === 0 ? 0.5 : 0.25)
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6))
    ctx.lineTo(cx + Math.cos(a) * (R + 6 + len), cy + Math.sin(a) * (R + 6 + len))
    ctx.stroke()
  }

  // Reticle + region-of-interest brackets
  ctx.strokeStyle = rgba('#FFFFFF', 0.8)
  ctx.lineWidth = 1.4
  const rx = cx - 70
  const ry = cy - 40
  ;[
    [rx - 52, ry - 52, 1, 1],
    [rx + 52, ry - 52, -1, 1],
    [rx - 52, ry + 52, 1, -1],
    [rx + 52, ry + 52, -1, -1],
  ].forEach(([x, y, sx, sy]) => {
    ctx.beginPath()
    ctx.moveTo(x, y + sy * 16)
    ctx.lineTo(x, y)
    ctx.lineTo(x + sx * 16, y)
    ctx.stroke()
  })
  ctx.fillStyle = rgba(accent, 0.95)
  roundRect(ctx, rx + 58, ry - 66, 70, 18, 9)
  ctx.fill()

  for (let i = 0; i < 40; i++) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(rand()) * (R - 10)
    ctx.fillStyle = rgba(BONE, 0.5)
    ctx.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.6, 1.6)
  }
}

/* ---------- Public API ---------- */

const MOTIFS: Record<string, (ctx: Ctx, accent: string, rand: Rand) => void> = {
  aether: drawAether,
  nexus: drawNexus,
  syncboard: drawSyncBoard,
  pulsecloud: drawPulseCloud,
  fintrack: drawFinTrack,
  visionpulse: drawVisionPulse,
}

const cache = new Map<string, string>()

/** Returns a cached JPEG data-URL poster for the project ('' if canvas is unavailable). */
export function getProjectPoster(id: string, accent: string): string {
  const hit = cache.get(id)
  if (hit !== undefined) return hit
  if (typeof document === 'undefined') return ''

  const canvas = document.createElement('canvas')
  canvas.width = W * SCALE
  canvas.height = H * SCALE
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const rand = makeRng(hashString(id))
  ctx.scale(SCALE, SCALE)
  // Unknown ids (renamed projects) still get art: pick a motif deterministically from the id
  const keys = Object.keys(MOTIFS)
  const draw = MOTIFS[id] ?? MOTIFS[keys[hashString(id) % keys.length]]
  draw(ctx, accent, rand)
  paintFinish(ctx, rand)

  let url = ''
  try {
    url = canvas.toDataURL('image/jpeg', 0.92)
  } catch {
    url = ''
  }
  canvas.width = 0
  canvas.height = 0
  cache.set(id, url)
  return url
}

/**
 * Paints posters one at a time while the browser is idle so the main thread never
 * stalls. Returns a cancel function.
 */
export function preloadProjectPosters(
  items: Array<{ id: string; accent: string }>,
  onReady: (id: string, url: string) => void
): () => void {
  let cancelled = false
  let handle = 0
  const idle = (cb: () => void) =>
    typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback(cb, { timeout: 400 })
      : window.setTimeout(cb, 30)
  const cancelIdle = (h: number) =>
    typeof window.cancelIdleCallback === 'function' ? window.cancelIdleCallback(h) : window.clearTimeout(h)

  let i = 0
  const next = () => {
    if (cancelled || i >= items.length) return
    const { id, accent } = items[i++]
    const url = getProjectPoster(id, accent)
    if (!cancelled && url) onReady(id, url)
    handle = idle(next)
  }
  handle = idle(next)
  return () => {
    cancelled = true
    cancelIdle(handle)
  }
}
