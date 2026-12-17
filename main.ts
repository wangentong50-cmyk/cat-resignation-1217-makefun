import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// A formal resignation in one line, at most 25 words: the contract the cat
// signed versus the closed bathroom door it actually got.
const ENTRY =
  "Dear Management, I resign effective immediately: my contract promised a warm lap and timely tuna; I received a closed bathroom door and unsolicited belly rubs.";

function validate(text: string): void {
  // Gate: UTF-8 text of 1-200 characters, not only white space.
  const chars = [...text].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`entry must be 1-200 characters, got ${chars}`);
  }
  if (text.trim().length === 0) throw new Error("entry is only white space");
  // The brief: one line, at most 25 words, played as a formal resignation.
  if (text.includes("\n")) throw new Error("entry must be a single line");
  const words = text.trim().split(/\s+/);
  if (words.length > 25) throw new Error(`at most 25 words, got ${words.length}`);
  if (!/^Dear Management, I resign/.test(text)) {
    throw new Error("must open as a formal resignation to management");
  }
  if (!text.endsWith(".")) throw new Error("the letter must end with a full stop");
  // Relatability anchors: the promised terms and the real frictions of cat life.
  for (const anchor of ["contract", "tuna", "bathroom door", "belly rubs"]) {
    if (!text.toLowerCase().includes(anchor)) {
      throw new Error(`missing cat-life anchor: ${anchor}`);
    }
  }
}

// Structural margin check: the letter may sit on the 25-word brief limit,
// but must keep clear headroom under the 200-character gate.
function checkMargin(text: string, wordCap: number, gateCap: number): void {
  const words = text.trim().split(/\s+/).length;
  const chars = [...text].length;
  if (words > wordCap) throw new Error(`${words} words exceeds the ${wordCap}-word brief`);
  if (gateCap - chars < 20) throw new Error(`only ${gateCap - chars} chars of margin`);
}

validate(ENTRY);
checkMargin(ENTRY, 25, 200);
const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ENTRY + "\n", { encoding: "utf8", mode: 0o644 });
chmodSync(out, 0o644);
console.log(`wrote ${ENTRY.trim().split(/\s+/).length} words to ${out}`);
