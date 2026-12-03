---
title: "Spectral Frontiers: Geometry, Quantum Physics and Number Theory"
type: paper
authors: [Connes, Khalkhali]
year: 2026
arxiv: "2612.00194"
areas: [relative-entropy-qft, bell-inequalities-qft, gauge-gravity-duality]
status: preprint
---

## Summary

*Spectral Frontiers*, by [[alain-connes|Alain Connes]] and Masoud Khalkhali (arXiv:2612.00194, v1 of 30 November 2026), is a book rather than a paper: 591 pages, 260 figures, and marked "preliminary version". It is filed as a paper page so it can be cited like the others. The authors wrote it a century after Heisenberg's matrix mechanics of June 1925, for a broad scientific audience. One idea runs through it, the *spectral point of view*: a space, a physical system or the set of prime numbers is known through the spectrum of an operator. Connes' own results recur throughout, often told in the first person and with dates. That makes the book a primary historical source for the operator-algebra tools this wiki relies on.

The seventeen chapters fall into four parts.

- **Language and history (Ch. 2–10).**
  - The early chapters cover mathematics as a language, the duality between geometric intuition and algebra, and Galois' theory of ambiguity, including class field theory and the cosmic Galois group.
  - Then come Riemann's concept of space, spectra in physics, and the quantum theory of Planck, Heisenberg and Dirac.
  - The Dirac operator is presented as a square root.
  - Spectral geometry follows: Weyl's law, isospectral domains, heat-kernel expansions and the spectrum of the quantum sphere.
- **Operator algebras and entropy (Ch. 11–12).**
  - Chapter 11 covers von Neumann's theory of factors:
    - Murray–von Neumann types, Tomita–Takesaki theory and Connes' classification of type III factors.
    - Injective factors and rigidity.
    - Algebraic QFT, the emergence of time and the Connes embedding problem.
  - Chapter 12 follows entropy from Carnot to von Neumann:
    - Shannon entropy, quantum relative entropy and entanglement.
    - Araki's relative entropy written through the Connes cocycle.
    - "Characteristic one" (tropical) geometry, where Shannon entropy appears inside a Witt-vector construction.
- **Primes (Ch. 13).** The chapter treats the Riemann hypothesis.
  - It starts from Weil's explicit formula, then presents the zeros of zeta as an absorption spectrum on the adele class space.
  - It covers the semi-local trace formula, Sonin spaces and prolate spheroidal functions.
  - It ends with the semi-local Weil quadratic form, which approximates zeros of zeta using only a few primes.
- **Noncommutative geometry and spacetime (Ch. 14–17).**
  - Noncommutative spaces: leaf spaces of foliations and the noncommutative torus.
  - Three tools to analyse them: cyclic cohomology, the Baum–Connes assembly map and the quantized calculus.
  - The *spectral shape*, the book's name for what a [[spectral-triples|spectral triple]] encodes. Its line element is the fermion propagator, $ds=D^{-1}$, and distances are measured by waves instead of geodesics.
  - Applied to the "fine structure of spacetime", this gives the [[spectral-action-principle|spectral action]] for gravity coupled to the Standard Model.
  - The epilogue maps the subject within mathematics and lists its uses in physics: the quantum Hall effect, topological insulators and noncommutative field theory.

Most results are stated with references rather than proved. For this wiki the core is Chapters 11, 12 and 16. Chapter 13 is number theory. It is recorded here because the book presents it as the same spectral paradigm, and because the Bost–Connes system is a model of [[kms-condition|KMS states]] with spontaneous symmetry breaking.

## Key Results

1. **The modular flow is canonical up to inner automorphisms (Ch. 11).**
   - Connes' 1972 cocycle theorem: for two faithful normal states $\varphi,\psi$ there is a unitary cocycle $u_t\in\mathcal M$ with $\sigma^\psi_t=\mathrm{Ad}(u_t)\circ\sigma^\varphi_t$ and $u_{s+t}=u_s\,\sigma^\varphi_s(u_t)$.
   - The class of $\sigma_t$ in $\mathrm{Out}(\mathcal M)$ therefore defines a homomorphism $\delta:\mathbb R\to\mathrm{Out}(\mathcal M)$ that depends on the algebra alone.
   - The book's slogan is that "noncommutative spaces generate their own time". See [[tomita-takesaki-modular-theory]].
2. **Classification of type III factors (Ch. 11).**
   - Two invariants split type III into the subtypes III$_\lambda$, $\lambda\in[0,1]$: $T(\mathcal M)=\ker\delta$, and $S(\mathcal M)=\bigcap_\varphi\mathrm{Spec}\,\Delta_\varphi$, the intersection of the spectra of the modular operators.
   - $S(\mathcal M)=\{0\}\cup\lambda^{\mathbb Z}$ for $0<\lambda<1$, and $[0,\infty)$ for III$_1$.
   - For $\lambda<1$, $\mathcal M=\mathcal N\rtimes_\theta\mathbb Z$ with $\mathcal N$ of type II$_\infty$:
     - for $0<\lambda<1$, $\mathcal N$ is a factor and $\theta$ scales its trace by $\lambda$;
     - for $\lambda=0$, $\mathcal N$ has a nontrivial center, and $\theta$ restricted to it gives what became the flow of weights.
   - Takesaki later obtained III$_1$ factors as crossed products of type II$_\infty$ factors by $\mathbb R_+^*$. This is the structure behind the [[crossed-product-construction]].
   - Connes classified injective factors in 1976 (Ann. Math. 104), except type III$_1$, which Haagerup settled later.
   - The Anosov foliation of the unit tangent bundle of a hyperbolic surface yields the hyperfinite III$_1$ factor. See [[type-iii-von-neumann-algebras]].
3. **KMS and the sign of the modular flow (Ch. 11).**
   - With $\sigma_t=\mathrm{Ad}\,\Delta^{it}$ (Takesaki's convention, also this wiki's), the state satisfies the KMS condition at $\beta=1$ for $\sigma_{-t}$.
   - Takesaki's characterization makes the modular flow the only dynamics with that property.
   - Haag, Hugenholtz and Winnink (1967) made KMS the definition of thermal equilibrium. See [[kms-condition]].
4. **Thermal time (Ch. 11).**
   - Following Rovelli (1993) and Connes–Rovelli (1994), the state of a generally covariant system selects the flow of time.
   - That flow is the state's modular flow; in the classical limit it is the Hamiltonian flow of $-\ln\rho$.
   - Restricting a pure global state to a local algebra gives a faithful mixed state, hence a nontrivial flow. The book calls this "the genesis of the clock".
   - The book also reads the cosmic microwave background as a KMS signature. See [[thermal-time-hypothesis]].
5. **The Connes embedding problem has a negative answer (Ch. 11).**
   - The book lists equivalent and related forms: Kirchberg's QWEP conjecture; Tsirelson's problem, on commuting-operator versus tensor-product correlations; microstates; and hyperlinearity of groups.
   - It records the refutation through $\mathrm{MIP}^*=\mathrm{RE}$ (Ji, Natarajan, Vidick, Wright and Yuen, January 2020). See [[connes-embedding-problem]].
6. **Araki relative entropy through the Connes cocycle (Ch. 12).**
   - The relative modular operator factors as $\Delta_{\Phi,\Psi}^{it}=(D\varphi:D\psi)_t\,\Delta_\Psi^{it}$.
   - The relative entropy is the derivative at $t=0$ of the expectation of the cocycle. In this wiki's notation:
     $$S(\omega\|\varphi)=i\,\frac{d}{dt}\,\omega\big((D\varphi:D\omega)_t\big)\Big|_{t=0}.$$
   - The book uses Araki's notation $S(\varphi/\psi)$, which equals $S(\psi\|\varphi)$: the arguments are swapped relative to this wiki.
   - It also defines the relative entropy of entanglement on $\mathcal M_A\otimes\mathcal M_B$ "even for type III factors". See [[araki-uhlmann-relative-entropy]].
7. **Spectral shapes (Ch. 16).**
   - Connes' distance formula, $d(x,y)=\sup\{|f(x)-f(y)|:\|[D,f]\|\le1\}$, recovers the geodesic distance from the Dirac operator.
   - $D^{-1}$ is an infinitesimal, that is, a compact operator, and its order is read off the decay of its singular values.
   - The reconstruction theorem (J. Noncommut. Geom. 7, 2013) recovers a manifold from a commutative spectral triple that satisfies suitable axioms.
   - The real structure $J$ is charge conjugation. The signs in $J^2=\pm1$, $DJ=\pm JD$ and $J\gamma=\pm\gamma J$ define the KO-dimension mod 8.
   - $J$ obeys the order-zero condition $[a,Jb^*J^{-1}]=0$, which the book relates to Tomita's $J$. See [[spectral-triples]].
8. **The spectral Standard Model (Ch. 16).**
   - Spacetime is multiplied by a finite space with algebra $\mathcal A_F=\mathbb C\oplus\mathbb H\oplus M_3(\mathbb C)$, and the Dirac operator is $D=D_M\otimes1+\gamma_5\otimes D_F$.
   - Inner fluctuations $D\to D+A+JAJ^{-1}$, with $A=\sum a_j[D,b_j]$, produce the gauge bosons and, from the finite direction, the Higgs field. The Yukawa couplings sit in $D_F$.
   - The spectral action $\mathrm{Tr}\,f(D_A/\Lambda)$ expands as a $\Lambda^4$ volume term, a $\Lambda^2$ Einstein–Hilbert term, and then the Yang–Mills and Higgs terms.
   - The history as the book tells it:
     - KO-dimension 6 mod 8 for the finite space gave neutrino mixing and the seesaw mechanism (Chamseddine–Connes–Marcolli 2006).
     - The prediction of a Higgs mass near 170 GeV, made under a "big desert" assumption, was excluded around 2008.
     - After the 125 GeV measurement, a singlet scalar $\sigma$ restored consistency (Chamseddine–Connes 2012).
     - Dropping the first-order condition yields a Pati–Salam extension (Chamseddine–Connes–van Suijlekom 2013, 2015).
   - See [[spectral-action-principle]].
9. **Volume quantization (Ch. 16).**
   - The "higher Heisenberg relation" of Chamseddine, Connes and Mukhanov (2014) is $\frac1{n!}\langle Z[D,Z]^n\rangle=\gamma$, with $Z=2EJEJ^{-1}-1$.
   - In dimension 4 it needs the Clifford algebras $M_2(\mathbb H)$ and $M_4(\mathbb C)$.
   - For a compact oriented spin 4-manifold, a solution exists if and only if the volume lies in an integer-valued invariant $q_M$, and $q_M$ contains every integer $m\ge5$.
   - The dominant $\Lambda^4$ cosmological term then stops being a dynamical variable.
10. **Entropy is a spectral action (Ch. 16).**
    - Take the Clifford (CAR) algebra of the one-particle space, with dynamics generated by $e^{itD}$. Its KMS$_\beta$ state is unique.
    - When $e^{-\beta|D|}$ is trace class, the von Neumann entropy of that state is $\mathrm{Tr}\,h(\beta D)$, with $h(x)=\mathcal E(e^{-x})$, $\mathcal E(x)=\log(x+1)-\frac{x\log x}{x+1}$ and $h'(x)=-\frac{x}{4\cosh^2(x/2)}$. This is due to Chamseddine, Connes and van Suijlekom (CMP 373, 2020).
    - The coefficients of the heat expansion are $\gamma(a)=\frac{1-2^{-2a}}{a}\pi^{-a}\xi(2a)$, so odd zeta values appear: $\gamma(0)=\log2$, $\gamma(-1)=\tfrac92\zeta(3)$, $\gamma(-2)=\tfrac{225}4\zeta(5)$.
    - For bosons, the entropy and mean energy of the grand-canonical Gibbs state are also spectral actions (Dong–Khalkhali–van Suijlekom, JGP 167, 2021).
11. **Gravity as spontaneous symmetry breaking (Ch. 16, a conjecture).**
    - The symmetry group is the unitary group of the Hilbert space.
    - The conjecture: there is a unique KMS state at high temperature, and geometry appears through symmetry breaking at the Planck temperature. The analogy is the Galois symmetry that breaks below $\beta=1$ in the Bost–Connes system.
    - Spectral truncations model finite resolution; there, operator systems replace algebras (Connes–van Suijlekom, CMP 383, 2021).
12. **Primes and zeros (Ch. 13).**
    - The Bost–Connes system: its partition function is $\zeta(\beta)$, it has a phase transition at $\beta=1$, and its factor is the hyperfinite III$_1$.
    - The nontrivial zeros of zeta appear as the spectrum of the scaling action on the cokernel of a restriction map from the adele class space.
    - The semi-local trace formula (Selecta 1999).
    - Weil positivity at the archimedean place, for test functions supported in $[2^{-1/2},2^{1/2}]$ (Connes–Consani 2021).
    - The semi-local Weil quadratic form, whose minuscule eigenvalues and prolate structure give numerical approximations of zeros from a handful of primes (Andrews–Connes–La Gatta, arXiv:2611.13129).
    - The ultraviolet prolate spectrum (Connes–Moscovici, PNAS 2022).
    - The book says plainly that the positivity results are conditional and that none of this proves the Riemann hypothesis.

## Methods

- The book is expository: definitions, statements and history with references, and many figures. Proofs are mostly left to the cited papers.
- Its tools are:
  - von Neumann algebras and modular theory;
  - K-theory, K-homology, cyclic cohomology and Kasparov theory;
  - heat-kernel asymptotics and spectral geometry;
  - adelic number theory and trace formulas;
  - numerical computation, for the approximations of zeta zeros.
- This page was written from the arXiv v1 LaTeX source:
  - Chapters 1, 11, 16 and 17 were read in full, Chapter 12 from Boltzmann on, and Chapter 13 from the semi-local Weil form on.
  - Chapters 14–15 were read in part, and Chapters 2–10 by section heading.

## Relevance

**Relative entropy program.**
- Key Result 6 is the cocycle view of the group's coherent-state formulas.
- Take a coherent state made by a Weyl unitary inside the wedge algebra. Its cocycle relative to the vacuum is a product of Weyl operators, and the derivative formula then gives the relative entropy directly. (This is a remark by the wiki, not by the book.)
- When quoting the book, mind the notation swap: $S(\varphi/\psi)=S(\psi\|\varphi)$.
- Key Result 10 suggests a new question: when is the relative entropy between quasi-free states a spectral action, so that the heat expansion organizes its dependence on mass and region size? See [[relative-entropy-as-spectral-action]].

**Bell-CHSH program.**
- Key Result 5 ties the commuting-operator setting of QFT Bell tests to the Connes embedding problem.
- Correlations between hyperfinite local algebras lie in the closure of finite-dimensional correlations. van Luijk, Schwonnek, Stottmeister and Werner prove it (CMP 405 (2024) 152, Prop. 53), after a remark of Scholz and Werner (2008). A second route goes through Connes' theorem that injective factors are semidiscrete and a result of Effros and Lance.
- So the $\mathrm{MIP}^*=\mathrm{RE}$ gap cannot appear in vacuum Bell tests of free fields. Details in [[tsirelson-problem-vacuum-bell-chsh]].
- The order-zero condition of real spectral triples is the same algebra as $J\mathcal MJ=\mathcal M'$, the relation the group uses to build Bob's observables from Alice's.

**Type III$_1$ structure and embezzlement.**
- Key Results 1–2 are the classification statements the [[type-iii-von-neumann-algebras]] page relies on, told by the person who proved them.
- The book does not discuss embezzlement. Universal embezzlement in III$_1$ factors rests on Connes–Størmer transitivity, which belongs to the same body of results.

**Emergent time and gravity.**
- By Bisognano–Wichmann, the modular flow of the wedge vacuum is the boost. The thermal time of the group's wedge setups is therefore Rindler time, and the Unruh temperature is the conversion factor between the two.
- Excited states have modular flows conjugated by Connes cocycles. See [[thermal-time-of-wedge-excitations]].
- The crossed product by the modular flow, which turns III$_1$ into II$_\infty$ in the gravitational-algebra literature, is Takesaki's construction from Key Result 2.
- The "gravity as symmetry breaking" conjecture is stated in terms of KMS states.

**Condensed matter.**
- The noncommutative torus of Chapter 14 is the algebra of a Bloch electron in a magnetic field.
- Bellissard's noncommutative-geometry account of the integer quantum Hall effect computes the Hall conductance as a Chern-character pairing, which stays an integer in the presence of disorder.
- The book only points to this, in the epilogue references. See [[quantum-hall-effect]].

**New territory.** Spectral triples and the spectral action are not tools the group uses. The points of contact with its toolkit are collected in [[spectral-geometry-meets-modular-theory]].

## Questions Raised

1. Is the relative entropy between quasi-free (Gaussian) states a spectral action, as the entropy of a KMS state is? If so, does the heat expansion organize its dependence on mass and region size? → [[relative-entropy-as-spectral-action]]
2. What is the thermal time of coherent, squeezed and cat states on a Rindler wedge, and how far does their modular flow depart from the boost? → [[thermal-time-of-wedge-excitations]]
3. Does the gap behind the Connes embedding and Tsirelson problems reach QFT Bell tests? For hyperfinite local algebras, no: van Luijk et al. (2024) prove it. → [[tsirelson-problem-vacuum-bell-chsh]]
4. Can a real spectral triple be built on a wedge algebra, or on its one-particle space, with the vacuum modular conjugation as its real structure? → [[spectral-geometry-meets-modular-theory]]
5. How does Connes' spectral distance between states compare with relative entropy, as a piece of quantum information theory in infinite dimensions? → [[quantum-information-in-infinite-dimensions]]

## Related Papers

- [[2025-liu-lectures-entanglement-vna]]: Liu's review covers the same von Neumann algebra material from the physics side (types, modular theory, crossed products, emergent time).
- [[2026-witten-chern-simons-quantum-hall]]: the effective-action explanation of Hall quantization. Bellissard's index-theoretic explanation is its noncommutative-geometry counterpart.
- [[2026-goto-rethinking-qi-gravity-fields]]: names the Tsirelson problem and quantum information in infinite dimensions as open themes. The book supplies the operator-algebra side of the embedding problem.
- A. Connes, *Une classification des facteurs de type III*, Ann. Sci. ÉNS 6 (1973) 133–252.
- A. Connes, C. Rovelli, *Von Neumann algebra automorphisms and time–thermodynamics relation in generally covariant quantum theories*, CQG 11 (1994) 2899 [gr-qc/9406019].
- A. H. Chamseddine, A. Connes, *The spectral action principle*, CMP 186 (1997) 731 [hep-th/9606001].
- A. H. Chamseddine, A. Connes, M. Marcolli, *Gravity and the standard model with neutrino mixing*, ATMP 11 (2007) 991 [hep-th/0610241].
- A. H. Chamseddine, A. Connes, W. D. van Suijlekom, *Entropy and the spectral action*, CMP 373 (2020) 457 [arXiv:1809.02944].
- Z. Ji, A. Natarajan, T. Vidick, J. Wright, H. Yuen, *MIP\* = RE* [arXiv:2001.04383].
- J.-B. Bost, A. Connes, *Hecke algebras, type III factors and phase transitions with spontaneous symmetry breaking in number theory*, Selecta Math. 1 (1995) 411.
- J. Bellissard, A. van Elst, H. Schulz-Baldes, *The noncommutative geometry of the quantum Hall effect*, JMP 35 (1994) 5373.
- A. Connes, *Noncommutative Geometry* (Academic Press, 1994).

## Reading Notes

- **Preliminary version.** The authors call v1 preliminary, so chapter and section references may move.
- **Unverified announcements.** The book reports announcements made by OpenAI between August and October 2026:
  - a counterexample to Connes' 1980 rigidity problem for property (T) groups, and later a positive solution for higher-rank arithmetic lattices;
  - a claim that all free group factors are isomorphic;
  - manuscripts claiming counterexamples to the Baum–Connes and Kadison–Kaplansky conjectures.

  For the last of these the book itself separates the announcement from verification. This wiki treats all of them as unverified claims and builds nothing on them.
- **A slip in Ch. 11.** The book's display gives $S(\mathcal M)=\{0\}$ for type III$_0$. The standard value is $\{0,1\}$, because 1 always lies in the spectrum of $\Delta_\varphi$.
- **Split property.** The relative entropy of entanglement on $\mathcal M_A\otimes\mathcal M_B$ needs that tensor product to exist. For two regions in QFT it exists when the regions are separated by a finite distance and the split property holds (Hollands–Sanders, arXiv:1702.04924). It does not exist for touching regions.
- **Euclidean signature.** Spectral triples and the spectral action are Riemannian constructions, while the group's wedge algebras live in Minkowski space.
- **Source.** The book is not in Zotero yet; it was read from the arXiv source. See `sources/manifest.yaml`.
