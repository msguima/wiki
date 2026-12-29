---
title: "6. Capacity, replicas and associative retrieval"
type: course-note
course: nn-llm-syllabus
aliases:
  - courses/neural-networks-llms-course/notes/week-03-perceptron-and-cover
  - courses/neural-networks-llms-course/notes/week-04-gardner-capacity
modified: 2026-12-29
---

[[nn-llm-chapter-5-training-and-generation|← Chapter 5]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-7-wide-networks|Chapter 7 →]]

> [!abstract] Lectures 15 through 18
>
> How many random classifications a perceptron can realize; Cover’s count; Gardner’s replica calculation; interference and the end of the retrieval branch in the Hopfield model; what it means to recover a pattern; exponential memories.

> [!note] Study tracks for Lectures 15 to 18
>
> *At the board:* Lecture 15 covers sections [[nn-llm-chapter-6-capacity-and-replicas#sec-6-1|6.1]] and [[nn-llm-chapter-6-capacity-and-replicas#sec-6-2|6.2]] and the beginning of section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-3|6.3]], up to the mean of the logarithm of the volume. Lecture 16 covers the rest of Gardner’s calculation, from the overlaps between replicas to the capacity. Lecture 17 covers section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-4|6.4]], with the interference between patterns and the response of the network. Lecture 18 covers section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-5|6.5]], on what it means to recover a pattern, and the memories of section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-6|6.6]].\
> *Further reading:* the example of section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-3|6.3]] in which a small load is treated with replicas and without them, and the recovery of a corrupted pattern as a problem of communication, at the end of section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-6|6.6]].\
> *Three thresholds:* the ratio $\alpha=P/N$ appears in three problems with different meanings. In this chapter $\alpha_c=2$ is the limit for the classification of random labels, and $\alpha_c^{\rm RS}\simeq0.138$ is the end of the retrieval branch of the Hopfield model. In chapter [[nn-llm-chapter-7-wide-networks|7]], $\alpha=1$ is the interpolation threshold of a linear regression, above which the model can no longer pass exactly through all the data.

> [!abstract] What you should be able to do
>
> - Say what is fixed and what varies when we ask whether a classification is possible, and draw the region of the solutions for two weights.
>
> - Derive Cover’s count, and the step that it gives for large $N$.
>
> - Explain why the mean volume does not find the capacity, and calculate the mean logarithm with replicas.
>
> - Obtain the capacity from the limit in which typical solutions become equal.
>
> - Calculate the interference between the patterns of a Hopfield network, with the response of the spins, and find where the retrieval branch ends.
>
> - Distinguish the criteria of success of a memory, and say what is stored in each case.

In the previous chapters we studied one network at a time, and asked what it calculates and how it is trained. We now ask how much a network can do. A perceptron has $N$ weights, and we would like to know how many classifications, chosen at random, it can realize. A Hopfield network has $N$ spins, and we would like to know how many random patterns it can recover. In both cases there are $P$ random conditions on $N$ variables, and when $N$ is large with a fixed ratio $\alpha=P/N$ we will find a threshold, as in a phase transition. The conditions are random, but they are drawn only once and remain fixed, and we want to know what happens for a typical draw. This is the situation of a disordered system, such as a spin glass, and for this reason the methods that were developed for spin glasses will appear here.

The two problems are different in one important point. For the perceptron we ask whether the weights exist, whatever the method used to find them. For the Hopfield model the couplings are given by the Hebb rule, and we ask what they can do.

<span id="sec-6-1"></span>

## 6.1 The space of the weights

Consider the perceptron of section [[nn-llm-chapter-2-memory-and-attention#sec-2-1|2.1]] with a sign response and without bias, and suppose that we have $P$ inputs $\bm{\xi}^{\mu}\in\mathbb R^N$, each one with a label $\sigma^\mu=\pm1$. In chapter [[nn-llm-chapter-2-memory-and-attention|2]] we changed the weights step by step, starting from a certain point and with a certain learning rate. Now we ask a question that does not depend on the method. Is there any vector $\bm w$ that gives the correct label to all the inputs?

The condition for one input is $\sigma^\mu\,\bm w\cdot\bm{\xi}^{\mu}>0$. In figure [[nn-llm-chapter-2-memory-and-attention#fig-2-1|2.1]] the weights were fixed, and the hyperplane divided the space of the inputs. Here the inputs are fixed and we look at the space of the weights, in which each input is also a hyperplane, and eliminates one half of the space. If $\bm w$ is a solution then $2\bm w$ is also a solution, with the same answers, and to count the vectors with the same direction only once we fix the norm, <span id="eq-6-1"></span>

$$
\bm w\cdot\bm w=N. \tag{6.1}
$$

It is not very safe to have a solution in which some of the inputs are almost on the hyperplane, because a small error in one of them would change the answer. We then ask for a little more, and require that <span id="eq-6-2"></span>

$$
u_\mu=\frac{\sigma^\mu\,\bm w\cdot\bm{\xi}^{\mu}}{\sqrt N}\geq\kappa,
\qquad \kappa\geq0, \tag{6.2}
$$

where the number $\kappa$ is called the *margin*. The factor $\sqrt N$ is there for the same reason as the $\sqrt{d_k}$ of attention. If the components of the input are independent and have unit variance, $\bm w\cdot\bm{\xi}^{\mu}$ is a sum of $N$ terms with total variance $\sum_iw_i^2=N$, and after the division $u_\mu$ is a number of order one, which can be compared with $\kappa$. Note that now the condition [[nn-llm-chapter-6-capacity-and-replicas#eq-6-1|(6.1)]] is essential. Without it we could satisfy any margin by multiplying the weights by a large number.

We take the simplest random problem, in which the components of the inputs are independent Gaussian numbers with unit variance and the labels are $\pm1$ with equal probabilities. Then the vector $\bm\eta^\mu=\sigma^\mu\bm{\xi}^{\mu}$ has the same distribution as $\bm{\xi}^{\mu}$, and the labels disappear from the problem. To measure how many solutions there are, we calculate the fraction of the sphere that they occupy, <span id="eq-6-3"></span>

$$
V(\kappa)=\int\mathop{}\!\mathrm{d}\nu_N(\bm w)
\prod_{\mu=1}^{P}
\Theta\left(\frac{\bm w\cdot\bm\eta^\mu}{\sqrt N}-\kappa\right),
\qquad
\mathop{}\!\mathrm{d}\nu_N(\bm w)=
\frac{\mathop{}\!\mathrm{d}^Nw\,\delta(\bm w^2-N)}
{\int\mathop{}\!\mathrm{d}^Nw'\,\delta(\bm w'^2-N)}, \tag{6.3}
$$

where $\Theta$ is the step function, and the measure is uniform on the sphere and normalized to one. This is the volume introduced by Gardner ([[nn-llm-references#gardner1988|Gardner 1988]]). It tells us whether there are solutions and how many, and says nothing about the time that a learning rule takes to find them.

> [!example] Worked example: Three inputs and two weights
>
> For $N=2$ we write $\bm w=\sqrt2(\cos\varphi,\sin\varphi)$, and the space of the weights is a circle. With $\bm\eta^1=(1,0)$, $\bm\eta^2=(0,1)$ and no margin, the conditions are $\cos\varphi>0$ and $\sin\varphi>0$, so that one quarter of the circle remains and $V=1/4$. If we add a third input with $\bm\eta^3=(-1,-1)$, the condition $\cos\varphi+\sin\varphi<0$ is not compatible with the other two, and $V=0$. With $\bm\eta^3=(1,-1)$ it is compatible, and $V=1/8$.

The inputs are drawn once and remain fixed while $\bm w$ goes over the sphere. In the language of disordered systems they are the *quenched disorder*, like the couplings of a spin glass. The volume is different for each set of inputs, and what we want to know is how it behaves for a typical set when $N$ and $P$ are large, with $\alpha=P/N$ fixed.

<span id="sec-6-2"></span>

## 6.2 Cover’s count

Without a margin the problem has an exact solution, which Cover found with a geometrical argument ([[nn-llm-references#cover1965|Cover 1965]]). Let us fix $P$ inputs and count in how many ways a perceptron can classify them. There are $2^P$ ways of choosing the labels, and we call $C(P,N)$ the number of those that can be realized.

Each input defines a hyperplane $\bm w\cdot\bm{\xi}^{\mu}=0$ in the space of the weights, and the $P$ hyperplanes divide the sphere into regions. Inside a region all the answers are fixed, and two regions always differ in some answer, so that $C(P,N)$ is the number of regions. When we add one more input the new hyperplane cuts some of the regions in two, and each cut produces one more region. To count the cuts we look at what the old hyperplanes do on the new one. They divide it into regions, and each of these is the place where one of the old regions was cut. But the new hyperplane is a space with one dimension less, so the number of cuts is $C(P,N-1)$, and

$$
C(P+1,N)=C(P,N)+C(P,N-1).
$$

This is the rule of Pascal’s triangle. With $C(1,N)=2$ and $C(P,1)=2$ the solution is <span id="eq-6-4"></span>

$$
C(P,N)=2\sum_{k=0}^{N-1}\binom{P-1}{k}. \tag{6.4}
$$

In fact, in the sum $C(P,N)+C(P,N-1)$ the binomials can be grouped in pairs $\binom{P-1}k+\binom{P-1}{k-1}=\binom Pk$, and the result is $C(P+1,N)$. The argument requires the inputs to be in *general position*, that is, that any $N$ of them are linearly independent, which happens with probability one for our Gaussian inputs. For $N=2$ the result is $2P$, the number of arcs into which $P$ lines divide a circle, as in figure [[nn-llm-chapter-6-capacity-and-replicas#fig-6-1|6.1]]. For $P\leq N$ the sum gives $2^P$, and all the classifications are possible.

<span id="fig-6-1"></span>![[nn-llm-fig-6-1.svg|Figure 6.1]]

**Figure 6.1.** The circle of the weights for $N=2$, with the three inputs $\bm\eta^1=(1,0)$, $\bm\eta^2=(0,1)$ and $\bm\eta^3=(1,-1)$ of the example of section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-1|6.1]]. The first two divide the circle into four arcs. The line of the third, dashed, is divided by the others into two halves, and each half cuts one arc, so that $C(3,2)=C(2,2)+C(2,1)=4+2$. The classifications $(+,-,-)$ and $(-,+,+)$ do not have an arc. The shaded region satisfies the three conditions without margin. With the margin $\kappa=\frac12$ the first two inputs leave only the thick arc, between $30^\circ$ and $60^\circ$, and the third requires an angle smaller than $24.3^\circ$, so that nothing is left.

If the labels are random, the probability that the classification can be realized is $C(P,N)/2^P$. By equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-4|(6.4)]] this is also the probability of obtaining at most $N-1$ heads when we toss a coin $P-1$ times, and from this we know how it behaves. The mean number of heads is $(P-1)/2$, with standard deviation $\frac12\sqrt{P-1}$. For $P=2N$ the number of tosses is $2N-1$, and by symmetry <span id="eq-6-5"></span>

$$
\frac{C(2N,N)}{2^{2N}}=\frac12 , \tag{6.5}
$$

for any $N$. If $P<2N-1$ the limit $N-1$ is above the mean and the probability is larger than one half, and if $P>2N$ it is below. When $N$ is large with $\alpha$ fixed, the distance between this limit and the mean is of order $N$, while the fluctuations are only of order $\sqrt N$. Therefore

$$
\frac{C(P,N)}{2^P}\longrightarrow
\begin{cases}1,&\alpha<2,\\0,&\alpha>2,\end{cases}
$$

and the width of the transition decreases as $N^{-1/2}$, as we see in figure [[nn-llm-chapter-6-capacity-and-replicas#fig-6-2|6.2]]. The curves for different sizes cross at the same point, just as some quantities of the Ising model cross at the critical temperature.

<span id="fig-6-2"></span>![[nn-llm-fig-6-2.svg|Figure 6.2]]

**Figure 6.2.** Probability that a random classification of $P$ inputs can be realized by a perceptron with $N$ weights, from equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-4|(6.4)]]. All the curves have the value $1/2$ at $\alpha=2$.

> [!info] Status: exact
>
> Equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-4|(6.4)]] is exact for any $P$ and $N$, for inputs in general position. The threshold $\alpha_c=2$ is its limit for large $N$ when the labels are random. At $P=2N$ one half of the classifications are impossible, and for the possible ones the count does not tell us how to find the weights.

> [!question] Checkpoint 1: One more input at the threshold
>
> Take $N=100$ weights and $P=200$ random inputs, and suppose that we have found a vector $\bm w$ that classifies all of them. We then add one more input, with a random label. What is the probability that this $\bm w$ gives it the correct label? And what is the probability that some vector classifies the $201$ inputs? The answers are in Section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-8|6.8]].

<span id="sec-6-3"></span>

## 6.3 Gardner’s calculation

When we require a margin, counting regions is no longer enough, because the answer depends on how large they are. In figure [[nn-llm-chapter-6-capacity-and-replicas#fig-6-1|6.1]], for instance, the region $(+,+,+)$ exists, but it is too small to contain a solution with $\kappa=\frac12$. We then go back to the volume $V(\kappa)$.

<span id="sec-6-3-1"></span>

### 6.3.1 Why the mean volume is not enough

The easiest quantity to calculate is the mean of $V$ over the inputs, which we denote by an overline. For a fixed $\bm w$ each $u_\mu$ is a Gaussian number with unit variance, and the inputs are independent. Therefore $\overline V=H(\kappa)^P$, where

$$
H(v)=\int_v^\infty Dz,\qquad Dz=\frac{\mathop{}\!\mathrm{d}z}{\sqrt{2\pi}}\,\mathrm{e}^{-z^2/2},
$$

is the probability that a Gaussian number with unit variance is larger than $v$. (The letter $H$ is traditional here, and it has nothing to do with an entropy.) For $\kappa=0$ we have $\overline V=2^{-P}$, for any $P$ and $N$, and nothing happens at $\alpha=2$. But by Cover’s count we know that for $\alpha>2$ almost all the sets of inputs have $V=0$. The two results are compatible because the mean is dominated by a few sets of inputs, which are very rare and have a large volume.

To describe a typical set we need a quantity that does not fluctuate much from one set to another. Each new input multiplies the volume by some factor, and the logarithm of $V$ is a sum of many contributions, like a free energy, so that it is proportional to $N$ with small relative fluctuations. We would then like to calculate the mean of $\log V$. But there is a difficulty, and we can see it in the case of three inputs and two weights. The three lines divide the circle into six regions, and two of the eight classifications do not have a region. If the labels are random the volume vanishes with probability $1/4$, and since the logarithm of zero is $-\infty$ the mean of $\log V$ is also $-\infty$. For $P>N$ there are always sets of inputs with $V=0$. Below the capacity they become extremely rare when $N$ is large, but a single one of them is enough to destroy the mean value.

We avoid this problem by not letting the logarithm go below a certain value. We define the entropy of the solutions per weight as <span id="eq-6-6"></span>

$$
s(\alpha,\kappa)=\lim_{M\to\infty}\,\lim_{N\to\infty}
 \frac1N\,\overline{\log\max\left(V,\mathrm{e}^{-MN}\right)} , \tag{6.6}
$$

where a volume smaller than $\mathrm{e}^{-MN}$ is counted as $\mathrm{e}^{-MN}$. When $N$ is large the rare sets with $V=0$ contribute $-M$ times a very small probability, and they disappear from the result. Above the capacity almost all the sets have $V=0$, and $s=-\infty$. In what follows we write $\overline{\log V}$ for this mean value. In the theory of disordered systems it is called the *quenched* average, while $\log\overline V$ is the *annealed* one ([[nn-llm-references#mpv1987|Mézard et al. 1987]]; [[nn-llm-references#engel2001|Engel and Van den Broeck 2001]]). Since the logarithm is a concave function, the first is never larger than the second.

<span id="sec-6-3-2"></span>

### 6.3.2 Replicas

How do we calculate the mean of a logarithm? For a positive number $W$ we can write

$$
W^n=\mathrm{e}^{n\log W}=1+n\log W+\mathcal{O}(n^2),
$$

and taking the mean and the derivative at $n=0$ we have <span id="eq-6-7"></span>

$$
\overline{\log W}
=\left.\frac{\mathop{}\!\mathrm{d}}{\mathop{}\!\mathrm{d}n}\overline{W^n}\right|_{n=0}. \tag{6.7}
$$

The advantage is that, when $n$ is a positive integer, $W^n$ is the product of $n$ copies of the same system with the same disorder, and its mean is something that we know how to calculate. These copies are called *replicas*. The method is to find the result for $n=1,2,3,\ldots$, to write it as a function of $n$, and to use this function close to $n=0$. There is no guarantee that the continuation is unique, and the result has to be verified in some other way.

> [!example] Worked example: A volume that is a product of random factors
>
> Suppose that each new input leaves $\frac14$ or $\frac34$ of the volume that was there, with equal probabilities. Then, for any positive integer $n$,
>
> $$
> \overline{V^n}
>  =\left[\tfrac12\left(\tfrac14\right)^n+\tfrac12\left(\tfrac34\right)^n\right]^P .
> $$
>
> For $n=1$ this is $2^{-P}$, as in the perceptron without margin. The formula makes sense for any $n$, and its derivative at $n=0$ is $\frac P2\log\frac3{16}\simeq-0.837P$, which is also what we find if we take directly the mean of $\log V$. The typical volume is then $\mathrm{e}^{-0.837P}$, and the mean volume, $\mathrm{e}^{-0.693P}$, is exponentially larger. Where does this difference come from? In a typical set one half of the factors are equal to $\frac34$. The mean comes from the sets in which three quarters of them have this value. The probability of these sets is only $\mathrm{e}^{-0.131P}$, but their volume is $\mathrm{e}^{-0.562P}$, and the product of the two is the mean volume.

The identity requires $W>0$, and for this reason we do not apply it directly to $V$. We replace each step by a function that decreases when the condition is violated without being zero, <span id="eq-6-8"></span>

$$
V_\epsilon=\int\mathop{}\!\mathrm{d}\nu_N(\bm w)
\exp\left[-\frac1\epsilon
\sum_\mu\max(0,\kappa-u_\mu)\right]. \tag{6.8}
$$

This is the partition function of a system whose energy measures how much the conditions are violated, at the temperature $\epsilon$. The exponential is a product over the inputs, as the steps were, and the calculation of $\overline{V_\epsilon^n}$ is the same for any $\epsilon$. We should take the limit of large $N$ first, and $\epsilon\to0$ at the end. To simplify the formulas we write the steps from the beginning, and assume that this gives the same result.

<span id="sec-6-3-3"></span>

### 6.3.3 From the weights to the overlaps

For a positive integer $n$ we have $n$ vectors $\bm w^a$, with $a=1,\ldots,n$, and <span id="eq-6-9"></span>

$$
\overline{V^n}=
\int\prod_{a=1}^{n}\mathop{}\!\mathrm{d}\nu_N(\bm w^a)
\prod_{\mu=1}^{P}
\overline{\prod_{a=1}^{n}\Theta(u_\mu^a-\kappa)},
\qquad
u_\mu^a=\frac{\bm w^a\cdot\bm\eta^\mu}{\sqrt N}, \tag{6.9}
$$

where we used that the inputs are independent of each other. For one input, the $n$ numbers $u^1,\ldots,u^n$ are linear in $\bm\eta$, and therefore they are Gaussian. Their covariance is <span id="eq-6-10"></span>

$$
\overline{u^au^b}
=\frac{\bm w^a\cdot\bm w^b}{N}\equiv q_{ab},\qquad q_{aa}=1. \tag{6.10}
$$

After we take the mean over the inputs the vectors appear only through the angles between them. The *overlap* $q_{ab}$ tells us how similar two solutions are, and the matrix $Q$ with these elements is the order parameter of the problem. Note that the replicas were independent before the average, and that they interact now because all of them have seen the same inputs.

We then change the variables of integration from the vectors to their overlaps, and two functions appear. The first is the probability $\Phi_n(Q)$ that $n$ Gaussian numbers with covariance $Q$ are all larger than $\kappa$, and the second is the density of sets of $n$ vectors that have the overlaps $Q$,

$$
\rho_N(Q)\propto(\det Q)^{(N-n-1)/2} .
$$

For $n=2$ we can verify it. Two random directions in $N$ dimensions form an angle $\vartheta$ with a density proportional to $(\sin\vartheta)^{N-2}$, and in terms of $q=\cos\vartheta$ this is $(1-q^2)^{(N-3)/2}$, where $1-q^2$ is the determinant of $Q$. For any $n$, the square root of this determinant is the volume of the solid whose edges are the $n$ vectors, divided by the product of their lengths. To see why it appears with a power close to $N$, we add the vectors one at a time. When the first $a-1$ are given, their overlaps with $\bm w^a$ fix the projection of $\bm w^a$ on the space that they span. What is still free is the direction of the perpendicular part, whose length is $\sqrt N\sin\vartheta_a$, where $\vartheta_a$ is the angle between $\bm w^a$ and this space. These directions form a sphere of dimension $N-a$, with an area proportional to $(\sin\vartheta_a)^{N-a}$. But $\sin\vartheta_a$ is also the height of the new edge over the previous ones, so that the product of all of them is the volume of the solid, and the density behaves as $\bigl(\sqrt{\det Q}\bigr)^N$. Keeping only what is exponential in $N$, with $n$ fixed, we have <span id="eq-6-11"></span>

$$
\overline{V^n}
=\int\mathop{}\!\mathrm{d}Q\,\rho_N(Q)\,\Phi_n(Q)^P
\asymp\int\mathop{}\!\mathrm{d}Q\,
\exp N\left[\frac12\log\det Q+\alpha\log\Phi_n(Q)\right], \tag{6.11}
$$

and for large $N$ the integral is dominated by the maximum of the exponent, in which two terms compete. The first is the entropy of the vectors, and it is larger when they are orthogonal. The second is the effect of the inputs, and it is larger when the replicas are similar, because if one of them satisfies a condition the others satisfy it too.

<span id="sec-6-3-4"></span>

### 6.3.4 The symmetric solution

The exponent does not change when we permute the replicas. The simplest possibility is that its maximum has the same symmetry, <span id="eq-6-12"></span>

$$
q_{ab}=q\quad(a\neq b),\qquad 0\leq q<1, \tag{6.12}
$$

and this is called the *replica-symmetric* ansatz. But a symmetric function can have a maximum that is not symmetric, as we know from the ferromagnet, and this is what happens in a spin glass, where the system has many valleys and the overlap depends on the two valleys that we compare. Here there is a geometrical reason to trust the ansatz. If $\bm w^1$ and $\bm w^2$ are two solutions, with $\kappa\geq0$, then $\bm w^1+\bm w^2$ has fields larger than $2\kappa$ and a norm that is not larger than $2\sqrt N$, and when we normalize it we obtain another solution between the first two. Therefore all the solutions are in a single region, without separate valleys.

With this form of $Q$ the first term in equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-11|(6.11)]] is simple. The vector with all the components equal has the eigenvalue $1+(n-1)q$, and the $n-1$ directions orthogonal to it have the eigenvalue $1-q$. Then

$$
\log\det Q=(n-1)\log(1-q)+\log[1+(n-1)q]
=n\left[\log(1-q)+\frac{q}{1-q}\right]+\mathcal{O}(n^2),
$$

and the contribution for each replica, when $n\to0$, is <span id="eq-6-13"></span>

$$
G_S(q)=\frac12\left[\log(1-q)+\frac{q}{1-q}\right]. \tag{6.13}
$$

For the second term we need $n$ Gaussian numbers with unit variance and covariance $q$, and we can build them from independent ones as $u^a=\sqrt q\,t+\sqrt{1-q}\,z_a$. The number $t$ is common to all the replicas and represents what they have in common when they receive this input. If $t$ is fixed the conditions $u^a>\kappa$ are independent, and

$$
\Phi_n(q)=\int Dt\,
 H\left(\frac{\kappa-\sqrt q\,t}{\sqrt{1-q}}\right)^n .
$$

This formula makes sense for any $n$, and for $n\to0$ the contribution of each replica is <span id="eq-6-14"></span>

$$
G_E(q)=\lim_{n\to0}\frac1n\log\Phi_n(q)
=\int Dt\,\log H\left(\frac{\kappa-\sqrt q\,t}{\sqrt{1-q}}\right). \tag{6.14}
$$

In the last step we used that $H^n=1+n\log H+\mathcal{O}(n^2)$ and that $\int Dt=1$.

We can now go back to the logarithm. For small $n$ the two terms of the exponent in equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-11|(6.11)]] are proportional to $n$, that is,

$$
\overline{V^n}\asymp
 \exp\left\{nN\left[G_S(q)+\alpha G_E(q)\right]\right\},
$$

and by equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-7|(6.7)]] the derivative at $n=0$ is $\overline{\log V}=N\left[G_S(q)+\alpha G_E(q)\right]$. The entropy of the solutions is therefore the value of $G_S(q)+\alpha G_E(q)$ at the point where its derivative with respect to $q$ vanishes.

What does this $q$ describe? Suppose that we include in equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-9|(6.9)]] the overlap $\bm w^1\cdot\bm w^2/N$ of two of the replicas. For each set of inputs the integral then gives $V^n$ times the mean overlap of two solutions chosen at random. The value of $q$ for $n$ replicas is therefore an average of this mean overlap over the sets of inputs, in which each set has the weight $V^n$. For $n=2$ the sets with a large volume count more than the others, as they do in $\overline V$. When $n\to0$ all the sets count in the same way, and $q$ is the overlap between two solutions of a typical set.

<span id="fig-6-3"></span>![[nn-llm-fig-6-3.svg|Figure 6.3]]

**Figure 6.3.** The volume of the solutions without margin. The mean volume is $2^{-P}$, and it does not see the capacity. The logarithm of the typical volume, calculated with equations [[nn-llm-chapter-6-capacity-and-replicas#eq-6-13|(6.13)]] and [[nn-llm-chapter-6-capacity-and-replicas#eq-6-14|(6.14)]], goes to $-\infty$ at $\alpha=2$.

Figure [[nn-llm-chapter-6-capacity-and-replicas#fig-6-3|6.3]] shows the result for $\kappa=0$. For $\alpha=1$, for instance, the overlap between two typical solutions is $q\simeq0.585$, and the typical volume is $\mathrm{e}^{-0.856N}$, much smaller than the mean volume $\mathrm{e}^{-0.693N}$.

The point where the derivative vanishes is a minimum, although we started from a maximum. The usual explanation is that $Q$ has $n(n-1)/2$ independent elements, and that this number becomes negative when $n<1$. It is an indication and not a proof, but in this problem the choice of the minimum is confirmed by the theorem that we mention below. For a small load we can also verify it by hand.

> [!example] Worked example: A small load, with replicas and without them
>
> Take $\kappa=0$ and small $\alpha$, so that the overlaps are also small. To lowest order $\frac12\log\det Q\simeq-\frac12\sum_{a<b}q_{ab}^2$ and $\log\Phi_n(Q)\simeq-n\log2+\frac2\pi\sum_{a<b}q_{ab}$. If all the overlaps are equal, the exponent in equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-11|(6.11)]] is
>
> $$
> -n\alpha\log2
>  +\frac{n(n-1)}2\left(\frac{2\alpha}\pi\,q-\frac{q^2}2\right).
> $$
>
> The expression in parentheses has its maximum at $q=2\alpha/\pi$ for any $n$. What depends on $n$ is the factor in front of it. For $n=2$ it is equal to one, and we have a maximum. When we divide by $n$ and take $n\to0$ it becomes $-\frac12$, and the same point is a minimum, where
>
> $$
> s\simeq-\alpha\log2-\frac{\alpha^2}{\pi^2} .
> $$
>
> We now obtain this result without replicas. If two inputs form an angle with cosine $\rho$, the fraction of the sphere that satisfies both conditions is $\frac14\left(1+\frac2\pi\arcsin\rho\right)$. For random inputs $\rho$ has mean zero and variance $1/N$, and the mean of the logarithm of this fraction is $-2\log2-\frac2{\pi^2N}$. The first term is what we would have if the two conditions were independent, and the second is the correction of the pair. To this order the corrections of the $P^2/2$ pairs of inputs add, and together they give $-\frac{P^2}{\pi^2N}=-\frac{\alpha^2}{\pi^2}N$, as the replicas said. For $\alpha=0.2$ the two terms of $s$ add to $-0.1427$, and the complete equations give $-0.1430$.

> [!question] Checkpoint 2: What does the overlap measure?
>
> In equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-12|(6.12)]], $q$ is the overlap between two solutions chosen at random. What does $q\to1$ say about the region of the solutions? Does it mean that there is a single solution? Why should this limit mark the capacity?

<span id="sec-6-3-5"></span>

### 6.3.5 The capacity

When the number of inputs increases the region of the solutions becomes smaller, and two solutions chosen at random are more and more similar. The square of the distance between them, divided by $N$, is $2(1-q)$, and at the capacity it goes to zero. We then let $\varepsilon=1-q$ be small. In equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-14|(6.14)]] the argument of $H$ is close to $v=(\kappa-t)/\sqrt\varepsilon$, which is a very large number, positive for $t<\kappa$ and negative for $t>\kappa$. In the second case $H\to1$ and the logarithm vanishes. In the first we use that, for large $v$, $\log H(v)\simeq-\frac{v^2}2-\log(v\sqrt{2\pi})$, where the second term contains $\frac12\log\varepsilon$. With

$$
A(\kappa)=\int_{-\infty}^{\kappa}Dt\,(\kappa-t)^2 ,\qquad
\Phi(\kappa)=\int_{-\infty}^\kappa Dt ,
$$

we obtain, apart from constants,

$$
G_E\simeq-\frac{A(\kappa)}{2\varepsilon}+\frac{\Phi(\kappa)}2\log\varepsilon ,
\qquad
G_S\simeq\frac1{2\varepsilon}+\frac12\log\varepsilon .
$$

> [!example] Board calculation: the limit in which typical solutions are equal
>
> The entropy of the solutions is the extremum of
>
> $$
> G_S+\alpha G_E\simeq\frac{1-\alpha A(\kappa)}{2\varepsilon}
> +\frac{1+\alpha\Phi(\kappa)}2\log\varepsilon ,
> $$
>
> and its derivative vanishes for
>
> $$
> \varepsilon=1-q\simeq\frac{1-\alpha A(\kappa)}{1+\alpha\Phi(\kappa)} .
> $$
>
> This solution exists only for $\alpha A(\kappa)<1$. When $\alpha A(\kappa)\to1$ the overlap goes to one, the first term of the entropy stays finite, and the second goes to $-\infty$. That is, the volume of the solutions disappears at this point, and the capacity is given by <span id="eq-6-15"></span>
>
> $$
> \frac1{\alpha_c(\kappa)}
> =A(\kappa)=\int_{-\kappa}^{\infty}Dt\,(t+\kappa)^2, \tag{6.15}
> $$
>
> where we changed $t$ into $-t$. Without margin the integral is one half of the variance of a Gaussian number, and <span id="eq-6-16"></span>
>
> $$
> \frac1{\alpha_c(0)}=\int_0^\infty Dt\,t^2=\frac12,
> \qquad \alpha_c(0)=2. \tag{6.16}
> $$
>
> This is the threshold that we found by counting regions.

Equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-15|(6.15)]] is Gardner’s formula for the capacity ([[nn-llm-references#gardner1988|Gardner 1988]]; [[nn-llm-references#gardnerderrida1988|Gardner and Derrida 1988]]). The integral can be written as $A(\kappa)=(1+\kappa^2)\Phi(\kappa)+\kappa\varphi(\kappa)$, where $\varphi(\kappa)=\mathrm{e}^{-\kappa^2/2}/\sqrt{2\pi}$, and it gives the values

| Margin $\kappa$     | $0$ | $0.5$  |  $1$   |  $2$   |  $3$   |
|:--------------------|:---:|:------:|:------:|:------:|:------:|
| Capacity $\alpha_c$ | $2$ | $0.96$ | $0.52$ | $0.20$ | $0.10$ |

A safer classification costs a part of the capacity, and for a large margin $\alpha_c\simeq1/(1+\kappa^2)$. The formula has a simple interpretation. If we choose a vector $\bm w$ without looking at the inputs, its fields are Gaussian numbers $t$, and those smaller than $\kappa$ need a correction $\kappa-t$. The mean of the square of this correction is $A(\kappa)$, and the capacity is reached when the sum of the squares, $PA(\kappa)$, is equal to $N$. It is as if the weights had a budget of size $N$, and each input that is not yet satisfied consumed a part of it.

> [!info] Status: replica-symmetric ansatz
>
> We used the continuation from integer $n$, the limit of large $N$ before the limit $n\to0$, and the symmetric ansatz, and the comparison with Cover verifies the result only at $\kappa=0$. In this problem we know more. Shcherbina and Tirozzi proved the result for all values of $\alpha$ and $\kappa$, with the definition [[nn-llm-chapter-6-capacity-and-replicas#eq-6-6|(6.6)]] and without replicas ([[nn-llm-references#shcherbina2003|Shcherbina and Tirozzi 2003]]). They used a rigorous version of the cavity method, which we will meet in the next section. If the weights can only be $\pm1$ the solutions do not form a single region, the argument of the previous subsection is not valid, and the calculation has to be done again.

> [!question] Checkpoint 3: A capacity of two
>
> What does $\alpha_c=2$ count, and for which inputs and labels? Would the value change if we replaced the learning rule by a better one? What would change if the labels were given by another perceptron?

<span id="sec-6-4"></span>

## 6.4 How many patterns can a Hopfield network recover?

We now return to the memory of section [[nn-llm-chapter-2-memory-and-attention#sec-2-2|2.2]], with the couplings of the Hebb rule [[nn-llm-chapter-2-memory-and-attention#eq-2-5|(2.5)]]. We store $P$ random patterns, whose components are $\pm1$ with equal probabilities, and keep the ratio <span id="eq-6-17"></span>

$$
\alpha=\frac PN \tag{6.17}
$$

fixed when $N$ is large. Suppose that the network is close to the first pattern. With the overlaps $m^\mu=\frac1N\sum_j\xi_j^\mu s_j$, the field [[nn-llm-chapter-2-memory-and-attention#eq-2-7|(2.7)]] on a spin is <span id="eq-6-18"></span>

$$
h_i=\xi_i^1m^1+
\sum_{\mu=2}^{P}\xi_i^\mu m^\mu-\alpha\,s_i . \tag{6.18}
$$

The first term keeps the spin in its place. The second is the interference of the other patterns, known as *crosstalk*, and the last says that a spin does not act on itself. In fact, each $m^\mu$ contains the spin $i$ itself, in the term $\xi_i^\mu s_i/N$, and in the sum over the patterns these terms add to $\alpha s_i$ and are cancelled by the last one. What acts on the spin is the crosstalk produced by the others, and it is this sum that we will treat as a random number.

Let us begin with the simplest estimate. For $\mu\geq2$ each $m^\mu$ is the sum of $N$ signs divided by $N$, and if these signs were independent its variance would be $1/N$. The crosstalk is a sum of $P$ of these numbers, with random signs, and it would be a Gaussian number with variance $\alpha$. A spin would point in the direction of the pattern when $m+\sqrt\alpha\,z>0$, where $m=m^1$ and $z$ has unit variance, and the overlap would have to satisfy $m=\operatorname{erf}(m/\sqrt{2\alpha})$. This equation has a solution different from zero up to $\alpha=2/\pi\simeq0.64$, as you can verify in exercise [[nn-llm-chapter-6-capacity-and-replicas#ex-6-5|6.5]]. But in the simulations of the model the patterns are lost when $\alpha$ is close to $0.14$ ([[nn-llm-references#ags1985|Amit et al. 1985]]; [[nn-llm-references#ags1987|Amit et al. 1987]]), and we have to find what is missing in our estimate.

<span id="sec-6-4-1"></span>

### 6.4.1 The network responds to the other patterns

We assumed that the spins do not know the other patterns, and this is not true, since the spins are in equilibrium in the fields that act on them, and the crosstalk is one of these fields. A small overlap $m^\mu$ produces a field $\xi_i^\mu m^\mu$ that pushes the spins in the direction of pattern $\mu$, and the overlap increases. To calculate this response we use the *cavity method* ([[nn-llm-references#mpv1987|Mézard et al. 1987]]), in which we add one element to a system that is already large and in equilibrium. We assume that only the first pattern has an overlap of order one, and that a small field changes the state of the network a little, without taking it to another valley.

*One more spin.* Consider a network with $N$ spins and add another one, $s_0$, with its components $\xi_0^\mu$. The network was in equilibrium without it, so its overlaps $m^\mu$ are independent of the signs $\xi_0^\mu$, and the crosstalk on the new spin is a sum of many independent terms. Therefore it is a Gaussian number, and we write its variance as

$$
\sum_{\mu\geq2}(m^\mu)^2=\alpha r ,
$$

where $r=1$ if the spins do not respond to the other patterns. The new spin also disturbs the network, which reacts to it. If $h$ is the field on the new site before the spin is added, the energy of the complete system is a constant plus $-hs_0-\frac\gamma2s_0^2$. The second term comes from the reaction, and it is like the energy that a charge gains when it polarizes the medium around it. Since $s_0^2=1$, this term is the same for the two directions of the spin, and in the state of lowest energy $s_0$ has the sign of $h$, that is, of $\xi_0^1m+\sqrt{\alpha r}\,z$. Taking the mean over $z$ we have <span id="eq-6-19"></span>

$$
m=\operatorname{erf}\left(\frac{m}{\sqrt{2\alpha r}}\right). \tag{6.19}
$$

We will also need the response of a spin to a small additional field. It only changes the spins for which the total field is very close to zero, and each of them changes by $2$, so that the response is twice the density of the field at zero, <span id="eq-6-20"></span>

$$
\chi=\sqrt{\frac{2}{\pi\alpha r}}\,
 \exp\left(-\frac{m^2}{2\alpha r}\right). \tag{6.20}
$$

*One more pattern.* Now add to the network another pattern, $\bm\xi^0$. If the spins did not move, its overlap would be a random number $z_0/\sqrt N$, where $z_0$ has unit variance. But the overlap $m^0$ that results acts on spin $j$ with the field $\xi_j^0m^0$. The spin responds with $\chi\,\xi_j^0m^0$ on average, and this changes the overlap by $\frac1N\sum_j(\xi_j^0)^2\chi m^0=\chi m^0$. Each response is very small, of order $1/\sqrt N$. But the sign of the pattern appears twice, once in the field and once in the overlap, so that the $N$ responses add without cancelling, and the result has the same order as the random overlap from which we started. Therefore

$$
m^0=\frac{z_0}{\sqrt N}+\chi m^0
 \qquad\Longrightarrow\qquad
 m^0=\frac1{1-\chi}\,\frac{z_0}{\sqrt N}.
$$

The new pattern is not different from the others, and the $\alpha N$ patterns with $\mu\geq2$ contribute to $\alpha r$ with the same mean value, so that <span id="eq-6-21"></span>

$$
r=\frac1{(1-\chi)^2}. \tag{6.21}
$$

We know this factor from the theory of magnetism. In the mean-field theory of a ferromagnet the response to an external field is also divided by one minus the response of the free spins, because the magnetization that appears produces an additional field.

Equations [[nn-llm-chapter-6-capacity-and-replicas#eq-6-19|(6.19)]], [[nn-llm-chapter-6-capacity-and-replicas#eq-6-20|(6.20)]] and [[nn-llm-chapter-6-capacity-and-replicas#eq-6-21|(6.21)]] are the equations that Amit, Gutfreund and Sompolinsky obtained with replicas, with the symmetric ansatz and at zero temperature ([[nn-llm-references#ags1985|Amit et al. 1985]]; [[nn-llm-references#ags1987|Amit et al. 1987]]). Our derivation is close to the one known as self-consistent signal-to-noise analysis ([[nn-llm-references#shiino1992|Shiino and Fukai 1992]]), and it shows where the ansatz enters. In the last step we considered only the response of each spin to the field on itself. The spin $j$ also responds to the field on another spin $k$, and these terms appear with the random signs $\xi_j^0\xi_k^0$. Their sum can be neglected as long as the network has a single valley close to the pattern. If there were many valleys, a small field could take the network from one to another, and the response would be very large.

<span id="sec-6-4-2"></span>

### 6.4.2 The end of the retrieval branch

We have three equations for $m$, $r$ and $\chi$, and one parameter, the load $\alpha$. We could fix $\alpha$ and look for the solutions numerically, but there is a simpler way. The argument of the error function in equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-19|(6.19)]] also appears, squared, in the exponential of equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-20|(6.20)]]. This suggests that we do the opposite, that is, choose the value of this argument and ask which load corresponds to it.

> [!example] Board calculation: solving the equations with one parameter
>
> We call the argument $y=m/\sqrt{2\alpha r}$. Then $m=\operatorname{erf}y$ and $\sqrt{2\alpha r}=\operatorname{erf}(y)/y$, and
>
> $$
> \chi=\frac{2y}{\sqrt\pi\,\operatorname{erf}y}\,\mathrm{e}^{-y^2},
>  \qquad
>  \sqrt\alpha=\sqrt{\alpha r}\,(1-\chi)
>  =\frac{\operatorname{erf}y}{\sqrt2\,y}\,(1-\chi).
> $$
>
> Eliminating $\chi$ we obtain the load as a function of $y$, <span id="eq-6-22"></span>
>
> $$
> \alpha(y)=\frac12\left[
> \frac{\operatorname{erf}y}{y}
> -\frac{2}{\sqrt\pi}\mathrm{e}^{-y^2}\right]^2 . \tag{6.22}
> $$
>
> To each $y>0$ corresponds a solution, with overlap $\operatorname{erf}y$ and load $\alpha(y)$. The function vanishes for $y\to0$ and for $y\to\infty$, and has a maximum at $y\simeq1.511$, <span id="eq-6-23"></span>
>
> $$
> \alpha_c^{\rm RS}=\max_{y>0}\alpha(y)\simeq0.138 . \tag{6.23}
> $$
>
> At this point $m\simeq0.967$, that is, $1.6\%$ of the spins are wrong.

<span id="fig-6-4"></span>![[nn-llm-fig-6-4.svg|Figure 6.4]]

**Figure 6.4.** Solutions of the equations of the Hopfield model at zero temperature. The retrieval state and the second solution meet at $\alpha\simeq0.138$. If we ignore the response of the spins to the other patterns the overlap decreases smoothly and only vanishes at $2/\pi$.

Figure [[nn-llm-chapter-6-capacity-and-replicas#fig-6-4|6.4]] shows the two solutions that exist for $\alpha<0.138$. The one with the larger overlap is the retrieval state, and the other is unstable. When $\alpha$ increases they come closer, and at $\alpha_c^{\rm RS}$ they meet and disappear. Beyond this point there is no state close to the pattern, and the overlap falls suddenly from $0.967$, as at the limit of metastability of a superheated liquid, which is known as a *spinodal*. The only solution of our equations that remains has $m=0$, and we return to it in section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-5|6.5]].

Note how the response of the network changes the result. While the overlap is large almost no spin is close to a zero field, $\chi$ is small and $r$ is close to one. When the first errors appear $\chi$ grows, the crosstalk grows with it, and this produces more errors.

| Load $\alpha$   |   $0.05$   |  $0.10$  |  $0.12$  |  $0.13$  | $0.138$ |
|:----------------|:----------:|:--------:|:--------:|:--------:|:-------:|
| Wrong spins     | $0.0004\%$ | $0.10\%$ | $0.34\%$ | $0.64\%$ | $1.6\%$ |
| Response $\chi$ |  $0.0002$  | $0.021$  | $0.056$  | $0.091$  | $0.18$  |
| Crosstalk $r$   |  $1.000$   |  $1.04$  |  $1.12$  |  $1.21$  | $1.49$  |
| Feedback $g$    |  $0.003$   |  $0.19$  |  $0.40$  |  $0.58$  |   $1$   |

At the end of the branch the crosstalk has only $1.5$ times the variance of the first estimate. Why does the state disappear there? Suppose that the variance, $v=\alpha r$, increases by a small amount $\delta v$. The spins respond, and equations [[nn-llm-chapter-6-capacity-and-replicas#eq-6-19|(6.19)]], [[nn-llm-chapter-6-capacity-and-replicas#eq-6-20|(6.20)]] and [[nn-llm-chapter-6-capacity-and-replicas#eq-6-21|(6.21)]] give back an increase $g\,\delta v$, with

$$
g=\frac{\chi\,(2y^2-1+\chi)}{(1-\chi)^2},\qquad y=\frac m{\sqrt{2\alpha r}} .
$$

This increase produces another one, equal to $g^2\,\delta v$, and so on. While $g<1$ the total is finite. The branch ends when $g=1$, where any small increase reproduces itself, and this happens although $\chi$ is only $0.18$.

Our equations tell us whether the retrieval state exists. They do not tell us from which initial states the network reaches it, because for this we would have to follow the dynamics, in which the spins are updated one after the other and the crosstalk changes during the process.

> [!info] Status: replica-symmetric ansatz
>
> The value $0.138$ refers to independent random patterns, to the Hebb rule, to the limit of large $N$ and to zero temperature, where the symmetric solution is not completely stable. Crisanti, Amit and Gutfreund broke the symmetry of the replicas once, that is, they let the overlap between two replicas have one value when they are in the same valley and another when they are in different valleys, and found $0.144$ ([[nn-llm-references#crisanti1986|Crisanti et al. 1986]]). Steffan and Kühn repeated this calculation and did not confirm the value. They found $0.1382$, very close to the symmetric result ([[nn-llm-references#steffan1994|Steffan and Kühn 1994]]). The simulations of the first articles gave $0.145\pm0.009$.

<span id="sec-6-5"></span>

## 6.5 What does it mean to recover a pattern?

We have found that up to $\alpha\simeq0.138$ there is a state of the network close to each pattern. But to say that the pattern was recovered we could require stronger conditions, and they give very different answers.

*Is it the state with the lowest energy?* Amit, Gutfreund and Sompolinsky compared the energies, and found that the retrieval states are the lowest only for $\alpha$ smaller than $0.05$ ([[nn-llm-references#ags1987|Amit et al. 1987]]). Between this value and $0.138$ they are metastable. The lowest states are then of a different type, in which the spins are frozen in directions that have nothing to do with any of the patterns, as in a spin glass. We can find this value in our equations, which have a solution with $m=0$ for any $\alpha$. (We lost it when we took $y>0$.) For $m=0$, equations [[nn-llm-chapter-6-capacity-and-replicas#eq-6-20|(6.20)]] and [[nn-llm-chapter-6-capacity-and-replicas#eq-6-21|(6.21)]] give $\sqrt{\alpha r}=\sqrt\alpha+\sqrt{2/\pi}$. The energy of section [[nn-llm-chapter-2-memory-and-attention#sec-2-3|2.3]], written with the overlaps, is

$$
\frac EN=-\frac12\sum_\mu(m^\mu)^2+\frac\alpha2
 =-\frac{m^2}2-\frac{\alpha r}2+\frac\alpha2 .
$$

In the retrieval state with small $\alpha$, $m$ and $r$ are close to one and $E/N\simeq-\frac12$. In the state with $m=0$ the energy is $-\frac1\pi-\sqrt{2\alpha/\pi}$, which decreases when we add patterns. The two are equal when $\sqrt\alpha=\left(\frac12-\frac1\pi\right)\sqrt{\frac\pi2}\simeq0.228$, that is, at $\alpha\simeq0.052$.

If we measure only how frozen the spins are, with $q_{\mathrm{EA}}=\frac1N\sum_i\left\langle s_i\right\rangle^2$, the two types of states look the same, and at zero temperature both have $q_{\mathrm{EA}}=1$. What distinguishes them is the overlap with the patterns.

*Are there other states?* When $\alpha$ is very small, some mixtures of the patterns are also stable. Consider for instance the state $s_i=\operatorname{sgn}(\xi_i^1+\xi_i^2+\xi_i^3)$, in which each spin follows the majority of three patterns. The probability that the majority agrees with the first of them is $3/4$, and the overlaps with the three patterns are equal to $1/2$. Without the crosstalk, the field on each spin is $\frac12(\xi_i^1+\xi_i^2+\xi_i^3)$, which has the same sign as the spin, and the state is stable. The network then remembers something that was never shown to it, and these states are called *spurious*.

*Are all the spins right?* In the retrieval state a small fraction of the spins is wrong. For small $\alpha$ the response can be neglected, the crosstalk is Gaussian with variance $\alpha$, and the probability that a spin is wrong is

$$
p_{\rm err}\simeq H(1/\sqrt\alpha)\simeq\sqrt{\frac\alpha{2\pi}}\;\mathrm{e}^{-1/(2\alpha)} .
$$

To have no error in a pattern we need $Np_{\rm err}\ll1$, and since this number is exponentially small in $1/\alpha$ it is enough that $P$ grows a little more slowly than $N$, $P<N/(2\log N)$. To have no error in any of the $P$ patterns the condition is $PNp_{\rm err}\ll1$, and gives $P<N/(4\log N)$. McEliece and collaborators proved these two results with methods of the theory of communication ([[nn-llm-references#mceliece1987|McEliece et al. 1987]]).

The following table collects the answers.

| What we require | Largest $P$ | For $N=10^4$ |
|:---|:--:|:--:|
| A state close to the pattern, with at most $1.6\%$ of errors | $0.138\,N$ | $1380$ |
| The same, and the lowest energy | $0.05\,N$ | $500$ |
| A typical pattern without any error | $N/(2\log N)$ | $543$ |
| All the patterns without any error | $N/(4\log N)$ | $271$ |

The values for $N=10^4$ were obtained from expressions that are valid for large $N$, and they only give an idea of the orders of magnitude. Note that there is no contradiction with the capacity of the perceptron, which answers another question. In a Hopfield network each spin is a perceptron that receives the others, and if we could choose its couplings freely, Gardner’s calculation says that up to $2N$ random patterns could be stable without any error. The result of the Hebb rule for the same requirement is in the last line of the table, and it does not even grow in proportion to $N$. This is the price of a simple rule, in which each coupling depends only on the two spins that it connects. But the couplings chosen by the perceptron are in general not symmetric, and then we lose the energy.

> [!question] Checkpoint 4: Which success?
>
> A Hopfield network with $N=10^4$ spins stores $1000$ random patterns. Can it recover a typical pattern, starting close to it? How many spins will be wrong in the final state? If we start exactly at the pattern, does the network stay there? Is the final state the one with the lowest energy?

<span id="sec-6-6"></span>

## 6.6 Memories with an exponential number of patterns

In section [[nn-llm-chapter-2-memory-and-attention#sec-2-3|2.3]] we saw that the interference is reduced if the energy contains a function that grows faster than the square of the overlap. With a power $u^n$ the number of patterns grows as $N^{n-1}$, with corrections that depend on how many errors we accept ([[nn-llm-references#demircigil2017|Demircigil et al. 2017]]). To see how far we can go in this direction we take the rule of attention, in which the function is an exponential, and for random binary patterns we can do the whole calculation.

Note first that the resources are different. In the Hopfield model the patterns disappear after we calculate the $N^2/2$ couplings, while here we have to keep the $P$ vectors, and the memory has $PN$ components. If the number of patterns is exponential, the number of parameters is also exponential. The question is whether a state can find the correct vector among so many others.

> [!example] Board calculation: attention with $\mathrm{e}^{cN}$ memories
>
> Take $P$ memories $\bm x^\mu$ whose $N$ components are $\pm1$ with equal probabilities, fix $\beta$, and let the state be the first memory, $\bm\xi=\bm x^1$. In the rule [[nn-llm-chapter-2-memory-and-attention#eq-2-13|(2.13)]] the score of the first memory is $\beta N$, and those of the others are $\beta\,\bm x^\mu\cdot\bm\xi$, that is, $\beta$ times a sum of $N$ random signs. The state will not move if the first memory has almost all the weight, and we compare the weight of all the others with it,
>
> $$
> R=\sum_{\mu\neq1}\mathrm{e}^{\beta(\bm x^\mu\cdot\bm\xi-N)} .
> $$
>
> The mean value of $\mathrm{e}^{\beta s}$ for a random sign $s$ is $\cosh\beta$. Therefore, with $P=\mathrm{e}^{cN}$,
>
> $$
> \left\langle R\right\rangle\simeq P\,(\cosh\beta)^N\,\mathrm{e}^{-\beta N}
>  =\exp\bigl\{N\left[c-(\beta-\log\cosh\beta)\right]\bigr\} .
> $$
>
> If the exponent is negative $\left\langle R\right\rangle$ is exponentially small, and since $R$ is positive it is small for almost all the choices of the memories. The memory is recovered for <span id="eq-6-24"></span>
>
> $$
> P=\mathrm{e}^{cN},\qquad c<\beta-\log\cosh\beta . \tag{6.24}
> $$
>
> For $\beta=1$ this is $c<0.566$, and for $\beta\to\infty$ it is $c<\log2$, that is, $P<2^N$. There are only $2^N$ binary vectors, and we could not ask for more.

The distinction of the previous section also appears here, since the calculation is for one typical memory. The probability that some of the $P$ memories fails is at most the sum of $P$ terms of this size, so that all of them are recovered if $c$ is smaller than one half of the value in equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-24|(6.24)]]. Demircigil and collaborators proved the first result of this type for binary patterns ([[nn-llm-references#demircigil2017|Demircigil et al. 2017]]), and Lucibello and Mézard found the exact thresholds for other distributions, which are different for Gaussian vectors and for vectors on a sphere ([[nn-llm-references#lucibello2024|Lucibello and Mézard 2024]]).

The surprising part of this memory is the reading, in which the state finds the correct vector among an exponential number of them in a single step, and this is what an attention head does. But in a transformer $\beta=1/\sqrt{d_k}$ is not fixed, and decreases with the dimension $N=d_k$. For small $\beta$ we have $\log\cosh\beta\simeq\beta^2/2$, and then $N(\beta-\log\cosh\beta)\simeq\sqrt{d_k}-\frac12$. The number of keys that can be distinguished grows as $\mathrm{e}^{\sqrt{d_k}}$, more slowly than an exponential of the dimension. For $d_k=128$ and keys made of random signs, the others together weigh as much as the correct one, on average, when there are approximately $5\times10^4$ of them. This is an estimate for random keys. The matrices of a trained model are not random, and the number does not tell us its capacity.

(*Further reading.*) Suppose now that the memory receives a corrupted version of the first pattern, in which each component was inverted with probability $p$, independently of the others. For large $N$ its overlap with the pattern is $m_0=1-2p$. The score of the first memory is $\beta Nm_0$, the rest of the calculation does not change, and the condition becomes $c<\beta m_0-\log\cosh\beta$. For a given $m_0$ there is now a temperature at which this condition is the least restrictive. Differentiating with respect to $\beta$ we find $\tanh\beta=m_0$, and <span id="eq-6-25"></span>

$$
c<\frac{1+m_0}2\log(1+m_0)+\frac{1-m_0}2\log(1-m_0)=\log2+p\log p+(1-p)\log(1-p). \tag{6.25}
$$

The last expression was found by Shannon in another problem ([[nn-llm-references#shannon1948|Shannon 1948]]). It is the capacity of a channel that transmits signs and inverts each of them with probability $p$, that is, the largest rate at which information can be transmitted with a probability of error that goes to zero. The memories are the possible messages, the corrupted pattern is what arrives, and Shannon’s theorem says that no other method can recover more. The temperature also has a meaning. If all the memories are equally probable as the original, at $\tanh\beta=m_0$ the weights of attention are the probabilities, calculated with Bayes’ rule, that the received vector came from each of them. For $p=0.1$, for instance, $m_0=0.8$, the best value is $\beta=\log3$, and $c<0.368$.

In this chapter we counted what a network can do. A perceptron can give random labels to up to two inputs for each of its weights, and a margin reduces this number. The mean volume of the solutions does not find this limit, and the mean logarithm, calculated with replicas, does. In the Hopfield model the couplings are fixed by a rule, and the patterns interfere with each other. The interference is amplified by the response of the network itself, and above $0.138$ patterns for each spin the retrieval states disappear at once. How many patterns are recovered also depends on what we require, and when the couplings are replaced by the patterns themselves the number can be exponential. In the next chapter we keep the weights random, and ask what type of function a typical network calculates.

<span id="sec-6-7"></span>

## 6.7 Exercises

> [!todo] <span id="ex-6-1"></span>Exercise 6.1 (Core)
>
> Take $N=2$ and the inputs $\bm{\xi}^{1}$, $\bm{\xi}^{2}$, $\bm{\xi}^{3}$ with unit length, at the angles $0^\circ$, $60^\circ$ and $120^\circ$. How many of the eight classifications can be realized, and which cannot? Explain the result with the relation $\bm{\xi}^{2}=\bm{\xi}^{1}+\bm{\xi}^{3}$. How many classifications are possible for $N=2$ and $P=4$, and for $N=3$ and $P=4$?

> [!todo] <span id="ex-6-2"></span>Exercise 6.2 (Core)
>
> Derive the expression of $A(\kappa)$ in terms of $\Phi$ and $\varphi$. Show that $\alpha_c(\kappa)$ decreases for $\kappa\geq0$, calculate $\alpha_c(1)$, and obtain the behavior for large $\kappa$.

> [!todo] <span id="ex-6-3"></span>Exercise 6.3 (Core)
>
> \(a\) Verify the eigenvalues of the symmetric matrix $Q$ and expand $\log\det Q$ to first order in $n$. (b) For $n=2$ and $\kappa=0$ the probability that two Gaussian numbers with covariance $q$ are both positive is $\Phi_2(q)=\frac14+\frac{\arcsin q}{2\pi}$. Find the overlap that dominates $\overline{V^2}$ when $\alpha$ is small. (c) Do the same for $n\to0$, with $G_S+\alpha G_E$ expanded for small $q$. Which of the steps are valid for integer $n$ only, and which require the continuation?

> [!todo] <span id="ex-6-4"></span>Exercise 6.4 (Core)
>
> Use the estimate $p_{\rm err}\simeq H(1/\sqrt\alpha)$ of section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-5|6.5]] to show that a pattern has no wrong spin, with high probability, for $P<N/(2\log N)$, and that all the patterns have this property for $P<N/(4\log N)$. How many spins are wrong in one pattern for $N=10^4$ and $P=500$, $1000$ and $1300$?

> [!todo] <span id="ex-6-5"></span>Exercise 6.5 (Optional challenge)
>
> Ignore the response of the network, that is, take $r=1$ in equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-19|(6.19)]]. Show that the equation has a solution with $m>0$ only for $\alpha<2/\pi$, and find how $m$ vanishes close to this point. Compare with the end of the branch in figure [[nn-llm-chapter-6-capacity-and-replicas#fig-6-4|6.4]]. Which of the two equations, [[nn-llm-chapter-6-capacity-and-replicas#eq-6-20|(6.20)]] or [[nn-llm-chapter-6-capacity-and-replicas#eq-6-21|(6.21)]], is responsible for the difference?

> [!todo] <span id="ex-6-6"></span>Exercise 6.6 (Optional challenge)
>
> Derive equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-25|(6.25)]]. For $p=0.1$, compare the rate at the best temperature with those at $\beta=\frac12$ and $\beta=2$. What happens for $\beta\to\infty$, and why is this limit safe when the pattern arrives without errors?

<span id="sec-6-8"></span>

## 6.8 Answers and calculation checks

**Checkpoint 1.** The vector $\bm w$ was chosen without looking at the new input, and it gives the correct label with probability $1/2$. But we are allowed to change the weights. If the first $2N$ inputs can be classified, the probability that $2N+1$ can also be classified is the ratio between $C(2N+1,N)/2^{2N+1}$ and $1/2$. By Pascal’s rule it is $1-\binom{2N}N/4^N$, which is $0.944$ for $N=100$ and goes to one when $N$ is large. Even at the threshold a single additional input is almost never fatal. To go through the transition we have to add a number of inputs of order $\sqrt N$.

**Checkpoint 2.** If two solutions chosen at random are almost equal, almost all the volume is concentrated around one direction. This does not mean that there is a single solution, since the region can contain others that occupy a very small part of the volume, and it does not mean that one more input will eliminate all of them, as we saw in the first checkpoint. The limit marks the capacity because the entropy $s$ goes to $-\infty$ with it.

**Checkpoint 3.** It counts inputs for each weight, when the inputs and the labels are random, the margin is zero and $N$ is large. It does not depend on the learning rule, because it says whether the weights exist. A better rule can find them faster, or find them closer to the limit. If the labels are given by another perceptron there is always a solution, which is this perceptron, and the interesting question is how many examples we need to find it.

**Checkpoint 4.** The load is $\alpha=0.1$, smaller than $0.138$, so there is a retrieval state. In this state $m\simeq0.998$ and $0.1\%$ of the spins are wrong, approximately ten. The network does not stay at the pattern, because $1000$ is larger than $N/(2\log N)\simeq543$ and some of the spins of the pattern are not aligned with their fields. The number ten refers to the final state, and which spins flip on the way to it depends on the order in which they are updated. Since $\alpha>0.05$ the final state is metastable, and there are states with a lower energy that have nothing to do with the patterns.

**Exercise [[nn-llm-chapter-6-capacity-and-replicas#ex-6-1|6.1]].** Three lines divide the circle into six regions, and six of the eight classifications can be realized. If $\bm w\cdot\bm{\xi}^{1}$ and $\bm w\cdot\bm{\xi}^{3}$ are positive, their sum $\bm w\cdot\bm{\xi}^{2}$ is also positive, so $(+,-,+)$ is impossible, and by symmetry $(-,+,-)$ is also impossible. For $N=2$ and $P=4$ there are $8$ possible classifications among $16$, and $P=2N$. For $N=3$ and $P=4$ there are $2(1+3+3)=14$.

**Exercise [[nn-llm-chapter-6-capacity-and-replicas#ex-6-2|6.2]].** Expanding the square and integrating by parts we have $A=(1+\kappa^2)\Phi(\kappa)+\kappa\varphi(\kappa)$. The derivative is $A'=2[\kappa\Phi(\kappa)+\varphi(\kappa)]$, which is positive, and $\alpha_c=1/A$ decreases. At $\kappa=1$, $A\simeq1.9247$ and $\alpha_c\simeq0.5196$. For large $\kappa$, $\Phi\to1$ and $\varphi\to0$, and $\alpha_c\simeq1/(1+\kappa^2)$.

**Exercise [[nn-llm-chapter-6-capacity-and-replicas#ex-6-3|6.3]].** (a) The vector with equal components has the eigenvalue $1+(n-1)q$, and those whose components add to zero have $1-q$. Expanding, $\log\det Q=n[\log(1-q)+q/(1-q)]+\mathcal{O}(n^2)$. (b) For small $q$ the exponent is $-\frac{q^2}2+\alpha\left(\log\frac14+\frac{2q}\pi\right)$, with maximum at $q=2\alpha/\pi$. (c) For small $q$, $G_S\simeq q^2/4$ and $G_E\simeq-\log2-q/\pi$, and the minimum is at the same value, $q=2\alpha/\pi$. For $\alpha=0.25$ this is $0.159$, and the complete equations give $0.157$. For Gaussian inputs, equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-9|(6.9)]] and the probability $\Phi_n$ are exact for integer $n$, and the form [[nn-llm-chapter-6-capacity-and-replicas#eq-6-11|(6.11)]] of the exponent is exact for large $N$. The derivative at $n=0$, and the limit of large $N$ before it, belong to the continuation.

**Exercise [[nn-llm-chapter-6-capacity-and-replicas#ex-6-4|6.4]].** With $P=cN/\log N$ we have $\alpha=c/\log N$ and $\mathrm{e}^{-1/(2\alpha)}=N^{-1/(2c)}$. The number $Np_{\rm err}$ of wrong spins goes to zero for $c<\frac12$, and $PNp_{\rm err}$, the number of wrong spins in all the patterns, goes to zero for $c<\frac14$. For $N=10^4$ the estimate gives $Np_{\rm err}\simeq0.04$ for $P=500$ and $8$ for $P=1000$. For $P=1300$ it gives $28$, while the complete equations, in which the response increases the crosstalk, give $64$.

**Exercise [[nn-llm-chapter-6-capacity-and-replicas#ex-6-5|6.5]].** For small $x$, $\operatorname{erf}x\simeq\frac2{\sqrt\pi}\left(x-\frac{x^3}3\right)$. The curve $\operatorname{erf}(m/\sqrt{2\alpha})$ starts with slope $\sqrt{2/(\pi\alpha)}$ and is concave, and it crosses the line $m$ only if this slope is larger than one, that is, for $\alpha<2/\pi$. Close to this point $m^2\simeq6\alpha(1-\sqrt{\pi\alpha/2})$, and the overlap vanishes continuously, as a square root. With the response the branch ends at $0.138$ with $m\simeq0.967$. Equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-20|(6.20)]] only calculates the response of a spin, and it is equation [[nn-llm-chapter-6-capacity-and-replicas#eq-6-21|(6.21)]] that brings it back to the crosstalk.

**Exercise [[nn-llm-chapter-6-capacity-and-replicas#ex-6-6|6.6]].** The mean of $R$ is now $P(\cosh\beta)^N\mathrm{e}^{-\beta Nm_0}$, and the exponent $\beta m_0-\log\cosh\beta$ is maximum at $\tanh\beta=m_0$, where $\beta=\frac12\log\frac{1+m_0}{1-m_0}$ and $\log\cosh\beta=-\frac12\log(1-m_0^2)$. For $p=0.1$ the best rate is $0.368$, at $\beta=\log3\simeq1.10$. For $\beta=\frac12$ it is $0.280$ and for $\beta=2$ it is $0.275$. When $\beta$ is large the expression is close to $\log2-\beta(1-m_0)$ and becomes negative. In this limit $\left\langle R\right\rangle$ is dominated by memories that are by chance very close to the received vector, which are extremely rare, and the mean value no longer describes a typical case. With $m_0=1$ the first memory has the largest possible score, and nothing can exceed it.

[[nn-llm-chapter-5-training-and-generation|← Chapter 5]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-7-wide-networks|Chapter 7 →]]
