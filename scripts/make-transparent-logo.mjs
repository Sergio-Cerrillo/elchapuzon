import { readFileSync, writeFileSync } from 'node:fs'
import { deflateSync, inflateSync } from 'node:zlib'

const input = 'public/images/logo.png'
const output = 'public/images/logo-transparent.png'
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const source = readFileSync(input)

if (!source.subarray(0, 8).equals(signature)) {
  throw new Error('Input is not a PNG file')
}

const chunks = []
let offset = 8

while (offset < source.length) {
  const length = source.readUInt32BE(offset)
  const type = source.subarray(offset + 4, offset + 8).toString('ascii')
  const data = source.subarray(offset + 8, offset + 8 + length)
  chunks.push({ type, data })
  offset += length + 12
}

const ihdr = chunks.find((chunk) => chunk.type === 'IHDR')?.data

if (!ihdr) {
  throw new Error('Missing IHDR chunk')
}

const width = ihdr.readUInt32BE(0)
const height = ihdr.readUInt32BE(4)
const bitDepth = ihdr[8]
const colorType = ihdr[9]
const compression = ihdr[10]
const filter = ihdr[11]
const interlace = ihdr[12]

if (bitDepth !== 8 || colorType !== 2 || compression !== 0 || filter !== 0 || interlace !== 0) {
  throw new Error('Expected a non-interlaced 8-bit RGB PNG')
}

const idat = Buffer.concat(chunks.filter((chunk) => chunk.type === 'IDAT').map((chunk) => chunk.data))
const raw = inflateSync(idat)
const bpp = 3
const sourceStride = width * bpp
const pixels = Buffer.alloc(width * height * 4)

let readOffset = 0
let writeOffset = 0
let previous = Buffer.alloc(sourceStride)

for (let y = 0; y < height; y += 1) {
  const filterType = raw[readOffset]
  readOffset += 1
  const scanline = Buffer.from(raw.subarray(readOffset, readOffset + sourceStride))
  readOffset += sourceStride

  for (let i = 0; i < sourceStride; i += 1) {
    const left = i >= bpp ? scanline[i - bpp] : 0
    const up = previous[i]
    const upLeft = i >= bpp ? previous[i - bpp] : 0

    if (filterType === 1) {
      scanline[i] = (scanline[i] + left) & 255
    } else if (filterType === 2) {
      scanline[i] = (scanline[i] + up) & 255
    } else if (filterType === 3) {
      scanline[i] = (scanline[i] + Math.floor((left + up) / 2)) & 255
    } else if (filterType === 4) {
      const p = left + up - upLeft
      const pa = Math.abs(p - left)
      const pb = Math.abs(p - up)
      const pc = Math.abs(p - upLeft)
      const predictor = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft
      scanline[i] = (scanline[i] + predictor) & 255
    } else if (filterType !== 0) {
      throw new Error(`Unsupported PNG filter: ${filterType}`)
    }
  }

  for (let x = 0; x < width; x += 1) {
    const r = scanline[x * bpp]
    const g = scanline[x * bpp + 1]
    const b = scanline[x * bpp + 2]
    const lightestInk = Math.min(r, g, b)
    const alpha = Math.max(0, Math.min(255, Math.round((244 - lightestInk) * 5.5)))

    pixels[writeOffset] = r
    pixels[writeOffset + 1] = g
    pixels[writeOffset + 2] = b
    pixels[writeOffset + 3] = alpha
    writeOffset += 4
  }

  previous = scanline
}

const outStride = width * 4
const filtered = Buffer.alloc((outStride + 1) * height)

for (let y = 0; y < height; y += 1) {
  filtered[y * (outStride + 1)] = 0
  pixels.copy(filtered, y * (outStride + 1) + 1, y * outStride, (y + 1) * outStride)
}

function crc32(buffer) {
  let crc = 0xffffffff

  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1
    }
  }

  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data = Buffer.alloc(0)) {
  const typeBuffer = Buffer.from(type)
  const result = Buffer.alloc(data.length + 12)
  result.writeUInt32BE(data.length, 0)
  typeBuffer.copy(result, 4)
  data.copy(result, 8)
  result.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), data.length + 8)
  return result
}

const outputIhdr = Buffer.from(ihdr)
outputIhdr[9] = 6

writeFileSync(
  output,
  Buffer.concat([signature, chunk('IHDR', outputIhdr), chunk('IDAT', deflateSync(filtered)), chunk('IEND')]),
)

console.log(`Wrote ${output}`)
