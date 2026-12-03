---
title: Araki-Uhlmann Relative Entropy
type: concept
areas: [relative-entropy-qft, bell-inequalities-qft]
aliases: [relative entropy, modular relative entropy, Araki relative entropy]
modified: 2026-12-02
---

## Definition

Let $\mathcal{M}$ be a von Neumann algebra with cyclic and separating vectors $\Omega$ and $\Phi$ representing states $\omega(a) = \langle\Omega, a\,\Omega\rangle$ and $\varphi(a) = \langle\Phi, a\,\Phi\rangle$. The **relative modular operator** $\Delta_{\Phi,\Omega}$ is defined through the polar decomposition of the antilinear operator

$$S_{\Phi,\Omega}:\; a\Omega \mapsto a^*\Phi, \quad a \in \mathcal{M}.$$

The **Araki-Uhlmann relative entropy** of $\omega$ with respect to $\varphi$ is

$$S(\omega\|\varphi) = -\langle\Omega,\, \log\Delta_{\Phi,\Omega}\,\Omega\rangle.$$

When $\mathcal{M} = B(\mathcal{H})$ and the states are given by density matrices $\rho, \sigma$, this reduces to the von Neumann relative entropy $S(\rho\|\sigma) = \text{tr}(\rho\log\rho - \rho\log\sigma)$.

Key properties:

- **Non-negativity**: $S(\omega\|\varphi) \geq 0$, with equality iff $\omega = \varphi$.
- **Monotonicity (data processing)**: for a unital completely positive map $\Phi: \mathcal{N} \to \mathcal{M}$ and states $\omega,\varphi$ on $\mathcal{M}$, one has $S(\omega\circ\Phi \| \varphi\circ\Phi) \leq S(\omega\|\varphi)$ — pulled back to the smaller algebra, two states are harder to tell apart.
- **Lower semi-continuity** in both arguments in the weak-* topology.
- **Divergence for singular states**: $S(\omega\|\varphi) = +\infty$ if $\omega$ is not absolutely continuous with respect to $\varphi$.

For a coherent state $\omega_f$, the vacuum displaced by $f$, **restricted to the algebra of a wedge**, the computation gives

$$S(\omega_f\|\omega_0) = \|f\|^2_+,$$

where $\|f\|_+$ is the one-particle norm in the normalization of the group's papers. The restriction matters: on the global algebra both states are pure, and the relative entropy between distinct pure states diverges, so the finite answer is a statement about a local algebra. This Gaussian result is the computational workhorse of the relative-entropy program; the rigorous wedge statements are due to Longo [arXiv:1901.02366] and to Casini, Grillo and Pontello [arXiv:1903.00109].

## Role in Research

The [[relative-entropy-qft]] research line (launched 2025) applies Araki-Uhlmann relative entropy to study information-theoretic properties of the QFT vacuum and excited states. Relative entropy is the only well-defined entropy-like quantity for [[type-iii-von-neumann-algebras|type III₁ algebras]], making it the appropriate measure where von Neumann entropy $-\text{tr}(\rho\log\rho)$ is undefined (infinite or ill-defined due to the absence of a trace).

Concrete results include:

- Closed-form relative entropy between coherent/squeezed/cat states and the vacuum for free scalar and Proca fields.
- Computation of the relative entropy between states localized in one [[rindler-wedges|Rindler wedge]] and the Minkowski vacuum, recovering and generalizing known results on the Unruh effect in the algebraic framework.
- Connection to [[bell-chsh-inequality|Bell-CHSH violations]]: the relative entropy quantifies the "distance" from the vacuum, and Bell violation is maximal near the vacuum (small relative entropy regime).
- Relevance to [[entanglement-embezzlement|entanglement embezzlement]]: the cost of extracting entanglement is bounded below by relative entropy quantities.

## Relations

- [[tomita-takesaki-modular-theory]] — the relative modular operator $\Delta_{\Phi,\Omega}$ is the central object; Araki-Uhlmann relative entropy is defined entirely within the Tomita-Takesaki framework
- [[type-iii-von-neumann-algebras]] — relative entropy is well-defined for type III algebras even though von Neumann entropy is not; this is the key reason for using it in AQFT
- [[weyl-operators]] — Gaussian structure of Weyl operator expectation values enables closed-form computation of relative entropy for coherent/squeezed states
- [[entanglement-embezzlement]] — relative entropy is the accounting for the cost of an embezzlement protocol at a fixed accuracy; in type III₁ algebras the error can be made arbitrarily small, and how the cost scales with it is the open question
- [[coherent-states]] — the simplest case: $S(\omega_f\|\omega_0) = \|f\|^2_+$ with explicit one-particle norm
- [[squeezed-states]] — relative entropy for squeezed states involves the Bogoliubov coefficients, computable in closed form
- [[rindler-wedges]] — relative entropy of the restriction of the Minkowski vacuum to one wedge provides an algebraic route to the Unruh entropy

## Papers

See [[relative-entropy-qft]] and [[bell-inequalities-qft]] for full paper lists. The cocycle form and Araki's notation are discussed in [[2026-connes-spectral-frontiers]], Ch. 12.

## Notes

- Araki defined this quantity in 1976 for general von Neumann algebras; Uhlmann extended it further. "Araki-Uhlmann" is the standard attribution in the AQFT literature.
- Common confusion: the relative entropy $S(\omega\|\varphi)$ is asymmetric; $S(\omega\|\varphi) \neq S(\varphi\|\omega)$ in general. It is not a distance, but a divergence.
- The formula $S(\omega\|\varphi) = -\langle\Omega,\log\Delta_{\Phi,\Omega}\Omega\rangle$ is formally analogous to $\text{tr}(\rho\log\rho - \rho\log\sigma)$ but requires no trace — which is precisely why it works for type III algebras.
- For states on the same algebra with $\varphi$ invariant under the modular flow of $\omega$, Petz's theorem characterizes when equality holds in data processing: equality iff the states are "sufficient" for the subalgebra.
- **The cocycle form** ([[2026-connes-spectral-frontiers]], Ch. 12).
  - The relative modular operator factors as $\Delta_{\Phi,\Omega}^{it}=(D\varphi:D\omega)_t\,\Delta_\Omega^{it}$, with $(D\varphi:D\omega)_t\in\mathcal M$ the Connes cocycle. The relative entropy is the derivative of its expectation:
  $$S(\omega\|\varphi)=i\,\frac{d}{dt}\,\omega\big((D\varphi:D\omega)_t\big)\Big|_{t=0}.$$
  - Finite-dimensional check: $\omega(\rho_\varphi^{it}\rho_\omega^{-it})=\mathrm{Tr}\,\rho_\omega\rho_\varphi^{it}\rho_\omega^{-it}$, whose derivative at $t=0$ is $-i\,\mathrm{Tr}\,\rho_\omega(\log\rho_\omega-\log\rho_\varphi)$.
  - For a coherent state made by a Weyl unitary inside the wedge algebra, the cocycle is a product of Weyl operators, so this formula reproduces the closed form above. The full cocycle, beyond its derivative, is the subject of [[thermal-time-of-wedge-excitations]].
- **Notation trap.** Araki, and *Spectral Frontiers* after him, write $S(\varphi/\psi)=-\langle\Psi,\log\Delta_{\Phi,\Psi}\Psi\rangle$. That is $S(\psi\|\varphi)$ in this wiki's notation: the arguments are swapped.
- **Relative entropy of entanglement.** The book defines $E_R(\omega)=\inf_{\sigma\ \text{separable}}S(\omega\|\sigma)$ on $\mathcal M_A\otimes\mathcal M_B$ "even for type III factors". In QFT this needs the algebras of the two regions to form a tensor product. That happens when the regions are separated by a finite distance and the split property holds, and then $E_R$ is finite (Hollands–Sanders, arXiv:1702.04924). For touching regions there is no tensor product.
- **A spectral form?** The entropy of a KMS quasi-free state is a spectral action $\mathrm{Tr}\,h(\beta D)$ ([[spectral-action-principle]]). Whether relative entropies of quasi-free states are spectral actions is open: [[relative-entropy-as-spectral-action]].
- **Connection to gravitational entropy** ([[2025-liu-lectures-entanglement-vna]]): Liu's review establishes that the Araki-Uhlmann relative entropy on a type III$_1$ algebra is related, via the [[crossed-product-construction|crossed product construction]], to a well-defined von Neumann entropy on the resulting type II$_\infty$ algebra. In the holographic context, this von Neumann entropy is the generalized gravitational entropy (Bekenstein-Hawking area term + bulk entanglement). This provides a gravitational interpretation of the same quantity computed in Marcelo's flat-space QFT program: the relative entropy between excited states and the vacuum is, algebraically, the same object that yields gravitational entropy when the algebra is "dressed" by the crossed product. The relationship goes through the modular Hamiltonian: $S(\omega\|\varphi)$ involves $\log\Delta_{\Phi,\Omega}$, and the crossed product uses the modular flow $\sigma_s$ generated by $\Delta$ to construct the type II$_\infty$ algebra on which entropy is defined via a trace.
