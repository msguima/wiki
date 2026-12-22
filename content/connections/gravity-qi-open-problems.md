---
title: "The gravity/QI open-problems agenda (Goto et al.) and the group's toolkit"
type: connection
areas: [gauge-gravity-duality, bell-inequalities-qft, relative-entropy-qft]
maturity: developing
modified: 2026-12-22
---

## The Link

[[2026-goto-rethinking-qi-gravity-fields|Goto et al. (arXiv:2606.30853)]] is a curated open-problems agenda from the **holography/QI community**, organized into four themes: operational characterization of observables, the role of observers, quantum error correction, and the infinite-dimensionality of Hilbert spaces. Read against the group's programs, it is a second, independent open-problems list — a holography-side sibling of the IQOQI triage that produced [[long-range-bell-decay-project]], [[bell-in-type-iii-project]], and [[embezzlement-capacity-project]].

The striking fact is the overlap. Two of the four themes are *exactly* where the group's flat-space, type III₁, modular-theory toolkit already operates:

- **Theme 4 (infinite-dimensional Hilbert spaces / type II–III algebras)** is the algebraic home of the group's [[relative-entropy-qft|Araki–Uhlmann relative entropy]], [[entanglement-embezzlement|embezzlement]], and [[crossed-product-construction|crossed-product]] work.
- **Theme 1 (operational characterization / resource theory in holography)** is the aim of the group's [[embezzlement-capacity-project|generalized-entropy-as-capacity]] project.

The other two themes (observers, QEC) are where the group is a well-positioned *consumer* rather than a producer.

## Evidence

- **Finite information on type III₁ is already built.** The group's 2025 papers compute [[araki-uhlmann-relative-entropy|Araki–Uhlmann relative entropy]] for [[coherent-states|coherent]], [[squeezed-states|squeezed]], and [[cat-states|cat]] states — finite quantities on algebras where von Neumann entropy is UV-divergent. That is a concrete instance of the "QI in infinite dimensions" the paper's §5 asks for, not a promissory note.
- **Embezzlement is native to III₁.** The group studies [[entanglement-embezzlement|embezzlement]] in [[type-iii-von-neumann-algebras|type III₁]] and the [[embezzlement-capacity-lower-bound|rate/capacity]] question; van Luijk–Stottmeister–Werner–Wilming (2024) established embezzlement in QFT. This is Theme 4 machinery in hand.
- **Operational characterization, one half of it.** The [[holographic-dual-embezzlement-protocol|holographic-embezzlement manuscript]] proves a bound $1-F_d \lesssim \log d / S_{\text{gen}}$, so generalized entropy suffices for the task at this rate. The matching lower bound conjectured there is false, and the optimal rate in the finite model is quadratic ([[embezzlement-capacity-lower-bound]], corrected 2026-12-22).
- **Tsirelson and III₁ Bell tests.** Theme 4 names the Tsirelson problem (tensor vs. commuting-operator correlations, $\mathrm{MIP}^*=\mathrm{RE}$). Wedge algebras commute but do not tensor-factorize — exactly the commuting-operator setting of [[bell-in-type-iii-project]] and [[long-range-bell-decay]]. Checked on 2026-12-03: because local algebras are hyperfinite, this changes no finite Bell scenario, and every vacuum correlation table is a limit of finite-dimensional ones (van Luijk, Schwonnek, Stottmeister, Werner, CMP 2024, Prop. 53; see [[tsirelson-problem-vacuum-bell-chsh]]).
- **The observer's algebra is course material.** Theme 2's dynamical, type-II observer is CLPW/CPW ([[crossed-product-construction|crossed product]]), taught in AQFT Semester II ([[courses/2026-algebraic-qft-course/syllabus|syllabus]]).

## Gaps

- **The group's results are free / generalized-free field; the paper's are holographic.** The honest bridge is to present the free-field type III₁ computations as *models* of the infinite-dimensional QI the paper wants, flagging what is genuinely holographic input (as the [[wormholes-and-quantum-information-qft|wormholes thread]] already does).
- **Capacity, still open.** Generalized entropy may still be the operational capacity, with the quadratic law of [[embezzlement-capacity-lower-bound]]. This depends on the profiles that a semiclassical sector admits and on a derivation of $\mathcal C\simeq S_{\text{gen}}$; Theme 1's "operational characterization" is only fully answered with both.
- **Themes 2–3 need bulk input the flat-space toolkit does not supply.** Observer backreaction and non-isometric codes are bulk/holographic statements; the group can consume but not (yet) derive them.
- **Tsirelson link, settled qualitatively.** The commuting-operator vs. tensor distinction changes no number the group computes in a finite Bell scenario: for CHSH the two frameworks give the same sets, and for hyperfinite local algebras every scenario stays in $C_{qa}$ ([[tsirelson-problem-vacuum-bell-chsh]]). Still open is the quantitative side: how large a finite-dimensional model must be for a given precision.

## Potential Projects

- **P1 — Position note: "the group's relative entropy + embezzlement work as QI in infinite dimensions" (most immediate).** Frame the 2025 relative-entropy papers and the embezzlement-capacity manuscript explicitly against §5 of Goto et al.; a short perspective/letter staking the claim that finite Araki–Uhlmann quantities *are* the infinite-dimensional QI the agenda calls for. Low technical risk, high visibility.
- **P2 — Tsirelson in QFT, the quantitative version.** The qualitative question is answered: there is no obstruction for hyperfinite local algebras, and the framework cannot change the CHSH values or their [[long-range-bell-decay|β(L) decay]] ([[tsirelson-problem-vacuum-bell-chsh]]). The open part is a rate: the size of a finite-dimensional model that reproduces vacuum wedge or diamond correlations to precision ε, and how it grows with geometry and mass. Feeds [[bell-in-type-iii-project]].
- **P3 — Generalized entropy as operational capacity (most distinctive).** Determine which catalyst profiles a semiclassical sector admits and derive $\mathcal C\simeq S_{\text{gen}}$ in an explicit example, so that the [[embezzlement-capacity-project|capacity project]] can answer Theme 1's operational-characterization challenge with a theorem. The linear lower bound first proposed for this is false ([[embezzlement-capacity-lower-bound]]).
- **P4 — Observer-algebra Bell-CHSH (most speculative).** Redo a Bell-CHSH / relative-entropy computation on the type-II crossed-product "observer's algebra," giving a bounded-energy physical observer and possibly sidestepping [[impossible-measurements-qft|impossible measurements]]. Connects Theme 2 to [[bell-chsh-in-holographic-setting]].

## Related

- [[2026-goto-rethinking-qi-gravity-fields]] — the paper page carries the full catalogue of all 20 problem pages, grouped by theme.
- strings-2026-open-questions — the string-theory community's parallel open-problems list (Ooguri, Strings 2026); the QI/QG subset (Dabholkar EE-in-gravity, Gesteau emergence, Chester finite-N, Takayanagi holography-as-quantum-computer) maps this agenda from the other side.
- The group-tractable spin-offs: [[quantum-information-in-infinite-dimensions]] (5.1), [[tsirelson-problem-vacuum-bell-chsh]], [[relative-entropy-embezzlement-as-infinite-dim-qi]], [[observer-algebra-bell-chsh]], [[dynamical-observer-backreaction-and-algebra]] (3.4), [[holographic-resource-theory]] (2.8), [[qft-correlators-as-information-tasks]] (2.3).
- [[long-range-bell-decay-project]], [[bell-in-type-iii-project]], [[embezzlement-capacity-project]]
- [[wormholes-and-quantum-information-qft]], [[type-iii-algebras-across-areas]], [[holographic-bell-program]], [[crossed-product-and-island-formula]]
- [[embezzlement-capacity-lower-bound]], [[holographic-dual-embezzlement-protocol]], [[bell-chsh-in-holographic-setting]], [[long-range-bell-decay]]
- [[gauge-gravity-duality]], [[bell-inequalities-qft]], [[relative-entropy-qft]]
