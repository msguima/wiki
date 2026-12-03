---
title: "Is the Tsirelson problem the infinite-dimensional obstruction for vacuum Bell-CHSH?"
type: question
status: partially-answered
areas: [bell-inequalities-qft, relative-entropy-qft]
priority: high
originated: 2026-06-30
---

## Statement

A group-specific spin-off of Theme 4 of [[2026-goto-rethinking-qi-gravity-fields|Goto et al.]], which flags the **Tsirelson problem** — whether the set of quantum correlations defined by *tensor-product* measurements equals that defined by *commuting-operator* measurements — as the sharp infinite-dimensional subtlety behind nonlocal games (resolved negatively at the operator-algebra level by $\mathrm{MIP}^\ast=\mathrm{RE}$). Question: does this distinction affect the group's [[bell-chsh-inequality|Bell-CHSH]] results in QFT, where Alice's and Bob's observables live in *commuting* wedge/diamond [[type-iii-von-neumann-algebras|von Neumann algebras]] that do **not** tensor-factorize?

## Why It Matters

The group's Bell-CHSH-in-QFT program is built on [[weyl-operators|Weyl operators]] in commuting spacelike algebras with [[tomita-takesaki-modular-theory|modular]]-conjugation-related observables — i.e. it lives natively on the *commuting-operator* side of the Tsirelson dichotomy, not the tensor-product side that finite-dimensional Bell intuition assumes. Whether the Tsirelson gap constrains the achievable violation (or its decay) is the algebraic crux of the [[bell-in-type-iii-project|type-III₁ Bell chapter]] (OQP #1/26/32) and bears on the [[long-range-bell-decay|β(L) decay law]] (OQP #12). For hyperfinite local algebras the answer is now settled, and it is no (What We Know).

## What We Know

- Local QFT algebras satisfy microcausality (spacelike-commuting), and the vacuum is cyclic/separating (Reeh–Schlieder) — the setting is commuting-operator, and generically does not admit a Hilbert-space tensor factorization across the cut.
- Summers–Werner: the vacuum maximally violates Bell-CHSH ($2\sqrt2$) on suitable wedge algebras — a commuting-algebra statement.
- The group achieves numerical values $\sim 2.7$–$2.8$ (bumpified Haar wavelets) approaching Tsirelson; these are commuting-algebra constructions.
- Tsirelson equality holds in finite dimensions; the gap is an infinite-dimensional/operator-algebraic phenomenon.
- **The precise statement** ([[connes-embedding-problem]]; [[2026-connes-spectral-frontiers]], Ch. 11).
  - The two sets are $C_{qa}$, the *closure* of the finite-dimensional tensor-product correlations, and $C_{qc}$, the commuting-operator correlations.
  - The Connes embedding problem has a positive answer if and only if $C_{qa}=C_{qc}$ for all finite scenarios (Junge et al. 2011; Fritz 2012; Ozawa 2013).
  - $\mathrm{MIP}^*=\mathrm{RE}$ (Ji–Natarajan–Vidick–Wright–Yuen 2020) gives $C_{qa}\neq C_{qc}$, so the embedding problem has a negative answer.
  - The set $C_q$ itself is not closed (Slofstra 2019).
  - In the CHSH scenario (two settings and two outcomes per party) the sets coincide outright. Two projections generate a nuclear C*-algebra, and Scholz and Werner (2008) include the CHSH case among the correlations that finite-dimensional ones approximate. For correlators of $\pm1$-valued observables the two frameworks agree for any number of settings, by Tsirelson's vector representation.
  - So the commuting structure cannot change the group's CHSH values or their decay with distance ([[long-range-bell-decay]]); those are properties of the vacuum. A separation needs larger scenarios.
- **Answer for hyperfinite local algebras: no gap (proved).**
  - L. van Luijk, R. Schwonnek, A. Stottmeister and R. F. Werner, *The Schmidt rank for the commuting operator framework*, CMP 405 (2024) 152, Proposition 53 [arXiv:2307.11619v1, §5.4; numbering of the arXiv version]. For a local net of hyperfinite von Neumann algebras, a locally normal state and two spacelike separated regions, POVMs taken from the two local algebras give only correlations in $C_{qa}$.
  - Their proof approximates both local algebras by increasing nets of finite-dimensional subalgebras (Kaplansky density). Commuting finite-dimensional algebras give finite-dimensional tensor-product correlations, and these converge to the given ones.
  - Scholz and Werner (2008) had observed this without proof: the usual QFT models give approximately finite-dimensional correlations because their local algebras are hyperfinite. van Luijk et al. wrote out the proof prompted by Cabello, Quintino and Kleinmann (arXiv:2307.02920), who discuss what $\mathrm{MIP}^*=\mathrm{RE}$ could mean for physics.
  - Local algebras of free fields are hyperfinite type III$_1$. More generally, the split property makes local algebras hyperfinite, and Buchholz–D'Antoni–Fredenhagen (1987) add the type III$_1$ structure under an assumption on scaling limits. Complementary wedges are spacelike separated, so the result covers them, although the split property fails between them.
  - So the $\mathrm{MIP}^*=\mathrm{RE}$ gap cannot appear in the group's free-field Bell tests, on wedges or diamonds. The same proof applies party by party to Mermin-type scenarios with several spacelike separated regions (a direct extension, not stated in the paper).
- **A second route: the wiki's argument of 2026-12-02, checked 2026-12-03.** It needs only one hyperfinite algebra and allows any state.
  - A hyperfinite algebra is injective, and injective algebras are semidiscrete (Connes 1976 and Choi–Effros).
  - For semidiscrete $\mathcal M$ the binormal and minimal C*-norms agree on $\mathcal M\odot\mathcal N$ for every von Neumann algebra $\mathcal N$ (Effros–Lance 1977, Thm 4.1). The product map $\mathcal M\odot\mathcal M'\to B(\mathcal H)$ is binormal, so it is continuous for the minimal norm.
  - Bob's POVMs lie in $\mathcal M(O_B)\subset\mathcal M(O_A)'$. The correlations therefore come from a state on the minimal tensor product of the two universal measurement algebras, and those states give exactly $C_{qa}$ (Fritz 2012; van Luijk et al. 2024, Thm 27).
- **What the missing tensor factorization does do.**
  - For complementary wedges the vacuum is a pure bipartite state that is *wild*: no Hilbert-space tensor product reproduces all of its correlations exactly (van Luijk et al. 2024, §5.4).
  - The failure of factorization is real at the level of the whole state, yet every finite table of Bell correlations is a limit of finite-dimensional ones.
  - For regions at a positive distance the split property gives an exact tensor product. This is why Tsirelson, in his own statement of the problem (Problem 33 of the open quantum problems list, now kept at IQOQI Vienna), took the tensor-product set as the physically relevant one.

## Possible Approaches

- Make the approximation quantitative. For a target precision $\varepsilon$, how large must a finite-dimensional model of the vacuum wedge or diamond correlations be, and how does that size grow with the region geometry and the mass? The published proof gives no rate, so this is where new work lies.
- For regions at a positive distance, the natural tools are the split property and its quantitative forms, the nuclearity conditions of Buchholz and Wichmann (1986), which supply an intermediate type I factor and so an exact tensor product.
- For complementary wedges there is no split, and a rate must come from elsewhere. This is where the type III$_1$ structure should leave a mark.
- If the group needs it, write out the multipartite extension for Mermin scenarios.
- Settled on 2026-12-03, kept for the record: whether a tensor-factorized model can reproduce the vacuum CHSH value (yes: qubits reach every CHSH value up to $2\sqrt2$, and in this scenario the two correlation sets coincide), and whether the hyperfiniteness argument holds (yes, and it is published; see above).

## Related Questions

- [[quantum-information-in-infinite-dimensions]], [[long-range-bell-decay]]
- [[relative-entropy-embezzlement-as-infinite-dim-qi]], [[higher-spin-bell-inequalities]]
- Background: [[connes-embedding-problem]], [[spectral-geometry-meets-modular-theory]]
