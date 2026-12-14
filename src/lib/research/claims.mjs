// Match whole AUD amounts in a supplied excerpt. No remote lookup or valuation.
function* tokens(text, legacy = false) {
  const money =
    /(?<![\w.,])(?:(?:au?\$|aud\s*\$?|\$)\s*)?((?:\d{1,3}(?:[, \u00a0\u202f]\d{3})+|\d+)(?:\.\d+)?)\s*(million|[km万])?(?![\w²]|[.,]\d)/gi;
  for (const match of text.matchAll(money)) {
    const [raw, digits, suffix] = match;
    // Keep the unit check separate so the optional million suffix cannot consume the m in m².
    if (/^\s*(?:sqm|m²|m2|sq\s*m)(?!\w)/i.test(text.slice(match.index + raw.length))) continue;
    const multiplier = !suffix
      ? 1
      : suffix === "万"
        ? 10000
        : suffix.toLowerCase() === "k"
          ? 1000
          : 1000000;
    const n = Number(digits.replace(/[,\s]/g, "")) * multiplier;
    const marked = /\$|aud/i.test(raw);
    const grouped = /^\d{1,3}(,\d{3})+(?:\.0+)?$/.test(digits);
    const supported = marked || (suffix && !/\s/.test(digits)) || (grouped && n >= 10000);
    if (
      n > 0 &&
      Number.isSafeInteger(Math.round(n)) &&
      Math.abs(Math.round(n) - n) < 0.00001 &&
      (supported || (legacy && (suffix || n >= 10000)))
    )
      yield { value: Math.round(n), start: match.index, end: match.index + raw.trimEnd().length };
  }
}

export function amounts(text) {
  return [...new Set(Array.from(tokens(text), (token) => token.value))];
}

export function priceRange(text) {
  let last;
  for (const token of tokens(text)) {
    if (last) {
      const join = text.slice(last.end, token.start).trim();
      const before = text.slice(0, last.start);
      const prefix = before.match(/\bbetween\s*$/i);
      const toRange =
        /^to$/i.test(join) &&
        !/\b(?:from|reduced|dropped|increased|changed|was|now)\s*[:-]?\s*$/i.test(before);
      if (
        token.value > last.value &&
        (/^[-–—]$/.test(join) || toRange || (prefix && /^and$/i.test(join)))
      ) {
        return text.slice(prefix?.index ?? last.start, token.end);
      }
    }
    last = token;
  }
}

export function isRange(text) {
  return priceRange(text) !== undefined;
}

export function matchesGuide(text, aud, selection) {
  const values = amounts(text);
  return values.includes(aud) && (values.length === 1 || selection === aud);
}

// Older books accepted unmarked numbers. Validate the previously recorded
// amount against the original token and ambiguity rules without suggesting it in the editor.
export function matchesStoredGuide(text, aud, selection) {
  if (matchesGuide(text, aud, selection)) return true;
  const previous = new Set(Array.from(tokens(text, true), (token) => token.value));
  return previous.has(aud) && (previous.size === 1 || selection === aud);
}

// Only compare explicit, mutually exclusive claims about private parking.
export function parkingType(text) {
  const value = String(text)
    .toLowerCase()
    .replace(/\bone\b/g, "1")
    .trim();
  if (/\b(?:no|zero|0) (?:exclusive|private)\b|^no parking$/.test(value)) return "none";
  if (/\b(?:1 |an? )?(exclusive|private) (?:car )?(?:bay|space|parking)\b/.test(value))
    return "exclusive";
  return "unknown";
}
export function parkingConflict(types) {
  return types.includes("exclusive") && types.includes("none");
}
