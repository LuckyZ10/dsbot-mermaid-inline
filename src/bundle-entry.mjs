import { apply as registerCore, setEngineLoader } from './core.mjs'
import * as ReactNamespace from 'react'

export const inject = ['slots']

export function apply(ctx) {
  const React = ReactNamespace.default && ReactNamespace.default.createElement ? ReactNamespace.default : ReactNamespace
  const bridge = {
    get(name) {
      if (name === 'react') return React
      return typeof ctx.get === 'function' ? ctx.get(name) : undefined
    },
    style(cssText) {
      ctx.effect(() => {
        const s = document.createElement('style')
        s.setAttribute('data-dsbot-mermaid-inline', 'style')
        s.textContent = cssText
        document.head.appendChild(s)
        return () => s.remove()
      })
    },
    slot(opts, Component) {
      const slotName = opts.name || 'conversation.chat.markdown.fence'
      ctx.slots.inject(slotName, () => {
        ctx.slots.register({
          name: slotName,
          key: opts.key || 'mermaid',
          id: 'dsbot-mermaid-inline/fence/mermaid',
        }, Component)
      })
    },
  }
  // 离线 UMD 引擎由 client.mjs 顶部内嵌执行并挂到 globalThis.mermaid，运行时零 CDN、零分包请求
  setEngineLoader(() => globalThis.mermaid)
  registerCore(bridge)
}
