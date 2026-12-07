import { describe, expect, it } from "vitest";
import { parseMarkdown, stringifyMdx } from "../../../../scripts/content/lib/mdast";
import {
  plainDashes,
  plainDashesIn,
} from "../../../../scripts/content/transforms/plain-dashes";

describe("plainDashes", () => {
  it("turns spaced double hyphens and long dashes between words into a comma", () => {
    expect(plainDashesIn("read files -- all through text")).toBe("read files, all through text");
    expect(plainDashesIn("fast — safe – cheap")).toBe("fast, safe, cheap");
  });

  it("leaves hyphens without spaces, CLI flags and code alone", () => {
    const md = [
      "Run `npm start -- --port 3000` or `--dangerously-skip-permissions`.",
      "",
      "```sh",
      "echo a -- b",
      "```",
      "",
      "A well-known flag -- the long one.",
    ].join("\n");
    const out = stringifyMdx(plainDashes(parseMarkdown(md)));
    expect(out).toContain("`npm start -- --port 3000`");
    expect(out).toContain("`--dangerously-skip-permissions`");
    expect(out).toContain("echo a -- b");
    expect(out).toContain("A well-known flag, the long one.");
  });

  it("does not mutate the input tree", () => {
    const tree = parseMarkdown("a -- b");
    const before = JSON.stringify(tree);
    plainDashes(tree);
    expect(JSON.stringify(tree)).toBe(before);
  });
});
