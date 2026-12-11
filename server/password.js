/*IA */

import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)

export async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const key = await derive(password, salt, 64, { N: 65536, maxmem: 96 * 1024 ** 2 })
  return salt + ':' + key.toString('hex')
}

export async function matches(password, saved) {
  const [salt] = saved.split(':')
  const candidate = await hashPassword(password, salt)
  return timingSafeEqual(Buffer.from(candidate), Buffer.from(saved))
}
//este codigo es para encriptar contraseñas y checarlas