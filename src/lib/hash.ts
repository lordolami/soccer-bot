// src/lib/hash.ts
import { createHash } from 'crypto';

export function makeId(input: string): string {
  return createHash('sha256').update(input).digest('hex').slice(0, 16);
}
