import test, { describe } from "node:test"
import assert from "node:assert"
import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkMath from "remark-math"
import remarkRehype from "remark-rehype"
import rehypeKatex from "rehype-katex"
import { Element, ElementContent, Root } from "hast"
import { toString } from "hast-util-to-string"
import { breakMath } from "./breakMath"

const render = (md: string): Root => {
  const p = unified()
    .use(remarkParse)
    .use(remarkMath)
    .use(remarkRehype)
    .use(rehypeKatex, { output: "html" })
  const tree = p.runSync(p.parse(md)) as Root
  breakMath(tree)
  return tree
}

const find = (n: Root | ElementContent, cls: string): Element[] => {
  if (n.type !== "root" && n.type !== "element") return []
  const own =
    n.type === "element" && ((n.properties.className as string[]) ?? []).includes(cls) ? [n] : []
  return [...own, ...n.children.flatMap((c) => find(c as ElementContent, cls))]
}

// KaTeX writes zero-width spaces after its vertical lists
const text = (n: Element) => toString(n).replace(/\u200b/g, "")
const pieces = (n: Element) => n.children.map((c) => text(c as Element))
const display = (tex: string) => render(`$$\n${tex}\n$$`)

describe("breakMath, display formulas", () => {
  test("formulas separated by \\quad or \\qquad become parts", () => {
    const parts = find(display("a = b, \\qquad c = d, \\quad e > 0 \\tag{2.1}"), "eq-part")
    assert.deepStrictEqual(parts.map(text), ["a=b,", "c=d,", "e>0"])
  })

  // the left side of a formula, and the lines that its right side can have
  const sides = (tex: string) => {
    const [part] = find(display(tex), "eq-part")
    return [text(find(part, "eq-lhs")[0]), ...pieces(find(part, "eq-rhs")[0])]
  }

  test("a part can break before each relation, which opens the next line", () => {
    assert.deepStrictEqual(sides("a = b + c \\le d"), ["a", "=b+c", "≤d"])
  })

  test("a line can break before a sum, and after a comma", () => {
    assert.deepStrictEqual(sides("x = a + b - c, d"), ["x", "=a+b−c,d"])
    const [line] = find(display("x = a + b - c, d"), "eq-line")
    assert.deepStrictEqual(pieces(line), ["=a", "+b", "−c,", "d"])
  })

  test("without a relation the first term takes the place of the left side", () => {
    assert.deepStrictEqual(sides("a + b - c"), ["a", "+b", "−c"])
  })

  test("nothing breaks at a conditional bar, or inside parentheses while a line outside is free", () => {
    assert.deepStrictEqual(sides("p(a + b \\mid c = d) = f"), ["p(a+b∣c=d)", "=f"])
  })

  test("inside parentheses, of any kind, it breaks only at the last level", () => {
    for (const tex of ["= f(a + b, c)", "= f\\left(a + b, c\\right)"]) {
      const tree = display(`x ${tex}`)
      const [deep] = find(tree, "eq-deep")
      assert.deepStrictEqual(pieces(deep), ["=f(a", "+b,", "c)"])
    }
    assert.strictEqual(find(display("x = a + b"), "eq-deep").length, 0)
  })

  test("a sign after a relation stays with it, and so do two relations in a row", () => {
    assert.deepStrictEqual(sides("a = -b :\\,= c"), ["a", "=−b", ":=c"])
  })

  test("no glyph is lost and every piece keeps a strut", () => {
    const tex =
      "E(\\xi) = \\frac{1}{2}\\xi^2 - \\log\\sum_{\\mu=1}^{P} e^{z_\\mu}, \\qquad \\beta > 0 \\tag{2.11}"
    const tree = display(tex)
    const [body] = find(tree, "eq-body")
    assert.strictEqual(text(body), "E(ξ)=21ξ2−logμ=1∑Pezμ,β>0")
    for (const b of find(tree, "base")) assert(find(b, "strut").length > 0)
  })

  test("the number follows the body and is marked", () => {
    const [d] = find(display("a = b \\tag{1.3}"), "katex-display")
    assert.deepStrictEqual(d.properties.className, ["katex-display", "eq-flow", "eq-numbered"])
    const [html] = find(d, "katex-html")
    assert.deepStrictEqual(pieces(html), ["a=b", "(1.3)"])
  })

  test("an environment stays in one piece", () => {
    const tree = display("\\begin{aligned} a &= b \\\\ &= c \\end{aligned} \\tag{1.15}")
    assert.strictEqual(find(tree, "eq-part").length, 1)
    assert.strictEqual(find(find(tree, "eq-part")[0], "base").length, 1)
  })

  test("a formula with explicit line breaks is left to KaTeX", () => {
    assert.strictEqual(find(display("a = b \\\\ c = d"), "eq-flow").length, 0)
  })
})

describe("breakMath, formulas in the text", () => {
  const glued = (md: string) => find(render(md), "eq-glue").map(text)

  test("punctuation stays with the formula before it", () => {
    assert.deepStrictEqual(glued("the norm $R$, the last term"), [","])
    assert.deepStrictEqual(glued("(with $a$)."), [")."])
  })

  test("what is written against a formula stays with it", () => {
    assert.deepStrictEqual(glued("an $n$-point function ($x$ fixed)"), ["-point", "("])
  })

  test("text after a space is free", () => {
    assert.deepStrictEqual(glued("where $a$ is small"), [])
  })

  test("the sentence reads the same", () => {
    const tree = render("the norm $R$, the last ($x$) term")
    assert.strictEqual(toString(tree).replace(/\u200b/g, ""), "the norm R, the last (x) term")
  })
})
