---
title: Is the holographic embezzlement rate optimal? (the capacity lower bound)
type: question
status: partially-answered
areas:
  - bell-inequalities-qft
  - relative-entropy-qft
  - gauge-gravity-duality
priority: high
originated: 2026-06-05
modified: 2026-12-23
---

> **⚠ Correction (2026-12-22).** Earlier versions of this page conjectured that the infidelity cannot fall below order $\log d/\mathcal C$, and sketched a proof. **That was wrong.** Step 2 of the sketch took for granted that the probability in the region left unmatched by the translation is at least of the order of its relative width. Yian Wang found the error and sent a counterexample, a sine profile on the same window and with no tails, whose infidelity is of order $(\log d/\mathcal C)^2$. The page has been rewritten accordingly.

## Statement

The manuscript *Generalized Entropy as the Capacity for Holographic Entanglement Embezzlement* (see [[holographic-dual-embezzlement-protocol]]) proves a **conditional achievability** bound: in a finite sector of the crossed product of logarithmic trace volume $\mathcal C$ (with a left–right mirror realization), a $d$-dimensional maximally entangled target can be extracted with infidelity

$$1 - F_d \;\le\; C_d\,\frac{\log d}{\mathcal C}.$$

This page asked whether the matching lower bound $1 - F_d \ge c_d\,\log d/\mathcal C$ holds for every protocol in the finite-sector class, for fixed $d$ and large $\mathcal C$. **The answer is no.** The assumptions that define the class do not restrict the profile of the catalyst, and in the finite model, where $\mathcal C$ is the logarithm of the Schmidt rank up to terms that stay bounded for fixed $d$, the smallest infidelity is

$$1 - F_d^{\,*} \;=\; \pi^2\left(\frac{\log d}{\mathcal C}\right)^{2}\bigl(1+o(1)\bigr),$$

where $F_d$ is the squared overlap with the ideal final state. The achievability bound remains valid. Its linear rate is that of a flat profile, and other profiles on the same window do better.

Two questions remain open, and both are about gravity: whether a semiclassical sector restricts the admissible profiles, and whether $\mathcal C \simeq S_{\text{gen}}$ can be derived.

## Why It Matters

- The upper bound says that $\mathcal C$ (hence, under $\mathcal C \simeq S_{\text{gen}}$, the generalized entropy) **suffices** to embezzle at a given accuracy. Only a lower bound says how much is **necessary**. With the quadratic law an infidelity $\varepsilon$ requires $\mathcal C \simeq \pi\log d/\sqrt{\varepsilon}$, while the flat profile needs $\mathcal C$ of order $\log d/\varepsilon$.
- The generalized entropy may still play the role of a capacity, with a quadratic dependence on $\log d/S_{\text{gen}}$. This would be an **operational characterization of $S_{\text{gen}}$**, a meaning distinct from RT/FLM (entanglement entropy), Wall (the GSL), and CLPW/CPW (entropy of the dressed algebra). None of those tie $S_{\text{gen}}$ to the *rate of a task*. Whether it holds depends on the two open questions above. In particular, the quadratic dependence requires a profile spread over the whole window of width $S_{\text{gen}}$, and the profile of a semiclassical state may be much narrower than that.

## What We Know

**The problem reduces to a gravity-free spectral statement.** Embezzling a $d$-dimensional *maximally entangled* target forces the catalyst Schmidt spectrum $\{p_n\}$ to be approximately invariant under the $d$-fold block stretch $n \mapsto (m,r)$ with $n = d(m-1)+r+1$. In the logarithmic coordinate $s = \log n$ this is approximate invariance under the translation $s \mapsto s - \log d$. No gravity enters this statement; the holographic content is in the separate identification $\mathcal C \simeq S_{\text{gen}}$ and in the choice of admissible profiles.

**The profile decides the rate.** In the continuum picture of the manuscript, let $f(s)^2$ be the probability per unit $s$ on the window $[0,\mathcal C]$. When $f$ varies slowly inside the window, the loss under a translation by $\log d$ is

$$1-F_d \;\simeq\; \log d\,\bigl[f(0)^2+f(\mathcal C)^2\bigr] \;+\; (\log d)^2\int_0^{\mathcal C} f'(s)^2\,ds,$$

where the first term is the probability in the two strips of width $\log d$ at the ends of the window, and the second one is the cost of the slope inside it. Two profiles show the difference:

- **Flat**, $f(s)^2 = 1/\mathcal C$. Only the first term contributes, and $1-F_d \simeq 2\log d/\mathcal C$. This is the continuum version of the van Dam–Hayden state, and it gives the rate of the achievability theorem.
- **Sine**, $f(s) = \sqrt{2/\mathcal C}\,\sin(\pi s/\mathcal C)$. This is Wang's counterexample. The amplitude vanishes at both ends, each strip carries a probability of order $(\log d/\mathcal C)^3$, and the second term gives $1-F_d \simeq \pi^2(\log d/\mathcal C)^2$.

The sine minimizes $\int f'^2$ among the normalized profiles that vanish at both ends, like the ground state of a particle in a box, and this is the origin of the constant $\pi^2$.

**Where the earlier argument failed.** The sketch had three steps.

1. *Reduction to a Hellinger distance.* With $p'$ the log-translated spectrum, $\sqrt{F_d} \le \sum_n \sqrt{p_n\,p'_n}$ gives $1 - F_d \ge \tfrac12\,\|\sqrt{p} - \sqrt{p'}\|^2$. This step is correct.
2. *Boundary leakage.* The unmatched region has width $2\log d$ out of $\mathcal C$, and the sketch assigned to it a probability of order $\log d/\mathcal C$ for every normalized spectrum. The sine profile has the same unmatched region with a much smaller probability in it.
3. *Optimization.* The flat profile was taken as the minimizer. At leading order the minimizer is the sine.

The trace tells us how many labels are available, and the Schmidt coefficients determine how much probability the catalyst assigns to them. A hard cutoff on the labels, such as a finite trace volume, therefore does not restore the linear bound. To recover it one would need an additional assumption on the state, for instance that the profile stays nearly flat all the way to the edges. We see no physical justification for that at present.

**What is in the literature.**

- *Fixed target.* For a target chosen in advance the quadratic law was already known, and earlier versions of this page overlooked it. Leung, Toner and Watrous (2008) build the catalyst from $N$ registers with sine weights, an idea they credit to Harrow and Shor. The infidelity falls as $\pi^2/N^2$, where $N \simeq \log R/\log d$ for a catalyst of Schmidt rank $R$. They also show, from Fannes's inequality, that the power cannot be improved.
- *Best constant.* That no catalyst of the same rank improves on $\pi^2$ at leading order, together with the exact optimum at each finite rank, is in a recent preprint by Wang (Theorems 120 and 121).
- *Universal families.* Leung and Wang (2014) left open whether one sequence of catalysts can reach the quadratic rate for all targets. Theorem 122 of the preprint answers yes when the list of Schmidt coefficients may change with the rank, and no for a single list truncated at increasing rank, as in the van Dam–Hayden family. The uniqueness result of Zanoni, Theurer and Gour concerns such truncated lists, and does not restrict a catalyst chosen for each window.

## Possible Approaches

1. **A quadratic achievability theorem.** Replace the flat list of the theorem by a sine-tapered one. The finite-dimensional part is elementary. The mirror-window hypothesis has to hold with an error much smaller than $(\log d/\mathcal C)^2$, which is a stronger requirement than in the linear theorem.
2. **Admissible profiles.** Determine whether a semiclassical gravitational realization of the sector imposes further restrictions on the states. A lower bound with gravitational content would have to come from this step.
3. **The window in an explicit example.** Derive $\mathcal C \simeq S_{\text{gen}}$ for the thermofield double or for a ball. A trace volume in a type II$_\infty$ algebra is not a rank, and the finite result applies to it only through the type I regulator.

**Tooling.** Smooth max-entropy / smooth support-trace methods from one-shot quantum information (Tomamichel; Hayden–Penington alpha-bit) are the natural formal language for the finite-trace-window cutoff and for lifting from finite type-I regulators to the type II$_\infty$ algebra.

## Related Questions

- [[holographic-dual-embezzlement-protocol]] — the umbrella project page, where the linear lower bound was first conjectured.
- [[embezzlement-cost-relative-entropy]] — the original group-internal cost question, with relative entropy in place of the infidelity.
- [[bell-chsh-in-holographic-setting]] — shares the Type III₁ / modular-flow toolkit; relevant to the Q4 "Bell × embezzlement" follow-up.

## Notes

- Reduction and strategy worked out in discussion 2026-06-05 (with the assistant). The error in step 2 dates from there.
- **Acknowledgement.** I thank Yian Wang for finding the error and for the counterexample. (M. S. Guimarães, December 2026)
- Y. Wang, *Shared Entanglement in Quantum Networks: Communication, Secrecy, Conversion, and Borrowing*, preprint, v3 (December 2026), [doi:10.5281/zenodo.25471464](https://doi.org/10.5281/zenodo.25471464).
- D. Leung, B. Toner, J. Watrous, *Coherent state exchange in multi-prover quantum interactive proof systems*, Chicago J. Theor. Comput. Sci. 2013, 11, [arXiv:0804.4118](https://arxiv.org/abs/0804.4118): sine weights at the end of Sec. 2, the bound on the power in Sec. 3.
- D. Leung, B. Wang, *Characteristics of universal embezzling families*, Phys. Rev. A 90, 042331 (2014), [arXiv:1311.6842](https://arxiv.org/abs/1311.6842): Sec. 5 compares the sine weights with the van Dam–Hayden family, Sec. 6 leaves open the question on universal families.
- E. Zanoni, T. Theurer, G. Gour, *Complete Characterization of Entanglement Embezzlement*, Quantum 8, 1368 (2024), [arXiv:2303.17749](https://arxiv.org/abs/2303.17749).
- W. van Dam, P. Hayden, *Universal entanglement transformations without communication*, Phys. Rev. A 67, 060302 (2003), [arXiv:quant-ph/0201041](https://arxiv.org/abs/quant-ph/0201041).
- Tooling: Tomamichel (arXiv:1203.2142); Hayden–Penington (CMP 374, 369, 2020).
