import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { transform } from 'esbuild'

const appPath = resolve('src/App.tsx')
const outputPath = resolve('data/destinations.json')

const source = readFileSync(appPath, 'utf8')
const match = source.match(
  /const destinations:\s*Destination\[\]\s*=\s*(\[[\s\S]*?\n\])\s*\n\s*const categories\s*=/
)

if (!match) {
  throw new Error('Could not safely locate the destination array in src/App.tsx')
}

const wrappedSource = `export default ${match[1]}`

const result = await transform(wrappedSource, {
  loader: 'ts',
  format: 'esm',
})

const tempModule = resolve('scripts/destinations-export-temp.mjs')
writeFileSync(tempModule, result.code)

try {
  const { default: destinations } = await import(
    `${new URL(`file://${tempModule}`).href}?t=${Date.now()}`
  )

  if (!Array.isArray(destinations) || destinations.length === 0) {
    throw new Error('No destinations were extracted.')
  }

  const requiredFields = [
    'name', 'landmark', 'image', 'trips',
    'region', 'description', 'highlights', 'priceFrom',
  ]

  for (const [index, destination] of destinations.entries()) {
    const missing = requiredFields.filter(
      (field) => !(field in destination)
    )

    if (missing.length) {
      throw new Error(
        `Destination ${index + 1} is missing: ${missing.join(', ')}`
      )
    }
  }

  const { mkdirSync } = await import('node:fs')
  mkdirSync(resolve('data'), { recursive: true })
  writeFileSync(outputPath, JSON.stringify(destinations, null, 2) + '\n')

  console.log(`Exported ${destinations.length} destinations to ${outputPath}`)
  console.log('Fields validated for every destination.')
} finally {
  const { rmSync } = await import('node:fs')
  rmSync(tempModule, { force: true })
}
