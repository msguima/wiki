import test, { describe } from "node:test"
import assert from "node:assert"
import { imageAliasRegex } from "./imageAlias"

describe("alias of an embedded image", () => {
  const read = (alias: string) => {
    const g = imageAliasRegex.exec(alias)?.groups
    return [g?.alt, g?.width, g?.height]
  }

  test("a description may end in a number", () => {
    assert.deepStrictEqual(read("Figure 2.1"), ["Figure 2.1", undefined, undefined])
    assert.deepStrictEqual(read("hops from j to j+1"), ["hops from j to j+1", undefined, undefined])
  })

  test("a size stands alone or after a bar", () => {
    assert.deepStrictEqual(read("300"), [undefined, "300", undefined])
    assert.deepStrictEqual(read("300x200"), [undefined, "300", "200"])
    assert.deepStrictEqual(read("Figure 2.1|300"), ["Figure 2.1", "300", undefined])
    assert.deepStrictEqual(read("a loop|300x200"), ["a loop", "300", "200"])
    assert.deepStrictEqual(read(""), [undefined, undefined, undefined])
  })
})
