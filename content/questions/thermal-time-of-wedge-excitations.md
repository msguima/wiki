---
title: "What is the thermal time of excited states on a Rindler wedge?"
type: question
status: open
areas: [relative-entropy-qft, bell-inequalities-qft]
priority: medium
originated: 2026-12-02
---

## Statement

Under the [[thermal-time-hypothesis]], the modular flow of a faithful state is its physical time. For the vacuum on a Rindler wedge it is the boost, by [[bisognano-wichmann-theorem|Bisognano–Wichmann]].

Now take the excited states the group studies, restricted to the wedge: coherent, squeezed and cat states. Two things to find:
1. their modular flow, that is, the Connes cocycle $(D\omega:D\omega_0)_t$ relative to the vacuum;
2. how far the resulting thermal time departs from boost time.

## Why It Matters

- **More than the relative entropy.** The cocycle is the object the relative entropy is extracted from: $S(\omega\|\omega_0)=i\,\frac{d}{dt}\,\omega\big((D\omega_0:D\omega)_t\big)\big|_{t=0}$ ([[araki-uhlmann-relative-entropy]]). The full cocycle gives the whole relative modular flow, not just its derivative at $t=0$.
- **Bell-CHSH along a state's own time.** Gap 2 and Project 2 of [[type-iii-algebras-across-areas]] study Bell violation along the modular flow. This question gives that a physical reading: Bell-CHSH along the excited state's own time rather than the vacuum's.
- **A test of non-geometric time.** Cat states are not Gaussian, so their modular flow is not a Bogoliubov transformation. They test how non-geometric thermal time can be, even in a free theory.

## What We Know

- **Vacuum.** $\sigma_t$ is the wedge-preserving boost with rapidity proportional to $2\pi t$. Thermal time is Rindler time, and the Unruh temperature converts between the two.
- **Coherent states with test function inside the wedge (wiki remark).**
  - If $W(f)\in\mathcal M(R)$, then $\omega_f=\omega_0\circ\mathrm{Ad}\,W(f)^*$, so $\sigma^{\omega_f}_t=\mathrm{Ad}\,W(f)\circ\sigma_t\circ\mathrm{Ad}\,W(f)^*$. Thermal time is the boost conjugated by $W(f)$.
  - The cocycle is $(D\omega_f:D\omega_0)_t=W(f)\,\sigma_t(W(f))^*$: a phase times $W(f-f_t)$, where $f_t$ is the boosted test function.
  - Differentiating at $t=0$ reproduces the known coherent-state relative entropy.
- **Test functions that straddle the edge.** If $f$ crosses the edge of the wedge, $W(f)\notin\mathcal M(R)$. The relative entropy is still known in closed form (Longo; Casini–Grillo–Pontello; the group's papers), but the full cocycle has not been written down.
- **Squeezed states.** These are quasi-free with a changed covariance. Their modular flow is again a Bogoliubov flow on the one-particle space, but in general not a spacetime boost.
- **Cat states.** These are superpositions $W(f)\Omega\pm W(-f)\Omega$, not quasi-free. The group already has their Bell-CHSH violations (Phys. Rev. D 113, 065008, 2026) and relative entropies.

## Possible Approaches

- **Coherent states.** Write out the coherent-state cocycle and recover the relative entropy. It is a consistency check, and a worked example for the cocycle week of the algebraic-QFT course ([[week-07-connes-cocycle-and-relative-entropy]]).
- **Squeezed states.** Use the one-particle modular theory of standard subspaces and compute the modular operator of the squeezed subspace.
- **Cat states.** Expand in the overlap $\langle W(f)\Omega,W(-f)\Omega\rangle=e^{-2\|f\|^2}$. At small overlap, the restricted cat state is close to the mixture of $\omega_f$ and $\omega_{-f}$.
- **Measuring the departure from the boost.** Use the relative modular Hamiltonian, or the distance between $\sigma^{\omega}_t$ and $\sigma_t$ on the Weyl operators used in the Bell tests.

## Related Questions

- [[relative-entropy-as-spectral-action]]: the spectral side of the same one-particle data.
- [[relative-entropy-interacting-theories]]: the cocycle route beyond free fields.
- [[relative-entropy-wormhole-opening]]: the same cocycle machinery, for the Gao–Jafferis–Wall deformation of the thermofield double.
