/**
 * Digit masks for inputs: `#` is a digit, `?#` an optional digit, anything else is a literal.
 * The model holds digits only; the field shows the formatted value.
 */

export type MaskToken =
  | { type: 'digit'; optional: boolean }
  | { type: 'literal'; char: string }

const cache = new Map<string, MaskToken[]>()

export function parseMask(mask: string): MaskToken[] {
  const cached = cache.get(mask)
  if (cached) return cached

  const tokens: MaskToken[] = []
  for (let i = 0; i < mask.length; i++) {
    const char = mask[i]!
    if (char === '?' && mask[i + 1] === '#') {
      tokens.push({ type: 'digit', optional: true })
      i++
    } else if (char === '#') {
      tokens.push({ type: 'digit', optional: false })
    } else {
      tokens.push({ type: 'literal', char })
    }
  }
  cache.set(mask, tokens)
  return tokens
}

/** Literal characters before the first digit, e.g. `+7 (` in `+7 (###)`. */
function maskPrefix(tokens: MaskToken[]): string {
  let prefix = ''
  for (const token of tokens) {
    if (token.type !== 'literal') break
    prefix += token.char
  }
  return prefix
}

function digitCapacity(tokens: MaskToken[]): number {
  return tokens.reduce((n, token) => (token.type === 'digit' ? n + 1 : n), 0)
}

/**
 * Formatted or pasted text → digits that fill the mask.
 * Digits inside the literal prefix (the `7` of `+7`) are not counted as input.
 */
export function stripMask(value: string, mask: string): string {
  const tokens = parseMask(mask)
  const prefix = maskPrefix(tokens)
  const prefixDigits = prefix.replace(/\D/g, '')
  const capacity = digitCapacity(tokens)

  let rest = value
  let hadPrefix = false
  if (prefix && rest.startsWith(prefix)) {
    rest = rest.slice(prefix.length)
    hadPrefix = true
  } else if (prefix && prefix.startsWith(rest)) {
    // Caret or text is still inside the prefix: nothing typed yet.
    return ''
  }

  let digits = rest.replace(/\D/g, '')
  // A pasted full number like +79161234567 repeats the prefix digits.
  if (!hadPrefix && prefixDigits && digits.length > capacity && digits.startsWith(prefixDigits)) {
    digits = digits.slice(prefixDigits.length)
  }
  return digits.slice(0, capacity)
}

/** Digits → formatted value. Literals are added only when a digit follows them. */
export function applyMask(digits: string, mask: string): string {
  const tokens = parseMask(mask)
  let out = ''
  let i = 0
  for (const token of tokens) {
    if (i >= digits.length) break
    if (token.type === 'literal') {
      out += token.char
    } else {
      out += digits[i]
      i++
    }
  }
  return out
}

/** How many mask digits sit in `text` (use with the text before the caret). */
export function countMaskDigits(text: string, mask: string): number {
  return stripMask(text, mask).length
}

/** Caret position in a formatted value right after its `count`-th digit. */
export function caretFromDigits(masked: string, count: number, mask: string): number {
  const tokens = parseMask(mask)
  if (count <= 0) {
    let pos = 0
    while (pos < masked.length && tokens[pos]?.type === 'literal') pos++
    return pos
  }
  let seen = 0
  for (let i = 0; i < masked.length; i++) {
    if (tokens[i]?.type === 'digit') {
      seen++
      if (seen === count) return i + 1
    }
  }
  return masked.length
}
