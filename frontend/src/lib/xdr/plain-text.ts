import type { XdrDecodeResult } from "./identify";

/**
 * Render a decoded XDR summary as plain text for the clipboard.
 *
 * The on-screen result is a definition list, which pastes badly: labels and
 * values land on separate lines and multi-line values (a pretty-printed ScVal,
 * say) lose their shape. This keeps one `Label: value` line per field and
 * indents continuation lines by two spaces, so nested content keeps its
 * relative indentation and the pasted text stays readable in an issue, a chat
 * message, or a terminal.
 *
 * Empty values are spelled out as `(empty)` rather than left as a dangling
 * `Label:` — a blank after the colon reads like the copy truncated the value.
 * A partial decode says so, matching what the page shows, instead of implying
 * the type line is the whole result.
 */
export function decodedXdrToPlainText(result: XdrDecodeResult): string {
  const lines = [`Type: ${result.type}`];

  if (result.partial) {
    lines.push("Partially decoded: fields could not be read, so none are shown.");
    return lines.join("\n");
  }

  for (const field of result.fields) {
    const value = field.value.trim() === "" ? "(empty)" : field.value;
    const [first, ...rest] = value.split("\n");
    lines.push(`${field.label}: ${first}`);
    for (const line of rest) {
      lines.push(line === "" ? "" : `  ${line}`);
    }
  }

  return lines.join("\n");
}
