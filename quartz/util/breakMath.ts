import { Element, ElementContent, Root, Text } from "hast"
import { toString } from "hast-util-to-string"
import { SKIP, visit } from "unist-util-visit"

/**
 * Line breaks for KaTeX. It sets a display formula on a single line, however
 * narrow the column, and pins the number over its right end; on a phone most
 * numbers fall on top of the formula. This function runs after KaTeX and groups
 * the pieces of each formula, so that quartz/styles/custom.scss can break the
 * line and send the number below, only where they do not fit:
 *
 *   .katex-html > .eq-body > .eq-part > .eq-lhs + .eq-rhs > .eq-line > .base
 *               > .tag
 *
 * A part is a formula of its own, separated from the next one by \quad or more.
 * Its right side begins at the first relation and may break before each one; a
 * line that is still too long breaks before + or - and after a comma. The outer
 * breaks are used first, because every group is a flex container that wraps
 * only when it does not fit in a whole line. The last level, .eq-deep, breaks at
 * any operator, also inside parentheses; it stays closed until
 * components/scripts/fitmath.inline.ts finds that it is needed.
 *
 * In running text the browser may break the line between a formula and the
 * comma after it; what is written against a formula is moved into its box.
 */

type Token = {
  node: ElementContent
  strut?: Element
  depth: number
  space: number
  relation: boolean
  sum: boolean
  operator: boolean
  afterComma: boolean
}

const has = (n: ElementContent | Root | undefined, cls: string): n is Element =>
  n?.type === "element" && ((n.properties.className as string[] | undefined) ?? []).includes(cls)

const span = (className: string, children: ElementContent[]): Element => ({
  type: "element",
  tagName: "span",
  properties: { className: className.split(" ") },
  children,
})

const skipWidth = (n: ElementContent): number =>
  has(n, "mspace")
    ? parseFloat(/margin-right:\s*([\d.]+)em/.exec(String(n.properties.style ?? ""))?.[1] ?? "0")
    : 0

/** What \left( ... \right) contains, with its two delimiters. */
function openFence(n: ElementContent): ElementContent[] {
  if (!has(n, "minner")) return [n]
  const [first, last] = [n.children[0], n.children[n.children.length - 1]]
  return has(first, "mopen") && has(last, "mclose") ? n.children.flatMap(openFence) : [n]
}

/** The atoms of a formula, with the strut that carries their height. */
function tokenize(bases: Element[]): Token[] {
  const tokens: Token[] = []
  let depth = 0
  let previous: Token | undefined
  for (const b of bases) {
    const strut = b.children.find((c) => has(c, "strut")) as Element | undefined
    for (const node of b.children.flatMap(openFence)) {
      if (node === strut) continue
      if (has(node, "mclose")) depth = Math.max(0, depth - 1)
      const blank = has(node, "mspace")
      const sign = toString(node as Element)
      const bar = sign === "\u2223" || sign === "|"
      const token: Token = {
        node,
        strut: blank ? undefined : strut,
        depth,
        space: skipWidth(node),
        relation: has(node, "mrel") && !bar && !(previous && has(previous.node, "mrel")),
        sum: has(node, "mbin") && /^[+\u2212\u00b1\u2213]$/.test(sign),
        operator: has(node, "mbin") || (has(node, "mrel") && !bar),
        afterComma: !blank && previous !== undefined && has(previous.node, "mpunct"),
      }
      if (has(node, "mopen")) depth++
      tokens.push(token)
      if (!blank) previous = token
    }
  }
  return tokens
}

/** Start a new group at every token that satisfies `starts`; none is left empty. */
function split(tokens: Token[], starts: (t: Token) => boolean): Token[][] {
  const groups: Token[][] = [[]]
  for (const t of tokens) {
    if (starts(t) && groups[groups.length - 1].some((x) => !has(x.node, "mspace"))) groups.push([])
    groups[groups.length - 1].push(t)
  }
  return groups
}

const LEVELS: ((t: Token) => boolean)[] = [
  (t) => t.depth === 0 && t.relation,
  (t) => t.depth === 0 && (t.sum || t.afterComma),
  (t) => t.operator || t.afterComma,
]

const DEEP = LEVELS.length - 1

/** One element with everything in it. */
const line = (inner: ElementContent[]) => (inner.length === 1 ? inner[0] : span("eq-line", inner))

function nest(tokens: Token[], level: number): ElementContent[] {
  if (level > DEEP) {
    const content = tokens.filter((t) => t.strut && !t.operator)
    const struts = new Set((content.length > 0 ? content : tokens).flatMap((t) => t.strut ?? []))
    return [span("base", [...structuredClone([...struts]), ...tokens.map((t) => t.node)])]
  }
  const groups = split(tokens, LEVELS[level]).map((g) => nest(g, level + 1))
  if (groups.length === 1) return groups[0]
  return level === DEEP ? [span("eq-line eq-deep", groups.map(line))] : groups.map(line)
}

/** The first break of the formula separates its two sides. */
function part(tokens: Token[]): Element {
  const level = LEVELS.findIndex((starts) => split(tokens, starts).length > 1)
  if (level === -1 || level === DEEP) return span("eq-part", nest(tokens, DEEP))
  const [first, ...rest] = nest(tokens, level)
  return span("eq-part", [span("eq-lhs", [first]), span("eq-rhs", rest)])
}

function breakDisplay(display: Element) {
  const html = (display.children[0] as Element)?.children.find((c) => has(c, "katex-html"))
  if (!has(html, "katex-html")) return
  const bases = html.children.filter((c): c is Element => has(c, "base"))
  const tags = html.children.filter((c): c is Element => has(c, "tag"))
  if (bases.length === 0 || bases.length + tags.length < html.children.length) return

  // split at \quad or more, and drop the space that is left at the two ends
  const parts: Token[][] = [[]]
  let gap = 0
  for (const t of tokenize(bases)) {
    if (t.depth === 0 && t.space >= 1) {
      gap = Math.max(gap, t.space)
      if (parts[parts.length - 1].length > 0) parts.push([])
    } else if (t.space === 0 || parts[parts.length - 1].length > 0) {
      parts[parts.length - 1].push(t)
    }
  }
  const body = span("eq-body", parts.filter((p) => p.length > 0).map(part))
  if (gap > 0) body.properties.style = `column-gap:${gap}em`
  html.children = [body, ...tags]
  display.properties.className = [
    "katex-display",
    "eq-flow",
    ...(tags.length > 0 ? ["eq-numbered"] : []),
  ]
}

/** Move into the formula the text written against it, such as a comma. */
function glue(parent: Element | Root, index: number, formula: Element) {
  const html = formula.children.find((c) => has(c, "katex-html"))
  if (!has(html, "katex-html")) return
  const bases = html.children.filter((c): c is Element => has(c, "base"))
  if (bases.length === 0) return
  const take = (text: Text, whole: RegExp, marks: RegExp): Element[] => {
    const run = whole.exec(text.value)?.[0] ?? ""
    const kept = run.length <= 12 ? run : (marks.exec(run)?.[0] ?? "")
    if (kept === "") return []
    const at = text.value.startsWith(kept) && whole.source.startsWith("^")
    text.value = at ? text.value.slice(kept.length) : text.value.slice(0, -kept.length)
    return [span("eq-glue", [{ type: "text", value: kept }])]
  }
  const next = parent.children[index + 1]
  if (next?.type === "text") {
    bases[bases.length - 1].children.push(...take(next, /^\S+/, /^[,.;:!?)\]\u2019\u201d]+/))
  }
  const before = parent.children[index - 1]
  if (before?.type === "text") {
    bases[0].children.splice(1, 0, ...take(before, /\S+$/, /[([\u2018\u201c]+$/))
  }
}

export function breakMath(tree: Root) {
  visit(tree, "element", (node: Element, index, parent) => {
    const classes = (node.properties.className as string[] | undefined) ?? []
    if (classes.includes("katex-display")) {
      breakDisplay(node)
      return SKIP
    }
    if (classes.includes("katex")) {
      if (parent && index !== undefined) glue(parent as Element | Root, index, node)
      return SKIP
    }
    // bold text keeps its own font, which a formula does not inherit
    if (/^(h[1-6]|strong|b)$/.test(node.tagName) || classes.includes("callout-title")) return SKIP
  })
}
