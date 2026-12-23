// Mermaid Inline — renders ```mermaid fences directly inside DS Bot chat bubbles.
// Zero-build ESM, uses host React via ctx.get('react') and local offline mermaid ESM.

// 引擎由宿主适配层通过 setEngineLoader 注入；Bundle 内嵌离线 UMD，Window 模式传 overrideUrl。
const SVG_NS = 'http://www.w3.org/2000/svg'

export const PALETTE = [
  '#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4',
  '#ec4899', '#84cc16', '#f97316', '#6366f1', '#14b8a6', '#d946ef',
]

export const PLUGIN_STYLE = `
.mmv-root { margin: 8px 0; border: 1px solid var(--bt-line, #e2e8f0); border-radius: 10px; background: var(--bt-card, #ffffff); color: var(--bt-ink, #0f172a); font-family: var(--bt-font, system-ui, sans-serif); overflow: hidden; box-sizing: border-box; }
.mmv-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 6px 10px; border-bottom: 1px solid var(--bt-line, #e2e8f0); background: var(--bt-sidebar, rgba(148,163,184,0.06)); font-size: 12px; }
.mmv-group { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.mmv-seg { display: inline-flex; border: 1px solid var(--bt-line, #e2e8f0); border-radius: 7px; overflow: hidden; }
.mmv-btn { appearance: none; border: 1px solid transparent; background: transparent; color: var(--bt-ink-2, #475569); font-family: inherit; font-size: 12px; line-height: 1.4; padding: 3px 9px; border-radius: 6px; cursor: pointer; white-space: nowrap; }
.mmv-btn:hover { background: var(--bt-hover, rgba(148,163,184,0.14)); color: var(--bt-ink, #0f172a); }
.mmv-seg .mmv-btn { border-radius: 0; padding: 3px 11px; }
.mmv-btn.is-on { background: var(--bt-active, rgba(59,130,246,0.14)); color: var(--bt-accent, #2563eb); font-weight: 600; }
.mmv-select { font-family: inherit; font-size: 12px; padding: 2px 6px; border-radius: 6px; border: 1px solid var(--bt-line, #e2e8f0); background: var(--bt-card, #fff); color: var(--bt-ink, #0f172a); cursor: pointer; }
.mmv-hint { color: var(--bt-ink-3, #94a3b8); font-size: 11px; padding: 5px 10px; border-top: 1px solid var(--bt-line, rgba(226,232,240,0.5)); display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.mmv-viewport { position: relative; width: 100%; overflow: hidden; background: var(--bt-card, #ffffff); user-select: none; touch-action: none; cursor: grab; }
.mmv-viewport.is-dragging { cursor: grabbing; }
.mmv-canvas { transform-origin: 0 0; position: absolute; left: 0; top: 0; }
.mmv-canvas svg { display: block; max-width: none; }
.mmv-center { display: flex; align-items: center; justify-content: center; min-height: 160px; color: var(--bt-ink-3, #64748b); font-size: 12px; }
.mmv-error { padding: 10px 12px; font-size: 12px; color: var(--bt-danger, #dc2626); border-bottom: 1px solid var(--bt-line, #e2e8f0); }
.mmv-error pre { margin: 6px 0 0; white-space: pre-wrap; word-break: break-word; font-family: var(--bt-mono, monospace); font-size: 11px; color: var(--bt-ink-2, #475569); }
.mmv-trace { color: var(--bt-ink, #0f172a); font-weight: 600; }
.mmv-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 2147483000; background: rgba(15, 23, 42, 0.52); padding: 24px; box-sizing: border-box; }
.mmv-overlay-inner { width: 100%; height: 100%; background: var(--bt-card, #ffffff); border-radius: 12px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3); display: flex; flex-direction: column; }
.mmv-overlay-inner .mmv-root { flex: 1; margin: 0; border: none; border-radius: 0; display: flex; flex-direction: column; }
.mmv-overlay-inner .mmv-viewport { flex: 1; height: auto; max-height: none; }
.mmv-swatch { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 5px; vertical-align: middle; }
.mmv-root.is-streaming .mmv-viewport { opacity: 0.92; }
.mmv-root.is-streaming .mmv-viewport::after { content: ''; position: absolute; inset: 0; pointer-events: none; border: 2px dashed var(--bt-accent, #2563eb); border-radius: 8px; opacity: .55; animation: mmv-breathe 1.4s ease-in-out infinite; }
@keyframes mmv-breathe { 0%,100% { opacity: .25; } 50% { opacity: .7; } }
.mmv-stream-src { border-top: 1px solid var(--bt-line, #e2e8f0); font-size: 12px; }
.mmv-stream-src summary { cursor: pointer; padding: 5px 10px; color: var(--bt-ink-3, #94a3b8); user-select: none; }
.mmv-stream-src[open] summary { color: var(--bt-ink-2, #475569); }
`

let mermaidPromise = null
let customEngineLoader = null
export function setEngineLoader(fn) {
  customEngineLoader = fn
  mermaidPromise = null
}
export function loadMermaid(overrideUrl) {
  if (!overrideUrl && customEngineLoader) return Promise.resolve(customEngineLoader())
  const url = overrideUrl
  if (!url && !mermaidPromise) return Promise.reject(new Error('未配置离线画图引擎'))
  if (!mermaidPromise || overrideUrl) {
    const p = import(/* @vite-ignore */ url).then(mod => mod.default || mod).catch(err => {
      if (mermaidPromise === p) mermaidPromise = null
      throw err
    })
    if (!overrideUrl) mermaidPromise = p
    if (overrideUrl) return p
  }
  return mermaidPromise
}

let seq = 0
let markerSeq = 0

export function isDarkTheme() {
  return typeof document !== 'undefined' && Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
}

function parseUrlRef(value) {
  if (!value) return null
  const m = /url\(\s*#([^)\s]+)\s*\)/.exec(value)
  return m ? m[1] : null
}

function findMarker(svg, id) {
  const markers = svg.querySelectorAll('marker')
  for (const m of markers) if (m.id === id) return m
  return null
}

function ensureDefs(svg) {
  let defs = svg.querySelector('defs')
  if (!defs) {
    defs = document.createElementNS(SVG_NS, 'defs')
    svg.insertBefore(defs, svg.firstChild)
  }
  return defs
}

function coloredMarker(svg, defs, origId, color, cache) {
  const key = `${origId}|${color}`
  if (cache.has(key)) return cache.get(key)
  const orig = findMarker(svg, origId)
  if (!orig) return null
  const clone = orig.cloneNode(true)
  const cid = `mmv-mk-${++markerSeq}`
  clone.id = cid
  clone.removeAttribute('style')
  clone.querySelectorAll('path, polygon, polyline, line, circle, rect, ellipse').forEach(el => {
    el.setAttribute('fill', color)
    el.setAttribute('stroke', color)
    el.style.fill = color
    el.style.stroke = color
  })
  defs.appendChild(clone)
  cache.set(key, cid)
  return cid
}

function distanceToRect(px, py, r) {
  const dx = Math.max(r.left - px, 0, px - r.right)
  const dy = Math.max(r.top - py, 0, py - r.bottom)
  return Math.sqrt(dx * dx + dy * dy)
}

export function decorateDiagramSvg(svg, initial = { colorize: true }) {
  if (!svg) return { setColorize() {}, setTraceCallback() {}, reset() {}, dispose() {} }
  const controller = new AbortController()
  const { signal } = controller

  // Mermaid 12/13: <g class="edge flowchart-link"><path line/><path class="marker"/></g>
  // Older Mermaid: <path class="flowchart-link" marker-end="url(#...)"/>
  const edgeGroups = Array.from(svg.querySelectorAll('g.edgePaths g.flowchart-link, g.flowchart-link'))
    .filter(g => g.querySelector('path:not(.marker)'))

  const records = []
  const seenPath = new Set()
  const pushRecord = (linePath, markerEls) => {
    if (!linePath || seenPath.has(linePath)) return
    seenPath.add(linePath)
    records.push({ linePath, markerEls: markerEls || [] })
  }

  if (edgeGroups.length > 0) {
    for (const g of edgeGroups) {
      const linePath = g.querySelector(':scope > path:not(.marker)') || g.querySelector('path:not(.marker)')
      const markerEls = Array.from(g.querySelectorAll('path.marker, .arrowheadPath, polygon.arrowhead, path[marker-end]')).filter(el => el !== linePath)
      pushRecord(linePath, markerEls)
    }
  } else {
    const legacyPaths = Array.from(svg.querySelectorAll('path.flowchart-link'))
    legacyPaths.forEach(p => pushRecord(p, []))
  }
  if (records.length === 0) {
    Array.from(svg.querySelectorAll('line.messageLine0, line.messageLine1')).forEach(p => pushRecord(p, []))
  }
  const edges = records.map(r => r.linePath)

  const defs = ensureDefs(svg)
  const markerCache = new Map()
  const labelGroups = Array.from(svg.querySelectorAll('g.edgeLabel'))
  const nodeEls = Array.from(svg.querySelectorAll('g.node, g[class*="statediagram-state"], g.actor'))

  // Compute endpoints in screen coordinates: immune to nested <g transform="translate(...)">.
  function endpointNodes(pathEl) {
    try {
      const ctm = pathEl.getScreenCTM()
      const len = pathEl.getTotalLength()
      if (!ctm || !(len > 0)) return { src: null, dst: null }
      const pt = svg.createSVGPoint()
      pt.x = 0; pt.y = 0
      const p0raw = pathEl.getPointAtLength(0)
      pt.x = p0raw.x; pt.y = p0raw.y
      const s = pt.matrixTransform(ctm)
      const p1raw = pathEl.getPointAtLength(len)
      pt.x = p1raw.x; pt.y = p1raw.y
      const e = pt.matrixTransform(ctm)
      const findNear = (pt2) => {
        let best = null, bestD = Infinity
        for (const el of nodeEls) {
          const r = el.getBoundingClientRect()
          const d = distanceToRect(pt2.x, pt2.y, r)
          if (d < bestD) { bestD = d; best = el }
        }
        return bestD < 36 ? best : null
      }
      return { src: findNear(s), dst: findNear(e) }
    } catch {
      return { src: null, dst: null }
    }
  }

  const items = edges.map((pathEl, i) => {
    const { src, dst } = endpointNodes(pathEl)
    const hit = document.createElementNS(SVG_NS, 'path')
    hit.setAttribute('d', pathEl.getAttribute('d') || '')
    hit.setAttribute('fill', 'none')
    hit.setAttribute('stroke', 'rgba(0,0,0,0)')
    hit.setAttribute('stroke-width', '16')
    hit.style.pointerEvents = 'stroke'
    hit.style.cursor = 'pointer'
    return {
      index: i,
      color: PALETTE[i % PALETTE.length],
      pathEl,
      hit,
      src,
      dst,
      srcLabel: src ? (src.textContent || '').replace(/\s+/g, ' ').trim() : '',
      dstLabel: dst ? (dst.textContent || '').replace(/\s+/g, ' ').trim() : '',
      origEnd: pathEl.getAttribute('marker-end'),
      origStart: pathEl.getAttribute('marker-start'),
      markerEls: records[i] ? records[i].markerEls : [],
      markerOrig: (records[i] ? records[i].markerEls : []).map(el => ({ el, fill: el.getAttribute('fill'), stroke: el.getAttribute('stroke'), inline: el.getAttribute('style') })),
      labelEl: (labelGroups.length === edges.length ? labelGroups[i] : null) || null,
      pinned: false,
    }
  })

  const hitGroup = document.createElementNS(SVG_NS, 'g')
  hitGroup.setAttribute('class', 'mmv-hit-group')
  items.forEach(it => hitGroup.appendChild(it.hit))
  svg.appendChild(hitGroup)

  // Cache node border rects' original stroke so highlight restore never dirties the SVG.
  const borderCache = new Map()
  nodeEls.forEach(n => {
    const r = n.querySelector('rect, polygon')
    if (r) borderCache.set(n, { el: r, stroke: r.getAttribute('stroke'), sw: r.getAttribute('stroke-width'), inline: r.getAttribute('style') })
  })

  let colorizeOn = initial.colorize !== false
  let activeIndex = -1
  let traceCallback = null

  function restoreBorders() {
    borderCache.forEach(b => {
      if (b.inline) b.el.setAttribute('style', b.inline); else b.el.removeAttribute('style')
      if (b.stroke) b.el.setAttribute('stroke', b.stroke); else b.el.removeAttribute('stroke')
      if (b.sw) b.el.setAttribute('stroke-width', b.sw); else b.el.removeAttribute('stroke-width')
    })
  }

  function paintColors() {
    for (const it of items) {
      const { pathEl, color } = it
      if (colorizeOn) {
        pathEl.style.stroke = color
        pathEl.style.strokeWidth = '2.3px'
        const endId = it.origEnd ? parseUrlRef(it.origEnd) : null
        const startId = it.origStart ? parseUrlRef(it.origStart) : null
        if (endId) {
          const cid = coloredMarker(svg, defs, endId, color, markerCache)
          if (cid) pathEl.setAttribute('marker-end', `url(#${cid})`)
        }
        if (startId) {
          const cid = coloredMarker(svg, defs, startId, color, markerCache)
          if (cid) pathEl.setAttribute('marker-start', `url(#${cid})`)
        }
        for (const me of it.markerEls) {
          me.style.fill = color
          me.style.stroke = color
          me.setAttribute('fill', color)
          me.setAttribute('stroke', color)
        }
        if (it.labelEl) {
          const bg = it.labelEl.querySelector('span, .label, foreignObject div') || it.labelEl
          bg.style.borderBottom = `2px solid ${color}`
        }
      } else {
        pathEl.style.stroke = ''
        pathEl.style.strokeWidth = ''
        if (it.origEnd) pathEl.setAttribute('marker-end', it.origEnd); else pathEl.removeAttribute('marker-end')
        if (it.origStart) pathEl.setAttribute('marker-start', it.origStart); else pathEl.removeAttribute('marker-start')
        for (const mo of it.markerOrig) {
          if (mo.inline) mo.el.setAttribute('style', mo.inline); else mo.el.removeAttribute('style')
          if (mo.fill) mo.el.setAttribute('fill', mo.fill); else mo.el.removeAttribute('fill')
          if (mo.stroke) mo.el.setAttribute('stroke', mo.stroke); else mo.el.removeAttribute('stroke')
        }
        if (it.labelEl) {
          const bg = it.labelEl.querySelector('span, .label, foreignObject div') || it.labelEl
          bg.style.borderBottom = ''
        }
      }
    }
  }

  function applyFocus() {
    const focus = activeIndex >= 0 ? items[activeIndex] : null
    for (const it of items) {
      if (!focus) {
        it.pathEl.style.opacity = '1'
        if (colorizeOn) it.pathEl.style.strokeWidth = '2.3px'
        if (it.labelEl) it.labelEl.style.opacity = '1'
      } else if (it === focus) {
        it.pathEl.style.opacity = '1'
        it.pathEl.style.strokeWidth = '4px'
        if (it.pathEl.parentNode) it.pathEl.parentNode.appendChild(it.pathEl)
        if (it.labelEl) it.labelEl.style.opacity = '1'
      } else {
        it.pathEl.style.opacity = '0.16'
        it.pathEl.style.strokeWidth = ''
        if (it.labelEl) it.labelEl.style.opacity = '0.25'
      }
    }
    restoreBorders()
    if (!focus) {
      nodeEls.forEach(n => { n.style.opacity = '1' })
      return
    }
    const keep = new Set([focus.src, focus.dst].filter(Boolean))
    nodeEls.forEach(n => { n.style.opacity = keep.has(n) ? '1' : '0.4' })
    for (const n of [focus.src, focus.dst]) {
      const b = n ? borderCache.get(n) : null
      if (b) { b.el.style.stroke = focus.color; b.el.style.strokeWidth = '3px' }
    }
  }

  function notifyTrace(it) {
    if (!traceCallback) return
    if (!it) { traceCallback(null); return }
    traceCallback({
      index: it.index + 1,
      color: it.color,
      src: it.srcLabel,
      dst: it.dstLabel,
    })
  }

  items.forEach(it => {
    const enter = () => {
      if (!items.some(x => x.pinned)) { activeIndex = it.index; applyFocus(); notifyTrace(it) }
    }
    const leave = () => {
      const pinned = items.find(x => x.pinned)
      activeIndex = pinned ? pinned.index : -1
      applyFocus()
      notifyTrace(pinned || null)
    }
    const click = (ev) => {
      ev.stopPropagation()
      const next = !it.pinned
      items.forEach(x => { x.pinned = false })
      it.pinned = next
      activeIndex = next ? it.index : -1
      applyFocus()
      notifyTrace(next ? it : null)
    }
    it.hit.addEventListener('pointerenter', enter, { signal })
    it.hit.addEventListener('pointerleave', leave, { signal })
    it.hit.addEventListener('click', click, { signal })
  })

  paintColors()
  applyFocus()

  return {
    setColorize(on) { colorizeOn = Boolean(on); paintColors(); applyFocus() },
    setTraceCallback(fn) { traceCallback = fn; notifyTrace(items.find(x => x.pinned) || null) },
    reset() { items.forEach(x => { x.pinned = false }); activeIndex = -1; applyFocus(); notifyTrace(null) },
    dispose() { controller.abort(); hitGroup.remove() },
  }
}

// ---- 硬防护（流式实时渲染下的稳定性与安全预算）----
export const MERMAID_MAX_SOURCE_BYTES = 24 * 1024   // 源码硬预算：超限直接拒绝，不进 parse/render
const MAX_RENDER_MS = 8000                           // 单次渲染超时：超时按失败处理，避免卡死主线程
let mermaidInitKey = ''                              // 全局单次 initialize：安全配置只按 (dark,curve) 变化时重设，避免每次挂载互踩
const SVG_ALLOWED_HREF = /^(#|https?:\/\/|mailto:)/i
const EVENT_ATTR_RE = /^on/i

export function sanitizeSvgMarkup(svgMarkup) {
  // 输出白名单消毒：securityLevel:'strict' 之外再加一道——剥 script、事件属性、非安全 href、外链 img。
  // 注意：保留 foreignObject（htmlLabels:true 是彩色走线标签的功能依赖，Mermaid 在 strict 下已净化其内容）。
  if (typeof document === 'undefined' || !svgMarkup) return svgMarkup
  const tpl = document.createElement('template')
  tpl.innerHTML = svgMarkup
  tpl.content.querySelectorAll('script, object, embed, iframe, link[rel="stylesheet"], base').forEach(el => el.remove())
  tpl.content.querySelectorAll('*').forEach(el => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase()
      if (EVENT_ATTR_RE.test(name)) { el.removeAttribute(attr.name); continue }
      if ((name === 'href' || name === 'xlink:href') && !SVG_ALLOWED_HREF.test(attr.value.trim())) el.removeAttribute(attr.name)
      if (name === 'src' && !/^data:image\//i.test(attr.value.trim())) el.removeAttribute(attr.name)
      if (name === 'style' && /url\(\s*['"]?https?:/i.test(attr.value)) el.removeAttribute(attr.name)
    }
  })
  const svg = tpl.content.querySelector('svg')
  return svg ? svg.outerHTML : svgMarkup
}

export async function renderMermaidSvg(code, { dark = false, curve = 'linear', mermaidUrl } = {}) {
  if (typeof code !== 'string' || code.length > MERMAID_MAX_SOURCE_BYTES) {
    throw new Error(`Mermaid 源码超过 ${MERMAID_MAX_SOURCE_BYTES} 字节上限，已拒绝渲染`)
  }
  const mermaid = await loadMermaid(mermaidUrl)
  const initKey = `${dark ? 'd' : 'l'}|${curve}`
  if (mermaidInitKey !== initKey) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      maxTextSize: 200000,
      theme: dark ? 'dark' : 'default',
      fontFamily: 'system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif',
      // htmlLabels:true 是彩色走线标签的功能依赖；安全由 strict + sanitizeSvgMarkup 兜底，不关闭。
      flowchart: { htmlLabels: true, nodeSpacing: 42, rankSpacing: 60, curve, padding: 8, useMaxWidth: false },
      themeVariables: { fontSize: '14px' },
    })
    mermaidInitKey = initKey
  }
  const id = `mmv-diagram-${++seq}-${Math.random().toString(36).slice(2, 7)}`
  const cleanupStray = () => {
    if (typeof document === 'undefined') return
    for (const sid of [id, `d${id}`]) {
      const el = document.getElementById(sid)
      if (el && !el.closest('.mmv-canvas')) el.remove()
    }
  }
  const holder = document.createElement('div')
  const withTimeout = (p, ms) => new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Mermaid 渲染超时')), ms)
    p.then(v => { clearTimeout(t); resolve(v) }, e => { clearTimeout(t); reject(e) })
  })
  try {
    const parsed = await mermaid.parse(code)
    if (parsed === false) throw new Error('Mermaid 语法校验未通过')
    const result = await withTimeout(mermaid.render(id, code, holder), MAX_RENDER_MS)
    const rawMarkup = result && result.svg ? result.svg : holder.innerHTML
    const svgMarkup = sanitizeSvgMarkup(rawMarkup)
    if (!svgMarkup || !svgMarkup.includes('<svg')) throw new Error('Mermaid 未产出 SVG')
    return svgMarkup
  } finally {
    cleanupStray()
    setTimeout(cleanupStray, 50)
  }
}

function computeNaturalSize(svgEl) {
  if (!svgEl) return { w: 800, h: 450 }
  const vb = svgEl.getAttribute('viewBox')
  if (vb) {
    const parts = vb.trim().split(/[\s,]+/).map(Number)
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) return { w: parts[2], h: parts[3] }
  }
  const w = parseFloat(svgEl.getAttribute('width') || '') || 800
  const h = parseFloat(svgEl.getAttribute('height') || '') || 450
  return { w, h }
}

function downloadLiveSvg(canvasHolder) {
  const live = canvasHolder && canvasHolder.querySelector('svg')
  if (!live) return
  const clone = live.cloneNode(true)
  clone.querySelectorAll('.mmv-hit-group').forEach(g => g.remove())
  clone.querySelectorAll('*').forEach(el => {
    if (el.style && el.style.opacity && Number(el.style.opacity) < 1) el.style.opacity = '1'
  })
  clone.setAttribute('xmlns', SVG_NS)
  const markup = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone)
  const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `mermaid-diagram-${new Date().toISOString().replace(/[:.]/g, '-')}.svg`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function apply(ctx) {
  const React = ctx.get('react')
  const h = React.createElement
  const { useState, useEffect, useRef, useCallback } = React

  ctx.style(PLUGIN_STYLE)

  function DiagramCanvas({ svgMarkup, colorize, fitKey, expanded, registerApi }) {
    const vpRef = useRef(null)
    const canvasRef = useRef(null)
    const decoRef = useRef(null)
    const transformRef = useRef({ k: 1, x: 12, y: 12, w: 800, h: 450 })
    const dragRef = useRef(null)
    const [dragging, setDragging] = useState(false)
    const [trace, setTrace] = useState(null)
    const [ready, setReady] = useState(false)

    const applyTransform = useCallback((next) => {
      const t = { ...transformRef.current, ...next }
      transformRef.current = t
      if (canvasRef.current) {
        canvasRef.current.style.transform = `translate(${t.x}px, ${t.y}px) scale(${t.k})`
      }
    }, [])

    const fitWidth = useCallback(() => {
      const vp = vpRef.current
      const t = transformRef.current
      const vw = vp && vp.clientWidth ? vp.clientWidth : 720
      const pad = 24
      const k = Math.min(1.8, Math.max(0.18, (vw - pad * 2) / Math.max(1, t.w)))
      applyTransform({ k, x: Math.max(12, (vw - t.w * k) / 2), y: 14 })
      return Math.ceil(t.h * k + 28)
    }, [applyTransform])

    useEffect(() => {
      const holder = canvasRef.current
      if (!holder || !svgMarkup) return undefined
      decoRef.current?.dispose()
      decoRef.current = null
      holder.innerHTML = svgMarkup
      const svgEl = holder.querySelector('svg')
      if (svgEl) {
        const natural = computeNaturalSize(svgEl)
        svgEl.style.width = `${natural.w}px`
        svgEl.style.height = `${natural.h}px`
        transformRef.current.w = natural.w
        transformRef.current.h = natural.h
        const deco = decorateDiagramSvg(svgEl, { colorize })
        deco.setTraceCallback(info => setTrace(info))
        decoRef.current = deco
      }
      if (registerApi) registerApi(() => canvasRef.current)
      setReady(true)
      return () => {
        decoRef.current?.dispose()
        decoRef.current = null
      }
    }, [svgMarkup, registerApi])

    useEffect(() => {
      decoRef.current?.setColorize(colorize)
    }, [colorize])

    useEffect(() => {
      if (!ready) return undefined
      const run = () => {
        const vp = vpRef.current
        const hgt = fitWidth()
        if (vp && !expanded) vp.style.height = `${Math.max(220, Math.min(600, hgt))}px`
      }
      const raf = requestAnimationFrame(run)
      let ro
      if (typeof ResizeObserver !== 'undefined' && vpRef.current) {
        ro = new ResizeObserver(() => { run() })
        ro.observe(vpRef.current)
      }
      return () => { cancelAnimationFrame(raf); ro?.disconnect() }
    }, [ready, svgMarkup, fitKey, expanded, fitWidth])

    useEffect(() => {
      const vp = vpRef.current
      if (!vp) return undefined
      const onWheel = (e) => {
        if (!e.ctrlKey && !e.metaKey) return
        e.preventDefault()
        const rect = vp.getBoundingClientRect()
        const mx = e.clientX - rect.left
        const my = e.clientY - rect.top
        const t = transformRef.current
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15
        const k = Math.min(6, Math.max(0.12, t.k * factor))
        const x = mx - ((mx - t.x) * k) / t.k
        const y = my - ((my - t.y) * k) / t.k
        applyTransform({ k, x, y })
      }
      vp.addEventListener('wheel', onWheel, { passive: false })
      return () => vp.removeEventListener('wheel', onWheel)
    }, [applyTransform])

    const onPointerDown = (e) => {
      if (e.button !== 0) return
      const t = transformRef.current
      dragRef.current = { startX: e.clientX, startY: e.clientY, x: t.x, y: t.y, moved: false }
    }
    const onPointerMove = (e) => {
      const d = dragRef.current
      if (!d) return
      const dx = e.clientX - d.startX
      const dy = e.clientY - d.startY
      if (!d.moved && Math.hypot(dx, dy) < 4) return
      if (!d.moved) {
        d.moved = true
        setDragging(true)
        try { vpRef.current?.setPointerCapture(e.pointerId) } catch { /* ignore */ }
      }
      applyTransform({ x: d.x + dx, y: d.y + dy })
    }
    const onPointerUp = (e) => {
      if (dragRef.current?.moved) {
        try { vpRef.current?.releasePointerCapture(e.pointerId) } catch { /* ignore */ }
      }
      dragRef.current = null
      setDragging(false)
    }

    return h('div', null,
      h('div', {
        ref: vpRef,
        className: `mmv-viewport${dragging ? ' is-dragging' : ''}`,
        onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp,
      }, h('div', { ref: canvasRef, className: 'mmv-canvas' })),
      h('div', { className: 'mmv-hint' },
        h('span', null, trace
          ? h('span', { className: 'mmv-trace' },
              h('i', { className: 'mmv-swatch', style: { background: trace.color } }),
              `连线 #${trace.index}` + (trace.src || trace.dst ? `：${trace.src || '?'} → ${trace.dst || '?'}` : ''))
          : '悬停连线看走向 · 点击连线固定/取消 · 拖拽平移'),
        h('span', null, 'Ctrl + 滚轮缩放'),
      ),
    )
  }

  // 流式实时渲染：流式期间每 ~250ms 节流尝试一次「容错补全 → parse → render」，
  // 失败保留上一帧成功 SVG（叠加呼吸态与实时源码），成功则无缝替换；流式结束做最终精确渲染。
  const STREAM_DEBOUNCE_MS = 250
  const STREAM_MIN_LINES = 2
  const STREAM_FAIL_STREAK_LIMIT = 3   // 流式中连续失败 3 次即熔断为源码（防反复 parse 拖死主线程）

  // 末行「半截边」判定：只有当边符号之后**没有任何节点 token**（允许空白）时才算半截。
  // 必须保留 `A --> B["x"]`、`B --> C[yy]`、`B-->>C: 回复`、`A --> B` 等完整行
  //（Argus 实证：旧正则要求边符号后紧接无空格 token，导致所有带空格的完整边被误删）。
  const EDGE_OP_RE = /(--?>?|-\.+>?|==>?|-\(?|-\)\?|:\s*$)/
  function isDanglingEdgeLine(line) {
    const t = line.trim()
    if (!t) return false
    // 从右往左找最后一个边运算符（支持 --> --- -.-> ==> --o --x -( )- 等 Mermaid 边语法），
    // 看它后面是否只剩空白或单个未闭合竖线。
    const ops = ['--o', '--x', '<-->', '<-->', '-->', '---', '-.->', '==>', '<==', '--', '-.', '==', '-(', ')-', ':']
    // 逐个候选位置：找 t 中最后一次出现任一 op，取其后的尾部
    let bestIdx = -1, bestLen = 0
    for (const op of ops) {
      let i = t.lastIndexOf(op)
      while (i !== -1) {
        // 只认「前面是空白或行首」的 op（避免把节点名里的 '-' 当边）
        const prev = i === 0 ? ' ' : t[i - 1]
        if (prev === ' ' || prev === '\t' || i === 0) {
          if (i > bestIdx || (i === bestIdx && op.length > bestLen)) { bestIdx = i; bestLen = op.length }
          break
        }
        i = t.lastIndexOf(op, i - 1)
      }
    }
    if (bestIdx === -1) return false
    const after = t.slice(bestIdx + bestLen)
    const a = after.trim()
    return a === '' || a === '|' || a === '||'
  }

  function completeForStream(code) {
    // 只做最保守的补全：补齐未闭合的引号/方括号/圆括号，并删掉末尾确实半截的边行；不改动已写内容。
    let s = code
    if ((s.match(/"/g) || []).length % 2 === 1) s += '"'
    const ob = (s.match(/\[/g) || []).length, cb = (s.match(/\]/g) || []).length
    if (ob > cb) s += ']'.repeat(ob - cb)
    const op = (s.match(/\(/g) || []).length, cp = (s.match(/\)/g) || []).length
    if (op > cp) s += ')'.repeat(op - cp)
    const lines = s.split('\n')
    const last = lines[lines.length - 1]
    // 仅当末行含边符号且其后没有节点 token 时才视为半截并暂时不画
    if (EDGE_OP_RE.test(last) && isDanglingEdgeLine(last)) lines.pop()
    return lines.join('\n')
  }

  function MermaidFence({ code, streaming, useDocumentPortal, children }) {
    const [view, setView] = useState('diagram')
    const [colorize, setColorize] = useState(true)
    const [curve, setCurve] = useState('linear')
    const [fullscreen, setFullscreen] = useState(false)
    const [fitKey, setFitKey] = useState(0)
    const [state, setState] = useState({ status: 'idle', svg: '', error: '' })
    const holderGetterRef = useRef(null)
    const registerApi = useCallback((getter) => { holderGetterRef.current = getter }, [])
    const dark = isDarkTheme()
    const lastRenderRef = useRef('')   // 上次成功渲染所用的源码（避免重复渲染同一内容）
    const lastAttemptRef = useRef(0)   // 上次流式渲染尝试时刻（节流基准）
    const stateRef = useRef(state)     // 供异步闭包读取最新 state
    stateRef.current = state
    const streamTickRef = useRef(0)
    const genRef = useRef(0)           // generation：每次新一轮渲染 +1，在途结果若已过期则丢弃（避免乱序回写）
    const inflightRef = useRef(null)   // 单飞：同一时刻只允许一个 render 在途，新请求排队等它结束
    const failStreakRef = useRef(0)    // 连续失败计数：达到阈值熔断为源码，避免流式反复 parse 打死主线程
    const [streamingLive, setStreamingLive] = useState(false)
    const [broken, setBroken] = useState(false)

    useEffect(() => {
      if (!code || !code.trim()) {
        setState({ status: 'idle', svg: '', error: '' })
        lastRenderRef.current = ''
        return undefined
      }
      const isLive = Boolean(streaming)
      if (isLive) {
        setStreamingLive(true)
        if (code.trim().split('\n').length < STREAM_MIN_LINES) return undefined
      }
      if (failStreakRef.current >= STREAM_FAIL_STREAK_LIMIT) {
        if (!broken) setBroken(true)
        return undefined
      }
      const myGen = ++genRef.current

      // 流式：节流（非防抖）——距上次尝试不足 STREAM_DEBOUNCE_MS 则安排一个到点必触发的定时器，
      // 不因新 chunk 不断被清除（防抖在真实 token 间隔下会永远不触发）。
      // 非流式：固定 180ms 防抖（原行为不变）。
      const run = async () => {
        if (myGen !== genRef.current) return  // 已有更新一轮请求：本轮作废
        const source = isLive ? completeForStream(code) : code
        if (!source.trim()) return
        if (lastRenderRef.current === source && stateRef.current.svg) return
        // 单飞：等上一个在途 render 结束后再开始（串行，避免并发 render 互踩 mermaid 全局状态）
        const prev = inflightRef.current
        let release
        const gate = new Promise(r => { release = r })
        inflightRef.current = gate
        try {
          if (prev) await prev
          if (myGen !== genRef.current) return
          if (isLive) {
            const mermaid = await loadMermaid()
            const parsed = await mermaid.parse(source).catch(() => false)
            if (parsed === false) {
              // 语法尚不完整：保留上一帧；但 parse 失败也计入熔断，避免乱码流永不回退（Argus 实证）
              if (myGen === genRef.current) {
                failStreakRef.current += 1
                if (failStreakRef.current >= STREAM_FAIL_STREAK_LIMIT) setBroken(true)
              }
              return
            }
          }
          if (!isLive) setState(prev => ({ ...prev, status: 'loading', svg: prev.svg, error: '' }))
          const svg = await renderMermaidSvg(source, { dark, curve })  // 自带临时节点清理 + 超时 + 消毒
          if (myGen !== genRef.current) return
          lastRenderRef.current = source
          failStreakRef.current = 0
          streamTickRef.current += 1
          setState({ status: 'ok', svg, error: '' })
        } catch (err) {
          if (myGen !== genRef.current) return
          failStreakRef.current += 1
          if (isLive) {
            if (failStreakRef.current >= STREAM_FAIL_STREAK_LIMIT) setBroken(true)  // 熔断：流式中静默回退源码
          } else {
            setState({ status: 'error', svg: '', error: err?.message || String(err) })
          }
        } finally {
          release()
          if (inflightRef.current === gate) inflightRef.current = null
        }
      }

      let timer
      if (isLive) {
        const since = Date.now() - lastAttemptRef.current
        const wait = Math.max(0, STREAM_DEBOUNCE_MS - since)
        timer = setTimeout(() => { lastAttemptRef.current = Date.now(); void run() }, wait)
      } else {
        timer = setTimeout(() => { void run() }, 180)
      }
      return () => { clearTimeout(timer); if (myGen === genRef.current) genRef.current += 1 }
    }, [code, streaming, dark, curve, broken])

    // 流式结束：关闭 live 态（最终渲染由上面的 effect 以 streaming=false 再跑一次精确版）
    useEffect(() => {
      if (!streaming) setStreamingLive(false)
    }, [streaming])

    useEffect(() => {
      if (!fullscreen) return undefined
      const onKey = (e) => { if (e.key === 'Escape') setFullscreen(false) }
      document.addEventListener('keydown', onKey)
      return () => document.removeEventListener('keydown', onKey)
    }, [fullscreen])

    const nativeCode = h('div', { className: 'mmv-native-code' }, children)

    if (!code || !code.trim()) return children || null

    // 流式熔断 / 源码超限：直接回退源码（不显示错误噪音，用户仍可看原代码）
    if (broken || code.length > MERMAID_MAX_SOURCE_BYTES) {
      return h('div', { className: 'mmv-root', 'data-testid': 'mmv-fallback-source' },
        h('div', { className: 'mmv-bar' },
          h('span', { className: 'mmv-btn', style: { cursor: 'default' } },
            code.length > MERMAID_MAX_SOURCE_BYTES ? 'Mermaid · 源码过长，按源码显示' : 'Mermaid · 实时渲染已暂停，按源码显示')),
        nativeCode)
    }

    if (view === 'source') {
      return h('div', { className: 'mmv-root' },
        h('div', { className: 'mmv-bar' },
          h('div', { className: 'mmv-seg' },
            h('button', { type: 'button', className: 'mmv-btn', onClick: () => setView('diagram') }, '图表'),
            h('button', { type: 'button', className: 'mmv-btn is-on', onClick: () => setView('source') }, '源码')),
          h('span', { style: { fontSize: 11, color: 'var(--bt-ink-3, #94a3b8)' } }, 'Mermaid')),
        nativeCode)
    }

    const bar = h('div', { className: 'mmv-bar' },
      h('div', { className: 'mmv-group' },
        h('div', { className: 'mmv-seg' },
          h('button', { type: 'button', className: `mmv-btn${view === 'diagram' ? ' is-on' : ''}`, onClick: () => setView('diagram') }, '图表'),
          h('button', { type: 'button', className: `mmv-btn${view === 'source' ? ' is-on' : ''}`, onClick: () => setView('source') }, '源码')),
        h('span', { style: { fontSize: 11, color: 'var(--bt-ink-3, #94a3b8)', marginLeft: 4 } }, 'Mermaid')),
      h('div', { className: 'mmv-group' },
        h('select', {
          className: 'mmv-select', title: '连线走线样式', value: curve,
          onChange: (e) => setCurve(e.target.value),
        },
          h('option', { value: 'linear' }, '折线（清晰）'),
          h('option', { value: 'basis' }, '平滑曲线'),
          h('option', { value: 'stepAfter' }, '正交阶梯')),
        h('button', {
          type: 'button', className: `mmv-btn${colorize ? ' is-on' : ''}`,
          title: '自动为每条连线分配不同颜色',
          onClick: () => setColorize(v => !v),
        }, colorize ? '🎨 彩色走线：开' : '🎨 彩色走线：关'),
        h('button', { type: 'button', className: 'mmv-btn', title: '适应宽度', onClick: () => setFitKey(k => k + 1) }, '适应'),
        h('button', {
          type: 'button', className: 'mmv-btn', title: '下载带颜色的 SVG',
          onClick: () => downloadLiveSvg(holderGetterRef.current ? holderGetterRef.current() : null),
        }, 'SVG'),
        h('button', {
          type: 'button', className: `mmv-btn${fullscreen ? ' is-on' : ''}`,
          title: fullscreen ? '退出全屏（Esc）' : '全屏查看',
          onClick: () => setFullscreen(v => !v),
        }, fullscreen ? '✕ 关闭' : '⛶ 全屏')))

    // 流式实时：已有成功帧 → 显示图（呼吸态）+ 可展开实时源码；尚无成功帧 → 显示实时源码 + 加载提示
    if (streaming) {
      if (!state.svg) {
        return h('div', { className: 'mmv-root is-streaming', 'data-testid': 'mmv-streaming-wait' },
          h('div', { className: 'mmv-bar' },
            h('span', { className: 'mmv-btn is-on', style: { cursor: 'default' } }, 'Mermaid · 正在接收…'),
            h('span', { style: { fontSize: 11, color: 'var(--bt-ink-3, #94a3b8)' } }, '实时渲染中')),
          nativeCode)
      }
      return h('div', { className: 'mmv-root is-streaming', 'data-testid': 'mmv-streaming-live' },
        bar,
        h(DiagramCanvas, { svgMarkup: state.svg, colorize, fitKey: fitKey + streamTickRef.current, expanded: false, registerApi }),
        h('details', { className: 'mmv-stream-src' },
          h('summary', null, '实时源码'),
          nativeCode))
    }

    let body
    if ((state.status === 'loading' || state.status === 'idle') && !state.svg) {
      body = h('div', { className: 'mmv-center' }, '正在渲染图表…')
    } else if (state.status === 'error') {
      body = h('div', null,
        h('div', { className: 'mmv-error' },
          h('div', null, 'Mermaid 解析未通过（下方已保留原代码块）：'),
          h('pre', null, state.error)),
        nativeCode)
    } else {
      body = h(DiagramCanvas, {
        svgMarkup: state.svg, colorize, fitKey, expanded: fullscreen, registerApi,
      })
    }

    const card = h('div', { className: 'mmv-root' }, bar, body)

    if (fullscreen) {
      const Portal = typeof useDocumentPortal === 'function' ? useDocumentPortal() : null
      const overlay = h('div', {
        className: 'mmv-overlay',
        onClick: (e) => { if (e.target === e.currentTarget) setFullscreen(false) },
      }, h('div', { className: 'mmv-overlay-inner' }, card))
      return Portal ? h(Portal, null, overlay) : overlay
    }

    return card
  }

  ctx.slot({
    name: 'conversation.chat.markdown.fence',
    key: 'mermaid',
    id: 'local:mermaid-inline',
  }, MermaidFence)
}

export default { apply }
