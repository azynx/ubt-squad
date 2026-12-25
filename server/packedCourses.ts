import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { brotliDecompress, brotliDecompressSync } from 'node:zlib'
import { promisify } from 'node:util'
import path from 'node:path'
import type { RequestHandler } from 'express'

const unpack = promisify(brotliDecompress)
export function readTextbook(file: string) {
  const bytes = readFileSync(file)
  return (file.endsWith('.br.txt') ? brotliDecompressSync(Buffer.from(bytes.toString(), 'base64')) : bytes).toString('utf8')
}

// Keep the existing JSON URLs. Only decode the requested lesson on the server.
export const serveCourse: RequestHandler = async (req, res, next) => {
  if (!['GET','HEAD'].includes(req.method) || !/^\/[a-z0-9_-]+\/[a-z0-9_-][a-z0-9_.-]*\.json$/i.test(req.path)) return next()
  try {
    const encoded = await readFile(path.join(process.cwd(), 'public/courses', req.path + '.br.txt'), 'utf8')
    const json = await unpack(Buffer.from(encoded, 'base64'))
    res.type('application/json').send(json)
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return next()
    next(err)
  }
}
