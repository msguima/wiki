---
title: Connes Embedding Problem
type: concept
areas: [bell-inequalities-qft, relative-entropy-qft]
aliases: [Connes embedding conjecture, CEP, QWEP conjecture, Kirchberg's conjecture, MIP* = RE, commuting-operator correlations]
modified: 2026-12-03
---

## Definition

In his 1976 paper on injective factors, Connes remarked that every II$_1$ factor with separable predual seems to embed in an ultrapower $R^\omega$ of the hyperfinite II$_1$ factor $R$. Equivalently, every finite trace should be approximable in moments by normalized matrix traces ("microstates"). The **Connes embedding problem** asks whether this is always true.

It turned out to have many equivalent forms:

- **Kirchberg's QWEP conjecture** (1993): every C*-algebra is a quotient of one with the weak expectation property. An equivalent form: $C^*(\mathbb F_\infty)\otimes_{\min}C^*(\mathbb F_\infty)=C^*(\mathbb F_\infty)\otimes_{\max}C^*(\mathbb F_\infty)$.
- **Tsirelson's problem** (equivalence shown by Junge et al. 2011, Fritz 2012, Ozawa 2013). Fix a Bell scenario with finitely many inputs and outputs and compare two correlation sets:
  - $C_{qa}$, the *closure* of the correlations achievable with finite-dimensional tensor-product strategies;
  - $C_{qc}$, the set achievable with commuting operators on one Hilbert space.

  The embedding problem has a positive answer if and only if $C_{qa}=C_{qc}$ for every scenario.
- **Hyperlinearity of groups.** The embeddability of group von Neumann algebras is a group-theoretic shadow of the problem, not an equivalent form.

**Resolution.** $\mathrm{MIP}^*=\mathrm{RE}$ (Ji, Natarajan, Vidick, Wright and Yuen, arXiv:2001.04383, 2020) shows that multiprover interactive proofs with entangled provers decide exactly the recursively enumerable languages. The chain of consequences:
- there is a nonlocal game whose commuting-operator value strictly exceeds its tensor-product value;
- hence $C_{qa}\neq C_{qc}$ for some finite scenario;
- hence the embedding problem has a negative answer.

*Spectral Frontiers* records this chain ([[2026-connes-spectral-frontiers]]).

A finer distinction. The set $C_q$ of exactly finite-dimensional correlations is not closed (Slofstra 2019). So "Tsirelson's problem" in its original form concerns the closure $C_{qa}$, not $C_q$.

## Role in Research

- **The question.** Bell tests in QFT live on the commuting-operator side. Alice's and Bob's observables lie in commuting local algebras $\mathcal M(O_A)$, $\mathcal M(O_B)$ on one Hilbert space, with no tensor factorization. Could the vacuum correlations then fall in $C_{qc}\setminus C_{qa}$, out of reach of any finite-dimensional model? This is the content of [[tsirelson-problem-vacuum-bell-chsh]].
- **The answer for hyperfinite algebras: no gap.** van Luijk, Schwonnek, Stottmeister and Werner prove that POVMs taken from hyperfinite local algebras of spacelike separated regions, in a locally normal state, give only correlations in $C_{qa}$ (CMP 405 (2024) 152, Prop. 53 of arXiv:2307.11619v1). Scholz and Werner (2008) had noted it without proof.
- **A second route.** It needs only one hyperfinite algebra and allows any state. A hyperfinite algebra is injective, hence semidiscrete (Connes 1976 and Choi–Effros). For semidiscrete $\mathcal M$ the binormal and minimal norms agree on $\mathcal M\odot\mathcal N$ (Effros–Lance 1977, Thm 4.1), so the product map $\mathcal M\odot\mathcal M'\to B(\mathcal H)$ is continuous for the minimal norm. States on the minimal tensor product of the measurement algebras give exactly $C_{qa}$.
- **Who it covers.** Local algebras of free fields are hyperfinite type III$_1$ factors. Buchholz, D'Antoni and Fredenhagen (1987) obtain the same universal structure under general conditions: the split property and an assumption on scaling limits. Complementary wedges are spacelike separated, so the result covers them, although the split property fails there.
- **What is left.** The $\mathrm{MIP}^*=\mathrm{RE}$ separation therefore cannot appear in the group's free-field Bell tests. What remains open is quantitative: how fast finite-dimensional models approximate the vacuum correlations, which is a question about the type III$_1$ structure.

## Relations

- [[bell-chsh-inequality]]: in the CHSH scenario the two correlation sets coincide outright, because two projections generate a nuclear C*-algebra. For correlators of $\pm1$-valued observables the frameworks agree for any number of settings (Tsirelson). The separation needs larger games.
- [[type-iii-von-neumann-algebras]]: the hyperfiniteness of local algebras is what keeps QFT correlations inside $C_{qa}$.
- [[tomita-takesaki-modular-theory]]: the commutant $\mathcal M'$ that hosts Bob's observables is $J\mathcal MJ$.
- [[entanglement-embezzlement]]: another infinite-dimensional phenomenon that finite-dimensional strategies only approximate.

## Papers

- A. Connes, *Classification of injective factors. Cases II$_1$, II$_\infty$, III$_\lambda$, $\lambda\neq1$*, Ann. Math. 104 (1976) 73–115.
- M. Junge, M. Navascués, C. Palazuelos, D. Pérez-García, V. B. Scholz, R. F. Werner, *Connes' embedding problem and Tsirelson's problem*, J. Math. Phys. 52 (2011) 012102.
- T. Fritz, *Tsirelson's problem and Kirchberg's conjecture*, Rev. Math. Phys. 24 (2012) 1250012.
- N. Ozawa, *About the Connes embedding conjecture: algebraic approaches*, Jpn. J. Math. 8 (2013) 147.
- W. Slofstra, *The set of quantum correlations is not closed*, Forum Math. Pi 7 (2019) e1.
- Z. Ji, A. Natarajan, T. Vidick, J. Wright, H. Yuen, *MIP\* = RE* [arXiv:2001.04383].
- E. G. Effros, E. C. Lance, *Tensor products of operator algebras*, Adv. Math. 25 (1977) 1–34.
- D. Buchholz, C. D'Antoni, K. Fredenhagen, *The universal structure of local algebras*, CMP 111 (1987) 123.
- V. B. Scholz, R. F. Werner, *Tsirelson's problem* [arXiv:0812.4305].
- L. van Luijk, R. Schwonnek, A. Stottmeister, R. F. Werner, *The Schmidt rank for the commuting operator framework*, CMP 405 (2024) 152 [arXiv:2307.11619].
- A. Cabello, M. T. Quintino, M. Kleinmann, *Logical possibilities for physics after MIP\*=RE* [arXiv:2307.02920].
- B. Tsirelson, *Bell inequalities and operator algebras*, Problem 33 of the open quantum problems list (begun in Braunschweig, now at IQOQI Vienna).
- [[2026-connes-spectral-frontiers]], Chapter 11.

## Notes

- **Status of the hyperfiniteness argument (checked 2026-12-03).** The result is in the literature: Proposition 53 of van Luijk et al. (2024), after a remark of Scholz and Werner (2008). The second route in Role in Research is the wiki's own variant. Its ingredients are standard: Connes 1976 and Choi–Effros for injective implies semidiscrete, Effros–Lance 1977 (Thm 4.1) for binormal equals minimal, and the description of $C_{qa}$ by the minimal tensor product (Fritz 2012; van Luijk et al. 2024, Thm 27).
- **Common confusion.** The negative answer does not mean that some *physical* QFT correlation is non-approximable. It means the commuting-operator framework, in general, allows correlations that no limit of finite-dimensional ones reaches. Hyperfinite local algebras do not.
