import test from 'node:test'
import assert from 'node:assert/strict'

// Extract completeForStream from core.mjs source without importing the browser bundle.
// (core.mjs has top-level React-free code; we isolate the two pure helpers via a tiny sandbox.)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = fs.readFileSync(path.join(root, 'src', 'core.mjs'), 'utf8')
const start = src.indexOf('const STREAM_FAIL_STREAK_LIMIT')
const end = src.indexOf('function MermaidFence')
assert.ok(start > 0 && end > start, 'helpers block not found')
const helpersSrc = src.slice(start, end) + '\nmodule.exports = { completeForStream, isDanglingEdgeLine }'
const mod = { exports: {} }
vm.runInNewContext(helpersSrc, { module: mod, module_exports: mod.exports })
const { completeForStream, isDanglingEdgeLine } = mod.exports

test('完整边行不被误删（Argus PR #5 实证反例集）', () => {
  const keep = [
    'flowchart LR\n  A --> B["x"]',
    'flowchart LR\n  B --> C[yy]',
    'flowchart LR\n  C --> D["另一个"]',
    'flowchart LR\n  B-->>C: 回复',
    'flowchart LR\n  A --> B',
    'flowchart LR\n  A --- B',
    'flowchart LR\n  A -. 送审 .-> B["Argus"]',
    'flowchart LR\n  A ==>|C1| B',
  ]
  for (const code of keep) assert.equal(completeForStream(code), code, `must keep: ${JSON.stringify(code)}`)
})

test('半截边行才被暂时移除', () => {
  const drop = [
    'flowchart LR\n  A --',
    'flowchart LR\n  A -->',
    'flowchart LR\n  A -->|',
    'flowchart LR\n  A -.',
  ]
  for (const code of drop) assert.notEqual(completeForStream(code), code, `must drop last line: ${JSON.stringify(code)}`)
  assert.equal(completeForStream('flowchart LR\n  A --'), 'flowchart LR')
})

test('未闭合引号/括号被保守补全，不改动已有内容', () => {
  assert.equal(completeForStream('flowchart LR\n  A["起点'), 'flowchart LR\n  A["起点"]')
  assert.equal(completeForStream('flowchart LR\n  A((圆'), 'flowchart LR\n  A((圆))')
  // 补全后末行已是完整节点，不应被删
  assert.equal(isDanglingEdgeLine('A["起点"]'), false)
})

test('isDanglingEdgeLine 边符号后只有空白或单个竖线才算半截', () => {
  assert.equal(isDanglingEdgeLine('A -->'), true)
  assert.equal(isDanglingEdgeLine('A --> |'), true)
  assert.equal(isDanglingEdgeLine('A --> B'), false)
  assert.equal(isDanglingEdgeLine('A --> B["x"]'), false)
  assert.equal(isDanglingEdgeLine('B-->>C: 回复'), false)
  assert.equal(isDanglingEdgeLine(''), false)
})
