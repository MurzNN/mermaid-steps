import { readFileSync, writeFileSync } from 'node:fs'

const version = process.argv[2]
if (!version) throw new Error('Usage: node scripts/sync-versions.mjs <version>')

const packages = [
  'packages/mermaid-steps-core',
  'packages/vue-mermaid-steps',
  'packages/react-mermaid-steps',
  'packages/slidev-addon-mermaid-steps',
]

for (const directory of packages) {
  const path = new URL(`../${directory}/package.json`, import.meta.url)
  const json = JSON.parse(readFileSync(path, 'utf8'))
  json.version = version
  writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`)
}
