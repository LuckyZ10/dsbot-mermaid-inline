import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const requireFrom = createRequire(import.meta.url)
const esbuildDir = process.env.MMV_ESBUILD_DIR || ''
let esbuild
if (esbuildDir) {
  const reqInDir = createRequire(path.join(path.resolve(esbuildDir), 'noop.js'))
  esbuild = reqInDir('esbuild')
} else {
  esbuild = requireFrom('esbuild')
}

const umd = fs.readFileSync(path.join(root, 'src', 'vendor', 'mermaid.min.umd.txt'), 'utf8')
const res = esbuild.buildSync({
  entryPoints: [path.join(root, 'src', 'bundle-entry.mjs')],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  globalName: '__MMV_BUNDLE_MOD',
  external: ['react'],
  legalComments: 'none',
})
const appCode = res.outputFiles.map(f => f.text).join('\n')

if (appCode.includes('import.meta')) {
  throw new Error('bundle code unexpectedly contains import.meta')
}
if (!appCode.includes('conversation.chat.markdown.fence')) {
  throw new Error('bundle code missing target slot')
}

const header = `/* dsbot-mermaid-inline v1.0.1 — offline Mermaid 13 + interactive multi-color trace renderer, streaming live-render\n * Bundle client entry for DS Bot (DeepSeek Harness dsh.client).\n */\n`
const out = `${header}${umd}\n;window.__ModuleLoader__.load({\n  id: 'dsbot-mermaid-inline',\n  factory(require) {\n    'use strict';\n${appCode}\n    return __MMV_BUNDLE_MOD;\n  },\n});\n`

const outPath = path.join(root, 'client.mjs')
fs.writeFileSync(outPath, out, { encoding: 'utf8' })

// Cross-process plaintext + syntax check via fresh node process (DLP / cache guard)
execFileSync(process.execPath, ['--check', outPath], { stdio: 'inherit' })
const probe = execFileSync(process.execPath, ['-e', `const fs=require('fs');const b=fs.readFileSync(${JSON.stringify(outPath)});if(b.subarray(0,3).toString()==='E-S'||b.subarray(0,4).toString()==='E-Sa')process.exit(2);console.log('plain-ok',b.length)`], { encoding: 'utf8' }).trim()
console.log('client.mjs built and verified:', probe)
