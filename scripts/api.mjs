// Keeps the web app in step with the API's OpenAPI file.
//
//   pnpm api:sync    copy the file from the API project, then generate our types
//   pnpm api:check   fail if the copy or the types are out of date (part of `pnpm lint`)
//
// Set PAYSPLIT_API_DIR if the API project isn't in the usual place.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const apiDir = process.env.PAYSPLIT_API_DIR ?? resolve(web, '../../../rust/paysplit-api')
const source = resolve(apiDir, 'api/openapi.yaml')
const copy = resolve(web, 'api/openapi.yaml')
const types = resolve(web, 'src/shared/infrastructure/schema.gen.ts')

const generate = (output) =>
  execFileSync('pnpm', ['exec', 'openapi-typescript', copy, '-o', output], {
    cwd: web,
    stdio: ['ignore', 'ignore', 'inherit'],
  })
const same = (a, b) => existsSync(b) && readFileSync(a, 'utf8') === readFileSync(b, 'utf8')

function sync() {
  if (!existsSync(source)) return fail(`Can't find ${source}. Set PAYSPLIT_API_DIR.`)
  copyFileSync(source, copy)
  generate(types)
  console.log('API types are up to date.')
}

function check() {
  if (!existsSync(source)) {
    // Normal in CI, which only has this project.
    console.log("API project not found, so the copied file wasn't compared with it.")
  } else if (!same(source, copy)) {
    fail('The API has changed. Run `pnpm api:sync`.')
  }

  const scratch = mkdtempSync(join(tmpdir(), 'paysplit-api-'))
  try {
    const fresh = join(scratch, 'schema.gen.ts')
    generate(fresh)
    if (!same(fresh, types)) fail('The API types are out of date. Run `pnpm api:sync`.')
  } finally {
    rmSync(scratch, { recursive: true, force: true })
  }
  if (!process.exitCode) console.log('API types match the API.')
}

function fail(message) {
  console.error(message)
  process.exitCode = 1
}

if (process.argv[2] === 'sync') sync()
else check()
