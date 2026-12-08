import type { PasswordRecord } from './types'

export const PBKDF2_ALGORITHM = 'PBKDF2-SHA256'
export const PBKDF2_ITERATIONS = 600_000

const SALT_BYTES = 16
const KEY_BITS = 256
// Ограничение защищает от зависания, если в реестре окажется огромное число итераций.
const MAX_ITERATIONS = 2_000_000

export interface HashOptions {
  iterations?: number
  salt?: Uint8Array
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false

  let difference = 0
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index]
  }
  return difference === 0
}

function getSubtleCrypto(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle
  if (subtle === undefined) {
    throw new Error('Web Crypto API недоступен в этом браузере.')
  }
  return subtle
}

async function deriveBits(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const subtle = getSubtleCrypto()
  const passwordBytes = new Uint8Array(new TextEncoder().encode(password))
  const saltBytes = new Uint8Array(salt)
  const key = await subtle.importKey('raw', passwordBytes, 'PBKDF2', false, ['deriveBits'])
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
    key,
    KEY_BITS,
  )
  return new Uint8Array(bits)
}

/** Проверяет форму записи, не раскрывая и не декодируя соль и хеш. */
export function isPasswordRecord(value: unknown): value is PasswordRecord {
  if (typeof value !== 'object' || value === null) return false

  const record = value as Record<string, unknown>
  return (
    record.algorithm === PBKDF2_ALGORITHM &&
    typeof record.iterations === 'number' &&
    Number.isInteger(record.iterations) &&
    record.iterations > 0 &&
    record.iterations <= MAX_ITERATIONS &&
    typeof record.salt === 'string' &&
    record.salt.length > 0 &&
    typeof record.hash === 'string' &&
    record.hash.length > 0
  )
}

/** Считает PBKDF2-SHA256 с новой случайной солью. */
export async function hashPassword(
  password: string,
  options: HashOptions = {},
): Promise<PasswordRecord> {
  const iterations = options.iterations ?? PBKDF2_ITERATIONS
  const salt =
    options.salt ?? globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const hash = await deriveBits(password, salt, iterations)

  return {
    algorithm: PBKDF2_ALGORITHM,
    iterations,
    salt: bytesToBase64(salt),
    hash: bytesToBase64(hash),
  }
}

/** Сравнивает пароль с сохранённым хешем за постоянное время. */
export async function verifyPassword(
  password: string,
  record: PasswordRecord,
): Promise<boolean> {
  if (!isPasswordRecord(record)) return false

  try {
    const salt = base64ToBytes(record.salt)
    const expected = base64ToBytes(record.hash)
    if (salt.length === 0 || expected.length === 0) return false

    const actual = await deriveBits(password, salt, record.iterations)
    return equalBytes(actual, expected)
  } catch {
    return false
  }
}
