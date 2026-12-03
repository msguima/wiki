---
title: "Spectral Geometry Meets Modular Theory"
type: connection
areas: [relative-entropy-qft, bell-inequalities-qft, gauge-gravity-duality]
maturity: speculative
modified: 2026-12-03
---

## The Link

Connes' noncommutative geometry and the group's toolkit for algebraic QFT and quantum information grew from the same root: Connes' 1972–73 work on type III factors and the modular flow. [[2026-connes-spectral-frontiers|Spectral Frontiers]] tells both stories in one book. There are four points of contact.

1. **Two $J$s.**
   - The real structure $J$ of a [[spectral-triples|spectral triple]] is charge conjugation, with the order-zero condition $[a,Jb^*J^{-1}]=0$. Connes introduced it in 1995, modelled on Tomita's modular conjugation, for which $J\mathcal MJ=\mathcal M'$.
   - The group uses modular conjugation to build Bob's observables from Alice's in its Bell-CHSH tests ([[tomita-takesaki-modular-theory]]).
2. **Equilibrium is spectral.**
   - The entropy of the [[kms-condition|KMS state]] of second-quantized fermions is a [[spectral-action-principle|spectral action]], $\mathrm{Tr}\,h(\beta D)$.
   - The relative entropy the group computes is the natural next object: [[relative-entropy-as-spectral-action]].
3. **Time from the state.**
   - Connes' cocycle theorem makes the modular flow canonical up to inner automorphisms, and the [[thermal-time-hypothesis]] reads that flow as physical time.
   - On a wedge it is the boost. For an excited state it is the boost conjugated by a cocycle: [[thermal-time-of-wedge-excitations]].
4. **Correlations and embeddability.**
   - The [[connes-embedding-problem]] is equivalent to Tsirelson's problem.
   - Hyperfiniteness of local QFT algebras, the property at the heart of Connes' classification, keeps vacuum Bell correlations inside the closure of the finite-dimensional ones, as van Luijk, Schwonnek, Stottmeister and Werner prove (2024): [[tsirelson-problem-vacuum-bell-chsh]].

## Evidence

- **The book.** Chapter 11 covers factors, modular theory, thermal time and the embedding problem. Chapter 12 covers Araki's relative entropy through the cocycle. Chapter 16 covers spectral triples, the real structure (which "is related to Tomita's $J$") and entropy as a spectral action ([[2026-connes-spectral-frontiers]]).
- **Spectral side.** A. Connes, *Noncommutative geometry and reality*, J. Math. Phys. 36 (1995) 6194, introduces the real structure. A. H. Chamseddine, A. Connes, W. D. van Suijlekom, CMP 373 (2020) 457, show that entropy is a spectral action.
- **Thermal time and embedding.** A. Connes, C. Rovelli, CQG 11 (1994) 2899, for thermal time. Junge et al. (2011), Fritz (2012) and Ozawa (2013) for the equivalence of the embedding and Tsirelson problems; Ji, Natarajan, Vidick, Wright and Yuen (2020) for its negative answer; van Luijk, Schwonnek, Stottmeister and Werner, CMP 405 (2024) 152, for the absence of the gap between hyperfinite local algebras.
- **The group's side.** Wedge Bell-CHSH constructions use $J$ and the modular conjugation. Relative-entropy formulas use the relative modular operator, and so the cocycle ([[araki-uhlmann-relative-entropy]]).

## Gaps

1. **Signature.** Spectral triples are Euclidean, while wedge modular theory is Lorentzian. Its Euclidean shadow is the $2\pi$ periodicity of the angle in the Wick-rotated Rindler plane. No standard Lorentzian spectral triple exists to connect the two directly.
2. **Which $J$.** The wiki knows of no construction of a spectral triple whose real structure is the vacuum modular conjugation of a wedge.
   - The obvious candidate operator, $\log\Delta$, has continuous spectrum and no compact resolvent.
   - Leads: Connes–Moscovici's twisted spectral triples, introduced for type III situations, and the modular spectral triples for KMS weights of Carey, Phillips, Rennie and coauthors.
3. **Type I versus type III.** "Entropy is a spectral action" needs $e^{-\beta|D|}$ to be trace class, a type I, finite-volume situation. Local QFT algebras are type III$_1$, where only relative quantities survive.
4. **Two distances.** Connes' spectral distance between states is a Wasserstein-type distance; relative entropy is a divergence. No inequality between them is known in QFT, and transport–entropy inequalities in quantum optimal transport are finite-dimensional or built on semigroups.

## Potential Projects

1. **Commuting case.** Compute the relative entropy of commuting quasi-free states as a spectral action, with its heat expansion: [[relative-entropy-as-spectral-action]].
2. **Thermal time of excitations.** Find the cocycles and thermal times of coherent, squeezed and cat states on the wedge: [[thermal-time-of-wedge-excitations]].
3. **A rate for Tsirelson in QFT.** The literature check of 2026-12-03 found the qualitative result already proved (van Luijk et al. 2024, Prop. 53), so it needs no note. What would be new is a rate: how large a finite-dimensional model must be to reproduce vacuum Bell correlations to precision $\varepsilon$: [[tsirelson-problem-vacuum-bell-chsh]].
4. **A wedge spectral triple.** Test whether a twisted or modular spectral triple can be built on the one-particle space of a wedge, with $J$ the modular conjugation. Check the order-zero and first-order conditions against the Weyl algebra.

## Related

### Areas
- [[relative-entropy-qft]]
- [[bell-inequalities-qft]]
- [[gauge-gravity-duality]]

### Connections
- [[type-iii-algebras-across-areas]]
- [[wormholes-and-quantum-information-qft]]
- [[gravity-qi-open-problems]]

### Concepts
- [[spectral-triples]]
- [[spectral-action-principle]]
- [[kms-condition]]
- [[thermal-time-hypothesis]]
- [[connes-embedding-problem]]
- [[tomita-takesaki-modular-theory]]
- [[araki-uhlmann-relative-entropy]]
- [[type-iii-von-neumann-algebras]]
- [[bisognano-wichmann-theorem]]

### Questions
- [[relative-entropy-as-spectral-action]]
- [[thermal-time-of-wedge-excitations]]
- [[tsirelson-problem-vacuum-bell-chsh]]
- [[quantum-information-in-infinite-dimensions]]

### Papers
- [[2026-connes-spectral-frontiers]]
- [[2025-liu-lectures-entanglement-vna]]

### Entities
- [[alain-connes]]
