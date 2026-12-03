---
title: "Is the relative entropy of quasi-free states a spectral action?"
type: question
status: open
areas: [relative-entropy-qft]
priority: medium
originated: 2026-12-02
---

## Statement

Chamseddine, Connes and van Suijlekom showed the following. For second-quantized fermions with one-particle dynamics $e^{itD}$, the von Neumann entropy of the KMS state is the spectral action $\mathrm{Tr}\,h(\beta D)$; see [[spectral-action-principle]] and [[2026-connes-spectral-frontiers]].

The question has two parts:
1. Can the [[araki-uhlmann-relative-entropy|Araki–Uhlmann relative entropy]] between two quasi-free (Gaussian) states be written as a spectral functional of one-particle operators? This includes the group's comparisons on a wedge or diamond: coherent, squeezed or thermal states against the vacuum.
2. Where it can, does the heat-kernel expansion of that functional organize the dependence on mass and region size that the group maps numerically?

## Why It Matters

- **One generating object.** The group's relative-entropy formulas are one-particle formulas, built from two-point-function data. A spectral form would give them a single generating object and a systematic asymptotic expansion: heat coefficients giving local geometric terms plus mass corrections. In the entropy case those coefficients even carry arithmetic content (odd zeta values).
- **Mass and dimension.** The mass-dependence study (arXiv:2511.20244) maps relative entropy across masses and dimensions. A spectral formula would predict which terms appear in which dimension.
- **Literature.** It would connect the program to a mathematical literature that already treats both statistics: Chamseddine–Connes–van Suijlekom for fermions and Dong–Khalkhali–van Suijlekom for bosons.

## What We Know

- **Entropy of a KMS quasi-free state.**
  - For fermions it is $\mathrm{Tr}\,h(\beta D)$, where $h$ is the binary entropy of the Fermi–Dirac occupation of each mode (Chamseddine–Connes–van Suijlekom, CMP 373, 2020).
  - For bosons with a chemical potential, the entropy and the mean energy are spectral actions (Dong–Khalkhali–van Suijlekom, JGP 167, 2021).
  - Both need $e^{-\beta|D|}$ to be trace class, which means finite volume and type I algebras.
- **The commuting case is a spectral action (wiki remark).**
  - For gauge-invariant quasi-free fermionic states with one-particle density operators $0\le A,B\le1$ (finite dimension):
    $$S(\omega_A\|\omega_B)=\mathrm{Tr}\big[A(\log A-\log B)+(1-A)(\log(1-A)-\log(1-B))\big].$$
  - If $A$ and $B$ commute, this is $\mathrm{Tr}\,g(D)$ for an explicit $g$, the binary relative entropy of two Fermi–Dirac occupations. An example is two KMS states of the same $D$ at inverse temperatures $\beta_1,\beta_2$, where $A=(1+e^{\beta_1D})^{-1}$ and $B=(1+e^{\beta_2D})^{-1}$.
- **Coherent states.**
  - A Weyl translation leaves the covariance unchanged. The relative entropy is then a quadratic form in the test function, built from the wedge's one-particle modular Hamiltonian (Longo, arXiv:1901.02366; Casini–Grillo–Pontello, arXiv:1903.00109).
  - So it is spectral with respect to the one-particle modular operator, but it is not of the form $\mathrm{Tr}\,g(D)$.
- **Restricting to a local region.** On type III$_1$ local algebras the entropies diverge while relative entropies stay finite. The one-particle data of the vacuum and of a squeezed state, restricted to a region, generally do not commute, so the commuting case is the exception there.

## Possible Approaches

- **Commuting case first.** Work on a compact space (two temperatures, the same $D$), compute the heat expansion of $g_{\beta_1,\beta_2}$, and check it against direct numerics.
- **The wedge.** Use the one-particle modular operator, the boost generator on the one-particle space, as the operator "$D$".
  - Ask when a squeezing Bogoliubov transformation commutes with it.
  - Where it does not, use the standard-subspace formulas and look for an expansion in the commutator.
- **Bosons.** The scalar and Proca fields need the bosonic version of Dong, Khalkhali and van Suijlekom, which uses a chemical potential.
- **Data.** Compare predicted expansions with the mass-dependence data of arXiv:2511.20244.

## Related Questions

- [[thermal-time-of-wedge-excitations]]: the full relative modular flow, of which the relative entropy is the derivative at $t=0$.
- [[relative-entropy-interacting-theories]]: a spectral form would be a free-field statement, a baseline for the interacting case.
- [[quantum-information-in-infinite-dimensions]]: spectral functionals as a toolset for quantum information in QFT.
