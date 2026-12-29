---
title: "7. Wide networks: Gaussian limits, learning and generalization"
type: course-note
course: nn-llm-syllabus
aliases:
  - courses/neural-networks-llms-course/appendices/nn-llm-linearized-learning
modified: 2026-12-29
---

[[nn-llm-chapter-6-capacity-and-replicas|← Chapter 6]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-8-spins-and-free-energy|Chapter 8 →]]

> [!abstract] Lectures 19 through 22
>
> A network with random parameters as a random field; the connected four-point function and the role of depth; which large number makes attention Gaussian; how the function evolves during training; why the error can grow when we have more data.

> [!note] Study tracks for Lectures 19 to 22
>
> *At the board:* Lecture 19 covers section [[nn-llm-chapter-7-wide-networks#sec-7-1|7.1]], with the two-point function, the Gaussian limit and the four-point function at finite width. Lecture 20 covers section [[nn-llm-chapter-7-wide-networks#sec-7-2|7.2]], where the same calculation gives a different answer for an attention head. Lecture 21 covers section [[nn-llm-chapter-7-wide-networks#sec-7-3|7.3]], from the exact equation for the function to the decay of the modes of the error. Lecture 22 covers section [[nn-llm-chapter-7-wide-networks#sec-7-4|7.4]], with the regression in which the error diverges when the number of examples is equal to the number of parameters.\
> *Further reading in this chapter:* the vertex associated with the four-point function (section [[nn-llm-chapter-7-wide-networks#sec-7-1-4|7.1.4]]), the network with a single neuron at the end of section [[nn-llm-chapter-7-wide-networks#sec-7-3|7.3]], and the derivation of the Marchenko–Pastur law (section [[nn-llm-chapter-7-wide-networks#sec-7-4-1|7.4.1]]).

> [!abstract] What you should be able to do
>
> - Say what is random when we describe a network as a random field, and calculate its two-point function.
>
> - Obtain the connected four-point function from the fluctuations of the propagator, and identify the parameter that controls it.
>
> - Explain why an attention head with a large dimension is not Gaussian, and what happens with many heads.
>
> - Write the exact equation for the function during training, and explain why the width makes its kernel constant.
>
> - Calculate the error of a linear regression near the interpolation threshold, and locate the origin of the divergence in the spectrum of the data.

So far we have studied one network at a time, with matrices that were chosen by hand or fitted to data. We now change the point of view and consider an ensemble of networks. Before training the parameters are random numbers, and a network with random parameters is a random function. This situation is familiar from field theory, where each configuration of the field is a function of the position and the physics is in the correlation functions. We first ask when this random function is a free field, and how to calculate the first correction. For the usual networks the width plays the role of the large parameter, like the number of components in a large-$N$ expansion, but we will see that in attention the width of a head is not enough. We then let the network learn, and ask how the function evolves and how good its predictions are for inputs that it has not seen.

<span id="sec-7-1"></span>

## 7.1 A network with random parameters is a random field

<span id="sec-7-1-1"></span>

### 7.1.1 The two-point function and the Gaussian limit

Consider a network with one hidden layer of $N$ neurons, <span id="eq-7-1"></span>

$$
f(\bm x)=\frac1{\sqrt N}\sum_{a=1}^N v_a\,\phi(\bm w_a\cdot\bm x) , \tag{7.1}
$$

where $\phi$ is the activation function. Before training, all the $v_a$ and all the components of the $\bm w_a$ are independent Gaussian numbers with zero mean and unit variance. Each choice of these numbers gives a function $f(\bm x)$, where the input $\bm x$ is fixed and plays the role of the position, while the average $\left\langle \cdots\right\rangle$ is taken over the parameters. Since $\left\langle v_a\right\rangle=0$ the mean of $f$ vanishes. In the two-point function only the terms with the same neuron survive, because $\left\langle v_av_b\right\rangle=\delta_{ab}$, and we obtain <span id="eq-7-2"></span>

$$
G(\bm x,\bm x')=\left\langle f(\bm x)f(\bm x')\right\rangle
 =\left\langle \phi(\bm w\cdot\bm x)\,\phi(\bm w\cdot\bm x')\right\rangle , \tag{7.2}
$$

where the last average is over a single vector $\bm w$. Note that the result does not depend on $N$, and this is the reason for the factor $1/\sqrt N$ in equation [[nn-llm-chapter-7-wide-networks#eq-7-1|(7.1)]].

> [!example] Worked example: A layer of perceptrons
>
> Let the response be a sign, $\phi(h)=\operatorname{sgn}h$, so that each hidden neuron is a perceptron with random weights and divides the space with a random hyperplane. The product of the two signs in equation [[nn-llm-chapter-7-wide-networks#eq-7-2|(7.2)]] is $-1$ when the hyperplane passes between $\bm x$ and $\bm x'$, and $+1$ otherwise. If $\vartheta$ is the angle between the two inputs, the first case happens with probability $\vartheta/\pi$, and
>
> $$
> G(\bm x,\bm x')=1-\frac{2\vartheta}{\pi} .
> $$
>
> The correlation is one for parallel inputs, vanishes for orthogonal ones and is $-1$ for opposite ones. The architecture has decided which inputs should receive similar answers before seeing any data.

Figure [[nn-llm-chapter-7-wide-networks#fig-7-1|7.1]] shows the output of two of these networks when the input goes around a circle. It only changes when the input crosses the line of one of the neurons, and there it jumps by $2\left|v_a\right|/\sqrt N$, up or down. That is, the output makes a random walk along the circle. With three neurons we can see each step. With a thousand of them the steps are many and very small, and the function looks like the path of a Brownian particle.

<span id="fig-7-1"></span>![[nn-llm-fig-7-1.svg|Figure 7.1]]

**Figure 7.1.** Output of two random layers of perceptrons when the input goes around a circle. The two-point function is the same for the two values of $N$, and what changes is the size of the steps.

We can also find the complete distribution of $f$. For a fixed set of inputs, the vector $(f(\bm x_1),\ldots,f(\bm x_n))$ is the sum of $N$ independent contributions, one from each neuron, divided by $\sqrt N$. By the central limit theorem, when $N\to\infty$ it becomes a Gaussian vector with covariance $G(\bm x_i,\bm x_j)$. This limit is known as the *neural network Gaussian process*, or NNGP ([[nn-llm-references#neal1996|Neal 1996]]; [[nn-llm-references#lee2018|Lee et al. 2018]]). In the language of field theory it is a free field with propagator $G$, and its correlation functions are given by Wick’s theorem. Writing $f_i=f(\bm x_i)$ and $G_{ij}=G(\bm x_i,\bm x_j)$, <span id="eq-7-3"></span>

$$
\left\langle f_1f_2f_3f_4\right\rangle=G_{12}G_{34}+G_{13}G_{24}+G_{14}G_{23},
 \qquad N\to\infty . \tag{7.3}
$$

For the perceptrons on the circle we can even write the action of this field. The slope of $G=1-2\left|\vartheta\right|/\pi$ jumps at $\vartheta=0$, so that $-\frac\pi4\,G''(\vartheta)=\delta(\vartheta)$, and this is the propagator of

$$
S[f]=\frac\pi8\int_0^\pi\left(\frac{\mathop{}\!\mathrm{d}f}{\mathop{}\!\mathrm{d}\vartheta}\right)^2\mathop{}\!\mathrm{d}\vartheta,
 \qquad f(\vartheta+\pi)=-f(\vartheta) .
$$

It is the free field without mass in one dimension, whose configurations are Brownian paths, as we saw in the figure. The condition on $f$ appears because all the signs change when the input is reversed.

<span id="sec-7-1-2"></span>

### 7.1.2 The first correction

At finite $N$ the field is not free. We are interested in the correction because a free field cannot adapt to the data, as we will see at the end of this subsection. There is a simple way to calculate it, which we will use again for attention. Fix the vectors $\bm w_a$ and average only over the $v_a$. With the $\bm w_a$ fixed, $f$ is a linear combination of Gaussian numbers, and therefore it is exactly Gaussian, for any $N$, with covariance <span id="eq-7-4"></span>

$$
\widehat G(\bm x,\bm x')=\frac1N\sum_{a=1}^N
 \phi(\bm w_a\cdot\bm x)\,\phi(\bm w_a\cdot\bm x') . \tag{7.4}
$$

This propagator depends on the $\bm w_a$ and fluctuates from one network to another around its mean $G$. Applying Wick’s theorem with $\widehat G$, and then averaging over the $\bm w_a$, we have

$$
\left\langle f_1f_2f_3f_4\right\rangle=\left\langle \widehat G_{12}\widehat G_{34}\right\rangle
 +\left\langle \widehat G_{13}\widehat G_{24}\right\rangle+\left\langle \widehat G_{14}\widehat G_{23}\right\rangle .
$$

Subtracting equation [[nn-llm-chapter-7-wide-networks#eq-7-3|(7.3)]] we obtain the connected four-point function, <span id="eq-7-5"></span>

$$
\left\langle f_1f_2f_3f_4\right\rangle_c=
 \operatorname{Cov}(\widehat G_{12},\widehat G_{34})
 +\operatorname{Cov}(\widehat G_{13},\widehat G_{24})
 +\operatorname{Cov}(\widehat G_{14},\widehat G_{23}) . \tag{7.5}
$$

That is, the field interacts because its propagator fluctuates. Since $\widehat G$ is an average over $N$ independent neurons, its covariances are $1/N$ times those of a single neuron, and the connected function is of order $1/N$.

When the four inputs are the same, the result is even simpler. Let $S=\widehat G(\bm x,\bm x)$ be the variance of $f$ for fixed $\bm w_a$. Then the fourth cumulant of $f$ is <span id="eq-7-6"></span>

$$
\kappa_4=\left\langle f^4\right\rangle-3\left\langle f^2\right\rangle^2=3\operatorname{Var}(S) . \tag{7.6}
$$

> [!example] Board calculation: the fourth cumulant at finite width
>
> Take $\left\lVert\bm x\right\rVert=1$, so that $g_a=\bm w_a\cdot\bm x$ is a Gaussian number with unit variance.
>
> *Linear response, $\phi(h)=h$.* Then $S=\frac1N\sum_ag_a^2$. Each $g_a^2$ has mean $1$ and variance $\left\langle g^4\right\rangle-1=2$, so $\operatorname{Var}(S)=2/N$ and
>
> $$
> \kappa_4=\frac6N .
> $$
>
> For $N=1$ we can verify it directly. The function is the product of two independent Gaussian numbers, $f=vg$, and $\left\langle f^4\right\rangle-3\left\langle f^2\right\rangle^2=3\times3-3=6$.
>
> *Rectified response, $\phi(h)=\max(0,h)$.* Half of the neurons do not respond, and $\left\langle \phi^2\right\rangle=\frac12$ and $\left\langle \phi^4\right\rangle=\frac32$. The variance of $\phi^2$ is $\frac32-\frac14=\frac54$, and $\kappa_4=\frac{15}{4N}$. Compared with the square of the two-point function, $G^2=\frac14$, the correction is $15/N$.

Note that the first network is linear in $\bm x$, and nevertheless it is not Gaussian at finite $N$. What matters is the dependence on the random parameters, and here the two layers of parameters are multiplied.

What does $\kappa_4$ tell us about learning? Suppose that we generate many random networks and keep only those whose answer to the input $\bm x$ is close to $y$. This is the simplest way of learning from one example. For fixed $\bm w_a$ the output is Gaussian with variance $S$, and the probability of keeping the network is proportional to $S^{-1/2}\mathrm{e}^{-y^2/(2S)}$. If $S$ were the same for all the networks, the example would not prefer any choice of the $\bm w_a$, and the hidden neurons would represent the input as before. But $S$ fluctuates around $G$. The logarithm of this factor has the derivative $(y^2-G)/(2G^2)$ at $S=G$, so that a large $y$ favors the networks with a large $S$, and to first order the mean value of $S$ in the networks that we kept is <span id="eq-7-7"></span>

$$
\left\langle S\right\rangle_y\simeq G+\operatorname{Var}(S)\,\frac{y^2-G}{2G^2}
 =G+\frac{\kappa_4}6\,\frac{y^2-G}{G^2} . \tag{7.7}
$$

That is, the propagator adapts to the data by an amount proportional to $\kappa_4$, and in a free field it does not adapt. For the linear response with $N=100$ and $y=2$ it goes from $1$ to $1.03$.

<span id="sec-7-1-3"></span>

### 7.1.3 Depth and width

When we add layers the calculation is more complicated, but there is a case that we can solve exactly, that of a deep network with a linear response. Let the first hidden layer be $\bm h^{(1)}=W^{(0)}\bm x$ with $\left\lVert\bm x\right\rVert=1$, and

$$
\bm h^{(\ell+1)}=\frac1{\sqrt N}W^{(\ell)}\bm h^{(\ell)},\qquad
 f=\frac1{\sqrt N}\,\bm v\cdot\bm h^{(L)} ,
$$

with $L$ hidden layers of width $N$ and independent Gaussian matrices. With all the matrices fixed, $f$ is Gaussian with variance $S=\left\lVert\bm h^{(L)}\right\rVert^2/N$. In each layer, given $\bm h^{(\ell)}$, the $N$ components of $\bm h^{(\ell+1)}$ are independent Gaussian numbers with variance $\left\lVert\bm h^{(\ell)}\right\rVert^2/N$, so the squared norm is multiplied by $\frac1N$ times a sum of $N$ squares of Gaussian numbers. Therefore $S$ is a product of $L$ independent factors, each of them with mean $1$ and second moment $1+\frac2N$, and <span id="eq-7-8"></span>

$$
\kappa_4=3\left[\left(1+\frac2N\right)^L-1\right]
 \simeq\frac{6L}{N}\qquad(L\ll N) . \tag{7.8}
$$

For $L=1$ this is the result of the board calculation. With more layers the fluctuations of the propagator accumulate, and the parameter that controls the expansion is the ratio $L/N$ between the depth and the width. If the width goes to infinity with a fixed number of layers, the field becomes free. But if the two grow together, with $L/N=c$, we obtain $\kappa_4\to3(\mathrm{e}^{2c}-1)$ and the field is never free, that is, the two limits do not commute. Roberts, Yaida and Hanin develop this expansion for networks with a nonlinear response, and find that the corrections are also controlled by the ratio between depth and width ([[nn-llm-references#roberts2022|Roberts et al. 2022]]).

<span id="sec-7-1-4"></span>

### 7.1.4 From the cumulant to the vertex

*(Further reading.)* In field theory we would describe these correlations with an action. Consider a single input and look for a distribution

$$
P(f)\propto\exp\left[-\frac{f^2}{2G_0}-\frac{g}{4!}f^4\right] ,
$$

with a small coupling $g$. Expanding to first order in $g$ and using the moments $\left\langle f^4\right\rangle_0=3G_0^2$, $\left\langle f^6\right\rangle_0=15G_0^3$ and $\left\langle f^8\right\rangle_0=105G_0^4$ of the Gaussian, we find

$$
\left\langle f^2\right\rangle=G_0-\frac g2G_0^3,\qquad
 \left\langle f^4\right\rangle=3G_0^2-4gG_0^4,\qquad
 \kappa_4=-gG_0^4 .
$$

That is, the cumulant is the vertex with four propagators attached to it, and to obtain the vertex we have to remove these external legs, $g=-\kappa_4/G_0^4$. With several inputs the two-point function is a matrix, and each leg is removed with $G^{-1}$. Note the sign. By equation [[nn-llm-chapter-7-wide-networks#eq-7-6|(7.6)]] the cumulant of our networks is positive, so the quartic coupling is negative, and the action truncated at this order is not bounded from below. The large values of $f$ are more probable than in a Gaussian, and the truncated action can only be used in perturbation theory, for $f$ of the order of $\sqrt{G_0}$.

The change of these couplings with the depth resembles a flow, and it is tempting to call it a renormalization group. To justify the name one has to say which degrees of freedom are integrated out when a layer is added, and which quantities are kept fixed. This is the subject of one of the seminars.

<span id="sec-7-2"></span>

## 7.2 What is the large $N$ of attention?

A transformer has many large numbers, such as the dimension $d$ of the representations, the dimension $d_k$ of each head, the number $n_h$ of heads, the number $L$ of layers and the length $T$ of the context. Which of them makes the output Gaussian at the beginning of training? To answer with the same method, consider one head, with fixed input vectors $\bm h_j$ and random matrices. One component of its output is

$$
o=\sum_{j=1}^TA_jv_j ,
$$

where $A_j$ are the weights and $v_j$ is the corresponding component of the value of position $j$. With the weights fixed, $o$ is a linear combination of Gaussian numbers, and therefore it is Gaussian. If the vectors $\bm h_j$ are orthonormal, the values of different positions are independent with unit variance, and the variance of $o$ is $S=\sum_jA_j^2$. The argument that led to equation [[nn-llm-chapter-7-wide-networks#eq-7-6|(7.6)]] gives again <span id="eq-7-9"></span>

$$
\kappa_4(o)=3\operatorname{Var}(S),\qquad S=\sum_{j=1}^TA_j^2 . \tag{7.9}
$$

The number $S$ tells us how concentrated the weights are. It is $1/T$ when they are uniform and $1$ when the head looks at a single position, so that $1/S$ is another measure of the number of positions that the head consults. The output of a head is not Gaussian if this number changes from one choice of the random matrices to another. Note that a head can change the place where it looks without changing $S$. If it always gives the weight $0.8$ to one of two positions and $0.2$ to the other, then $S=0.68$ in both cases, and the output is Gaussian even if the preferred position is random.

In the hidden layer $S$ was an average over $N$ neurons, and its fluctuations disappeared for large $N$. Does the same happen here when $d_k\to\infty$? The scores are

$$
s_j=\frac{\bm q\cdot\bm k_j}{\sqrt{d_k}} ,
$$

where the $d_k$ components of $\bm q$ and of each $\bm k_j$ are independent Gaussian numbers. This is a sum of $d_k$ random terms divided by $\sqrt{d_k}$, and by the central limit theorem it tends to a Gaussian number with unit variance, which is still a random number. The scores continue to fluctuate, and so do the weights and $S$. The factor $1/\sqrt{d_k}$, which we introduced in section [[nn-llm-chapter-3-transformer-block#sec-3-2-1|3.2.1]] to keep the scores of order one, is what keeps the fluctuations alive.

> [!example] Board calculation: the cumulant of one head
>
> Take a context with two positions, $o=aV_1+(1-a)V_2$, where $V_1$ and $V_2$ are independent Gaussian numbers with unit variance and the weight $a$ is random and independent of them. Then $S=a^2+(1-a)^2$.
>
> *A head that hesitates.* Suppose that half of the time the head gives the two positions the same weight, $a=\frac12$, and that the rest of the time it gives all its weight to the first, $a=1$. Then $S$ is $\frac12$ or $1$, its mean is $\frac34$ and its variance is $\frac1{16}$, so that
>
> $$
> \kappa_4=\frac3{16} .
> $$
>
> In each of the two situations the output is Gaussian, but a mixture of two Gaussian distributions with different widths is not.
>
> *The softmax.* With $u=s_1-s_2$ we have $a=1/(1+\mathrm{e}^{-u})$ and $S=\frac12\left[1+\tanh^2(u/2)\right]$, so that $\kappa_4=\frac34\operatorname{Var}[\tanh^2(u/2)]$. The two scores contain the same query. For a fixed $\bm q$ they are independent Gaussian numbers with variance $\left\lVert\bm q\right\rVert^2/d_k$, which tends to one when $d_k\to\infty$. In this limit $u$ is Gaussian with variance $2$, and calculating the averages numerically we find $\left\langle S\right\rangle\simeq0.637$ and $\kappa_4\simeq0.0487$. For finite $d_k$ we also have to average over $\bm q$, and the result is $0.054$ for $d_k=1$ and $0.051$ for $d_k=4$. The cumulant converges, and its limit is not zero.

This was found by Hron and collaborators, who also showed two ways to recover a Gaussian limit ([[nn-llm-references#hron2020|Hron et al. 2020]]). The first is to use many heads. With fixed input vectors the heads are independent, because they have independent matrices, and the sum $\frac1{\sqrt{n_h}}\sum_ro^{(r)}$ has the cumulant of one head divided by $n_h$. In other words, the variance of the sum is the average of $n_h$ independent copies of $S$, and its fluctuations disappear when $n_h$ is large. The second is to divide the scores by $d_k$ instead of $\sqrt{d_k}$. Then the scores go to zero when $d_k$ grows, all the weights become equal to $1/T$, and $S$ does not fluctuate. But this is a limit in which the head does not choose anything.

Therefore the number that plays the role of $N$ for attention is the number of heads. A single head, however large its dimension, is an interacting field, and the interaction comes from the fact that the head decides where to look. For the same reason it can adapt to the data even when $d_k\to\infty$. If we keep only the heads of the board calculation whose output is close to $2$, the mean value of $S$ goes from $0.637$ to $0.70$, that is, we select those that concentrate their weights. We can summarize the results in a table, in which the first three lines refer to a single layer acting on fixed inputs.

| What grows | Distribution of the output with random parameters |
|:---|:---|
| width $N$ of a hidden layer | Gaussian, with $\kappa_4\propto1/N$ |
| dimension $d_k$ of one head | not Gaussian, with $\kappa_4$ tending to a constant |
| number $n_h$ of heads | Gaussian, with $\kappa_4\propto1/n_h$ |
| depth $L$ at fixed width | moves away from a Gaussian, with $\kappa_4$ growing with $L/N$ |

> [!info] Status: exact
>
> Equations [[nn-llm-chapter-7-wide-networks#eq-7-5|(7.5)]], [[nn-llm-chapter-7-wide-networks#eq-7-6|(7.6)]] and [[nn-llm-chapter-7-wide-networks#eq-7-9|(7.9)]] are exact at any size, when the parameters of the last linear map are Gaussian and independent of what they multiply. In equation [[nn-llm-chapter-7-wide-networks#eq-7-9|(7.9)]] we also used that the values of different positions are independent and have unit variance. If their covariance is a matrix $C$, the variance of the output is $S=\bm A^{\mathsf T}C\bm A$, where $\bm A$ is the row of weights, and the rest does not change. The scaling with $1/N$ and $1/n_h$ also requires independent neurons or heads, with moments that are finite. All these results describe the network before training. After training the parameters are correlated with each other and with the data, and the argument cannot be repeated.

> [!question] Checkpoint 1: Which number should grow?
>
> We want the output of an attention layer to be closer to a Gaussian, and we can double either the dimension $d_k$ of each head or the number of heads. What happens to $\kappa_4$ in each case? And what happens if we double the number of heads but force all of them to use the same weights $A$? The answers are in Section [[nn-llm-chapter-7-wide-networks#sec-7-6|7.6]].

<span id="sec-7-3"></span>

## 7.3 How does the function learn?

We now let the parameters change. We have $P$ examples $(\bm x^\mu,y^\mu)$, in which the answer is a number, and train the network by gradient descent on the loss $\mathcal L=\frac12\sum_\mu[f(\bm x^\mu)-y^\mu]^2$. Up to a constant this is again $-\log p$, for a model in which the label is $f(\bm x^\mu)$ plus a Gaussian error of unit variance. If the steps have a small size $\eta$, we can treat $t=\eta n$ after $n$ steps as a continuous time, and $\dot\theta=-\nabla_\theta\mathcal L$. The equations for the parameters are complicated, but what interests us is the function, and by the chain rule its value at a given input changes as <span id="eq-7-10"></span>

$$
\dot f_t(\bm x)=\nabla_\theta f_t(\bm x)\cdot\dot\theta
 =-\sum_{\mu=1}^P\Theta_t(\bm x,\bm x^\mu)\left[f_t(\bm x^\mu)-y^\mu\right],
 \qquad
 \Theta_t(\bm x,\bm x')=\nabla_\theta f_t(\bm x)\cdot\nabla_\theta f_t(\bm x') . \tag{7.10}
$$

The function $\Theta_t$ is called the *neural tangent kernel*, or NTK ([[nn-llm-references#jacot2018|Jacot et al. 2018]]). It tells us how much the function changes at $\bm x$ when the parameters are moved to correct it at $\bm x'$. Equation [[nn-llm-chapter-7-wide-networks#eq-7-10|(7.10)]] is exact, and the difficulty is that the kernel depends on the parameters and changes during training.

Suppose for the moment that $\Theta$ is constant. Then the errors on the examples, $r^\mu=f(\bm x^\mu)-y^\mu$, obey a linear equation, and with the $P\times P$ matrix $\Theta_{\mu\nu}=\Theta(\bm x^\mu,\bm x^\nu)$ its solution is <span id="eq-7-11"></span>

$$
\bm r(t)=\mathrm{e}^{-\Theta t}\,\bm r(0) . \tag{7.11}
$$

The matrix is symmetric and its eigenvalues are not negative. Each eigenvector is a mode of the error that decays with its own rate, like a set of overdamped oscillators, and the modes with large eigenvalues are learned first. (This also requires the quadratic loss. The bracket in equation [[nn-llm-chapter-7-wide-networks#eq-7-10|(7.10)]] is the derivative of the loss with respect to $f$, and with the loss of chapter [[nn-llm-chapter-5-training-and-generation|5]] it would contain a softmax, which is not linear in the scores.) When $\Theta$ can be inverted, the integral of the errors over the whole training is $\int_0^\infty\bm r\,\mathop{}\!\mathrm{d}t=\Theta^{-1}\bm r(0)$, and from equation [[nn-llm-chapter-7-wide-networks#eq-7-10|(7.10)]] we also obtain the prediction for an input that is not among the examples, <span id="eq-7-12"></span>

$$
f_\infty(\bm x)=f_0(\bm x)+\sum_{\mu,\nu}\Theta(\bm x,\bm x^\mu)\,(\Theta^{-1})_{\mu\nu}\left[y^\nu-f_0(\bm x^\nu)\right] . \tag{7.12}
$$

This is a linear combination of the $P$ functions $\Theta(\bm x,\bm x^\mu)$, chosen to pass through the data.

When is the kernel constant? For the network [[nn-llm-chapter-7-wide-networks#eq-7-1|(7.1)]], with $h_a=\bm w_a\cdot\bm x$ and $h_a'=\bm w_a\cdot\bm x'$, the derivatives with respect to $v_a$ and $\bm w_a$ give <span id="eq-7-13"></span>

$$
\Theta(\bm x,\bm x')=\frac1N\sum_{a=1}^N\left[
 \phi(h_a)\phi(h_a')+v_a^2\,\phi'(h_a)\phi'(h_a')\;\bm x\cdot\bm x'\right] . \tag{7.13}
$$

Like $\widehat G$, this is an average over the neurons, and for large $N$ it is equal to its mean at the beginning of training. Later, each parameter appears in $f$ with a factor $1/\sqrt N$, and therefore its gradient is of this order. The function can change by an amount of order one, because $N$ neurons change together in the right direction. But each neuron changes very little, by an amount of order $1/\sqrt N$, and the kernel, which is an average of functions of these variables, also changes very little. Jacot, Gabriel and Hongler proved that in the limit of infinite width, under suitable hypotheses on the activation function and on the initial values, the kernel stays constant during training ([[nn-llm-references#jacot2018|Jacot et al. 2018]]). But why do the $N$ small changes add up in the function, and not in the kernel? With a linear response we can see it exactly.

> [!example] Worked example: The width freezes the kernel
>
> Take $\phi(h)=h$ and a single example, with $\left\lVert\bm x\right\rVert=1$ and label $y$. Then $f=\frac1{\sqrt N}\sum_av_ah_a$ and $\Theta=\frac1N\sum_a(v_a^2+h_a^2)$, and gradient descent gives
>
> $$
> \dot v_a=-\frac{(f-y)\,h_a}{\sqrt N},\qquad
>  \dot h_a=-\frac{(f-y)\,v_a}{\sqrt N} .
> $$
>
> Each neuron changes by an amount of order $1/\sqrt N$. In $\dot f$ it contributes $-(f-y)(v_a^2+h_a^2)/N$, which has the same sign for all the neurons, and the sum is of order one. In $\dot\Theta$ it contributes $-4(f-y)\,v_ah_a/N^{3/2}$, where $v_ah_a$ has a random sign. Since $\sum_av_ah_a=\sqrt N\,f$, this sum is only of order $1/N$, and
>
> $$
> \dot f=-\Theta\,(f-y),\qquad \dot\Theta=-\frac4N\,f\,(f-y) .
> $$
>
> Dividing the two equations we find $\Theta\,\mathop{}\!\mathrm{d}\Theta=\frac4Nf\,\mathop{}\!\mathrm{d}f$, so that $\Theta^2-\frac4Nf^2$ does not change during training. If we start from $f=0$, with the mean value $\Theta=2$, and the label is $y=2$, the kernel ends at $\sqrt{4+16/N}$. This is $4.47$, $2.37$, $2.04$ and $2.004$ for $N=1$, $10$, $100$ and $1000$, while the function travels the same distance in the four cases.

With a constant kernel the network is equivalent to its linear approximation in the parameters, <span id="eq-7-14"></span>

$$
f(\bm x;\theta)\simeq f(\bm x;\theta_0)
 +\nabla_\theta f(\bm x;\theta_0)\cdot(\theta-\theta_0) , \tag{7.14}
$$

which is linear in $\theta$ but not in $\bm x$. Note the price of this simplicity. The functions that appear in it, such as the responses $\phi(\bm w_a\cdot\bm x)$ of the hidden neurons, are those that the network had by chance at the beginning, and training only changes how they are combined. In this regime, called *lazy* ([[nn-llm-references#chizat2019|Chizat et al. 2019]]), the network learns the data without changing what its neurons represent, as in the free field of section [[nn-llm-chapter-7-wide-networks#sec-7-1|7.1]], and a network that builds useful representations has to leave it. Note also that $\Theta$ and $G$ are different objects. The two-point function $G$ tells us how the function is distributed before training, and $\Theta$ tells us how it moves when the network learns. They coincide only if we train the last layer alone, when the second term in equation [[nn-llm-chapter-7-wide-networks#eq-7-13|(7.13)]] is absent.

> [!example] Worked example: Two inputs and a layer of perceptrons
>
> In the network of perceptrons of section [[nn-llm-chapter-7-wide-networks#sec-7-1|7.1]] we train only the $v_a$, starting from zero. The kernel does not contain them, so that it is exactly constant, and for large $N$ it is $\Theta=G=1-2\vartheta/\pi$. For two examples at an angle $\vartheta_0$ the matrix is $\left(\begin{smallmatrix}1&c\\c&1\end{smallmatrix}\right)$, with $c=1-2\vartheta_0/\pi$. The sum of the two errors decays with the rate $1+c$, and their difference with the rate $1-c=2\vartheta_0/\pi$. For $\vartheta_0=60^\circ$ these are $\frac43$ and $\frac23$. That is, the network first learns what the two labels have in common, and if the inputs are almost parallel it takes a long time to learn to distinguish them.
>
> What does it predict for an input between the two, in the same plane, at an angle $\vartheta$ from the first? By equation [[nn-llm-chapter-7-wide-networks#eq-7-12|(7.12)]] the answer is a combination of $1-2\vartheta/\pi$ and $1-2(\vartheta_0-\vartheta)/\pi$, which are linear in $\vartheta$, and it has to pass through the two labels. Therefore
>
> $$
> f_\infty=y^1+(y^2-y^1)\,\frac{\vartheta}{\vartheta_0} .
> $$
>
> The data fixed the two ends, and the architecture decided that between them the function is a straight line in the angle.

> [!example] Worked example: A kernel that changes and one that almost does not
>
> The kernel of a narrow network can also be almost constant. Take the smallest network with two layers, $f=\theta_1\theta_2$, with one example of label $y$. This is the case $N=1$ of the linear network, with $\Theta=\theta_1^2+\theta_2^2$. If we start from $\theta_1=\theta_2>0$ the two remain equal, $\Theta=2f$, and the exact equation is $\dot f=-2f(f-y)$. For $y>0$ its solution is
>
> $$
> f(t)=\frac{y}{1-r\,\mathrm{e}^{-2yt}},\qquad r=\frac{f_0-y}{f_0} ,
> $$
>
> while with the kernel fixed at its initial value we would have $f(t)=y+(f_0-y)\mathrm{e}^{-2f_0t}$. During training the kernel goes from $2f_0$ to $2y$. For $f_0=10$ and $y=10.1$ it changes by $1\%$, and the two solutions never differ by more than $0.2\%$ of the distance that $f$ has to travel. For $f_0=1$ and $y=2$ the kernel doubles, and the difference reaches $13\%$. The kernel is almost constant when the function only needs a small correction.

> [!info] Status: controlled approximation
>
> Equation [[nn-llm-chapter-7-wide-networks#eq-7-10|(7.10)]] is exact for gradient flow with the quadratic loss. Equations [[nn-llm-chapter-7-wide-networks#eq-7-11|(7.11)]] and [[nn-llm-chapter-7-wide-networks#eq-7-12|(7.12)]] are exact for a constant kernel, and for a real network they are an approximation controlled by how much the kernel changes. The networks used in practice have finite width and a large depth, and in many of them the representations do change during training. How to go beyond this regime is discussed in ([[nn-llm-references#bahri2020|Bahri et al. 2020]]; [[nn-llm-references#roberts2022|Roberts et al. 2022]]).

<span id="sec-7-4"></span>

## 7.4 Why can the error grow when we have more data?

We know which function a wide network learns, and we can now ask how good it is for new inputs. With a constant kernel the network is linear in the parameters, as in equation [[nn-llm-chapter-7-wide-networks#eq-7-14|(7.14)]], and to train it is to solve a linear regression with many variables. We study the simplest problem of this type, in which everything can be calculated. The model is $f(\bm x)=\bm w\cdot\bm x$, and from now on $N$ is the number of its parameters, the components of $\bm w$. The derivative of $f$ with respect to them is the input itself, so that the kernel $\Theta(\bm x,\bm x')=\bm x\cdot\bm x'$ is exactly constant. The inputs are vectors $\bm x^\mu\in\mathbb R^N$ whose components are independent Gaussian numbers with unit variance, and the labels come from a linear function with noise, <span id="eq-7-15"></span>

$$
y^\mu=\bm w_*\cdot\bm x^\mu+\sigma\epsilon^\mu,\qquad
 \epsilon^\mu\sim\mathcal N(0,1) . \tag{7.15}
$$

We have $P$ examples and $N$ parameters, and the ratio $\alpha=P/N$ is the same as in chapter [[nn-llm-chapter-6-capacity-and-replicas|6]]. With the inputs in the rows of a matrix $X\in\mathbb R^{P\times N}$ we have $\bm y=X\bm w_*+\sigma\bm\epsilon$. We use gradient descent on the loss $\frac12\left\lVert X\bm w-\bm y\right\rVert^2$, starting from $\bm w=0$, and call $\widehat{\bm w}$ the vector at which it arrives. For $P\leq N$ the model can pass exactly through the data, $X\widehat{\bm w}=\bm y$, and we say that it *interpolates* them. For $P>N$ there are more equations than unknowns, and $\widehat{\bm w}$ is the solution of least squares. The point where one case changes into the other, here $P=N$, is called the *interpolation threshold*. The mean squared error of $\widehat{\bm w}$ on a new input is

$$
R=\mathbb E_{\bm x}\left(\widehat{\bm w}\cdot\bm x-\bm w_*\cdot\bm x\right)^2
 =\left\lVert\widehat{\bm w}-\bm w_*\right\rVert^2 ,
$$

where we compare the prediction with the linear function itself, without the noise of a new label.

> [!example] Board calculation: what the data show and what they amplify
>
> We decompose the matrix of the data as $X=\sum_ks_k\,\bm u_k\bm v_k^{\mathsf T}$, where the $\bm u_k$ are orthonormal vectors in $\mathbb R^P$, the $\bm v_k$ are orthonormal vectors in $\mathbb R^N$, and the singular values $s_k>0$ are $\min(P,N)$ in number. Apart from a constant, which is the part of $\bm y$ that no $\bm w$ can reproduce, the loss is a sum over these modes, $\frac12\sum_k[s_k(\bm v_k\cdot\bm w)-\bm u_k\cdot\bm y]^2$. Starting from zero, each of them evolves by itself, <span id="eq-7-16"></span>
>
> $$
> \bm v_k\cdot\bm w(t)=\left(1-\mathrm{e}^{-s_k^2t}\right)\frac{\bm u_k\cdot\bm y}{s_k}, \tag{7.16}
> $$
>
> and at the end, since $\bm y=X\bm w_*+\sigma\bm\epsilon$,
>
> $$
> \bm v_k\cdot\widehat{\bm w}=\bm v_k\cdot\bm w_*+\sigma\,\frac{\bm u_k\cdot\bm\epsilon}{s_k} .
> $$
>
> In the directions orthogonal to all the $\bm v_k$ the data say nothing, and $\widehat{\bm w}$ remains without a component. (For $P<N$ this is the solution of $X\bm w=\bm y$ with the smallest norm, because the others have a component in these directions.) Averaging over the noise, <span id="eq-7-17"></span>
>
> $$
> R=\left\lVert\bm w_*^\perp\right\rVert^2+\sigma^2\sum_k\frac1{s_k^2} , \tag{7.17}
> $$
>
> where $\bm w_*^\perp$ is the part of $\bm w_*$ in these directions.

The first term is what the data did not show, and the second is the noise. In a direction in which the examples vary little $s_k$ is small, and the noise is divided by a small number. To see how the error depends on the number of examples, we now average the two terms over the inputs.

> [!example] Board calculation: the average over the examples
>
> *The first term.* For $P<N$ the examples generate a space of dimension $P$ with a random orientation. Since the $N$ directions are equivalent, on average it contains a fraction $P/N$ of the squared length of any vector. The mean value of $\left\lVert\bm w_*^\perp\right\rVert^2$ is then $\left\lVert\bm w_*\right\rVert^2(1-P/N)$, and for $P\geq N$ this term vanishes.
>
> *The second term.* For $P\geq N$ the sum in equation [[nn-llm-chapter-7-wide-networks#eq-7-17|(7.17)]] is the trace of $(X^{\mathsf T}X)^{-1}$. To find its first diagonal element, let $\bm g$ be the first column of $X(X^{\mathsf T}X)^{-1}$. It is a combination of the columns of $X$, and $\left\lVert\bm g\right\rVert^2$ is the element that we want. Since $X^{\mathsf T}\bm g$ is the first column of the identity, $\bm g$ has scalar product one with the first column of $X$ and zero with the others, like a vector of the reciprocal lattice of a crystal. It has then the direction of the part $\bm c_\perp$ of the first column that is orthogonal to all the others, and its length is $1/\left\lVert\bm c_\perp\right\rVert$. A column has $P$ random components, and $n=P-N+1$ of them are orthogonal to the other $N-1$ columns, so that $r^2=\left\lVert\bm c_\perp\right\rVert^2$ is a sum of $n$ squares of Gaussian numbers. Integrating by parts,
>
> $$
> \int_0^\infty r^{n-1}\mathrm{e}^{-r^2/2}\,\mathop{}\!\mathrm{d}r
>  =(n-2)\int_0^\infty r^{n-3}\mathrm{e}^{-r^2/2}\,\mathop{}\!\mathrm{d}r ,
> $$
>
> and therefore the mean of $1/r^2$ is $1/(n-2)$ for $n>2$. Adding the $N$ elements of the diagonal,
>
> $$
> \mathbb E\sum_k\frac1{s_k^2}=\frac{N}{P-N-1}\quad(P\geq N+2),\qquad
>  \mathbb E\sum_k\frac1{s_k^2}=\frac{P}{N-P-1}\quad(P\leq N-2),
> $$
>
> where the second result is the first with rows and columns exchanged.

When $N$ and $P$ go to infinity with $\alpha$ fixed the two results become ([[nn-llm-references#hastie2022|Hastie et al. 2022]]) <span id="eq-7-18"></span>

$$
R(\alpha)=
 \begin{cases}
 \left\lVert\bm w_*\right\rVert^2(1-\alpha)+\dfrac{\sigma^2\alpha}{1-\alpha},
   &\alpha<1,\\[3mm]
 \dfrac{\sigma^2}{\alpha-1},&\alpha>1 ,
 \end{cases} \tag{7.18}
$$

which is shown in figure [[nn-llm-chapter-7-wide-networks#fig-7-2|7.2]]. For $\alpha>1$ there are more equations than unknowns, and the error comes only from the noise and decreases as we add examples. For $\alpha<1$ there are two effects. Each new example shows one more direction of $\bm w_*$, and the first term decreases. But the network has to pass exactly through data that contain noise, and the second term increases. At $\alpha=1$ the equations are just enough to determine the parameters, there is always some direction that the examples measure very poorly, and the noise in this direction destroys the prediction. This is why, close to this point, more data can make the prediction worse.

<span id="fig-7-2"></span>![[nn-llm-fig-7-2.svg|Figure 7.2]]

**Figure 7.2.** The error [[nn-llm-chapter-7-wide-networks#eq-7-18|(7.18)]] for $\left\lVert\bm w_*\right\rVert=1$ and $\sigma=0.3$. The dashed line marks the interpolation threshold $\alpha=1$, where the two branches diverge. The point is the minimum of the branch $\alpha<1$, at $\alpha_*=0.7$.

The compromise between the two effects gives a minimum for $\alpha<1$. Differentiating, we find $\sigma^2/(1-\alpha)^2=\left\lVert\bm w_*\right\rVert^2$, that is, <span id="eq-7-19"></span>

$$
\alpha_*=1-\frac{\sigma}{\left\lVert\bm w_*\right\rVert},
 \qquad
 R(\alpha_*)=2\sigma\left\lVert\bm w_*\right\rVert-\sigma^2 , \tag{7.19}
$$

which exists for $0<\sigma<\left\lVert\bm w_*\right\rVert$. Without noise there is nothing to amplify, and the error vanishes for all $\alpha\geq1$, as you will see in exercise [[nn-llm-chapter-7-wide-networks#ex-7-4|7.4]].

<span id="sec-7-4-1"></span>

### 7.4.1 The spectrum of the data

We can see the origin of the divergence in the eigenvalues $\lambda_k=s_k^2/N$ of the matrix $X^{\mathsf T}X/N$. When $N$ and $P$ are large their distribution tends to a fixed law, found by Marchenko and Pastur ([[nn-llm-references#marchenko1967|Marčenko and Pastur 1967]]). For $\alpha\geq1$, <span id="eq-7-20"></span>

$$
\rho(\lambda)=\frac{\sqrt{(\lambda_+-\lambda)(\lambda-\lambda_-)}}{2\pi\lambda},
 \qquad
 \lambda_\pm=\left(\sqrt\alpha\pm1\right)^2 , \tag{7.20}
$$

and for $\alpha<1$ a fraction $1-\alpha$ of the eigenvalues is zero and the others follow the same expression. As we see in figure [[nn-llm-chapter-7-wide-networks#fig-7-3|7.3]], the eigenvalues are separated from zero by the gap $\lambda_-=(\sqrt\alpha-1)^2$. When $\alpha\to1$ the gap closes and there are eigenvalues as small as we want, each one amplifying the noise by $1/\lambda_k$.

<span id="fig-7-3"></span>![[nn-llm-fig-7-3.svg|Figure 7.3]]

**Figure 7.3.** Distribution of the eigenvalues of $X^{\mathsf T}X/N$ for a large Gaussian matrix. For $\alpha=3$ the smallest eigenvalue is close to $0.54$. For $\alpha=1.2$ many eigenvalues are very small, and the detail shows that the distribution begins at $0.009$, with a maximum close to $0.018$.

*(Further reading.)* The law can be derived with an argument of the cavity type, in which we isolate one column of $X$ and study its interaction with the others. Let

$$
m(z)=\frac1N\left\langle \operatorname{Tr}\left(\frac{X^{\mathsf T}X}N-z\right)^{-1}\right\rangle ,
$$

whose imaginary part close to the real axis gives the density, $\rho(\lambda)=\frac1\pi\operatorname{Im}m(\lambda+\mathrm{i}0)$. By symmetry all the diagonal elements of the inverse have the same mean. Eliminating all the columns except the first, $\bm c\in\mathbb R^P$, and calling $Y$ the matrix of the other columns, the first element is

$$
\left[-z+\frac1N\,\bm c^{\mathsf T}\left(I-Y\Bigl(Y^{\mathsf T}Y-Nz\Bigr)^{-1}Y^{\mathsf T}\right)\bm c\right]^{-1}
 =\left[-z-\frac zN\,\bm c^{\mathsf T}\left(\frac{YY^{\mathsf T}}N-z\right)^{-1}\bm c\right]^{-1} .
$$

The column $\bm c$ is independent of $Y$, and for large $N$ the quadratic form is equal to the trace of the matrix. The matrices $YY^{\mathsf T}$ and $Y^{\mathsf T}Y$ have the same eigenvalues different from zero, and their dimensions are $P$ and $N-1$. The numbers of zeros then differ by $P-N+1$, which is negative when there are fewer inputs than parameters, and each zero contributes $-1/z$ to the trace. For large $N$ this gives $\frac1N\operatorname{Tr}(YY^{\mathsf T}/N-z)^{-1}=m(z)-(\alpha-1)/z$, and therefore <span id="eq-7-21"></span>

$$
m=\frac1{-z-zm+\alpha-1}
 \qquad\Longrightarrow\qquad
 zm^2+(z+1-\alpha)m+1=0 . \tag{7.21}
$$

The solution has an imaginary part when the discriminant $(z+1-\alpha)^2-4z$ is negative, which gives the interval between $\lambda_-$ and $\lambda_+$ and the density [[nn-llm-chapter-7-wide-networks#eq-7-20|(7.20)]]. From the same equation we can recover the result of the board, since the factor that multiplies $\sigma^2$ in equation [[nn-llm-chapter-7-wide-networks#eq-7-18|(7.18)]] is $\frac1N\sum_k1/\lambda_k$, with the sum over the eigenvalues that are not zero. For $\alpha>1$ there are no zeros, this is $m(0)$, and with $z=0$ the equation gives $m(0)=1/(\alpha-1)$. For $\alpha<1$ we have to be more careful. The directions that the data do not show have $\lambda=0$, and they appear in $m(z)$ as a term $-(1-\alpha)/z$, which diverges. But no noise enters through these directions, and we have to separate them. If we write $m(z)=-(1-\alpha)/z+\widetilde m(z)$ and substitute it in the equation, the divergent terms cancel and $\widetilde m(0)=\alpha/(1-\alpha)$, which is the factor of the other branch. At $\alpha=1$ the mean of $1/\lambda$ is infinite.

The same modes tell us what to do about the noise. If gradient descent is stopped at time $t$, by equation [[nn-llm-chapter-7-wide-networks#eq-7-16|(7.16)]] the component of the solution in the direction $\bm v_k$ is multiplied by $1-\mathrm{e}^{-s_k^2t}$, and the contribution of the noise becomes $\sigma^2(1-\mathrm{e}^{-s_k^2t})^2/s_k^2$. For small $s_k$ this is close to $\sigma^2s_k^2t^2$, which is small. The directions that the data measure poorly are the last to be learned, and if we stop earlier we do not learn the noise that they contain. A penalty proportional to $\left\lVert\bm w\right\rVert^2$ in the loss has a similar effect, and in both cases the peak disappears.

We have plotted the error against the number of examples for each parameter. In the literature on neural networks it is more common to fix the data and increase the size of the model, which corresponds to moving to the left in figure [[nn-llm-chapter-7-wide-networks#fig-7-2|7.2]]. Belkin, Hsu, Ma and Mandal observed the peak at the interpolation threshold in several types of models, followed by a second decrease of the error when the size continues to grow, and called it *double descent* ([[nn-llm-references#belkin2019|Belkin et al. 2019]]). In our problem the model always has the right form. When it can be too simple for the data there is also a first descent, as in the calculation of Mei and Montanari with random features ([[nn-llm-references#mei2022|Mei and Montanari 2022]]). Advani, Saxe and Sompolinsky studied the same spectrum during training ([[nn-llm-references#advani2020|Advani et al. 2020]]).

> [!info] Status: thermodynamic-limit statement
>
> Equation [[nn-llm-chapter-7-wide-networks#eq-7-18|(7.18)]] holds for $N,P\to\infty$ with fixed $\alpha\neq1$, Gaussian inputs with independent components, a fixed $\bm w_*$, and the solution of smallest norm. At finite size we have the exact averages of the board calculation. Note that a finite size does not remove the divergence. With noise, the error of each sample is finite, but its average over the samples is infinite when $|P-N|\leq1$ ([[nn-llm-references#belkin2020|Belkin et al. 2020]]). For $P=N=1$, for instance, the error is $\sigma^2\epsilon^2/x^2$, and the mean of $1/x^2$ for a Gaussian variable is infinite. The samples with a very small $x$ are rare, but they dominate the average.

> [!question] Checkpoint 2: Two thresholds on the same axis
>
> In Section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-2|6.2]] the threshold for random labels was $\alpha_c=2$, and here it is $\alpha=1$. Both problems have $P$ conditions on $N$ parameters and Gaussian inputs. What is different in the conditions?

We began with a network that knows nothing, and followed it until it learned from data. With random parameters it is a random field whose propagator fluctuates. These fluctuations are its interaction, and they allow it to adapt to the data. They decrease with the width of a hidden layer and with the number of heads, accumulate with the depth, and survive in a single head of any dimension. During training the function obeys an exact equation, and for very wide networks its kernel is constant and the problem is linear. In a linear problem the error has a simple origin, since the directions that the data do not show are not learned, and those that they show poorly amplify the noise. In the next chapter we reverse the roles, and use networks to study physical systems.

<span id="sec-7-5"></span>

## 7.5 Exercises

> [!todo] <span id="ex-7-1"></span>Exercise 7.1 (Core)
>
> For one head that consults two positions, $o=aV_1+(1-a)V_2$, suppose that the weight $a$ is uniformly distributed between $0$ and $1$ and independent of the Gaussian values. Calculate $\left\langle o^2\right\rangle$ and $\kappa_4$. Consider then $\frac1{\sqrt{n_h}}\sum_ro^{(r)}$ for $n_h$ heads with independent values. What is $\kappa_4$ if the weights of the heads are also independent? And if all the heads use the same $a$?

> [!todo] <span id="ex-7-2"></span>Exercise 7.2 (Core)
>
> Consider a network with one hidden neuron, $f=v\tanh(wx+b)+c$. Calculate the kernel $\Theta(x,x')$ for $\theta=(v,w,b,c)$. Show that it does not change during training if $\tanh$ is replaced by the identity and $v$ is kept fixed. Which terms make it change when $v$ is also trained, and which when the response is $\tanh$?

> [!todo] <span id="ex-7-3"></span>Exercise 7.3 (Core)
>
> Derive Equation [[nn-llm-chapter-7-wide-networks#eq-7-19|(7.19)]] from Equation [[nn-llm-chapter-7-wide-networks#eq-7-18|(7.18)]], and compare $R(\alpha_*)$ with the error of the prediction $\widehat{\bm w}=0$. What happens for $\sigma\geq\left\lVert\bm w_*\right\rVert$?

> [!todo] <span id="ex-7-4"></span>Exercise 7.4 (Optional challenge)
>
> Remove the noise from the regression, $\sigma=0$. Find $R$ for $P<N$ and for $P\geq N$ at finite size. What happens at $P=N$? Explain why the small singular values, which are still there, do no harm. Suppose now that the labels are exact but are recorded with a finite number of digits. Is the case $P=N$ safe?

<span id="sec-7-6"></span>

## 7.6 Answers and calculation checks

**Checkpoint 1.** Doubling $d_k$ changes $\kappa_4$ very little, because it already tends to a constant. Doubling the number of independent heads divides it by two. If all the heads use the same weights, $S$ is the same for all of them, the average over the heads does not reduce its fluctuations, and $\kappa_4$ does not change.

**Checkpoint 2.** In the classification problem each condition is an inequality. It only asks on which side of a hyperplane the input is, and it eliminates a region of the space of the parameters without reducing its dimension. In the regression each condition is an equation and reduces the dimension by one, so that $N$ of them are enough to leave a single solution.

**Exercise [[nn-llm-chapter-7-wide-networks#ex-7-1|7.1]].** With $b=a-\frac12$, $S=\frac12+2b^2$. Since $\left\langle b^2\right\rangle=\frac1{12}$ and $\left\langle b^4\right\rangle=\frac1{80}$, we have $\left\langle o^2\right\rangle=\left\langle S\right\rangle=\frac23$, $\operatorname{Var}(S)=4\left(\frac1{80}-\frac1{144}\right)=\frac1{45}$ and $\kappa_4=\frac1{15}$. For independent heads $\kappa_4=\frac1{15n_h}$. If all of them use the same $a$, the sum has variance $S$ for each value of $a$, and $\kappa_4=\frac1{15}$ for any $n_h$.

**Exercise [[nn-llm-chapter-7-wide-networks#ex-7-2|7.2]].** With $a=\tanh(wx+b)$ and $a'=\tanh(wx'+b)$, the gradient is $\nabla_\theta f=(a,\;v(1-a^2)x,\;v(1-a^2),\;1)$, and

$$
\Theta(x,x')=aa'+v^2(1-a^2)(1-a'^2)(xx'+1)+1 .
$$

If the response is the identity and $v$ is fixed, the first component is absent and $1-a^2$ is replaced by $1$, so $\Theta=v^2(xx'+1)+1$, which does not depend on $w$, $b$ and $c$. If $v$ is trained, the term $(wx+b)(wx'+b)$ is also present and $v^2$ changes. With the response $\tanh$, the activations and their slopes change with the parameters.

**Exercise [[nn-llm-chapter-7-wide-networks#ex-7-3|7.3]].** For $\alpha<1$, $\mathop{}\!\mathrm{d} R/\mathop{}\!\mathrm{d}\alpha=-\left\lVert\bm w_*\right\rVert^2+\sigma^2/(1-\alpha)^2$, which vanishes for $1-\alpha=\sigma/\left\lVert\bm w_*\right\rVert$. Then $R(\alpha_*)=2\sigma\left\lVert\bm w_*\right\rVert-\sigma^2$. The error of $\widehat{\bm w}=0$ is $\left\lVert\bm w_*\right\rVert^2$, and the difference $\left\lVert\bm w_*\right\rVert^2-R(\alpha_*)=(\left\lVert\bm w_*\right\rVert-\sigma)^2$ is positive. For $\sigma\geq\left\lVert\bm w_*\right\rVert$ the derivative is positive in the whole interval, and in this branch the best choice is not to use the data.

**Exercise [[nn-llm-chapter-7-wide-networks#ex-7-4|7.4]].** From [[nn-llm-chapter-7-wide-networks#eq-7-17|(7.17)]], for a given set of inputs $R=\left\lVert\bm w_*^\perp\right\rVert^2$, which is the part of $\bm w_*$ that they do not show. Its mean value is $\left\lVert\bm w_*\right\rVert^2(1-P/N)$ for $P<N$, and $R=0$ for $P\geq N$. At $P=N$ the matrix $X$ is invertible with probability one and the solution is exact. The small singular values divide the error of the labels in their directions, and this error is zero. If the labels are rounded, the rounding acts as a small noise, and for $P=N$ it is amplified by $1/s_k$, so that the result can be bad even if each label is almost exact.

[[nn-llm-chapter-6-capacity-and-replicas|← Chapter 6]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-8-spins-and-free-energy|Chapter 8 →]]
