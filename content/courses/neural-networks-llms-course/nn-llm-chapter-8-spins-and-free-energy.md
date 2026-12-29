---
title: "8. Inverse inference, variational free energy and collective observables"
type: course-note
course: nn-llm-syllabus
aliases:
  - courses/neural-networks-llms-course/notes/week-11-particles-on-a-sphere
  - courses/neural-networks-llms-course/notes/week-12-inverse-potts-and-attention
  - courses/neural-networks-llms-course/notes/week-13-scaling-and-the-standard
modified: 2026-12-29
---

[[nn-llm-chapter-7-wide-networks|← Chapter 7]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-9-diffusion|Chapter 9 →]]

> [!abstract] Lectures 23 and 24, and seminar topics
>
> Predicting a hidden spin and inferring the couplings from configurations; attention as a Potts model and the gauge freedom of its couplings; networks that write configurations and the variational free energy; one head that writes the ring of four spins. For the seminars, vectors moving on a sphere, learning transitions and scaling laws.

> [!note] Study tracks for Lectures 23 and 24 and the seminars
>
> *At the board:* Lecture 23 covers section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-1|8.1]], from the prediction of a hidden spin to its correspondence with a layer of attention. Lecture 24 covers section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-2|8.2]] and the ring of four spins in section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-3|8.3]], where we calculate how much free energy is lost when only the last spin is predicted correctly. The head that writes the whole ring is built by the class in the discussion that follows.\
> *Further reading in this chapter:* two ways of training a network that cannot be exact (section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-3-3|8.3.3]]) and the correction of its averages (section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-3-4|8.3.4]]).\
> *For the seminars:* vectors moving on a sphere (sections [[nn-llm-chapter-8-spins-and-free-energy#sec-8-4|8.4]] and [[nn-llm-chapter-8-spins-and-free-energy#sec-8-5|8.5]]), transitions in what a model learns (section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-6|8.6]]), and scaling laws and apparent thresholds (section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-7|8.7]]).

> [!abstract] What you should be able to do
>
> - Write the conditional probability of a hidden spin, and explain why it can be calculated without the partition function.
>
> - Say which layers of attention represent a Potts model, and separate the physical content of the couplings from their gauge freedom.
>
> - Obtain a bound for the free energy from a network that writes configurations, and say what the bound does not tell us.
>
> - Eliminate a spin of the ring, find the interaction that it leaves between the others, and calculate the price of ignoring it.
>
> - Build an attention head that writes the whole ring, and explain the role of the position where it looks when it has nothing to ask.

So far we have used physics to understand networks. In this chapter we use networks to study a physical system, a set of spins, in two different situations. In the first we have many configurations and want to find the interactions that produced them, and in the second we know the Hamiltonian and want its free energy and its typical configurations. The first problem is solved by a network that predicts a hidden spin from all the others, and the second by a network that writes the spins one after the other, as a language model writes a text. The ring of four spins belongs to the second situation. So far we only know how to predict its last spin, and at the end of section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-3|8.3]] we will have an attention head that writes it completely. The sections after the ring are material for the seminars, and they ask what can be measured in a trained network and when we can speak of a transition.

<span id="sec-8-1"></span>

## 8.1 Predicting a hidden spin: the inverse Potts problem

Suppose that we know the sequences of amino acids of many proteins of the same family. A protein is a chain folded in space, so that two positions that are far apart along the chain can be in contact. When one of them changes in the course of the evolution the other often changes as well, to keep the structure, and the contact leaves a correlation in the sequences. We would like to discover the contacts from these correlations, and the difficulty is that correlations propagate. If position $1$ is in contact with $2$, and $2$ is in contact with $3$, then $1$ and $3$ are also correlated, although they do not touch each other. We observe correlations, and what we want are the interactions ([[nn-llm-references#ekeberg2013|Ekeberg et al. 2013]]).

This is the usual problem of statistical mechanics in the opposite direction. In the direct problem the couplings are given and we calculate the distribution of the configurations. In the *inverse problem* the configurations are given and we look for the couplings, as we did in the first week with four observations and one field.

Let $s_i\in\{1,\ldots,q\}$ be the color of a Potts spin at site $i$, with $i=1,\ldots,T$. In a protein the site is the position along the chain and the color is the type of amino acid, and in a text they would be the position and the token. We write <span id="eq-8-1"></span>

$$
\log P(\bm s)
 =-\log Z+\sum_i h_i(s_i)+\sum_{i<j}J_{ij}(s_i,s_j), \tag{8.1}
$$

where the inverse temperature is included in the fields and in the couplings. In the usual Potts model the interaction only asks whether the two colors are equal. Here it gives a number to each pair of colors, and the numbers can be different for each pair of sites. The normalization $Z$ is a sum over the $q^T$ configurations, and for $20$ colors and $100$ sites this sum has $10^{130}$ terms.

Can we learn something about the couplings without calculating it? Let us hide one of the spins and try to predict it when all the others are known. We compare the weights of the configurations that differ only in the color of $s_i$. The terms that do not contain $s_i$ are the same in all of them, and they cancel together with $Z$. With the convention $J_{ji}(b,a)=J_{ij}(a,b)$, so that the interaction can be written in either order, we obtain <span id="eq-8-2"></span>

$$
P(s_i=a\mid\bm s_{\setminus i})
 =\frac{\mathrm{e}^{z_i(a)}}{\sum_{b=1}^q\mathrm{e}^{z_i(b)}},\qquad
 z_i(a)=h_i(a)+\sum_{j\ne i}J_{ij}(a,s_j), \tag{8.2}
$$

where $\bm s_{\setminus i}$ denotes all the spins except $s_i$. That is, the hidden spin is in equilibrium in the field produced by the others, and we only have to sum over its $q$ colors. The result is a softmax, and each score is a sum of contributions of the other positions.

> [!example] Worked example: Correlated spins that do not interact
>
> Consider three Ising spins in an open chain, with weight $\exp[K(s_1s_2+s_2s_3)]$ and $K=\frac12\log3$, so that $\tanh K=\frac12$. If we hide $s_2$, the field on it is $K(s_1+s_3)$. When its two neighbors point up, $s_2$ points up with probability $1/(1+\mathrm{e}^{-4K})=9/10$, and when they are opposite the probability is $1/2$. If we hide $s_3$, the field on it is $Ks_2$, and $s_3=s_2$ with probability $3/4$, whatever $s_1$ is.
>
> But $s_1$ and $s_3$ are correlated, since $\left\langle s_1s_3\right\rangle=\tanh^2K=\frac14$, and if we do not look at $s_2$ we find $s_3=s_1$ with probability $5/8$. This correlation passes through $s_2$ and disappears when $s_2$ is known. The probability of a spin with all the others fixed shows only the interactions that are in the Hamiltonian.

<span id="sec-8-1-1"></span>

### 8.1.1 Learning to predict each spin

We now have $M$ configurations and want to fit the fields and the couplings. The first idea is maximum likelihood, as in the first week. The derivative of the loss with respect to $J_{ij}(a,b)$ is again what the model predicts minus what was observed, and here the quantity is the frequency with which the colors $a$ and $b$ appear at sites $i$ and $j$. But to know what the model predicts we would have to sum over all the configurations, at each step of the fit. The conditional probabilities suggest another loss. We hide each spin of each configuration, one at a time, and ask the model to predict it, <span id="eq-8-3"></span>

$$
\widehat{\mathcal L}_{\rm PL}
 =-\frac1{MT}\sum_{\mu=1}^M\sum_{i=1}^T
       \log P_\theta(s_i^\mu\mid\bm s^\mu_{\setminus i}). \tag{8.3}
$$

This is minus the logarithm of the *pseudolikelihood*. Each term has only a sum over $q$ colors, and $Z$ does not appear. Note that the spins of a configuration are not independent, so that the product of these conditional probabilities is not the probability of the configuration. We have chosen another criterion to fit the parameters, and we have to ask whether it leads to the correct ones.

For this we use the decomposition [[nn-llm-chapter-1-prediction-and-loss#eq-1-16|(1.16)]]. Let $Q$ be the distribution that produces the configurations, with $Q(\bm s)>0$ for all of them. The context of each site is the set of the other spins, and the expected loss is <span id="eq-8-4"></span>

$$
\begin{aligned}\mathcal L_{\rm PL}(\theta)
 &=\frac1T\sum_i\operatorname{H}_Q(S_i\mid S_{\setminus i})\\ &\quad+\frac1T\sum_i
 \mathbb E_{\bm S_{\setminus i}\sim Q}
 D\!\left(Q(\cdot\mid\bm S_{\setminus i})\,\middle\|\,P_\theta(\cdot\mid\bm S_{\setminus i})\right).\end{aligned} \tag{8.4}
$$

The first term does not depend on the parameters, and the second vanishes when the model has the same conditional probabilities as the source. If the source is a Potts model this happens at the correct couplings, and therefore they are at the minimum of the expected loss. With a finite number of configurations the likelihood and the pseudolikelihood choose different couplings, which agree when this number grows. In exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-3|8.3]] we compare them for three spins.

It remains to see that the conditional probabilities determine the distribution. Consider two configurations that differ in a single site. The ratio of their probabilities is the ratio of the conditional probabilities of this site, and since we can go from any configuration to any other by changing one spin at a time, all the ratios are determined, and the normalization fixes the rest. Therefore two positive distributions with the same conditional probabilities are equal. But this assumes that there is a distribution behind them. If we fit a separate model for each site, nothing guarantees that $J_{ij}(a,b)=J_{ji}(b,a)$, and it can happen that no distribution of the spins has all these conditional probabilities, as in exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-2|8.2]].

<span id="sec-8-1-2"></span>

### 8.1.2 Which attention is a Potts model?

In equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-2|(8.2)]] each position receives a sum of contributions from the others, and this is also what a layer of attention does. Rende and collaborators made the correspondence precise ([[nn-llm-references#rende2024|Rende et al. 2024]]). Let $\bm e_{s_j}\in\mathbb R^q$ be the vector with a one in the component $s_j$ and zeros in the others. Consider a layer in which the attention weights depend only on the positions, the values depend only on the colors, and a position does not consult itself, <span id="eq-8-5"></span>

$$
\bm z_i=\bm h_i+\sum_{j\ne i}A_{ij}\,U\bm e_{s_j}, \tag{8.5}
$$

where $U$ is a $q\times q$ matrix. The component $a$ of $U\bm e_{s_j}$ is $U_{as_j}$. Comparing with equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-2|(8.2)]], we see that the softmax of $\bm z_i$ gives the probabilities of a hidden spin in a Potts model with <span id="eq-8-6"></span>

$$
J_{ij}(a,b)=A_{ij}U_{ab}. \tag{8.6}
$$

That is, $A$ says how strongly each pair of sites interacts, and $U$ says which pairs of colors are favored. These are the two questions that we asked about a head in section [[nn-llm-chapter-3-transformer-block#sec-3-5|3.5]], namely where it looks and what it writes. This type of layer is called *factored attention*. If we hide the tokens one at a time and train the layer to predict them, the loss is equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-3|(8.3)]], and what it learns are the couplings. There are language models that are trained in this way, predicting hidden words from the words on both sides.

> [!example] Board calculation: two layers that we know
>
> *The ring.* Take the four Ising spins of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-6-2|1.6.2]], with colors $a=\pm1$. Each spin has two neighbors, and we choose $A_{ij}=\frac12$ for them, zero for the opposite site, and $U_{ab}=2Kab$. The scores are
>
> $$
> z_i(a)=\tfrac12\,2Ka\,s_{i-1}+\tfrac12\,2Ka\,s_{i+1}=aK(s_{i-1}+s_{i+1}),
> $$
>
> and the softmax gives exactly the probability of $s_i$ in the field of its two neighbors. With $K=\log2$, a spin between two letters $B$ is also $B$ with probability $16/17$. The same two matrices are correct for the four sites, since wherever we hide a spin its two neighbors were observed.
>
> *All the sites are equivalent.* Take now $A_{ij}=1/(T-1)$ for $j\neq i$ and $U=KI_q$. Then $z_i(a)=Kn_a/(T-1)$, where $n_a$ is the number of the other spins that have the color $a$. Each spin prefers the most frequent colors, and the distance between the sites has no importance. This is the Potts model with infinite range, which mean-field theory solves when $T\to\infty$. For $T=2$, $q=2$ and $K=\log3$, a spin is equal to the other with probability $3/4$.

Not every set of couplings can be written in this way. The weights of a softmax are positive and add to one, and $U$ is the same for all the pairs. A coupling equal to zero requires a mask, and in a spin glass, where some of the bonds are ferromagnetic and others are antiferromagnetic, we need at least one head for each sign. Also, the conditional probabilities of the different sites come from the same distribution only if $J_{ij}(a,b)$ and $J_{ji}(b,a)$ are equal, apart from terms that depend on only one of the two colors. (We will see in section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-1-3|8.1.3]] that these terms do not describe an interaction.) This is the case, for instance, when $A$ and $U$ are symmetric.

In an ordinary head the weights depend on the vectors, and therefore on the colors. The product $A_{ij}U$ is then a function of all the spins, and the scores contain interactions among many of them. Rende and collaborators trained several networks with configurations of a Potts model. One ordinary layer did not reach the smallest possible loss, three layers came closer to it, and a single layer of factored attention recovered the couplings. They also calculated the error of this layer with the replica method, and found the peak at the interpolation threshold that we studied in section [[nn-llm-chapter-7-wide-networks#sec-7-4|7.4]].

> [!info] Status: exact
>
> Equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-2|(8.2)]] is exact for any Potts model, and equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-6|(8.6)]] for any layer whose weights depend only on the positions. Both refer to a hidden spin when all the others were observed. They do not describe an ordinary head, whose weights depend on the tokens, nor a model that writes a text and knows only what is on the left.

<span id="sec-8-1-3"></span>

### 8.1.3 Which part of the couplings is physical?

Suppose that two groups analyze the same configurations and publish different tables of couplings. Is one of them wrong? Not necessarily. If we add to $J_{ij}(a,b)$ a function of $a$ alone and subtract the same function from the field of site $i$, the weight of each configuration does not change. We can do the same with $b$ and site $j$, <span id="eq-8-7"></span>

$$
J_{ij}(a,b)\to J_{ij}(a,b)+f(a)+g(b),\qquad
 h_i(a)\to h_i(a)-f(a),\qquad
 h_j(b)\to h_j(b)-g(b). \tag{8.7}
$$

This is a *gauge freedom*. We change the variables that describe the system, and nothing that can be observed changes. As in electromagnetism, we can deal with it in two ways. We can work with combinations that do not change, or we can choose a gauge.

For two colors $a$ and $a'$ of site $i$ and two colors $b$ and $b'$ of site $j$, the functions $f$ and $g$ cancel in <span id="eq-8-8"></span>

$$
J_{ij}(a,b)-J_{ij}(a',b)-J_{ij}(a,b')+J_{ij}(a',b'). \tag{8.8}
$$

With all the other spins fixed, this is the logarithm of $P(a,b)P(a',b')/[P(a',b)P(a,b')]$, and it can be measured. For Ising spins there is a single combination of this type for each pair of sites, and it is equal to $4K$. To choose a gauge we can take the average of this combination over all the colors $a'$ and $b'$, which gives <span id="eq-8-9"></span>

$$
J_{ij}^0(a,b)=J_{ij}(a,b)-r_a-c_b+\bar J, \tag{8.9}
$$

where $r_a=\frac1q\sum_bJ_{ij}(a,b)$ and $c_b=\frac1q\sum_aJ_{ij}(a,b)$ are the means of the rows and of the columns of the table, and $\bar J$ is the mean of all its elements. This is the *zero-sum gauge*, in which the sum of each row and of each column is zero. The difference between $J_{ij}$ and $J_{ij}^0$ goes to the fields, $h_i(a)\to h_i(a)+r_a$ and $h_j(b)\to h_j(b)+c_b$, and to the normalization. Since it is an average of invariant quantities, $J_{ij}^0$ is the same for any gauge in which we start, and it is in this form that the two groups should compare their results. Of the $q^2$ numbers of the table only $(q-1)^2$ have a physical content.

The same care is necessary with a layer of attention. Only the product $A_{ij}U_{ab}$ enters the scores, and before we compare a trained layer with the couplings of a model we have to put $U$ in the zero-sum gauge.

> [!question] Checkpoint 1: Must one of the fits be wrong?
>
> Two groups analyze the same proteins and obtain tables $J_{12}(a,b)$ in which all the numbers are different. What should they calculate to decide whether the two results agree? And why could they fit their couplings without knowing $Z$? The answers are in Section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-9|8.9]].

A hidden spin has neighbors on both sides, and all of them were observed. When a model writes a text, the tokens on the right do not exist yet. We will now see what changes.

<span id="sec-8-2"></span>

## 8.2 Networks that write configurations

Suppose now that we know the Hamiltonian $H(\bm s)$ of a set of spins, and want its free energy and its typical configurations at the inverse temperature $\beta$. The usual numerical method is Monte Carlo, in which each configuration is obtained from the previous one by small changes. Close to a critical point, or when there are several valleys separated by barriers, it takes a very long time until the system forgets where it was. A language model works in a different way. It writes the configuration one spin at a time, <span id="eq-8-10"></span>

$$
p_\theta(\bm s)=\prod_{i=1}^T p_\theta(s_i\mid s_1,\ldots,s_{i-1}), \tag{8.10}
$$

and when it finishes it starts again from the beginning, so that two configurations are independent. It also knows the probability of what it wrote. Each factor is normalized, the product is then normalized as well, and we do not need a partition function.

<span id="sec-8-2-1"></span>

### 8.2.1 A bound for the free energy

What we would like to have is the Gibbs distribution $\pi(\bm s)=\mathrm{e}^{-\beta H(\bm s)}/Z$. How can we know whether the network is close to it without knowing $Z$? For each configuration that the network writes we can calculate the energy and the probability, and with them the weight <span id="eq-8-11"></span>

$$
w(\bm s)=\frac{\mathrm{e}^{-\beta H(\bm s)}}{p_\theta(\bm s)}. \tag{8.11}
$$

If the network were exact, $w$ would be equal to $Z$ in all the configurations. In general it changes from one configuration to another, but its mean value in the configurations written by the network is always $Z$,

$$
\left\langle w\right\rangle_\theta=\sum_{\bm s}p_\theta(\bm s)\,
 \frac{\mathrm{e}^{-\beta H(\bm s)}}{p_\theta(\bm s)}=Z,
$$

as long as the network can write all of them. The logarithm is a concave function, and therefore $\left\langle \log w\right\rangle_\theta\leq\log\left\langle w\right\rangle_\theta=\log Z$. This suggests that we define <span id="eq-8-12"></span>

$$
F_\theta=-\frac1\beta\left\langle \log w\right\rangle_\theta
 =\left\langle H\right\rangle_\theta+\frac1\beta\left\langle \log p_\theta\right\rangle_\theta,
 \qquad F_\theta\geq F=-\frac1\beta\log Z . \tag{8.12}
$$

This is the mean energy of the configurations that the network writes minus the temperature times their entropy, and it is never smaller than the exact free energy. The difference is <span id="eq-8-13"></span>

$$
F_\theta-F=\frac1\beta\left\langle \log\frac{p_\theta}{\pi}\right\rangle_\theta
 =\frac1\beta\,D\!\left(p_\theta\,\middle\|\,\pi\right), \tag{8.13}
$$

so that when we minimize $F_\theta$ we bring the network close to the Gibbs distribution. We have seen this principle in section [[nn-llm-chapter-5-training-and-generation#sec-5-6|5.6]], with minus the reward in place of the energy. The comparison between the mean of the logarithm and the logarithm of the mean also appeared in section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-3|6.3]], where the quantity that fluctuated was the volume of the solutions.

> [!example] Worked example: Mean-field theory is a network without context
>
> The simplest network ignores the spins that it has already written, $p_\theta(\bm s)=\prod_ip_i(s_i)$. For the ring of four spins, with $K=\beta J$, suppose that all the spins have the same mean value $m$, so that $p_i(s)=\frac12(1+ms)$. There are four bonds and four independent spins, and
>
> $$
> \beta F_\theta=-4Km^2+4\left[\tfrac{1+m}2\log\tfrac{1+m}2
>  +\tfrac{1-m}2\log\tfrac{1-m}2\right].
> $$
>
> The derivative vanishes when $m=\tanh(2Km)$. This is the Weiss equation, in which each spin feels the mean field of its two neighbors. For $K=\log2$ the minimum is at $m\simeq\pm0.807$, where $\beta F_\theta\simeq-3.075$, while the exact value is $\beta F\simeq-3.787$. Note that the best network of this type is magnetized, although in a system with four spins there is no phase transition and the exact magnetization is zero. It cannot tell a spin what the previous ones did, and the only way to make them agree is to choose a direction in advance.

A network that uses the context does not have this problem, because each spin can follow the previous ones without any preferred direction. Wu, Wang and Zhang used networks of this type, which they called variational autoregressive networks, to study the Ising model in two dimensions, the Hopfield model and a spin glass ([[nn-llm-references#wu2019|Wu et al. 2019]]). In the first and the last of these, where they could compare with exact values, the free energies were much closer to them than those of mean-field theory. (In this literature the distribution of the network is usually called $q_\theta$.)

<span id="sec-8-2-2"></span>

### 8.2.2 How do we train this network?

To minimize $F_\theta$ we need its derivative with respect to the parameters, which control the configurations that are written and also appear in $w$. Since $\nabla_\theta\log w=-\nabla_\theta\log p_\theta$,

$$
-\beta\nabla_\theta F_\theta
 =\nabla_\theta\sum_{\bm s}p_\theta\log w
 =\sum_{\bm s}(\nabla_\theta p_\theta)\log w
 -\sum_{\bm s}p_\theta\nabla_\theta\log p_\theta .
$$

The last sum is $\sum_{\bm s}\nabla_\theta p_\theta$, which is zero because $p_\theta$ is normalized for any $\theta$. For the same reason we can subtract a constant $b$ from $\log w$ in the first sum. Writing $\nabla_\theta p_\theta=p_\theta\nabla_\theta\log p_\theta$ we obtain <span id="eq-8-14"></span>

$$
{-\beta\nabla_\theta F_\theta}
 =\left\langle \left[\log w(\bm s)-b\right]\nabla_\theta\log p_\theta(\bm s)\right\rangle_\theta . \tag{8.14}
$$

The average is taken over configurations written by the network itself. To read the formula we note that $\log w-\log Z=\log(\pi/p_\theta)$, so that a configuration received a probability that is too small when $\log w>\log Z$. With $b=\log Z$ the bracket would have this meaning for each configuration. But we do not know $Z$, and in its place we use the mean value of $\log w$. This does not change the average, only its fluctuations.

What does the average do with each configuration? Suppose that every configuration $c$ has its own score $z_c$, with $p_c=\mathrm{e}^{z_c}/\sum_a\mathrm{e}^{z_a}$. Since $\partial\log p_c/\partial z_a=\delta_{ca}-p_a$, for any value of $b$ equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-14|(8.14)]] gives

$$
-\beta\,\frac{\partial F_\theta}{\partial z_a}
 =p_a\left[\log w_a-\left\langle \log w\right\rangle_\theta\right] .
$$

That is, each configuration is compared with the mean value of $\log w$, which is smaller than $\log Z$ until the network is exact. Take for instance three configurations with $Z=1$, $p_\theta=(0.60,0.30,0.10)$ and $\pi=(0.30,0.28,0.42)$. The mean value of $\log w$ is $-0.29$, and the scores change in proportion to $(-0.240,0.067,0.173)$. The probability of the second configuration is already too large, and nevertheless it first increases, from $0.30$ to $0.36$, because what the first loses is divided between the other two. Only later does it decrease to $0.28$. When a language model is trained with a reward, this is also the derivative that is used.

It is interesting to compare this with training on data. In section [[nn-llm-chapter-5-training-and-generation#sec-5-1|5.1]] we saw that each new observation changes the parameters even when the model is already correct, and that only the average of the derivative vanishes. Here, if the network is exact, $\log w=\log Z$ in all the configurations, and with $b=\log Z$ each of them gives zero. The data only tell us which configurations appeared, while now we know the energy of each configuration and can compare it with the probability that it received.

The fluctuations of $w$ are then a test that does not require the value of $Z$. If $w$ is the same in all the configurations that the network writes, then $p_\theta$ is proportional to $\mathrm{e}^{-\beta H}$ in these configurations. But the test says nothing about the configurations that the network never writes.

> [!question] Checkpoint 2: A network that forgot one phase
>
> At low temperature a ferromagnet with an odd number of spins has two phases, with positive and with negative magnetization. Suppose that a network writes only the configurations with positive magnetization, each with probability $2\pi(\bm s)$. What is the value of $w$, and does it fluctuate? Calculate $F_\theta-F$. Is this difference important in a large system? Which observable shows what is missing?

The two problems of this chapter, and the two ways of training a language model, differ in the order of the two distributions in the relative entropy. A model that is trained on data and excludes something that happens pays an infinite price, as we saw in section [[nn-llm-chapter-1-prediction-and-loss#sec-1-3|1.3]]. A network that is trained on an energy pays when it writes configurations that should not be there, and can ignore a part of the typical ones at a small price, so that a good free energy does not guarantee that the configurations are good. To reduce this risk, Wu and collaborators begin the training at a high temperature, where there is a single phase, and lower it slowly. The following table compares the two situations.

|  | Training on data | Training on an energy |
|:----------------------|:--------------------|:--------------------|
| What we know | configurations of the source | $H(\bm s)$, or a reward |
| Who writes the configurations | the source, $\pi$ | the network, $p_\theta$ |
| What we minimize | $D\!\left(\pi\,\middle\|\,p_\theta\right)$ | $D\!\left(p_\theta\,\middle\|\,\pi\right)$ |
| Price of missing one of two equivalent phases | infinite | $\log2$ |
| At the exact solution | the derivative fluctuates around zero | the derivative is zero for each configuration |

<span id="sec-8-3"></span>

## 8.3 The ring of four spins, written by a network

We can now return to the question of section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]]. We know how to predict the last spin of the ring exactly, and want to use this network to write the ring from the beginning. We have to decide what it does with the first three spins, and a natural choice is to use what we know about the open chain. The first spin is $A$ or $B$ with probability $1/2$, and each of the next two repeats the previous one with probability $\mathrm{e}^K/(2\cosh K)$. Then the first three spins have the distribution <span id="eq-8-15"></span>

$$
r(s_1,s_2,s_3)=\frac{\mathrm{e}^{K(s_1s_2+s_2s_3)}}{2(2\cosh K)^2}, \tag{8.15}
$$

and for the last we use the exact probability of the ring, equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-32|(1.32)]] with $\lambda=1$. In this network $s_2$ looks at $s_1$ and $s_3$ looks at $s_2$, which are indeed neighbors in the ring, and the last prediction is correct for all the contexts. Does it write the ring?

> [!example] Board calculation: the free energy of the network
>
> We calculate the weight [[nn-llm-chapter-8-spins-and-free-energy#eq-8-11|(8.11)]] of each configuration. The four bonds of the ring appear in $\mathrm{e}^{-\beta H}$ and also in the product of the conditional probabilities, and they cancel. What remains are the normalizations,
>
> $$
> w=2\,(2\cosh K)^2\;2\cosh[K(s_1+s_3)].
> $$
>
> For $K=\log2$ we have $2\cosh K=\frac52$ and $2\cosh2K=\frac{17}4$. Therefore $w=\frac{425}8$ if $s_1=s_3$ and $w=25$ if $s_1\neq s_3$, and since $w$ is not constant the network is not exact.
>
> To find how often each value appears we use that in the open chain $\left\langle s_1s_3\right\rangle=\tanh^2K=\frac9{25}$, so that the network writes $s_1=s_3$ with probability $\frac12\left(1+\frac9{25}\right)=\frac{17}{25}$. The mean value of $w$ is
>
> $$
> Z=\frac{17}{25}\cdot\frac{425}8+\frac8{25}\cdot25=\frac{353}8,
>  \qquad \beta F=-\log Z\simeq-3.7870 ,
> $$
>
> which agrees with the transfer matrix, $Z=(2\cosh K)^4+(2\sinh K)^4$. The mean value of $\log w$ gives
>
> $$
> \beta F_\theta=-\frac{17}{25}\log\frac{425}8-\frac8{25}\log25\simeq-3.7314 .
> $$
>
> The difference is $\beta(F_\theta-F)\simeq0.0556$.

All the configurations that the network writes are possible, they are independent of each other, and the last spin is always drawn with the correct probability. But the exact distribution is $p_\theta w/Z$. In the ring the probability of $s_1=s_3$ is then $\frac{17}{25}\cdot\frac{425}{353}=\frac{289}{353}$, which gives $\left\langle s_1s_3\right\rangle=\frac{225}{353}\simeq0.64$, while in the configurations of the network this correlation is $0.36$. If we generate more configurations, we only measure the wrong correlation more precisely.

<span id="sec-8-3-1"></span>

### 8.3.1 The spins that were not written yet

Where is the mistake? The network chose $s_3$ by looking at $s_2$ and ignored $s_1$, which is not its neighbor. The other neighbor of $s_3$ is $s_4$, which was not written yet. To find the exact distribution of the first three spins we have to sum over it,

$$
\pi(s_1,s_2,s_3)\propto\mathrm{e}^{K(s_1s_2+s_2s_3)}
 \sum_{s_4}\mathrm{e}^{Ks_4(s_3+s_1)}
 =\mathrm{e}^{K(s_1s_2+s_2s_3)}\,2\cosh[K(s_1+s_3)] .
$$

The last factor is $2\cosh2K$ if $s_1=s_3$ and $2$ if $s_1\neq s_3$. It depends only on the product $s_1s_3$, and can be written as the exponential of a coupling, <span id="eq-8-16"></span>

$$
2\cosh[K(s_1+s_3)]=2\sqrt{\cosh2K}\;\mathrm{e}^{K_2s_1s_3},
 \qquad K_2=\frac12\log\cosh2K . \tag{8.16}
$$

That is, when we eliminate $s_4$ its two neighbors start to interact, with a coupling that was not in the Hamiltonian. This operation is called *decimation*, and it is one of the simplest examples of a transformation of the renormalization group. For $K=\log2$ we find $K_2\simeq0.377$, which is more than half of $K$. This is the interaction that the network ignored, and it is the reason why $w$ depends on the product $s_1s_3$.

To write $s_2$ we have two spins to eliminate, $s_3$ and $s_4$. We can treat the two cases together if we use that $\mathrm{e}^{Kss'}=\cosh K\,(1+uss')$ for Ising spins, with $u=\tanh K$. Summing over the spin $s'$ between two bonds we have

$$
\sum_{s'=\pm1}(1+us s')(1+us's'')=2(1+u^2ss''),
$$

because the terms with a single $s'$ cancel. Each bond contributes a factor $u$. Therefore a path with $n$ bonds, after the elimination of the spins in the middle, is equivalent to a single bond with the coupling $K_n$ given by <span id="eq-8-17"></span>

$$
\tanh K_n=u^n . \tag{8.17}
$$

For $n=1$ this is $K$, and for $n=2$ it agrees with equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-16|(8.16)]]. When the network is going to write $s_{i+1}$, with $i=1,2,3$, the spins that are missing form a path with $4-i$ bonds that connects it to $s_1$, as in figure [[nn-llm-chapter-8-spins-and-free-energy#fig-8-1|8.1]]. The exact field on the next spin is then <span id="eq-8-18"></span>

$$
h_{i+1}=Ks_i+K_{4-i}\,s_1 . \tag{8.18}
$$

For $K=\log2$ the couplings with the first spin are $K_3\simeq0.219$, $K_2\simeq0.377$ and $K_1=K\simeq0.693$.

<span id="fig-8-1"></span>![[nn-llm-fig-8-1.svg|Figure 8.1]]

**Figure 8.1.** The ring while it is being written. The spin with a red circle is the next one, and the dashed spins are still missing. The next spin is connected to the previous one by a bond of the Hamiltonian, and to $s_1$ by the path that goes through the missing spins. Below each ring, the exact field on the next spin.

We see that the influence of the first spin on the next one increases as the end of the text comes closer. In a ring with $N$ spins we have $K_{N-i}$ in place of $K_{4-i}$. Far from the end this coupling is close to $u^{N-i}$, and decreases with the correlation length $\xi=-1/\log u$ of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-6|1.6]]. A network that writes a long ring needs $s_1$ only in the last steps, but when they come it has to be able to find it. In the open chain this does not happen, because there the sum over the missing spins has the same value for all the contexts, and the previous spin is enough.

We can now look again at the weight $w$, in which there is something strange. Each conditional probability of a network is normalized by itself, with a sum over the two values of the next spin, and nevertheless the mean value of $w$ is $Z$, a sum over all the configurations. Where was this sum? Let $Z(s_1,\ldots,s_i)$ be the sum of $\mathrm{e}^{-\beta H}$ over the spins that were not written yet. The exact conditional probability is the ratio of two of these sums, <span id="eq-8-19"></span>

$$
\pi(s_{i+1}\mid s_1,\ldots,s_i)
 =\frac{Z(s_1,\ldots,s_{i+1})}{Z(s_1,\ldots,s_i)}, \tag{8.19}
$$

and in the product over the positions each sum cancels with the next, until only $\mathrm{e}^{-\beta H}/Z$ remains. For $K=\log2$ and the configuration $AAAA$, for instance, the sums are $\frac{353}8$, $\frac{353}{16}$, $19$, $17$ and $16$. The four probabilities are $\frac12$, $\frac{304}{353}$, $\frac{17}{19}$ and $\frac{16}{17}$, and their product is $\frac{128}{353}$. That is, the partition function is distributed among the predictions. Each softmax only sums over the next spin, and to be exact its scores have to contain the sum over everything that comes after it.

In a real text the situation is similar. The exact probability of the next token contains a sum over all the ways in which the text can continue, and a model that is trained with complete texts has to learn the effect of this sum on each token.

<span id="sec-8-3-2"></span>

### 8.3.2 One head that writes the whole ring

We can now correct the network of section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]]. There, the strength with which $s_1$ enters the prediction was the number $\lambda$ in the matrix $W_O$, which is the same for all the positions. Now we need a number that depends on the position,

$$
\lambda_i=\frac{K_{4-i}}K,\qquad i=1,2,3.
$$

In a head there is something that depends on the position, which is the attention weight itself. The difficulty is that the weights in each row have to add to one, and we want the head to bring $\lambda_is_1$ and nothing else. In section [[nn-llm-chapter-5-training-and-generation#sec-5-4|5.4]] we saw what to do in this case. The head needs a place to put the rest of its weight, and we give it one, with an initial token that marks the beginning of the text and has nothing to say.

There is a second difficulty. With finite scores a softmax never gives a weight that is exactly zero. If the last position can consult all the previous ones, as the causal mask allows, some weight always goes to the initial token, and after $AAA$ the head brings less than $1$. To write the ring exactly we restrict a little further the positions that each row can consult, just as the causal mask already hides the future. Position $0$ can only consult itself, positions $1$ and $2$ consult the initial token and the first spin, and position $3$ consults only the first spin.

The vectors can be very simple. Position $0$ contains the initial token, with $s_0=0$, and positions $1$, $2$ and $3$ contain the spins that were already written. The vector of each position is $(s_j,\,\delta_{j,1},\,q_j)$, that is, the spin, a mark that says whether this is the first spin, and a number that we still have to choose. The head has $d_k=d_v=1$, and each of its three matrices reads one component. The value is the spin, the key is the mark $\delta_{j,1}$, and the query is the number $q_j$. The score with which position $i$ looks at the first spin is then $q_i$, and the score of the initial token is zero.

At positions $1$ and $2$ the softmax has two terms, one from the initial token and one from the first spin, and the weight of the first spin is $\mathrm{e}^{q_i}/(1+\mathrm{e}^{q_i})$. To make it equal to $\lambda_i$ we choose

$$
q_i=\log\frac{\lambda_i}{1-\lambda_i},\qquad i=1,2.
$$

At positions $0$ and $3$ there is a single place to look at, its weight is one for any score, and we take $q_0=q_3=0$.

> [!example] Board calculation: one head for the four spins
>
> Take $K=\log2$. The strengths that we need are $\lambda_1=K_3/K\simeq0.317$, $\lambda_2=K_2/K\simeq0.544$ and $\lambda_3=1$, and the queries are $q_1\simeq-0.769$ and $q_2\simeq0.175$.
>
> The head brings $\lambda_is_1$. Adding this to the spin $s_i$, which is already there, and reading the result with the scores $\pm K(s_i+\lambda_is_1)$, the field on the next spin is $Ks_i+K_{4-i}s_1$, which is equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-18|(8.18)]].
>
> | Position | Next spin | Weight of the initial token | Weight of $s_1$ | Field on the next spin |
> |:--:|:--:|:--:|:--:|:--:|
> | $0$ | $s_1$ | $1$ |  | $0$ |
> | $1$ | $s_2$ | $0.683$ | $0.317$ | $K(1.317\,s_1)$ |
> | $2$ | $s_3$ | $0.456$ | $0.544$ | $K(s_2+0.544\,s_1)$ |
> | $3$ | $s_4$ |  | $1$ | $K(s_3+s_1)$ |
>
> At position $0$ the field is zero, and the first spin is $A$ or $B$ with probability $1/2$. All the conditional probabilities are exact, and therefore $w=Z$ for all the configurations and $F_\theta=F$.

This solution has a simple interpretation. The head always asks for the first spin, and the weight that it gives to it is the effective coupling, measured in units of $K$. When the end is far away the answer is not very important, and most of the attention rests on the initial token. In trained models the first position receives a large part of the weight of many heads, and here we have an example, built by hand, in which this has a function. A ring with $N$ spins can be written in the same way, with $\lambda_i=K_{N-i}/K$ and with the last position looking only at the first spin. The coupling and the size of the ring are in the numbers $q_i$ and in the positions that can be consulted, so that the network has to know where the text ends. If we keep the usual causal mask, the table is a limit, in which the differences between the scores go to infinity.

The variational free energy also tells us how much each piece of information is worth. The following table compares the networks that we found for the ring, with $K=\log2$.

| How the network writes the ring | $\beta(F_\theta-F)$ |
|:---|:--:|
| Each spin with probability $1/2$ | $1.014$ |
| Independent spins with the best $m$ (mean field) | $0.712$ |
| Open chain in all the positions | $0.195$ |
| Open chain for $s_2$ and $s_3$, exact $s_4$ | $0.056$ |
| The two heads of section [[nn-llm-chapter-3-transformer-block#sec-3-6\|3.6]] in all the positions | $0.049$ |
| One head with the weights $\lambda_i$ | $0$ |

In the fifth line the network of section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]] is used without any change. In the second position its two heads bring the mean of $s_1$ and $s_2$, and the field on $s_3$ is $K(\frac32s_2+\frac12s_1)$. The weight of $s_1$ is almost right and that of $s_2$ is exaggerated. Since all these numbers are bounds, we could have ordered the networks by their values of $F_\theta$ without knowing the exact free energy.

> [!info] Status: model-specific exact result
>
> The couplings $K_n$ are exact for an Ising ring in zero field, and the head was built by hand for a known $K$. Other networks give the same probabilities. Consider a loss that adds the predictions of all the positions, as in equation [[nn-llm-chapter-5-training-and-generation#eq-5-1|(5.1)]]. Its mean value over the Gibbs distribution has its minimum at the exact conditional probabilities, and this network is therefore one of its minima. With a finite number of configurations the observed frequencies are different, and the minimum is in general at another point. And when we train only the last prediction, as in section [[nn-llm-chapter-5-training-and-generation#sec-5-1|5.1]], the loss says nothing about the others.

> [!question] Checkpoint 3: Who needs to know the future?
>
> A network is writing a ring of six spins, and $s_1$, $s_2$ and $s_3$ are ready. With which coupling does $s_1$ act on $s_4$? If the chain is open, which spins does the network need to write $s_4$? Does the answer for the open chain change when there is a magnetic field?

<span id="sec-8-3-3"></span>

### 8.3.3 Two ways of training a network that cannot be exact

*(Further reading.)* Suppose that the network can only look at $s_1$ in the last step, but that we can adjust the coupling $\widetilde K$ that it uses in the first two bonds. The best value depends on what we know about the ring.

If we have configurations of the ring, we minimize the loss $-\left\langle \log p_\theta\right\rangle_\pi$, which depends on $\widetilde K$ through $2\log(2\cosh\widetilde K)-\widetilde K\left\langle s_1s_2+s_2s_3\right\rangle_\pi$. As in the first week, the minimum is where the mean value of the model is equal to that of the data, $\tanh\widetilde K=\left\langle s_1s_2\right\rangle_\pi=\frac{255}{353}$, and $\widetilde K\simeq0.913$.

If we know the Hamiltonian, we minimize $F_\theta$. With $\tilde u=\tanh\widetilde K$, the mean values in the configurations written by the network are $\left\langle s_1s_2\right\rangle=\left\langle s_2s_3\right\rangle=\tilde u$ and $\left\langle s_1s_3\right\rangle=\tilde u^2$, and

$$
\beta F_\theta=2\widetilde K\tilde u-2\log(2\cosh\widetilde K)
 -2K\tilde u-K_2\tilde u^2+\text{const}.
$$

Differentiating with respect to $\widetilde K$ we find that the minimum is at $\widetilde K=K+K_2\tanh\widetilde K$, that is, $\widetilde K\simeq0.976$. Each of the two bonds feels the missing interaction between $s_1$ and $s_3$ multiplied by the mean value of the other bond, as in a mean-field theory.

In both cases $\widetilde K$ is larger than $K=0.693$, because the network uses the interactions that it has to compensate for the one that is missing, and $\beta(F_\theta-F)$ decreases from $0.056$ to $0.020$ and $0.019$. If the network could represent the exact distribution the two methods would give the same result. When it cannot, each makes a different compromise.

<span id="sec-8-3-4"></span>

### 8.3.4 Correcting the averages

*(Further reading.)* Since we know the weight of each configuration, we can correct the averages of a network that is not exact. From $\pi=p_\theta w/Z$ we have, for any observable $O$, <span id="eq-8-20"></span>

$$
\left\langle O\right\rangle_\pi=\frac{\left\langle w\,O\right\rangle_\theta}{\left\langle w\right\rangle_\theta}. \tag{8.20}
$$

With the two values of the board calculation,

$$
\left\langle s_1s_3\right\rangle_\pi=
 \frac{\frac{17}{25}\cdot\frac{425}8-\frac8{25}\cdot25}{353/8}=\frac{225}{353},
$$

which is the exact correlation. The price is that the configurations do not count equally, and $M$ of them are worth only $M\left\langle w\right\rangle_\theta^2/\left\langle w^2\right\rangle_\theta$. Here this is $0.92M$. But in a large system $\log w$ is a sum of many contributions and fluctuates a lot, a few configurations dominate the averages, and most of the work is lost. A configuration that the network never writes cannot be recovered at all. Nicoli and collaborators study this correction in the Ising model ([[nn-llm-references#nicoli2020|Nicoli et al. 2020]]). Another possibility is to use the network to propose the next configuration $\bm s'$ of a Monte Carlo calculation, which is accepted with probability $\min[1,w(\bm s')/w(\bm s)]$. Albergo, Kanwar and Shanahan did this for the $\phi^4$ theory on a lattice in two dimensions, with another type of network ([[nn-llm-references#albergo2019|Albergo et al. 2019]]). In quantum problems, networks with attention have been used as variational wave functions of spin systems ([[nn-llm-references#viteritti2023|Viteritti et al. 2023]]).

In these lectures we used networks to solve problems of statistical mechanics. A network that predicts a hidden spin solves the inverse problem, because the partition function cancels when the other spins are known, and the layers that represent a Potts model are those whose weights depend only on the positions. A network that writes the spins one by one gives a bound for the free energy, and the bound can be calculated because the network knows the probability of what it writes. In the ring, the spins that were not written yet act on the next one through an effective interaction with the first. A network that predicts the last spin exactly and ignores this interaction pays for it in free energy, and an attention head whose weights are the effective couplings writes the ring without error.

<span id="sec-8-4"></span>

## 8.4 Seminar: what can we measure in a trained network?

Suppose that we have a trained model and want to describe what happens to the vectors from one layer to the next. We keep the parameters fixed, choose a set of texts, and record the vectors $H^{(\ell)}$ and the attention matrices $A^{(\ell,r)}$ of each layer $\ell$ and head $r$. A small model whose weights are public is enough for this, such as the smallest of the family described by Radford and collaborators ([[nn-llm-references#radford2019|Radford et al. 2019]]). There is one precaution. The tokens of the same text are not independent, and to estimate an error we have to compare different texts, just as in a Monte Carlo calculation we do not count successive configurations as independent.

The first question is whether the vectors point in similar directions. If no vector vanishes, we define $\bm x_i=\bm h_i/\left\lVert\bm h_i\right\rVert$ and the overlaps $c_{ij}=\bm x_i\cdot\bm x_j$, and their histogram tells us how many pairs are similar. (The name should not be confused with the overlap of a spin glass, which compares two configurations of the same sample.) We can summarize the overlaps in the length of the mean direction, <span id="eq-8-21"></span>

$$
\bm m=\frac1T\sum_{i=1}^T\bm x_i,\qquad
 \left\lVert\bm m\right\rVert^2=\frac1{T^2}\sum_{i,j}c_{ij}, \tag{8.21}
$$

which is one when all the vectors are equal. But it can also vanish in an organized configuration, for instance when half of the vectors point in one direction and half in the opposite one.

Another question is how many independent directions the vectors occupy. This is the rank of the matrix $H$, but in practice the small singular values are never exactly zero, and to count the others we would have to choose a threshold. We can use instead the *participation rank* <span id="eq-8-22"></span>

$$
R_{\rm part}(H)
 =\frac{(\sum_a\sigma_a^2)^2}{\sum_a\sigma_a^4},
 \qquad H\ne0, \tag{8.22}
$$

where $\sigma_a$ are the singular values of $H$. If $r$ of them are equal and the others vanish, the numerator is $r^2\sigma^4$, the denominator is $r\sigma^4$, and the result is $r$. If one of them is much larger than the others the result is close to one. The value does not change when all the vectors are multiplied by the same number, but it depends on whether the mean vector was subtracted before the calculation, and we have to say what was done.

> [!example] Worked example: Two groups on the same line
>
> The unit vectors $(1,0),(1,0),(-1,0),(-1,0)$ form two separate groups, but all of them are on the same line, so that $R_{\rm part}=1$ and $\bm m=0$. For four vectors equal to $(1,0)$ we have again $R_{\rm part}=1$, but $\left\lVert\bm m\right\rVert=1$. The rank does not distinguish the two situations, and the mean direction does.

We will use the word *clustering* when the vectors are concentrated around several directions, *consensus* when all of them agree, and *rank collapse* when independent directions are lost. The example shows that these are different things.

<span id="sec-8-5"></span>

## 8.5 Seminar: vectors moving on a sphere

The normalization fixes the length of the vectors, and this suggests a model in which each token is a particle that moves on the unit sphere $\mathbb S^{d-1}$ as the signal goes through the layers. Let the depth be a continuous time $s$, and let each particle move towards the mean of the others, calculated with weights of attention. To keep it on the sphere we project this velocity onto the tangent plane with $P_i=I-\bm x_i\bm x_i^{\mathsf T}$, <span id="eq-8-23"></span>

$$
\dot{\bm x}_i
 =P_i\sum_{j=1}^T a_{ij}(\bm X)\bm x_j,\qquad
 a_{ij}(\bm X)=
 \frac{\mathrm{e}^{\beta\bm x_i\cdot\bm x_j}}
      {Z_i(\bm X)},\quad
 Z_i=\sum_{k=1}^T\mathrm{e}^{\beta\bm x_i\cdot\bm x_k}. \tag{8.23}
$$

Since $\bm x_i^{\mathsf T}P_i=0$, the length of $\bm x_i$ does not change. This is a simplified model of a decoder, in which the queries, the keys and the values are the vectors themselves, without positions, mask or MLP. Geshkovski and collaborators review what is known about it and about several variations ([[nn-llm-references#geshkovski2025|Geshkovski et al. 2025]]).

To know where the particles go it would help to have an energy that decreases, like the one that we found in section [[nn-llm-chapter-2-memory-and-attention#sec-2-4|2.4]] for fixed memories. Here the memories are the particles themselves, and they also move, so we cannot repeat that argument. But in this model there is another function that always changes in the same direction. Define <span id="eq-8-24"></span>

$$
\Phi(\bm X)=\frac1{2\beta}
       \sum_{i,j=1}^T\mathrm{e}^{\beta\bm x_i\cdot\bm x_j}. \tag{8.24}
$$

The vector $\bm x_i$ appears in the double sum as the first and as the second index, with equal contributions, and the factor $\beta$ of the derivative cancels the one in the denominator,

$$
\nabla_i\Phi=\sum_{j=1}^{T}\mathrm{e}^{\beta\bm x_i\cdot\bm x_j}\bm x_j .
$$

This is the sum of equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-23|(8.23)]] before the division by $Z_i$. Therefore $\dot{\bm x}_i=Z_i^{-1}P_i\nabla_i\Phi$, and <span id="eq-8-25"></span>

$$
\frac{\mathop{}\!\mathrm{d}\Phi}{\mathop{}\!\mathrm{d}s}
 =\sum_i\frac{\left\lVert P_i\nabla_i\Phi\right\rVert^2}{Z_i}\geq0. \tag{8.25}
$$

The particles move like overdamped particles in the potential $-\Phi$, and $1/Z_i$ is the mobility of each of them. Note that the term $j=i$ of the gradient is parallel to $\bm x_i$ and is eliminated by the projection, but the factor $\mathrm{e}^\beta$ remains in $Z_i$. A particle does not push itself, but the weight that it gives to itself is taken from the others, and it moves more slowly.

> [!info] Status: model-specific exact result
>
> Equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-25|(8.25)]] is exact for the dynamics [[nn-llm-chapter-8-spins-and-free-energy#eq-8-23|(8.23)]]. The sphere is compact, so $\Phi$ is bounded and converges. But this does not tell us what the stationary configurations are, nor that all the initial conditions lead to consensus. If the queries and the keys are obtained with different matrices, or if there is a causal mask, the interaction is no longer symmetric and the proof is not valid.

<span id="sec-8-5-1"></span>

### 8.5.1 Two particles

When $\beta\to0$ all the weights are equal to $1/T$. For two particles, with $c=\bm x_1\cdot\bm x_2$, the equations are <span id="eq-8-26"></span>

$$
\dot{\bm x}_1=\frac12(\bm x_2-c\bm x_1),\qquad
 \dot{\bm x}_2=\frac12(\bm x_1-c\bm x_2). \tag{8.26}
$$

Then $\dot c=\dot{\bm x}_1\cdot\bm x_2+\bm x_1\cdot\dot{\bm x}_2=\frac12(1-c^2)+\frac12(1-c^2)$, that is, <span id="eq-8-27"></span>

$$
\dot c=1-c^2,\qquad
 c(s)=\tanh\!\left[s+\operatorname{artanh}c(0)\right],
 \quad -1<c(0)<1 . \tag{8.27}
$$

The two particles always end up aligned, except when they start exactly opposite to each other. The configuration $c=-1$ is stationary, but it is unstable, since $\dot c>0$ for any $c$ slightly larger than $-1$.

> [!example] Worked example: How long does the alignment take?
>
> Two vectors that are initially orthogonal have $c(0)=0$, and reach $c=0.9$ at $s=\operatorname{artanh}(0.9)=\frac12\log19\simeq1.472$. The matrix with these two vectors in its rows has squared singular values $1+c$ and $1-c$, and therefore $R_{\rm part}=2/(1+c^2)$, which decreases from $2$ to $1$ along the trajectory (figure [[nn-llm-chapter-8-spins-and-free-energy#fig-8-2|8.2]]). With two vectors the overlap determines the rank. With more than two this is not true, as in the example of the previous section.

<span id="fig-8-2"></span>![[nn-llm-fig-8-2.svg|Figure 8.2]]

**Figure 8.2.** Overlap and participation rank of two vectors that are initially orthogonal, in the model on the sphere with equal weights.

On a circle, with $\bm x_i=(\cos\phi_i,\sin\phi_i)$, the velocity is $\dot\phi_i(-\sin\phi_i,\cos\phi_i)$. Multiplying equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-23|(8.23)]] by the unit tangent vector we obtain <span id="eq-8-28"></span>

$$
\dot\phi_i=\sum_j a_{ij}\sin(\phi_j-\phi_i). \tag{8.28}
$$

For equal weights these are the Kuramoto equations for oscillators with the same natural frequency, a well-known model of synchronization. With the weights of attention, each oscillator listens more to those that are already close to it.

<span id="sec-8-5-2"></span>

### 8.5.2 Many particles

When there are many particles we can describe them by a density on the sphere. For $\mu_T=\frac1T\sum_i\delta_{\bm x_i}$ the velocity of a particle at the point $x$ is <span id="eq-8-29"></span>

$$
v[\mu](x)=(I-xx^{\mathsf T})
       \frac{\int\mathrm{e}^{\beta x\cdot y}y\,\mu(\mathop{}\!\mathrm{d}y)}
            {\int\mathrm{e}^{\beta x\cdot y}\,\mu(\mathop{}\!\mathrm{d}y)}, \tag{8.29}
$$

and the conservation of the number of particles gives the continuity equation <span id="eq-8-30"></span>

$$
\partial_s\mu+\operatorname{div}_{\mathbb S^{d-1}}
                     (\mu v[\mu])=0. \tag{8.30}
$$

With a sum of delta functions these equations are exact. To replace it by a smooth density we have to take the limit of a large number of tokens, and to know up to which depth the approximation is valid.

Dong, Cordonnier and Loukas studied a network that has only layers of attention, without residual sums and MLPs, and proved that its output approaches a matrix of rank one very fast with the depth ([[nn-llm-references#dong2021|Dong et al. 2023]]). They also found that the residual sums and the MLPs avoid this. Our two particles show the same tendency in the simplest case, and the complete decoder of equation [[nn-llm-chapter-3-transformer-block#eq-3-21|(3.21)]] has the two ingredients that act against it.

> [!question] Checkpoint 4: Alignment or rank?
>
> In one layer of a trained model almost all the overlaps $c_{ij}$ are close to one. In another layer the participation rank is close to one. Do we know the same thing about the two layers? What should we measure to distinguish a group of aligned vectors from two opposite groups?

<span id="sec-8-6"></span>

## 8.6 Seminar: what would a learning transition mean?

To predict a token a model can use the position of the previous ones or their content. A rule that always copies the previous token uses the position. The induction head of section [[nn-llm-chapter-4-weights-and-circuits#sec-4-4|4.4]] looks for an equal token, wherever it is, and uses the content. Suppose that both strategies work for a certain set of data. Which one does the model learn, and can it change from one to the other when the number of examples increases?

To answer we need a situation in which the two can be distinguished. One possibility is to produce the data with a rule that uses the content of the tokens in a known direction $\bm w_*$, and to compare it with the direction $\bm w$ that the model learned, <span id="eq-8-31"></span>

$$
m_{\rm content}
 =\frac{\left|\bm w\cdot\bm w_*\right|}
        {\left\lVert\bm w\right\rVert\left\lVert\bm w_*\right\rVert}. \tag{8.31}
$$

This is an order parameter of the same type as the overlap with a pattern in the Hopfield model. Cui and collaborators studied a model of attention in which this calculation can be done ([[nn-llm-references#cui2024|Cui et al. 2024]]). The queries and the keys use the same matrix, with a small rank, and the dimension and the number of examples go to infinity with a fixed ratio $\alpha$. In the simplest case the rank is one, and the score of a pair of tokens is proportional to $(\bm w\cdot\bm h_i)(\bm w\cdot\bm h_j)$. Each vector is the sum of the content of the token and a fixed mark of its position, $\bm h_j=\bm c_j+\bm p_j$. If $\bm w$ is aligned with the marks the head looks at the positions, and if it is aligned with $\bm w_*$ it looks at the content. There are then two overlaps to follow, and the rule that produces the data mixes the two types of information. The loss has two minima, and in each of them one of the overlaps vanishes. When $\alpha$ increases, the lowest of the two goes from the solution that uses the position to the solution that uses the content, and in this limit the change is a phase transition.

To see what an effective theory of this change would look like, consider <span id="eq-8-32"></span>

$$
f(m;\alpha)=\frac12(\alpha_0-\alpha)m^2+\frac14 b m^4,\qquad b>0. \tag{8.32}
$$

The minimum is at $m=0$ for $\alpha\leq\alpha_0$ and at $m=\pm\sqrt{(\alpha-\alpha_0)/b}$ above it. This is just Landau’s theory, with the number of examples in place of the temperature. It was not derived from the model of Cui and collaborators, whose threshold and whose order have to be found from its own equations.

In these notes there is already a transition that we calculated completely. In Cover’s problem (section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-2|6.2]]) we have a sequence of systems with increasing $N$, a control parameter $\alpha=P/N$, an order parameter, which is the probability that a random classification can be realized, and a width that decreases as $N^{-1/2}$. The threshold $\alpha_c=2$ comes from the exact expression [[nn-llm-chapter-6-capacity-and-replicas#eq-6-4|(6.4)]], without any fit. When we read that a trained model has a transition, we can ask which of these four ingredients were presented. We should also remember that a theorem about the minimum of the loss does not say that training finds it in the time of an experiment.

> [!question] Checkpoint 5: Four ingredients
>
> Cover’s problem has a sequence of systems, a control parameter, an order parameter, and a width that can be calculated. Choose a published figure in which the accuracy in some task increases abruptly with the size of the model. Which of the four are in the figure? Which would we have to obtain before calling it a phase transition?

<span id="sec-8-7"></span>

## 8.7 Seminar: scaling laws and apparent thresholds

The loss of a language model decreases when we use a larger network or more data, and we would like to know how fast. Kaplan and collaborators ([[nn-llm-references#kaplan2020|Kaplan et al. 2020]]) and Hoffmann and collaborators ([[nn-llm-references#hoffmann2022|Hoffmann et al. 2022]]) trained families of models and fitted the results with power laws. In a critical system the exponents are universal, and we know why. Here they are the result of a fit, and depend on how the models were trained and evaluated.

Let $N_p$ be the number of parameters and $D$ the number of tokens used in training. A simple form that includes both is <span id="eq-8-33"></span>

$$
\mathcal L(N_p,D)=\mathcal L_\infty+
                  aN_p^{-\alpha}+bD^{-\delta},\qquad
 a,b,\alpha,\delta>0 , \tag{8.33}
$$

where $\mathcal L_\infty$ is also fitted to the data. It would be the entropy of the texts if the form were valid up to infinite resources, which nobody can verify.

Suppose now that the resources are limited. The cost of training is approximately $C=c_0N_pD$, where $c_0$ is the number of operations for each parameter and each token. Is it better to have a large model that reads little, or a small one that reads a lot? Substituting $D=C/(c_0N_p)$ in equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-33|(8.33)]] and differentiating with respect to $\log N_p$ we find that at the minimum the two terms satisfy <span id="eq-8-34"></span>

$$
\alpha aN_p^{-\alpha}
 =\delta bD^{-\delta},\qquad
 N_p^*=
 \left(\frac{\alpha a}{\delta b}\right)^{1/(\alpha+\delta)}
 \left(\frac{C}{c_0}\right)^{\delta/(\alpha+\delta)} , \tag{8.34}
$$

and $D^*\propto C^{\alpha/(\alpha+\delta)}$. Therefore the two resources should grow together, with exponents that add to one.

> [!info] Status: empirical
>
> Equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-33|(8.33)]] is a fit, valid for the sizes, the data and the training method of each study. Equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-34|(8.34)]] is the exact minimum of this form when the cost is fixed, and has the same limitations.

> [!example] Worked example: A power law without a critical point
>
> If $\alpha=\delta=\frac12$ and $a=b$, the minimum is at $N_p=D$. When the cost is multiplied by $16$, each of the two resources is multiplied by $4$, and the excess $\mathcal L-\mathcal L_\infty$ is divided by $2$. Nothing special happens for any finite value of $C$. We are used to finding power laws at critical points, but a power law alone does not show that there is one.

<span id="sec-8-7-1"></span>

### 8.7.1 Learning the training set first and the rule later

Consider the addition of two integers modulo $p$. There are $p^2$ possible questions, the network sees a part of them during training, and the others are used to test it. In some experiments with small tasks of this type the network first learns the answers that it saw, and makes many mistakes in the others. If training continues for much longer, the error in the new questions also goes to zero. This is called *grokking* ([[nn-llm-references#power2022|Power et al. 2022]]).

Here the two losses of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-3|1.3]], the loss on the training set and the expected loss, which is the one that we would like to control, have very different histories. The effect depends on the fraction of the questions that is used in training, on the initial parameters, and on a term such as $\frac\kappa2\left\lVert\theta\right\rVert^2$ that penalizes large parameters, so that the same experiment has to be repeated with different choices. A delay is not yet a phase transition, for the reasons that we discussed in the previous section.

<span id="sec-8-7-2"></span>

### 8.7.2 A threshold produced by the way we measure

Suppose that a task has $m$ steps, that each is correct with probability $p$, and that the steps are independent. If we count only the answers in which everything is correct, the mean result is <span id="eq-8-35"></span>

$$
P_{\rm all}=p^m . \tag{8.35}
$$

For $m=20$, when $p$ goes from $0.8$ to $0.9$ and to $0.95$, $P_{\rm all}$ goes from $0.012$ to $0.12$ and to $0.36$. A small and smooth improvement in each step appears as a sudden improvement in the task.

With a single question the effect can be even stronger. If the correct answer has probability $p$ and the other $1-p$, and we always choose the more probable of the two, the result is wrong for $p<1/2$ and correct for $p>1/2$, while the loss $-\log p$ changes smoothly. The model is the same in the two cases, and what changed was the way we measure. Schaeffer, Miranda and Koyejo argue that this explains several of the abilities that seemed to emerge suddenly in large models ([[nn-llm-references#schaeffer2023|Schaeffer et al. 2023]]). This does not exclude that there are real changes of behavior, but before looking for one we should look at a quantity that changes smoothly.

> [!question] Checkpoint 6: What was sharp?
>
> In a family of models the number of completely correct answers increases abruptly with the size, while the loss in the same texts decreases smoothly. What can we conclude? What else would we need to know before speaking of a phase transition?

> [!note] Ideas for projects
>
> *On paper.* Find the exact conditional probabilities of an Ising ring in a magnetic field, and the head that writes it. Compare the pseudolikelihood with the likelihood of the model that writes the spins in order, for the same data. Extend section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-3-3|8.3.3]] to a larger ring.\
> *With a computer.* Generate configurations of a small Potts model, recover its couplings with equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-3|(8.3)]], and compare them in the zero-sum gauge. Measure the overlaps and the participation rank along the layers of a public model, before and after removing one of its components. Measure the entropy of the rows of the attention matrices and compare it with that of uniform weights under the same causal mask (section [[nn-llm-chapter-5-training-and-generation#sec-5-4|5.4]]).

<span id="sec-8-8"></span>

## 8.8 Exercises

> [!todo] <span id="ex-8-1"></span>Exercise 8.1 (Core)
>
> For $q=2$, consider the table $J=\left(\begin{smallmatrix}1&2\\3&4\end{smallmatrix}\right)$. Calculate the combination [[nn-llm-chapter-8-spins-and-free-energy#eq-8-8|(8.8)]] and the table $J^0$ of equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-9|(8.9)]]. Do the two spins interact? Repeat for $J=\left(\begin{smallmatrix}1&0\\0&1\end{smallmatrix}\right)$, and find the value of $K$ of the equivalent Ising spins.

> [!todo] <span id="ex-8-2"></span>Exercise 8.2 (Core)
>
> We fit a separate model for each of two Ising spins, and find that $s_1$ is a spin in the field $as_2$ and $s_2$ is a spin in the field $bs_1$. Show that there is a distribution $P(s_1,s_2)$ with these conditional probabilities only if $a=b$.

> [!todo] <span id="ex-8-3"></span>Exercise 8.3 (Core)
>
> Consider three Ising spins in an open chain, with the same coupling $K$ in the two bonds. In a set of configurations, let $\widehat c$ be the mean value of $\frac12(s_1s_2+s_2s_3)$ and $\widehat f$ the fraction in which $s_1=s_3$. Show that the maximum likelihood gives $\tanh K=\widehat c$ and that the pseudolikelihood gives $\tanh K+\widehat f\tanh2K=2\widehat c$. Verify that the two agree when $\widehat c$ and $\widehat f$ have the exact values of the model. What do they give if half of the configurations have the two bonds satisfied and the other half only one?

> [!todo] <span id="ex-8-4"></span>Exercise 8.4 (Core)
>
> \(a\) Derive equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-17|(8.17)]] and verify that it agrees with equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-16|(8.16)]] for $n=2$. (b) Use equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-18|(8.18)]] to calculate the probability that $s_2=s_1$ in the ring of four spins with $K=\log2$, and compare it with the value of section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]]. (c) In a long ring with $K=\log2$, in how many of the last steps is the coupling of the next spin with $s_1$ larger than one percent of $K$?

> [!todo] <span id="ex-8-5"></span>Exercise 8.5 (Core)
>
> The head of section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-3|8.3]] writes the ring with coupling $K$. We now use it with the decoding temperature $\tau=\frac12$, dividing by $\tau$ the field of each step. Do we obtain the ring with coupling $2K$? Answer first for a network that writes an open chain. For $K=\log2$, compare the coupling between $s_3$ and $s_1$ with the value that it should have.

> [!todo] <span id="ex-8-6"></span>Exercise 8.6
>
> Derive $R_{\rm part}=2/(1+c^2)$ for two unit vectors. What happens at $c=-1$? Compare with the case of consensus.

> [!todo] <span id="ex-8-7"></span>Exercise 8.7
>
> For two particles in [[nn-llm-chapter-8-spins-and-free-energy#eq-8-23|(8.23)]] with $\beta>0$, find the equation for $c(s)$. Does the alignment become faster when $\beta$ increases?

> [!todo] <span id="ex-8-8"></span>Exercise 8.8
>
> Minimize [[nn-llm-chapter-8-spins-and-free-energy#eq-8-33|(8.33)]] with $C=c_0N_pD$ fixed. Suppose now that an architecture applies each block $R$ times, with the same parameters and a cost $R$ times larger. What changes in the calculation, and what would we have to measure to know whether the repetition is worth its cost?

<span id="sec-8-9"></span>

## 8.9 Answers and calculation checks

**Checkpoint 1.** They should calculate the combinations [[nn-llm-chapter-8-spins-and-free-energy#eq-8-8|(8.8)]], or put the two tables in the zero-sum gauge. If the results are equal, the difference was only in the fields. The normalization $Z$ is the same for all the colors of the hidden spin and cancels in its conditional probability.

**Checkpoint 2.** In the configurations that the network writes, $w=\frac12 \mathrm{e}^{-\beta H}/\pi=\frac12Z$, without fluctuations. Then $\log w=\log Z-\log2$, and $F_\theta-F=\frac1\beta\log2$. Divided by the number of spins this goes to zero in a large system, as it must, since each of the two phases has the same free energy per spin as the mixture. What shows the problem is the mean magnetization, which is zero in the Gibbs distribution and positive in the network. In a ferromagnet we can correct it with the symmetry, writing $\bm s$ or $-\bm s$ with equal probabilities. In a system whose valleys are not related by a symmetry we may not know that something is missing.

**Checkpoint 3.** The spins $s_5$ and $s_6$ are missing, the path from $s_4$ to $s_1$ has three bonds, and the coupling is $K_3$, with $\tanh K_3=u^3$. In the open chain the sum over $s_5$ and $s_6$ is $(2\cosh K)^2$ for any value of $s_4$, and the network only needs $s_3$. In a magnetic field this sum depends on $s_4$, and acts as an additional field on it. The network still needs only $s_3$, but this field depends on how many spins are missing. Far from the end it is constant, and it is the contribution of the eigenvector mentioned in section [[nn-llm-chapter-1-prediction-and-loss#sec-1-6|1.6]].

**Checkpoint 4.** Overlaps close to one mean that the vectors are aligned. A rank close to one also allows vectors in opposite directions on the same line. The mean direction, or the signs of the overlaps, distinguish the two cases.

**Checkpoint 5.** The size of the model gives the sequence of systems and the control parameter, and these two are usually present. The accuracy is only an order parameter if we know how it should behave in the limit, and this is seldom discussed. The width requires several sizes, repeated with different initial parameters, and it is the ingredient that is missing most often.

**Checkpoint 6.** We conclude that the number of completely correct answers changed fast in this interval of sizes. The same smooth improvement can produce this result, as in equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-35|(8.35)]]. To speak of a transition we would need the four ingredients of the previous checkpoint.

**Exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-1|8.1]].** The combination is $1-3-2+4=0$. The means of the rows are $1.5$ and $3.5$, those of the columns are $2$ and $3$, and $\bar J=2.5$, so that $J^0=0$. The table can be replaced by fields, and the two spins do not interact. In the second table the combination is $2=4K$, so that $K=\frac12$, and $J^0=\left(\begin{smallmatrix}1/2&-1/2\\-1/2&1/2\end{smallmatrix}\right)$, which is $Kss'$ with $s,s'=\pm1$.

**Exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-2|8.2]].** The ratio $P(+,+)P(-,-)/[P(+,-)P(-,+)]$ can be calculated in two ways. With the probabilities of $s_1$ for fixed $s_2$ it is $\mathrm{e}^{2a}\,\mathrm{e}^{2a}=\mathrm{e}^{4a}$, and with those of $s_2$ for fixed $s_1$ it is $\mathrm{e}^{4b}$. Therefore $a=b$.

**Exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-3|8.3]].** The probability of a configuration is $\exp[K(s_1s_2+s_2s_3)]/[2(2\cosh K)^2]$, and the loss is $\log2+2\log(2\cosh K)-2K\widehat c$, whose minimum is at $\tanh K=\widehat c$. In the pseudolikelihood the spins $s_1$ and $s_3$ have the normalization $2\cosh K$, and $s_2$ has $2\cosh2K$ if $s_1=s_3$ and $2$ if $s_1\neq s_3$. Each bond appears twice, and the sum of the three losses is

$$
2\log(2\cosh K)+\widehat f\log(2\cosh2K)+(1-\widehat f)\log2-4K\widehat c .
$$

The derivative gives the condition of the text. With the exact values $\widehat c=u$ and $\widehat f=\frac12(1+u^2)$, and $\tanh2K=2u/(1+u^2)$, it is $\tanh K+u=2u$. In the last set $\widehat c=\widehat f=\frac12$. The likelihood gives $K=\frac12\log3\simeq0.549$ and the pseudolikelihood gives $K\simeq0.647$.

**Exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-4|8.4]].** (a) The derivation is that of the text, repeated $n-1$ times. For $n=2$, $\tanh\left(\frac12\log\cosh2K\right)=\frac{\cosh2K-1}{\cosh2K+1}=\tanh^2K$. (b) The field on $s_2$ is $(K+K_3)s_1$, and

$$
\tanh(K+K_3)=\frac{u+u^3}{1+u^4}=\frac{255}{353},
$$

so that the probability is $\frac{304}{353}$, as before. (c) For small values $K_n\simeq u^n$, and the condition is $(3/5)^n>0.0069$, which is satisfied up to $n=9$. Only in the last nine steps is the first spin important.

**Exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-5|8.5]].** In the open chain the field $Ks_i$ becomes $2Ks_i$, and we obtain the chain with coupling $2K$. In the ring the last step is also correct, with the field $2K(s_3+s_1)$. But in the previous step the coupling between $s_3$ and $s_1$ is $2K_2=\log\cosh2K\simeq0.754$, while in the ring with coupling $2K$ it should be $\frac12\log\cosh4K\simeq1.042$. The effective couplings are not proportional to $K$, and what the network writes is not the Gibbs distribution of the ring at another temperature. This is the same effect that we found in section [[nn-llm-chapter-5-training-and-generation#sec-5-6|5.6]] for answers with several tokens.

**Exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-6|8.6]].** The matrix of the scalar products, $\left(\begin{smallmatrix}1&c\\c&1\end{smallmatrix}\right)$, has eigenvalues $1\pm c$, which are the squared singular values, and the formula follows from [[nn-llm-chapter-8-spins-and-free-energy#eq-8-22|(8.22)]]. At $c=-1$ the rank is one and the mean direction vanishes, while in the consensus the rank is also one and $\left\lVert\bm m\right\rVert=1$.

**Exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-7|8.7]].** The weight that each particle gives to the other is $1/[1+\mathrm{e}^{\beta(1-c)}]$, and <span id="eq-8-36"></span>

$$
\dot c=\frac{2(1-c^2)}{1+\mathrm{e}^{\beta(1-c)}} . \tag{8.36}
$$

For $\beta=0$ this is equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-27|(8.27)]]. When $\beta$ increases the velocity decreases for any $c$ between $-1$ and $1$, because each particle gives more weight to itself. The final state is the same, and it takes longer to reach it.

**Exercise [[nn-llm-chapter-8-spins-and-free-energy#ex-8-8|8.8]].** As a function of $\log N_p$ the excess is the sum of two exponentials, one decreasing and the other increasing, and the minimum is equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-34|(8.34)]]. With the repetition the cost is $c_0RN_pD$, and $C/c_0$ is replaced by $C/(c_0R)$, so that with the same cost both resources decrease. The repetition is only worth it if it also changes $a$, $b$ or the exponents, and this has to be measured.

[[nn-llm-chapter-7-wide-networks|← Chapter 7]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-9-diffusion|Chapter 9 →]]
