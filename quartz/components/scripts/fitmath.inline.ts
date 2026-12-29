// A display formula that is still too wide after its line breaks (see
// quartz/util/breakMath.ts), such as an aligned block, is set in a smaller size.
// Below the first of these two sizes it may also break inside its parentheses,
// and below the second it scrolls.
const small = 0.72
const smallest = 0.65

function fitMath() {
  const formulas = [...document.querySelectorAll<HTMLElement>(".katex-display.eq-flow")]
  const room = () => formulas.map((f) => f.clientWidth / Math.max(f.scrollWidth, 1))
  for (const f of formulas) {
    f.classList.remove("eq-tight")
    f.style.removeProperty("--fit")
  }
  room().forEach((r, i) => {
    if (r < small) formulas[i].classList.add("eq-tight")
  })
  room().forEach((r, i) => {
    if (r < 1) formulas[i].style.setProperty("--fit", `${Math.max(smallest, r - 0.005)}`)
  })
}

document.addEventListener("nav", () => {
  let width = window.innerWidth
  const onResize = () => {
    if (window.innerWidth === width) return
    width = window.innerWidth
    fitMath()
  }
  fitMath()
  document.fonts.ready.then(fitMath)
  window.addEventListener("resize", onResize)
  window.addCleanup(() => window.removeEventListener("resize", onResize))
})
