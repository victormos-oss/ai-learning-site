import type { Root, Text } from "mdast";
import { mapTree } from "./tree";

/**
 * The site's copy carries no long dashes: " -- ", " — " and " – " between
 * words become a comma. Only prose text nodes change; code, inline code and
 * URLs keep their characters.
 */
const DASH_BETWEEN_WORDS = /\s+(?:--|—|–)\s+/g;

export function plainDashesIn(text: string): string {
  return text.replace(DASH_BETWEEN_WORDS, ", ");
}

export function plainDashes(tree: Root): Root {
  return mapTree(tree, (node) => {
    if (node.type !== "text") return undefined;
    const text = node as Text;
    return { ...text, value: plainDashesIn(text.value) };
  });
}
