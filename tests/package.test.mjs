import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('package.json 正式插件清单合法且非草稿 private', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  assert.equal(pkg.name, 'dsbot-mermaid-inline')
  assert.equal(pkg.version, '1.0.0')
  assert.notEqual(pkg.private, true)
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.ok(pkg.exports['./client'])
  for (const entry of ['index.js', 'client.mjs', 'cordis.patch.yml', 'icon.svg', 'README.md']) {
    assert.ok(fs.existsSync(path.join(root, entry)), `missing ${entry}`)
  }
})

test('cordis.patch.yml 与包名一致且插到独立条目', () => {
  const yml = fs.readFileSync(path.join(root, 'cordis.patch.yml'), 'utf8')
  assert.ok(yml.includes("name: 'dsbot-mermaid-inline'"))
  assert.ok(yml.includes('id: mermaid-inline'))
})

test('client.mjs 通过 node --check、明文无 DLP 头、Bundle id 一致且无 import.meta/外部 CDN 拼接', () => {
  const p = path.join(root, 'client.mjs')
  execFileSync(process.execPath, ['--check', p], { stdio: 'pipe' })
  const b = fs.readFileSync(p)
  assert.notEqual(b.subarray(0, 3).toString('utf8'), 'E-S')
  const text = b.toString('utf8')
  assert.ok(text.includes("window.__ModuleLoader__.load({"))
  assert.ok(text.includes("id: 'dsbot-mermaid-inline'"))
  assert.ok(!text.includes('import.meta'))
  assert.ok(text.includes('conversation.chat.markdown.fence'))
})
