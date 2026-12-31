---
title: "2. Learning, memory and the attention rule"
type: course-note
course: nn-llm-syllabus
aliases:
  - courses/neural-networks-llms-course/notes/week-05-hopfield-and-capacity
  - courses/neural-networks-llms-course/notes/week-06-attention-from-an-energy
modified: 2026-12-31
---

[[nn-llm-chapter-1-prediction-and-loss|← Chapter 1]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-3-transformer-block|Chapter 3 →]]

> [!abstract] Lectures 3 and 4
>
> A neuron as an adjustable field; recovering a pattern with fixed couplings; from the energy of a memory to the attention rule; when the output of attention is a gradient.

> [!note] Study tracks for Lectures 3 and 4
>
> *At the board:* Lecture 3 covers section [[nn-llm-chapter-2-memory-and-attention#sec-2-1|2.1]], with one neuron and the gradient of a network with two layers, and section [[nn-llm-chapter-2-memory-and-attention#sec-2-2|2.2]], up to the proof that the energy decreases (section [[nn-llm-chapter-2-memory-and-attention#sec-2-2-1|2.2.1]]). Lecture 4 begins with the interference between patterns, at the end of section [[nn-llm-chapter-2-memory-and-attention#sec-2-2-1|2.2.1]], and with the motivation of section [[nn-llm-chapter-2-memory-and-attention#sec-2-3|2.3]]. It then covers section [[nn-llm-chapter-2-memory-and-attention#sec-2-4|2.4]], where we derive the attention rule, and section [[nn-llm-chapter-2-memory-and-attention#sec-2-5|2.5]], with queries, keys and values and the test of the Jacobian.\
> *Further reading in this chapter:* the resource note of section [[nn-llm-chapter-2-memory-and-attention#sec-2-3|2.3]], and the exercises on memories with different norms (exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-4|2.4]]), on two memories at an arbitrary angle (exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-7|2.7]]) and on asymmetric couplings (exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-6|2.6]]). The number of patterns that a memory can store is calculated in chapter [[nn-llm-chapter-6-capacity-and-replicas|6]].\
> *Optional browser demonstrations:* Experiments 3 and 4 of the [page of demonstrations](https://msguima.github.io/redes-neurais-llms/) show the recovery of a pattern of four spins and the energy of two opposite memories.

> [!abstract] What you should be able to do
>
> - Explain what a neuron calculates, and use the chain rule to derive a learning step in a network with two layers.
>
> - Distinguish the fitting of parameters to data from the evolution of a state with fixed couplings.
>
> - Prove that the Hopfield energy decreases, and say where each hypothesis is used.
>
> - Derive the attention rule from the energy of a set of memories, and prove that each step decreases this energy.
>
> - Use the Jacobian to decide whether an attention field is a gradient, and say what this result does not tell us about a transformer.

In chapter [[nn-llm-chapter-1-prediction-and-loss|1]] we saw that a model converts the context into scores, and the scores into probabilities. But in our example the vectors and the weight $w$ were chosen by hand, and we cannot prepare a table with the scores of every possible context, since already for pairs of tokens, with $V=32{,}000$, this table would have more than a billion entries. In this chapter we study the two ideas from which the solution is built. The first is a function with adjustable parameters, made of simple units called neurons, which takes the place of the table. The second is a memory, that is, a system that receives an incomplete pattern and evolves until it finds the complete one. Hopfield showed that a system of spins can do this, and when the spins are replaced by continuous vectors, the rule that updates the state turns out to be the average with exponential weights that we used in our first prediction. By the end of the chapter we will know where the number $w\simeq0.33$ comes from.

<span id="sec-2-1"></span>

## 2.1 A neuron as an adjustable field

In the first prediction the context $AB$ acted on the next letter through a single number, the field $w-1$. In general this field depends on many quantities that describe the context, which we collect in a vector $\bm x=(x_1,\ldots,x_N)$, called the input, and the simplest possibility is a linear dependence, <span id="eq-2-1"></span>

$$
h=\bm w\cdot\bm x+b,\qquad y=\phi(h), \tag{2.1}
$$

where the *weight* $w_i$ tells us how much the component $x_i$ contributes to the field, the *bias* $b$ is the field that remains when the input vanishes, and the function $\phi$, called the *activation function*, gives the response $y$ to the field. This unit is called an artificial *neuron*, after the models of the nervous system in which a cell adds the signals that it receives from other cells and responds when the sum is large enough.

Suppose first that the response is just a sign, $\phi(h)=\operatorname{sgn}h$. The neuron then divides the space of the inputs into two regions, separated by the hyperplane $\bm w\cdot\bm x+b=0$. The vector $\bm w$ is perpendicular to this hyperplane, and the bias displaces it. For instance, with two inputs, $\bm w=(1,-1)$ and $b=0$, the point $(2,1)$ gives $h=1$ and is classified as positive, while $(1,2)$ gives $h=-1$ and is classified as negative, as in figure [[nn-llm-chapter-2-memory-and-attention#fig-2-1|2.1]]. This neuron is known as the *perceptron*, and in chapter [[nn-llm-chapter-6-capacity-and-replicas|6]] we will calculate how many points it can classify correctly.

<span id="fig-2-1"></span>![[nn-llm-fig-2-1.svg|Figure 2.1]]

**Figure 2.1.** The perceptron with $h=x_1-x_2$. The line $h=0$ separates the two classes. A change of the weights rotates the line, and a change of the bias displaces it.

<span id="sec-2-1-1"></span>

### 2.1.1 A smooth response and one learning step

With a sign it is difficult to find good weights, because a small change of the weights in general does not change the answer, and we do not know if we are going in the right direction. But we already know a smooth response to a field, that of the spin in section [[nn-llm-chapter-1-prediction-and-loss#sec-1-2|1.2]]. We take the two labels $\sigma=\pm1$ with the probabilities of a spin in the field $h$, <span id="eq-2-2"></span>

$$
p_{\bm w,b}(\sigma\mid\bm x)
=\frac{\mathrm{e}^{\sigma h}}{2\cosh h},\qquad
\ell(\bm w,b;\bm x,\sigma)=\log(2\cosh h)-\sigma h , \tag{2.2}
$$

where $\ell$ is the loss of one observed label. The predicted mean of the label is $\tanh h$, and the only difference from the calculation of chapter [[nn-llm-chapter-1-prediction-and-loss|1]] is that the field is now a function of the input, with $N+1$ parameters. By the chain rule, <span id="eq-2-3"></span>

$$
\frac{\partial\ell}{\partial w_i}
=(\tanh h-\sigma)x_i,\qquad
\frac{\partial\ell}{\partial b}=\tanh h-\sigma . \tag{2.3}
$$

That is, we find again the predicted mean minus the observed one, now multiplied by the input on which each weight acts. With many examples these derivatives are averaged over all of them, and in practice the average at each step is taken over a few examples chosen at random, which gives an estimate of the complete average.

> [!example] Worked example: One step with one example
>
> Start with $\bm w=(0,0)$ and $b=0$, and present the input $\bm x=(1,-1)$ with the label $\sigma=+1$. The field is zero and the two labels have probability $1/2$. The derivatives are $\nabla_{\bm w}\ell=(-1,1)$ and $\partial_b\ell=-1$. A step of gradient descent with $\eta=0.1$ gives $\bm w=(0.1,-0.1)$ and $b=0.1$. The field for this input is now $h=0.3$, and the probability of the correct label rises to $1/(1+\mathrm{e}^{-0.6})\simeq0.6457$.
>
> Note that the same step also changes the answer for the other inputs, such as $(1,1)$, which now feels the field $h=0.1$ although we did not say anything about it. This is how a network generalizes, for better or for worse.

A single neuron has an important limitation. Suppose that the inputs are two spins, $x_1,x_2=\pm1$, and that the label is their product, $\sigma=x_1x_2$. This is the interaction between two spins, and no field that is linear in them can represent it. In fact, for the two configurations with $x_1=x_2$ we need $w_1+w_2+b>0$ and $-w_1-w_2+b>0$, which implies $b>0$. But for the two configurations with $x_1=-x_2$ we need $w_1-w_2+b<0$ and $-w_1+w_2+b<0$, which implies $b<0$. The solution is to use more neurons. Two neurons with the fields $x_1+x_2-1$ and $-x_1-x_2-1$ and a sign response detect the configurations $(+,+)$ and $(-,-)$, respectively, and a third neuron that receives these two signs and responds to the sum plus one gives the correct label in the four cases.

This is the idea of a network with two layers. In its smooth version, the neurons of the first layer calculate $a_j=\tanh(\sum_iW_{ji}x_i+b_j)$, and the second layer combines them into the score $z=\sum_jv_ja_j+c$, which acts on the label as a field. The first layer is called *hidden*, because the variables $a_j$ are intermediate results that do not appear in the data. To see how the loss depends on each weight, we start from its derivative with respect to the score, which by equation [[nn-llm-chapter-2-memory-and-attention#eq-2-3|(2.3)]] is $\delta=\tanh z-\sigma$, and follow the paths that lead to $z$. The weight $v_j$ enters $z$ multiplied by $a_j$, while the weight $W_{ji}$ enters $a_j$, which in turn enters $z$ multiplied by $v_j$. By the chain rule, <span id="eq-2-4"></span>

$$
\delta=\tanh z-\sigma,\qquad
\frac{\partial\ell}{\partial v_j}=\delta a_j,\qquad
\frac{\partial\ell}{\partial W_{ji}}
=\delta\,v_j\,(1-a_j^2)\,x_i , \tag{2.4}
$$

where $1-a_j^2$ is the derivative of $\tanh$ in neuron $j$. Reading the last expression from left to right we go from the output back to the input, since the error $\delta$ is multiplied by the weight that carried the signal of this neuron forward, by the slope of its response, and by the input that $W_{ji}$ receives. Organizing the calculation in this way, from the output to the input, is called *backpropagation*, and in section [[nn-llm-chapter-5-training-and-generation#sec-5-1|5.1]] we will apply it to a complete decoder.

> [!example] Worked example: The product of two spins, forward and backward
>
> We take the network that we found for the label $\sigma=x_1x_2$ and give it the smooth response. The two hidden neurons have the fields $h_1=x_1+x_2-1$ and $h_2=-x_1-x_2-1$, the weights of the second layer are $v_1=v_2=1$, and the score is $z=a_1+a_2+1$. For the four inputs we obtain
>
> | $x_1$ | $x_2$ | $h_1$ | $h_2$ |    $a_1$ |    $a_2$ |      $z$ | $\sigma$ |
> |------:|------:|------:|------:|---------:|---------:|---------:|---------:|
> |   $1$ |   $1$ |   $1$ |  $-3$ |  $0.762$ | $-0.995$ |  $0.767$ |      $1$ |
> |   $1$ |  $-1$ |  $-1$ |  $-1$ | $-0.762$ | $-0.762$ | $-0.523$ |     $-1$ |
> |  $-1$ |   $1$ |  $-1$ |  $-1$ | $-0.762$ | $-0.762$ | $-0.523$ |     $-1$ |
> |  $-1$ |  $-1$ |  $-3$ |   $1$ | $-0.995$ |  $0.762$ |  $0.767$ |      $1$ |
>
> and the sign of $z$ is the correct label in the four cases.
>
> We now go back, with the first input and its label $\sigma=1$. The error is $\delta=\tanh z-1\simeq-0.355$, and equation [[nn-llm-chapter-2-memory-and-attention#eq-2-4|(2.4)]] gives $\partial\ell/\partial v_1\simeq-0.270$, $\partial\ell/\partial W_{11}\simeq-0.149$ and $\partial\ell/\partial W_{21}\simeq-0.0035$. The error reaches the two hidden neurons with the same factor, because $v_1=v_2$. But the field of the second one is large and negative, the slope of its response is only $1-a_2^2\simeq0.0099$, and it learns almost nothing from this input. A neuron in this situation is said to be *saturated*.

> [!question] Checkpoint 1: What does a hidden layer add?
>
> Suppose that all the activation functions are the identity, $\phi(h)=h$. Can a network with several layers represent anything that a single layer cannot? What changes when the response is not linear? The answers are in Section [[nn-llm-chapter-2-memory-and-attention#sec-2-7|2.7]].

<span id="sec-2-2"></span>

## 2.2 The Hopfield model: recovering a pattern

So far the input was fixed and the weights were changing. Suppose now that the couplings of a network are fixed and that what evolves is its state. If it starts from a corrupted version of a pattern, can it recover the original?

We represent a pattern by $N$ signs, $\xi_i=\pm1$, which could be, for instance, the pixels of an image in black and white, and we look for a system of spins $s_i$ whose stable state is this pattern. There is one system with a very simple stable state. In a ferromagnet in which every spin interacts with all the others, with energy $-\frac1{2N}\sum_{i\neq j}s_is_j$, the minimum occurs when all the spins are equal. Now redefine what we call up and down at the sites where $\xi_i=-1$, that is, replace $s_i$ by $\xi_is_i$. The couplings become $J_{ij}=\xi_i\xi_j/N$, and the energy is minimum when all the products $\xi_is_i$ are equal, which happens for $s_i=\xi_i$ and for $s_i=-\xi_i$. That is, we have hidden a ferromagnet in the couplings, and its ordered state is the pattern. To store $P$ patterns $\bm\xi^\mu$, with $\mu=1,\ldots,P$, the simplest attempt is to add their couplings, <span id="eq-2-5"></span>

$$
J_{ij}=\frac1N\sum_{\mu=1}^{P}\xi_i^\mu\xi_j^\mu\quad(i\neq j),
\qquad J_{ii}=0 . \tag{2.5}
$$

This is called the *Hebb rule*. Two sites that have the same sign in most of the patterns receive a positive coupling, and two sites that have opposite signs in most of them receive a negative one. The energy of a state and the field that acts on each spin are <span id="eq-2-6"></span>

$$
E[\bm s]=-\frac12\sum_{i\neq j}J_{ij}s_is_j, \tag{2.6}
$$

<span id="eq-2-7"></span>

$$
h_i=\sum_{j\neq i}J_{ij}s_j . \tag{2.7}
$$

In the dynamics proposed by Hopfield ([[nn-llm-references#hopfield1982|Hopfield 1982]]), one site is chosen at a time and its spin is aligned with the field, $s_i\to\operatorname{sgn}h_i$, or left as it is when $h_i=0$. The sites can be visited in any order, as long as all of them are visited again and again.

> [!example] Worked example: Recovering one wrong spin
>
> We store the single pattern $\bm\xi=(1,1,-1,-1)$. The couplings are
>
> $$
> J=\frac14
> \begin{pmatrix}
> 0&1&-1&-1\\
> 1&0&-1&-1\\
> -1&-1&0&1\\
> -1&-1&1&0
> \end{pmatrix}.
> $$
>
> Suppose that the network starts in the state $\bm s=(-1,1,-1,-1)$, in which the first spin is wrong. The fields are $(3/4,1/4,-1/4,-1/4)$, and only the first spin is opposed to its field. When it is updated it flips and the pattern is recovered, while nothing happens if any other spin is updated first. The overlap with the pattern, $m=\frac1N\sum_i\xi_is_i$, goes from $1/2$ to $1$, and the energy goes from $0$ to $-3/2$.

<span id="sec-2-2-1"></span>

### 2.2.1 Why the energy decreases

Does this process always stop? Since $J_{ij}=J_{ji}$, the terms of the energy that contain spin $i$ add to $-s_ih_i$, and since $J_{ii}=0$ the field $h_i$ does not depend on $s_i$. If we flip this spin and keep all the others fixed, the energy changes by <span id="eq-2-8"></span>

$$
\Delta E=2s_i h_i. \tag{2.8}
$$

But a spin only flips when it is opposed to a field different from zero, and then <span id="eq-2-9"></span>

$$
\Delta E=-2|h_i|<0 . \tag{2.9}
$$

Since the number of configurations is finite and the energy decreases at every flip, the network never returns to a configuration that it has left, and the process has to stop, in a state in which no spin is opposed to its field. Note the role of the convention for $h_i=0$. If a spin could flip in a zero field, the energy would not change, and the network could move forever among configurations with the same energy.

This argument is valid for any order of the visits, but the state in which the network stops can depend on the order. Take the example above, now with two wrong spins, starting from the state $(1,1,1,1)$, where $m=0$. The four fields are equal to $-1/4$, and the first spin that we visit flips. If it is one of the two wrong spins, only one error remains, and the network goes to the pattern. But if it is one of the other two, there are now three errors, and the network goes to $-\bm\xi$, which has the same energy as the pattern.

A function that never increases along a dynamics is called a *Lyapunov function*. In the final state no flip of a single spin decreases the energy, but this does not have to be a state of lowest energy. For a fixed order of the visits, the set of initial states that end in a given final state is called its *basin of attraction*, and for a memory to be useful it is not enough that the pattern is a stable state, since the corrupted versions that we want to correct must also be in its basin.

> [!info] Status: exact
>
> The proof uses that the couplings are symmetric, that no spin acts on itself ($J_{ii}=0$), that one spin is updated at a time, and that a spin in a zero field does not flip. If we update all the spins at the same time the result is different. For two spins with $J_{12}=J_{21}>0$, for instance, the state $(1,-1)$ goes to $(-1,1)$ and then back to $(1,-1)$, forever. If the couplings are not symmetric, the energy [[nn-llm-chapter-2-memory-and-attention#eq-2-6|(2.6)]] contains only their symmetric part, while the field contains all of $J$, and equation [[nn-llm-chapter-2-memory-and-attention#eq-2-8|(2.8)]] is no longer true. The network may then have cycles, as in exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-6|2.6]].

With a single pattern, the energy depends only on the overlap $m$. In fact, using $\xi_i^2=1$ and completing the sums with the terms $j=i$, we obtain

$$
h_i=\xi_im-\frac{s_i}{N},
\qquad
E=-\frac N2m^2+\frac12 .
$$

This is the energy of the ferromagnet that we hid in the couplings, with the two minima at $m=\pm1$. Suppose now that there are many patterns, random and independent, and that the network is in the pattern $\bm\xi^1$. Separating in the field the contribution of this pattern from the contributions of the others, we find

$$
\xi_i^1h_i=1-\frac1N
+\frac1N\sum_{\mu\neq1}\sum_{j\neq i}\xi_i^1\xi_i^\mu\xi_j^\mu\xi_j^1 .
$$

The first part keeps the spin in its place, and the second is a sum of $(P-1)(N-1)$ random signs divided by $N$, with mean zero and variance close to $P/N$. Therefore the patterns interfere with each other, and the interference is comparable to the signal when $P$ is proportional to $N$. The calculation of Amit, Gutfreund and Sompolinsky, which we study in section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-4|6.4]], shows that the network stops recovering the patterns when $P/N$ reaches approximately $0.138$.

> [!question] Checkpoint 2: What is minimized?
>
> When we fit a model by maximum likelihood, what varies and what is fixed? Answer the same question for the recovery of a pattern in the Hopfield model. If the final state has a low energy, can we be sure that the network found the pattern that we wanted?

<span id="sec-2-3"></span>

## 2.3 Dense associative memory

To see how the interference can be reduced we write the energy of the Hopfield model in terms of the overlaps, $E=-\frac1{2N}\sum_\mu(\bm\xi^\mu\cdot\bm s)^2+\frac P2$, where each pattern contributes the square of its overlap with the state. When the state is one of the patterns, this overlap is $N$, while for the other patterns it is of order $\sqrt N$. If the square is replaced by a function that grows faster, the large overlap counts more and the small ones count less, and this leads to the energy <span id="eq-2-10"></span>

$$
E[\bm s]=-\sum_{\mu=1}^{P}F(\bm\xi^\mu\cdot\bm s), \tag{2.10}
$$

studied by Krotov and Hopfield ([[nn-llm-references#krotov2016|Krotov and Hopfield 2016]]). The choice $F(u)=u^2/(2N)$ is the Hopfield model, and $F(u)=u^n$ gives interactions among $n$ spins.

We can estimate the gain with the same argument as before. Pattern $\mu$ contributes to the field on a spin with a term proportional to $F'(\bm\xi^\mu\cdot\bm s)\,\xi_i^\mu$. For $F(u)=u^n$, the pattern that the network is in contributes a term of order $N^{n-1}$, and each of the others a random sign times $N^{(n-1)/2}$. The sum of the $P$ random terms is of order $\sqrt P\,N^{(n-1)/2}$, and it becomes comparable to the signal for $P$ of order $N^{n-1}$. For $n=2$ we recover $P\propto N$, and for larger $n$ the memory stores many more patterns. When $F$ is an exponential, the number of patterns can grow exponentially with $N$ under suitable conditions ([[nn-llm-references#demircigil2017|Demircigil et al. 2017]]; [[nn-llm-references#lucibello2024|Lucibello and Mézard 2024]]), as we discuss in section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-6|6.6]].

> [!note] What resource is being counted?
>
> In the Hopfield model all the patterns are summarized in the $N^2$ couplings, whose number does not grow with $P$. To calculate the energy [[nn-llm-chapter-2-memory-and-attention#eq-2-10|(2.10)]] for a general $F$ we have to keep the patterns themselves, that is, $PN$ numbers. Therefore an exponential capacity does not mean that an exponential amount of information was stored in $N^2$ couplings. The number of patterns that can be recovered and the memory needed to store them are different quantities.

<span id="sec-2-4"></span>

## 2.4 Continuous recall and attention

We now leave the spins and let the state of the memory be a vector $\xi\in\mathbb R^d$, while the memories are $P$ fixed vectors $x^\mu\in\mathbb R^d$, placed in the rows of a matrix $X\in\mathbb R^{P\times d}$. Note that the letter $\xi$ changes its role. In the Hopfield model $\bm\xi^\mu$ was a stored pattern and $\bm s$ was the state. From now on, as in the literature on attention, $\xi$ is the state, and what is stored are the vectors $x^\mu$. Which energy should we use?

Suppose that each memory is the center of a harmonic well, so that a state $\xi$ attached to memory $\mu$ has energy $\frac12\left\lVert\xi-x^\mu\right\rVert^2$. But we do not know to which memory the state belongs. We then sum over the possibilities at inverse temperature $\beta$, as we do for any degree of freedom that is not observed, and obtain the free energy

$$
-\frac1\beta\log\sum_{\mu=1}^P\mathrm{e}^{-\beta\left\lVert\xi-x^\mu\right\rVert^2/2}
 =\frac12\left\lVert\xi\right\rVert^2
 -\frac1\beta\log\sum_{\mu=1}^P
 \exp\left[\beta\left(\xi\cdot x^\mu-\tfrac12\left\lVert x^\mu\right\rVert^2\right)\right].
$$

When all the memories have the same norm $R$, the last term in the exponent is the same for all of them, and it only adds the constant $R^2/2$ to the energy. Without this constant we have <span id="eq-2-11"></span>

$$
E(\xi)=\frac12\xi^{\mathsf T}\xi-\mathop{\mathrm{lse}}_\beta(X\xi),
\qquad
\mathop{\mathrm{lse}}_\beta(z)=\frac1\beta\log\sum_{\mu=1}^{P}\mathrm{e}^{\beta z_\mu},
\quad\beta>0, \tag{2.11}
$$

where $\mathop{\mathrm{lse}}_\beta$ is the function that we introduced in equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-20|(1.20)]]. This is the energy proposed by Ramsauer and collaborators as a continuous version of the Hopfield model ([[nn-llm-references#ramsauer2021|Ramsauer et al. 2021]]). The quadratic term comes from the wells and does not let the state escape to infinity, and the logarithm comes from the sum over the memories. If the norms are different, the free energy of the wells has one additional constant for each memory, as we explore in exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-4|2.4]]. From now on we adopt equation [[nn-llm-chapter-2-memory-and-attention#eq-2-11|(2.11)]] for any $X$, and what follows does not assume equal norms.

This energy is close to the dense memory of the previous section, when the function $F$ is an exponential. With $F(u)=\mathrm{e}^{\beta u}/\beta$, the energy [[nn-llm-chapter-2-memory-and-attention#eq-2-10|(2.10)]] of the state $\xi$ is $-\frac1\beta\sum_\mu\mathrm{e}^{\beta x^\mu\cdot\xi}$, and $\mathop{\mathrm{lse}}_\beta$ contains the logarithm of this same sum. The logarithm is an increasing function, so that among states with the same norm the two energies prefer the same ones. The quadratic term was not necessary for the spins, because $\left\lVert\bm s\right\rVert^2=N$ in all the states. What changes is the force. In the dense memory each pattern pulls the state with the weight $F'(x^\mu\cdot\xi)=\mathrm{e}^{\beta x^\mu\cdot\xi}$, and with the logarithm, as we now see, these weights are divided by their sum.

To find the equilibrium we recall from section [[nn-llm-chapter-1-prediction-and-loss#sec-1-4|1.4]] that the gradient of $\mathop{\mathrm{lse}}_\beta$ is the softmax, and the chain rule gives <span id="eq-2-12"></span>

$$
\nabla_\xi E=\xi-X^{\mathsf T}p,\qquad
p=\mathop{\mathrm{softmax}}(\beta X\xi). \tag{2.12}
$$

When the norms are equal, the numbers $p_\mu$ are the Boltzmann weights of the wells, that is, the probability that the state $\xi$ belongs to memory $\mu$. The vector $X^{\mathsf T}p=\sum_\mu p_\mu x^\mu$ is then the mean position of the memories with these probabilities, and the force $-\nabla_\xi E$ pulls the state towards it and vanishes when the two coincide. This suggests the rule <span id="eq-2-13"></span>

$$
\xi_{\rm new}=X^{\mathsf T}\mathop{\mathrm{softmax}}(\beta X\xi). \tag{2.13}
$$

That is, we compare the state with each memory by a scalar product, convert the results into positive weights that add to one, and replace the state by the average of the memories with these weights.

> [!example] Worked example: Where the weight $w$ comes from
>
> In the first prediction of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-1|1.1]] the two positions had the vectors $(1,0)$, for $A$, and $(0,1)$, for $B$. We take them as the memories, so that $X$ is the identity, and we take as the state the vector of the last position, $\xi=(0,1)^{\mathsf T}$. The scores $X\xi$ are $0$ and $1$. With $\beta=1/\sqrt2$, the weights of the two memories are
>
> $$
> \frac{1}{1+\mathrm{e}^{1/\sqrt2}}\simeq0.330238
>  \qquad\text{and}\qquad
>  \frac{\mathrm{e}^{1/\sqrt2}}{1+\mathrm{e}^{1/\sqrt2}}\simeq0.669762 ,
> $$
>
> and the first of them is the number $w$ that we took as given. The rule [[nn-llm-chapter-2-memory-and-attention#eq-2-13|(2.13)]] returns $(w,1-w)^{\mathsf T}$, and the layer added this vector to the one that was already in the last position.
>
> How much more weight does the better match receive? This depends on $\beta$. With $\beta=\log3$ the weights are $1/4$ and $3/4$, and for $\beta\to\infty$ only the most similar memory remains. But at any finite $\beta$ all the memories receive a positive weight.

<span id="sec-2-4-1"></span>

### 2.4.1 Why each step decreases the energy

We obtained equation [[nn-llm-chapter-2-memory-and-attention#eq-2-13|(2.13)]] from the condition of equilibrium, and this does not guarantee that a step takes us closer to it. A step of finite size could jump over the minimum and end at a higher energy, as we saw for gradient descent in section [[nn-llm-chapter-1-prediction-and-loss#sec-1-2|1.2]]. Here this does not happen, and the reason is convexity.

We write $E(\xi)=\frac12\left\lVert\xi\right\rVert^2-f(\xi)$, with $f(\xi)=\mathop{\mathrm{lse}}_\beta(X\xi)$. The matrix of second derivatives of $f$ is $\beta X^{\mathsf T}DX$, where $D$ is the covariance matrix of equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-24|(1.24)]]. Therefore $f$ is convex, and it is never below its tangent plane at the point $\xi$,

$$
f(v)\geq f(\xi)+\nabla f(\xi)\cdot(v-\xi) ,
$$

for any $v\in\mathbb R^d$. It follows that

$$
E(v)\leq Q(v\mid\xi)\equiv
\tfrac12\left\lVert v\right\rVert^2-f(\xi)-\nabla f(\xi)\cdot(v-\xi),
$$

with equality at $v=\xi$. The function $Q$ is a paraboloid that touches the energy at the old state and is never below it. We know its minimum, which is at $v=\nabla f(\xi)=X^{\mathsf T}p$, and this is exactly the new state. Since the curvature of $Q$ is one, in going from $\xi$ to its minimum it decreases by $\frac12\left\lVert\xi_{\rm new}-\xi\right\rVert^2$, and we obtain <span id="eq-2-14"></span>

$$
E(\xi_{\rm new})\leq E(\xi)-\frac12\|\xi_{\rm new}-\xi\|^2 . \tag{2.14}
$$

Therefore the energy decreases at every step, for any $\beta>0$ and any fixed $X$, unless the state is already in equilibrium. This type of argument, in which we minimize a simple function that lies above the one that interests us, is known as majorization. Figure [[nn-llm-chapter-2-memory-and-attention#fig-2-2|2.2]] shows it for a state in one dimension.

Where does the state go after many steps? Since the energy is bounded from below, the sum of all these decreases is finite, and by equation [[nn-llm-chapter-2-memory-and-attention#eq-2-14|(2.14)]] the steps have to tend to zero. On the way they can still grow, for instance when the state moves away from an unstable equilibrium. But after the first step the state is always an average of the memories, so that it stays in a bounded region. The step is a continuous function of the state that vanishes only at the equilibria, and in this region it can be very small only close to one of them. Therefore in the end the state approaches an equilibrium, and when there are several, the one that it approaches depends on where it starts.

<span id="fig-2-2"></span>![[nn-llm-fig-2-2.svg|Figure 2.2]]

**Figure 2.2.** One step of the rule, for two memories at $+1$ and $-1$ and $\beta=2$. The energies are measured from $E(0)$. The parabola $Q$ touches the energy $E$ at the old state, $\xi=0.3$ (circle), and is above it everywhere else. The new state, $\tanh0.6\simeq0.537$, is the minimum of the parabola (red square). There $Q$ is smaller than $E(\xi)$ by $\frac12(\xi_{\rm new}-\xi)^2\simeq0.028$, and $E$ is smaller still (blue square), by $0.061$.

<span id="sec-2-4-2"></span>

### 2.4.2 When does the memory choose?

Consider two opposite memories, $\pm\bm u$, with $\left\lVert\bm u\right\rVert=1$. After one step the state is parallel to $\bm u$, and we can write $\xi=a\bm u$. The energy and the rule become <span id="eq-2-15"></span>

$$
E(a)=\frac12a^2-\frac1\beta\log(2\cosh\beta a),
\qquad a_{\rm new}=\tanh(\beta a). \tag{2.15}
$$

We know this equation. The condition of equilibrium, $a=\tanh(\beta a)$, is the mean-field equation of the Ising model, with $a$ in place of the magnetization and $\beta$ in place of $T_c/T$. For $\beta<1$ the only solution is $a=0$, and the state goes to the point halfway between the two memories without remembering any of them. For $\beta>1$ this point becomes unstable, two new solutions appear, and the state goes to the memory on whose side it started. Expanding the equation close to $\beta=1$ we obtain $a^2\simeq3(\beta-1)/\beta^3$, with the familiar square root. But we have here a single vector and two memories, and we did not take any thermodynamic limit. What changes at $\beta=1$ is the number of fixed points of the rule, which is called a bifurcation. Note also that for finite $\beta$ we always have $|a|<1$, and the memory is recovered only approximately.

<span id="fig-2-3"></span>![[nn-llm-fig-2-3.svg|Figure 2.3]]

**Figure 2.3.** The energy of two opposite memories, measured from its value at $a=0$. For $\beta=0.5$ the only minimum is the mixture of the two. For $\beta=2$ there are two minima, one close to each memory.

> [!question] Checkpoint 3: Temperature and learning
>
> When we change $\beta$ in Equation [[nn-llm-chapter-2-memory-and-attention#eq-2-15|(2.15)]], are we fitting the memories to new data? And when we apply the rule and $a$ changes? Compare with what varied in the fit of the field $\theta$ in Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-5|(1.5)]].

<span id="sec-2-5"></span>

## 2.5 From a memory to an attention head

When we recall a memory, we look for the pattern most similar to the state, and what we receive is the pattern itself. But to predict the last spin of the ring of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-6-2|1.6.2]] the model has to find the letter that is in the first position, and what it needs to bring is the value of its spin. The property by which we search and the property that we want to receive are different, and for this reason each item that can be consulted has two vectors, the *key*, which is used in the comparison, and the *value*, which is what the item contributes to the average. The vector with which the keys are compared is called the *query*, and it takes the place of the state $\xi$.

In a network these vectors are obtained from the representations of the tokens by matrices, whose entries are adjustable parameters. Let $\xi\in\mathbb R^{d}$ be the vector of the position that asks, and let the rows of $Y\in\mathbb R^{P\times d}$ be the vectors of the positions that can be consulted. We define

$$
q=W_{\!Q}^{\mathsf T}\xi\in\mathbb R^{d_k},\qquad
K=YW_{\!K}\in\mathbb R^{P\times d_k},\qquad
V_{\mathrm{val}}=YW_{\!V}\in\mathbb R^{P\times d_v},
$$

with $W_{\!Q},W_{\!K}\in\mathbb R^{d\times d_k}$ and $W_{\!V}\in\mathbb R^{d\times d_v}$. The rows of $K$ are the keys and the rows of $V_{\mathrm{val}}$ are the values. Each matrix selects, among the coordinates of the representation, the combination that matters for its role. The output is the average of the values with the weights given by the keys, <span id="eq-2-16"></span>

$$
\operatorname{Attn}(\xi;Y)
=V_{\mathrm{val}}^{\mathsf T}\mathop{\mathrm{softmax}}(\beta Kq)\in\mathbb R^{d_v}. \tag{2.16}
$$

This operation, with its three matrices, is called an attention *head*. In transformers the usual choice is $\beta=1/\sqrt{d_k}$ ([[nn-llm-references#vaswani2017|Vaswani et al. 2017]]), for a reason that we will see in section [[nn-llm-chapter-3-transformer-block#sec-3-2-1|3.2.1]]. In our first prediction $d_k=2$, and this is why we used $\beta=1/\sqrt2$.

We can now compare the three memories of this chapter. In all of them the state is compared with what is stored, each stored item receives a weight, and the items are added with these weights.

|  | Spins | Continuous memory | Attention head |
|:---|:---|:---|:---|
| State | $\bm s$ | $\xi$ | query $q$ |
| Compared with | pattern $\bm\xi^\mu$ | memory $x^\mu$ | key $k^\mu$ |
| Weight | $F'(\bm\xi^\mu\cdot\bm s)$ | $\mathrm{e}^{\beta x^\mu\cdot\xi}$, normalized | $\mathrm{e}^{\beta k^\mu\cdot q}$, normalized |
| What is added | $\bm\xi^\mu$ | $x^\mu$ | value $v^\mu$ |
| The sum gives | each spin, by its sign | the new state | the output |

For the Hopfield model $F'(\bm\xi^\mu\cdot\bm s)=\bm\xi^\mu\cdot\bm s/N$, that is, the weight of each pattern is its overlap with the state. The only column in which the comparison and the sum use different vectors is the last.

If the values are equal to the keys, $V_{\mathrm{val}}=K$, equation [[nn-llm-chapter-2-memory-and-attention#eq-2-16|(2.16)]] is the rule [[nn-llm-chapter-2-memory-and-attention#eq-2-13|(2.13)]] for the state $q$ and the memories $K$, and everything that we proved is valid in the space of the queries as long as the keys are fixed. The matrices $W_{\!Q}$ and $W_{\!K}$ do not change this conclusion, because they only define what we call state and what we call memory. But if the values are different from the keys we have to ask again whether there is an energy.

<span id="sec-2-5-1"></span>

### 2.5.1 When is the output a gradient?

Consider a state $\xi\in\mathbb R^d$, fixed keys $X\in\mathbb R^{P\times d}$ and values $M\in\mathbb R^{P\times d}$ with the same dimension, so that the output $g(\xi)=M^{\mathsf T}\mathop{\mathrm{softmax}}(\beta X\xi)$ is a vector field in the space of the states. In the previous section the output was the gradient of $f=\mathop{\mathrm{lse}}_\beta(X\xi)$, and the energy was $\frac12\left\lVert\xi\right\rVert^2-f$. If in general $g=\nabla\psi$ for some function $\psi$, then $E=\frac12\left\lVert\xi\right\rVert^2-\psi$ is an energy with the equilibrium condition $\xi=g(\xi)$. If $g$ is not a gradient, the force $g(\xi)-\xi$ is not a gradient either, and no energy produces it. Is there then a function $\psi$ such that $g=\nabla\psi$? This is the question that we ask in mechanics when we want to know if a force is conservative, and the answer is the same. A field with continuous derivatives in $\mathbb R^d$ is a gradient if and only if the matrix of its derivatives is symmetric at every point, $\partial_ig_j=\partial_jg_i$. Using the derivative of the softmax, equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-24|(1.24)]], we obtain <span id="eq-2-17"></span>

$$
J_g(\xi)=\beta M^{\mathsf T}DX,\qquad
D=\operatorname{diag}(p)-pp^{\mathsf T},\quad
p=\mathop{\mathrm{softmax}}(\beta X\xi), \tag{2.17}
$$

and the condition is $M^{\mathsf T}DX=X^{\mathsf T}DM$ for all the weights $p$ that can occur. It is satisfied when $M=X$, as we already knew. It is also satisfied when $M=cX+\bm1 b^{\mathsf T}$, that is, when the values are the keys multiplied by a constant and displaced by a common vector, because $D\bm1=0$. In this case $\psi(\xi)=c\,\mathop{\mathrm{lse}}_\beta(X\xi)+b\cdot\xi$. For $c\geq0$ this function is convex, and the proof of equation [[nn-llm-chapter-2-memory-and-attention#eq-2-14|(2.14)]] can be repeated with it. For $c<0$ there is still an energy, but a step can increase it, as we see in exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-5|2.5]]. For particular choices of $X$ there can be other solutions, but for arbitrary values the condition fails, as the following example shows.

> [!example] Board calculation: an attention field that is not conservative
>
> Take $\beta=1$, two keys in the rows of $X=I_2$, and the values $(1,1)$ for the first item and $(0,0)$ for the second, $M=\left(\begin{smallmatrix}1&1\\0&0\end{smallmatrix}\right)$. The field is $g(\xi)=p_1(\xi)\,(1,1)^{\mathsf T}$. At $\xi=0$ the two weights are equal to $1/2$, so that $D=\frac14\left(\begin{smallmatrix}1&-1\\-1&1\end{smallmatrix}\right)$ and
>
> $$
> J_g(0)=M^{\mathsf T}DX=\frac14
> \begin{pmatrix}1&-1\\1&-1\end{pmatrix}.
> $$
>
> This matrix is not symmetric. The curl of the field at the origin is $\partial_1g_2-\partial_2g_1=\frac14+\frac14=\frac12$, and the work along a small closed loop around the origin is not zero. Therefore $g$ is not the gradient of any function. With the values equal to the keys, $M=X$, the same calculation gives $J_g(0)=D$, which is symmetric.

<span id="sec-2-5-2"></span>

### 2.5.2 What changes in a transformer

In a transformer the vector that asks and the vectors that are consulted belong to the same sequence, an operation called *self-attention*. All these vectors change from one layer to the next, and therefore the keys are no longer fixed. An energy for the whole sequence would have to take into account that each vector appears at the same time as a query and as a key, and our proof says nothing about the additional terms. Besides, each layer has its own matrices, so that even if each step decreases some energy, the energies of different layers are different, and nothing guarantees that one of them decreases along the complete network.

There is one more difference, and it is already present in our first decoder. The rule [[nn-llm-chapter-2-memory-and-attention#eq-2-13|(2.13)]] replaces the state by the average of the memories, while a layer adds the average to the state. Does the energy [[nn-llm-chapter-2-memory-and-attention#eq-2-11|(2.11)]] still decrease in this case? We leave this question to you, because the proof of equation [[nn-llm-chapter-2-memory-and-attention#eq-2-14|(2.14)]] was made for the other rule. We will return to it in section [[nn-llm-chapter-3-transformer-block#sec-3-7|3.7]], when we know what the next layer reads.

The energy of this chapter describes one head with fixed keys and with values equal to the keys, and any extension to a complete transformer requires a new argument. There are architectures that were designed from the beginning so that an energy decreases, such as the Energy Transformer ([[nn-llm-references#hoover2023|Hoover, Liang, et al. 2023]]), and they have to be studied with their own definitions.

> [!info] Status: exact
>
> For fixed keys, the gradient [[nn-llm-chapter-2-memory-and-attention#eq-2-12|(2.12)]], the inequality [[nn-llm-chapter-2-memory-and-attention#eq-2-14|(2.14)]] and the test [[nn-llm-chapter-2-memory-and-attention#eq-2-17|(2.17)]] are exact. The test concerns the Euclidean gradient. A field that fails it can still have some other function that decreases along a particular dynamics.

We began with a table of scores that is too large to be written, and we now have the two ideas that replace it. A neuron is a spin in a field that depends on the input, and the error of a prediction reaches the weights of a hidden layer by following backwards the path of the signal. In the Hopfield model the couplings are fixed and the state evolves, and the energy decreases at every flip. For continuous memories, the sum over harmonic wells gives an energy whose equilibrium condition is the attention rule, and each application of this rule decreases the energy. An attention head separates the property by which we search from the property that we receive, and with this separation the energy is in general lost. In the next chapter we place this head inside a transformer, and we use it to bring the first spin of the ring to the last position.

<span id="sec-2-6"></span>

## 2.6 Exercises

> [!note] Browser demonstrations for Chapter 2
>
> Experiment 3 of the [page of demonstrations](https://msguima.github.io/redes-neurais-llms/) reproduces the recovery of the pattern with four spins. Experiment 4 shows the energy of two opposite memories and the rule $a_{\rm new}=\tanh(\beta a)$. Start from $a=0.1$ and change $\beta$ from $0.5$ to $2$. Before each change, try to predict where the state will stop.

> [!todo] <span id="ex-2-1"></span>Exercise 2.1 (Core)
>
> For the network with two layers of Section [[nn-llm-chapter-2-memory-and-attention#sec-2-1|2.1]], derive the gradients with respect to $b_j$ and $c$. Why does this calculation fail when the response of the hidden neurons is a sign?

> [!todo] <span id="ex-2-2"></span>Exercise 2.2 (Core)
>
> In the example with four spins, calculate the four fields after the pattern is recovered and verify that it is stable. Explain why the proof that the process stops needs a rule for spins in a zero field.

> [!todo] <span id="ex-2-3"></span>Exercise 2.3 (Core)
>
> Take the two memories in the rows of $X=I_2$, the state $\xi=(1,0)^{\mathsf T}$ and $\beta=\log 3$. Calculate $\xi_{\rm new}$, $E(\xi)$, $E(\xi_{\rm new})$ and $\frac12\left\lVert\xi_{\rm new}-\xi\right\rVert^2$, and verify Equation [[nn-llm-chapter-2-memory-and-attention#eq-2-14|(2.14)]].

> [!todo] <span id="ex-2-4"></span>Exercise 2.4
>
> Consider the memories $x^1=(1,0)$ and $x^2=(0,2)$, the state $\xi=(0.6,0.6)$ and $\beta=1$. Calculate the probability that the state belongs to the first memory with the free energy of the harmonic wells, and the weight that the rule [[nn-llm-chapter-2-memory-and-attention#eq-2-13|(2.13)]] gives to this memory. Which memory is closer to the state, and which one does the rule favor?

> [!todo] <span id="ex-2-5"></span>Exercise 2.5 (Optional challenge)
>
> Verify with Equation [[nn-llm-chapter-2-memory-and-attention#eq-2-17|(2.17)]] that the field with $M=cX+\bm1 b^{\mathsf T}$ is a gradient, and write its potential $\psi$. If a field has a potential, can we conclude that each step of the iteration $\xi_{\rm new}=g(\xi)$ decreases the energy $\frac12\left\lVert\xi\right\rVert^2-\psi(\xi)$?

> [!todo] <span id="ex-2-6"></span>Exercise 2.6 (Further investigation)
>
> Consider three spins with $J_{12}=J_{23}=1$, $J_{31}=-1$ and all the other couplings equal to zero, where $J_{ij}$ is the coupling that enters the field on $i$. Update the spins in the order $1,2,3$, again and again, starting from $(1,1,1)$. Find the cycle, and explain why no function of the state can decrease at every flip along it.

> [!todo] <span id="ex-2-7"></span>Exercise 2.7 (Further investigation)
>
> Take two memories $\bm u$ and $\bm v$ with norm one and $\bm u\cdot\bm v=\cos\vartheta$. Write a state between them as $\xi=(\bm u+\bm v)/2+t(\bm u-\bm v)/2$. Find the rule for $t$, and the value of $\beta$ at which the state halfway between the memories becomes unstable. What happens when the two memories are very similar?

<span id="sec-2-7"></span>

## 2.7 Answers and calculation checks

**Checkpoint 1.** No. The composition of two linear functions with bias is another function of the same type, $W_2(W_1x+b_1)+b_2=(W_2W_1)x+(W_2b_1+b_2)$, and one layer is enough to represent it. With a nonlinear response the network can represent more functions, such as the product of two spins, but this does not say that the fit will find the one that we want.

**Checkpoint 2.** In the fit the parameters vary and the data are fixed. In the Hopfield model the spins vary and the couplings are fixed. The network can stop in a state with low energy that has a small overlap with the pattern that we wanted, so the decrease of the energy does not guarantee the recovery.

**Checkpoint 3.** No, in both cases. With $\beta$ we change how strongly the weights concentrate on the most similar memory, and each application of the rule changes the state, while the memories remain the same. In chapter [[nn-llm-chapter-1-prediction-and-loss|1]] the data were fixed and we were changing $\theta$.

**Exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-1|2.1]].** $\partial_{b_j}\ell=\delta v_j(1-a_j^2)$ and $\partial_c\ell=\delta$. The derivative of the sign is zero everywhere except at the jump, where it does not exist. Therefore the error would not give any information on how to change the weights of the first layer.

**Exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-2|2.2]].** In the state $\bm s=\bm\xi$ the fields are $(3/4,3/4,-3/4,-3/4)$, and all the spins are aligned with them. If spins in a zero field could flip, there would be flips with $\Delta E=0$, and the network could return to a configuration that it has already visited.

**Exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-3|2.3]].** The scores are $(1,0)$ and the weights are $(3/4,1/4)$, so that $\xi_{\rm new}=(3/4,1/4)^{\mathsf T}$. The energies are $E(\xi)=\frac12-\frac{\log4}{\log3}\simeq-0.761860$ and $E(\xi_{\rm new})=\frac{5}{16}-\frac{\log(3^{3/4}+3^{1/4})}{\log 3}\simeq-0.852338$. The energy decreases by $0.090479$, more than the guaranteed minimum, $\frac12\left\lVert\xi_{\rm new}-\xi\right\rVert^2=0.0625$.

**Exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-4|2.4]].** Half of the squared distances are $0.26$ and $1.16$, so the first memory is closer, and its probability in the free energy of the wells is $1/(1+\mathrm{e}^{-0.9})\simeq0.711$. The scalar products are $0.6$ and $1.2$, and the rule gives this memory the weight $1/(1+\mathrm{e}^{0.6})\simeq0.354$. The scalar product favors the memory with the larger norm. With equal norms the two criteria coincide.

**Exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-5|2.5]].** Since $D\bm1=0$, $J_g=c\beta X^{\mathsf T}DX$, which is symmetric, and $g=\nabla[c\,\mathop{\mathrm{lse}}_\beta(X\xi)+b\cdot\xi]$. The existence of a potential only says that the field is a gradient. To know what happens in a step of finite size we need another argument, such as the one that led to Equation [[nn-llm-chapter-2-memory-and-attention#eq-2-14|(2.14)]]. For $c<0$ this argument fails, because the potential is no longer convex. With $M=-X$ and the two opposite memories of equation [[nn-llm-chapter-2-memory-and-attention#eq-2-15|(2.15)]], for instance, the energy is $\frac12a^2+\frac1\beta\log(2\cosh\beta a)$, with its only minimum at $a=0$, and the rule is $a_{\rm new}=-\tanh(\beta a)$. For $\beta=2$ a state that starts close to the minimum moves away from it, with the energy increasing at each step, and ends up jumping between $a\simeq\pm0.958$.

**Exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-6|2.6]].** One sweep takes $(a,b,c)$ to $(b,c,-b)$. Starting from $(1,1,1)$ we find $(1,1,-1)$, $(1,-1,-1)$, $(-1,-1,1)$, $(-1,1,1)$ and again $(1,1,-1)$. A function of the state that decreased at every flip would be smaller after one turn of the cycle, but the state is the same.

**Exercise [[nn-llm-chapter-2-memory-and-attention#ex-2-7|2.7]].** The difference between the two scores is $t(1-\cos\vartheta)$, and the difference between the two weights is $t_{\rm new}=\tanh[\beta(1-\cos\vartheta)t/2]$. The state $t=0$ becomes unstable at $\beta_c=2/(1-\cos\vartheta)$. For opposite memories, $\vartheta=\pi$, we recover $\beta_c=1$. When the memories are very similar, $\vartheta\to0$, $\beta_c$ diverges, and we need a very low temperature to distinguish them.

[[nn-llm-chapter-1-prediction-and-loss|← Chapter 1]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-3-transformer-block|Chapter 3 →]]
