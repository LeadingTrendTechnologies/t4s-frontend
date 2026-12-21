const QUOTE_START_PATTERNS = [
  /(?:^|\n)On [\s\S]{0,400}?wrote:\s*(?:\n|$)/i,
  /(?:^|\n)-{2,}\s*Original Message\s*-{2,}/i,
  /(?:^|\n)From:\s.+\nSent:\s.+/i,
  /(?:^|\n)_{5,}\s*(?:\n|$)/,
];

export function stripQuotedReply(value: string) {
  const original = value.replace(/\r\n/g, '\n').trim();
  if (!original) {
    return original;
  }

  let text = original;
  const quoteStart = findQuoteStart(text);
  if (quoteStart >= 0) {
    text = text.slice(0, quoteStart);
  }

  text = dropTrailingQuotedLines(text).trim();
  return text || original;
}

function findQuoteStart(text: string) {
  let earliest = -1;
  for (const pattern of QUOTE_START_PATTERNS) {
    const match = pattern.exec(text);
    if (!match) {
      continue;
    }
    const start = match[0].startsWith('\n') ? match.index + 1 : match.index;
    if (earliest === -1 || start < earliest) {
      earliest = start;
    }
  }
  return earliest;
}

function dropTrailingQuotedLines(text: string) {
  const lines = text.split('\n');
  while (lines.length > 0) {
    const last = lines[lines.length - 1].trim();
    if (last === '' || last.startsWith('>')) {
      lines.pop();
      continue;
    }
    break;
  }
  return lines.join('\n');
}
