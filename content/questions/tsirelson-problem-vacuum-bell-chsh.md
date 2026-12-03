---
title: "Is the Tsirelson problem the infinite-dimensional obstruction for vacuum Bell-CHSH?"
type: question
status: open
areas: [bell-inequalities-qft, relative-entropy-qft]
priority: high
originated: 2026-06-30
---

## Statement

A group-specific spin-off of Theme 4 of [[2026-goto-rethinking-qi-gravity-fields|Goto et al.]], which flags the **Tsirelson problem** — whether the set of quantum correlations defined by *tensor-product* measurements equals that defined by *commuting-operator* measurements — as the sharp infinite-dimensional subtlety behind nonlocal games (resolved negatively at the operator-algebra level by $\mathrm{MIP}^\ast=\mathrm{RE}$). Question: does this distinction affect the group's [[bell-chsh-inequality|Bell-CHSH]] results in QFT, where Alice's and Bob's observables live in *commuting* wedge/diamond [[type-iii-von-neumann-algebras|von Neumann algebras]] that do **not** tensor-factorize?

## Why It Matters

The group's Bell-CHSH-in-QFT program is built on [[weyl-operators|Weyl operators]] in commuting spacelike algebras with [[tomita-takesaki-modular-theory|modular]]-conjugation-related observables — i.e. it lives natively on the *commuting-operator* side of the Tsirelson dichotomy, not the tensor-product side that finite-dimensional Bell intuition assumes. Whether the Tsirelson gap constrains the achievable violation (or its decay) is the algebraic crux of the [[bell-in-type-iii-project|type-III₁ Bell chapter]] (OQP #1/26/32) and bears on the [[long-range-bell-decay|β(L) decay law]] (OQP #12).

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
  - CHSH cannot see the gap, since all these sets give the same maximum, $2\sqrt2$.
- **Likely answer for hyperfinite local algebras (wiki synthesis, 2026-12-02; check before citing).**
  - Suppose Alice's algebra $\mathcal M(O_A)$ is hyperfinite. By Connes 1976 it is then injective, hence semidiscrete.
  - For semidiscrete $\mathcal M$ the product map $\mathcal M\odot\mathcal M'\to B(\mathcal H)$ is continuous for the minimal tensor norm (Effros–Lance 1977).
  - Bob's projections lie in $\mathcal M(O_B)\subset\mathcal M(O_A)'$. So the vacuum correlations come from a state on a minimal tensor product of the two universal "measurement" algebras, and such states give exactly $C_{qa}$.
  - Local algebras of free fields are hyperfinite type III$_1$, as are those of theories satisfying the conditions of Buchholz–D'Antoni–Fredenhagen (1987).
  - So the $\mathrm{MIP}^*=\mathrm{RE}$ gap cannot appear in the group's free-field Bell tests. This holds even for complementary wedges, where the split property fails, because only one hyperfinite algebra is needed.
  - If the argument is right, the commuting-versus-tensor question is answered in the negative for these theories. The quantitative question below remains open, so the status stays open until the argument is checked.

## Possible Approaches

- Make precise whether any tensor-factorized model could reproduce the vacuum wedge-algebra CHSH value, or whether the commuting-operator value is strictly a III₁ artifact.
- Test whether the commuting-vs-tensor distinction changes the *scaling* of the maximal violation with spacelike separation $L$ — feeding [[long-range-bell-decay]].
- Connect to the split property / nuclearity (which *does* supply an intermediate type-I factor and a tensor structure) as the bridge between the two sides.
- Check the hyperfiniteness argument above against the literature (Scholz–Werner, arXiv:0812.4305; Fritz 2012) and, if it holds, write it up as a short note.
- Make the approximation quantitative. For a target precision $\varepsilon$, how large must a finite-dimensional model of the vacuum wedge correlations be, and how does that size grow with the region geometry and the mass? This is where the type III$_1$ structure should leave a mark.

## Related Questions

- [[quantum-information-in-infinite-dimensions]], [[long-range-bell-decay]]
- [[relative-entropy-embezzlement-as-infinite-dim-qi]], [[higher-spin-bell-inequalities]]
- Background: [[connes-embedding-problem]], [[spectral-geometry-meets-modular-theory]]
