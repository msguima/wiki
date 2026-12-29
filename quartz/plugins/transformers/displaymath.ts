import { breakMath } from "../../util/breakMath"
import { QuartzTransformerPlugin } from "../types"
// @ts-ignore
import script from "../../components/scripts/fitmath.inline"

/** Lets the formulas set by KaTeX adapt to a narrow column. It goes after Latex. */
export const DisplayMath: QuartzTransformerPlugin = () => ({
  name: "DisplayMath",
  htmlPlugins() {
    return [() => breakMath]
  },
  externalResources() {
    return { js: [{ script, loadTime: "afterDOMReady", contentType: "inline" }] }
  },
})
