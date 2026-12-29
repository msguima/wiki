---
title: "1. First prediction, loss and correlations"
type: course-note
course: nn-llm-syllabus
aliases:
  - courses/neural-networks-llms-course/notes/week-01-inferring-a-distribution
  - courses/neural-networks-llms-course/notes/week-02-transfer-matrix-and-finite-text
  - courses/neural-networks-llms-course/nn-llm-start-here
modified: 2026-12-29
---

[[nn-llm-preface|← Preface]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-2-memory-and-attention|Chapter 2 →]]

> [!abstract] Lectures 1 and 2
>
> A complete prediction from a small decoder; fitting a probability to observations; conditional probabilities, Gibbs measures and transfer matrices; four Ising spins in an open chain and in a ring.

> [!note] Study tracks for Lectures 1 and 2
>
> *At the board:* Lecture 1 follows section [[nn-llm-chapter-1-prediction-and-loss#sec-1-1|1.1]] and section [[nn-llm-chapter-1-prediction-and-loss#sec-1-2|1.2]], up to the loss of a whole text in equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-11|(1.11)]]. The bound on the size of a step, equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-9|(1.9)]], can be left for reading. Lecture 2 covers section [[nn-llm-chapter-1-prediction-and-loss#sec-1-3|1.3]], the Gibbs form of the probabilities in section [[nn-llm-chapter-1-prediction-and-loss#sec-1-4|1.4]], up to the end of the subsection on learning a set of scores, the chain with two letters of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-6|1.6]] and the four spins of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-6-2|1.6.2]].\
> *Further reading in this chapter:* the decoding temperature (section [[nn-llm-chapter-1-prediction-and-loss#sec-1-4-2|1.4.2]]), to which we return in chapter [[nn-llm-chapter-5-training-and-generation|5]]; perplexity and mutual information (section [[nn-llm-chapter-1-prediction-and-loss#sec-1-5|1.5]]); the transfer matrix for an arbitrary finite memory (section [[nn-llm-chapter-1-prediction-and-loss#sec-1-6-3|1.6.3]]); the correlations measured in real texts (section [[nn-llm-chapter-1-prediction-and-loss#sec-1-7|1.7]]); the entropy rate and the construction of the tokens (section [[nn-llm-chapter-1-prediction-and-loss#sec-1-8|1.8]]).\
> *Optional browser demonstrations:* Experiments 1 and 2 of the [page of demonstrations](https://msguima.github.io/redes-neurais-llms/) show the fit of a model with two outcomes and the chain with two letters.

> [!abstract] What you should be able to do
>
> - Follow a prediction from the tokens of a short context to the probabilities of the next token and to the loss.
>
> - Fit a model with two outcomes by maximum likelihood, and interpret the derivative of the loss as the difference between a predicted and an observed mean.
>
> - Separate the expected loss into the entropy of the source and a relative entropy, and say which part training can reduce.
>
> - Write the probabilities of a model in Gibbs form, and distinguish the energy of a token from the free energy of its context.
>
> - Calculate a correlation length with a transfer matrix, and explain why the fourth spin of a ring depends on the first.

In statistical mechanics we usually know the Hamiltonian of a system and use it to calculate the probability of each configuration. In this course we will often go in the opposite direction, that is, we are given observations and look for a probability distribution that describes them. A language model is a distribution of this kind, fitted to a large collection of texts in such a way that, for any piece of text that we present to it, it gives the probability of each possible continuation.

In this chapter we first follow one prediction from the beginning to the end, in an example so small that all the numbers can be calculated by hand. We then ask how such a model is fitted to observations, what the errors of its predictions measure, and how much of the past it needs to know in order to predict the next symbol. This last question already appears in a chain of Ising spins, and four spins will be enough to show the difficulty that the attention operation of the next chapters has to solve.

<span id="sec-1-1"></span>

## 1.1 A complete first prediction

Consider the sentence *the cat sleeps*. A computer works with numbers, so the first step is to turn the text into a sequence of numbers. For this we cut the text into pieces, called *tokens*, and prepare a numbered list with all the pieces that the model can use. This list is the *vocabulary*, which we denote by $\mathcal{V}$, and $V=\left|\mathcal{V}\right|$ is the number of its entries. If each word is a token, our sentence has three tokens, and what enters the model is the sequence of their positions in the list, for instance $(17,4,209)$, where each number works like the position of a word in a dictionary, in the sense that it identifies the token but its size has no meaning. In the models used in practice a token is often a piece of a word, chosen by a procedure that we will see in section [[nn-llm-chapter-1-prediction-and-loss#sec-1-8-1|1.8.1]], but in the calculations of this course the vocabulary will have only a few letters, so that $AB$ is a text with two tokens. We write $x_t$ for the token that occupies position $t$ of the text, and the same token can of course appear at several positions. Finally, the collection of texts from which a model learns is called its *corpus*.

A *language model* is a rule that gives, for any sequence of tokens $x_1,\ldots,x_t$, the probability of each token that can come next,

$$
p_\theta(x_{t+1}=a\mid x_1,\ldots,x_t),\qquad a\in\mathcal{V},
$$

where $\theta$ denotes all the adjustable numbers of the model, called its *parameters*. The sequence that is already written is the *context*. After *the cat*, for instance, a model fitted to English texts should give a larger probability to *sleeps* than to *the*. To generate a text we draw a token with these probabilities, add it to the context and repeat the calculation, and a model used in this way is called *autoregressive*, because each new token depends on the ones that were already generated.

The models that we will study are called *transformers*, and they go from the tokens to the probabilities in three steps. First, each token is replaced by a vector with $d$ components, read from a table. Then these vectors pass through a sequence of *layers*, and in each layer the vector at a given position receives contributions from the vectors at the previous positions, so that in the end the vector at position $t$ depends on the whole context. Finally, this vector is converted into $V$ numbers, one for each token of the vocabulary, and these numbers into probabilities. A network that performs this calculation is called a *decoder*. The name comes from the first transformer, which was built for translation ([[nn-llm-references#vaswani2017|Vaswani et al. 2017]]) and had two parts, an encoder, which read the sentence in the original language, and a decoder, which wrote the translation one token at a time. The language models that we study here keep only the decoder.

We now carry out this calculation in the smallest example that is still interesting, with one layer and two letters.

> [!example] Worked example: From two tokens to a probability
>
> Take the vocabulary $\mathcal{V}=\{A,B\}$ and vectors with two components. We associate with the tokens the vectors
>
> $$
> A\to\begin{pmatrix}1\\0\end{pmatrix},\qquad
>  B\to\begin{pmatrix}0\\1\end{pmatrix},
> $$
>
> and we want the probability that the context $AB$ is followed by another $B$.
>
> *Combining the positions.* The prediction is read from the last position, which holds the vector of the token $B$. The layer adds to it an average of the vectors at the two positions, with weight $w$ for the first and $1-w$ for the second. The result is
>
> $$
> \bm h_2^{(1)}
>  =\begin{pmatrix}0\\1\end{pmatrix}
>  +w\begin{pmatrix}1\\0\end{pmatrix}
>  +(1-w)\begin{pmatrix}0\\1\end{pmatrix}
>  =\begin{pmatrix}w\\2-w\end{pmatrix},
>  \qquad w=\frac{1}{1+\mathrm{e}^{1/\sqrt2}}\simeq0.330238,
> $$
>
> where the lower index is the position and the upper index counts the layers. The weight $w$ is also calculated by the model, from the vectors of the two tokens, by the operation called *attention*, which we derive in chapter [[nn-llm-chapter-2-memory-and-attention|2]] and apply to this example in section [[nn-llm-chapter-3-transformer-block#sec-3-4|3.4]]. For now we take its value as given. Note that the first component of $\bm h_2^{(1)}$ is different from zero only because there is an $A$ in the context.
>
> *From the vector to the probabilities.* We take the two components of $\bm h_2^{(1)}$ as the scores of the two letters, $z_A=w$ and $z_B=2-w$. A score can be any real number and the scores do not add to one, so to obtain probabilities we take their exponentials, which are positive, and divide by the sum,
>
> $$
> \begin{aligned}p_\theta(B\mid AB)
>  &=\frac{\mathrm{e}^{2-w}}{\mathrm{e}^w+\mathrm{e}^{2-w}}
>  =\frac{1}{1+\mathrm{e}^{-2(1-w)}}\simeq0.792412,\\ p_\theta(A\mid AB)&=1-p_\theta(B\mid AB)\simeq0.207588.\end{aligned}
> $$
>
> *Changing the first letter.* If the context is $BB$, the two positions hold the same vector, and their average is this same vector for any value of the weights. The last position ends with $(0,2)^{\mathsf T}$, and $p_\theta(B\mid BB)=\mathrm{e}^2/(1+\mathrm{e}^2)\simeq0.880797$. The last letter is the same in the two contexts, and therefore the difference between the two predictions comes from the first one, which reached the last position through the average.

We chose the vectors of this example by hand, in order to have a short calculation, and its probabilities do not describe any real text. To make them describe a collection of texts we have to adjust the parameters of the model. But first we need a way to evaluate a prediction. Suppose that the context $AB$ was taken from a text in which the next token is $B$. We measure the quality of the prediction by the number $-\log p_\theta(B\mid AB)\simeq0.232674$, called the *loss*, which vanishes when the model gives probability one to what actually happened and grows without limit when this probability goes to zero. If the next token were $A$, the loss would be $-\log p_\theta(A\mid AB)\simeq1.572198$. We will see in the next section why the logarithm appears. The logarithms in these notes are natural, and the corresponding unit is the *nat*.

The last part of the calculation has the same form in a model of any size. Let $\bm h_t^{(L)}\in\mathbb R^d$ be the vector at position $t$ after $L$ layers. A linear map followed by a shift, called the *readout*, converts this vector into $V$ scores, and the exponentials and the normalization convert the scores into probabilities, <span id="eq-1-1"></span>

$$
p_\theta(x_{t+1}=a\mid x_1,\ldots,x_t)
 =\mathop{\mathrm{softmax}}\!\left(W_U\bm h_t^{(L)}+\bm b_U\right)_a
 \equiv \frac{\exp\!\left[\left(W_U\bm h_t^{(L)}+\bm b_U\right)_a\right]}
 {\sum_{y\in\mathcal{V}}\exp\!\left[\left(W_U\bm h_t^{(L)}+\bm b_U\right)_y\right]}, \tag{1.1}
$$

where the matrix $W_U\in\mathbb R^{V\times d}$ and the vector $\bm b_U\in\mathbb R^V$ are adjustable. In the example, $W_U$ was the identity and $\bm b_U$ was zero. The scores are usually called *logits*, and the function that turns them into probabilities is called *softmax*. Note that it has the form of the Boltzmann weights of a system with $V$ states divided by the partition function, a relation that we explore in section [[nn-llm-chapter-1-prediction-and-loss#sec-1-4|1.4]].

We chose the vectors and found that the probability of $B$ after $AB$ is about $0.79$. Suppose now that $AB$ occurs four times in our text, and that on three of these occasions it is followed by $A$. The prediction of our decoder is not good. What probability should it have given to $A$, and how would we go about finding it? To answer we only need to look at the two scores. With the values $s(A)=+1$ and $s(B)=-1$ we can write them together as $z_s=1+(w-1)s$, and the common term cancels in the normalization,

$$
p_\theta(s\mid AB)=\frac{\mathrm{e}^{z_s}}{\mathrm{e}^{z_A}+\mathrm{e}^{z_B}}
 =\frac{\mathrm{e}^{(w-1)s}}{2\cosh(w-1)} .
$$

That is, the whole calculation that led from the context to the prediction ended in a single number, $w-1\simeq-0.67$, which acts on the next letter as a magnetic field acts on a spin. Finding a better prediction for this context means finding a better field, and this is a problem that we can solve completely.

<span id="sec-1-2"></span>

## 1.2 Fitting a model to observations

<span id="sec-1-2-1"></span>

### 1.2.1 Two possible continuations

Consider then a single context, $AB$, which can be followed by $A$ or by $B$. We label the two continuations by $s=+1$ and $s=-1$, as we do with the two orientations of a spin. Any distribution that gives a nonzero probability to both can be written in the form <span id="eq-1-2"></span>

$$
p_\theta(s)=\frac{\mathrm{e}^{\theta s}}{Z(\theta)},\qquad
Z(\theta)=2\cosh\theta , \tag{1.2}
$$

where the real number $\theta$ is the only parameter of the model. In fact, the ratio between the two probabilities is $\mathrm{e}^{2\theta}$, and it takes every positive value when $\theta$ runs over the real line. For $\theta>0$ the model favors $A$, for $\theta<0$ it favors $B$, and for $\theta=0$ the two continuations are equally probable. The decoder of the previous section gave us this distribution with $\theta=w-1$.

We know this distribution well. It describes a spin in a magnetic field, with $\theta$ in place of the field divided by the temperature, and $Z(\theta)$ is its partition function. The mean value of $s$ is then the magnetization, <span id="eq-1-3"></span>

$$
\left\langle s\right\rangle_\theta=\sum_{s=\pm1}s\,p_\theta(s)
=\partial_\theta\log Z=\tanh\theta . \tag{1.3}
$$

Of course, there is no magnet and no heat bath in our problem, and we use this form because we know how to calculate its normalization and its response to a change of $\theta$.

Suppose now that the context $AB$ appeared $M$ times in the corpus, followed by the continuations $s_1,\ldots,s_M$, and that we want the value of $\theta$ that best describes these observations. If we treat them as independent, the probability that the model gives to the whole set is the product <span id="eq-1-4"></span>

$$
R(\theta)=\prod_{a=1}^{M}p_\theta(s_a). \tag{1.4}
$$

Since the observations are fixed, this is a function of $\theta$, called the *likelihood*, and we choose the value of $\theta$ for which the data that we have are as probable as possible. This criterion is known as maximum likelihood. Note that it does not assume that the data were produced by the model. It only selects, among the distributions of a given family, the one that makes the data most probable.

A product of many probabilities is an extremely small number, and it is more convenient to work with its logarithm, which turns the product into a sum. Since the logarithm is an increasing function, the position of the maximum does not change. We also divide by $M$, to obtain a quantity per observation, and change the sign, so that the best value of $\theta$ is at a minimum. The result is <span id="eq-1-5"></span>

$$
\widehat{\mathcal L}(\theta)
=-\frac1M\log R(\theta)
=\log(2\cosh\theta)-\theta\widehat m,\qquad
\widehat m=\frac1M\sum_{a=1}^{M}s_a , \tag{1.5}
$$

where $\widehat m$ is the mean of the observed signs. This function is called the *training loss*. It is the average over the observations of the number $-\log p$ that we used to evaluate the prediction of the previous section, and now we see where the logarithm comes from. Note also that the observations enter only through their mean.

To find the minimum we differentiate with respect to $\theta$, <span id="eq-1-6"></span>

$$
\frac{\mathop{}\!\mathrm{d}\widehat{\mathcal L}}{\mathop{}\!\mathrm{d}\theta}=\tanh\theta-\widehat m
 =\left\langle s\right\rangle_\theta-\widehat m, \tag{1.6}
$$

<span id="eq-1-7"></span>

$$
\frac{\mathop{}\!\mathrm{d}^2\widehat{\mathcal L}}{\mathop{}\!\mathrm{d}\theta^2}=\operatorname{sech}^2\theta
 =\operatorname{Var}_\theta(s)>0. \tag{1.7}
$$

The first derivative is the difference between the mean predicted by the model and the mean observed in the data, and therefore at the minimum the two means are equal. The second derivative is the variance of $s$ in the model, which is positive for every finite $\theta$, so the loss has at most one minimum, and it exists whenever $|\widehat m|<1$. Both relations are familiar from statistical mechanics, where the derivatives of $\log Z$ with respect to the field give the magnetization and its fluctuations.

> [!example] Worked example: Three observations in four
>
> In our four observations $A$ appeared three times and $B$ once. Then $\widehat m=(3-1)/4=1/2$, and the condition $\tanh\theta_*=1/2$ gives
>
> $$
> \theta_*=\frac12\log3\simeq0.549,\qquad
> p_{\theta_*}(+1)=\frac34,\qquad p_{\theta_*}(-1)=\frac14.
> $$
>
> That is, the best model reproduces the observed frequencies. Its loss is $-\frac34\log\frac34-\frac14\log\frac14\simeq0.5623$ nats, smaller than the value $\log2\simeq0.6931$ that we obtain with equal probabilities. And the decoder? Averaging the two losses that we calculated in the previous section, we find $(3\times1.572198+0.232674)/4\simeq1.2373$. Its field, $w-1\simeq-0.67$, has the wrong sign.
>
> But what happens if the four observations are equal? In this case $\widehat m=\pm1$, and the equation $\tanh\theta=\pm1$ has no solution for finite $\theta$. The loss keeps decreasing as $\theta\to\pm\infty$, and the probability of the continuation that was never observed goes to zero.

Can we correct the decoder by changing only the weight $w$? As the weight of an average, $w$ lies between $0$ and $1$, and the field $w-1$ is never positive. Therefore this decoder never gives to $A$ a probability larger than $1/2$, and to describe our four observations we would have to change also the vectors or the readout. We see here, in a very small model, that the form of a network limits what it can learn, whatever the data are.

For the field $\theta$ we could solve the equation for the minimum. In general this is not possible, and the minimum is approached in steps, each in the direction in which the loss decreases. For our model this means <span id="eq-1-8"></span>

$$
\theta_{\mathrm{new}}
=\theta-\eta\big(\tanh\theta-\widehat m\big),\qquad \eta>0, \tag{1.8}
$$

where the number $\eta$ is called the *learning rate*. This method is known as *gradient descent*. If the predicted mean is larger than the observed one, the step decreases $\theta$, as it should.

How large can the step be? Taylor’s theorem, with the remainder written at second order, gives the loss at the new point, <span id="eq-1-9"></span>

$$
\widehat{\mathcal L}(\theta-\eta\widehat{\mathcal L}')
 =\widehat{\mathcal L}(\theta)
  -\eta(\widehat{\mathcal L}')^2
  +\tfrac12\eta^2\widehat{\mathcal L}''(\zeta)(\widehat{\mathcal L}')^2 , \tag{1.9}
$$

where $\zeta$ is some point between the old value of $\theta$ and the new one. The second term lowers the loss and the third raises it, so a step that is too large can jump over the minimum and end at a larger loss. But in our model the curvature [[nn-llm-chapter-1-prediction-and-loss#eq-1-7|(1.7)]] is never larger than one. Therefore the loss changes by at most $-\eta\left(1-\eta/2\right)(\widehat{\mathcal L}')^2$, and this is negative for $0<\eta<2$ whenever the derivative is different from zero. That is, the largest curvature determines the largest step for which we can guarantee that the loss decreases. This limit cannot be improved. For $\widehat m=0$ the minimum is at $\theta=0$, where the curvature is equal to one, and close to this point the rule [[nn-llm-chapter-1-prediction-and-loss#eq-1-8|(1.8)]] multiplies $\theta$ by $1-\eta$, a factor that for $\eta>2$ is smaller than $-1$, so that $\theta$ moves away from the minimum, changing sign at each step.

<span id="fig-1-1"></span>![[nn-llm-fig-1-1.svg|Figure 1.1]]

**Figure 1.1.** The loss for $\widehat m=1/2$. The observations are fixed and only the parameter $\theta$ varies. The point marks the minimum, $\theta_*=\frac12\log3$.

> [!question] Checkpoint 1: What is changing?
>
> Starting from $\theta=0$, take one step with $\eta=1/2$ for the sample of the example, $\widehat m=1/2$. Does the probability of $A$ increase or decrease? What would be different if we were using the model, with $\theta$ fixed, to generate a continuation? The answers are in Section [[nn-llm-chapter-1-prediction-and-loss#sec-1-10|1.10]].

<span id="sec-1-2-2"></span>

### 1.2.2 From one context to a whole text

A language model has to give a distribution for each context, and we now want the probability of a whole text. We write the text as $x_1,\ldots,x_T$, with $x_t\in\mathcal{V}$, and denote by $x_{<t}$ the tokens that come before position $t$. For three tokens the definition of conditional probability gives $p_\theta(a,b,c)=p_\theta(a)\,p_\theta(b\mid a)\,p_\theta(c\mid a,b)$. For $T$ tokens we have, in the same way, <span id="eq-1-10"></span>

$$
p_\theta(x_1,\ldots,x_T)
=\prod_{t=1}^{T}p_\theta(x_t\mid x_{<t}). \tag{1.10}
$$

This is an identity, which holds without any assumption of independence because each factor may depend on all the previous tokens. Therefore, to assign a probability to any text it is enough to know how to predict the next token from the previous ones, and this is what the model does. For the first token the context is empty, or contains only a special symbol that marks the beginning of the text. We consider here texts with a fixed length $T$, but if the length can vary the model must also predict where the text ends, and another special symbol is used for this.

Taking the logarithm, changing the sign and dividing by the number of tokens, we obtain the loss of the model on this text, <span id="eq-1-11"></span>

$$
\widehat{\mathcal L}_T(\theta)
=-\frac1T\sum_{t=1}^{T}\log p_\theta(x_t\mid x_{<t}). \tag{1.11}
$$

This is the same quantity as in Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-5|(1.5)]], now with one term for each position of the text, and the positions where the model gave a small probability to the token that actually appeared are the ones that contribute the most. During training, both the contexts and the tokens to be predicted are taken from the corpus, while during generation each token that is drawn becomes part of the next context. If the corpus has many documents we treat them as independent, add their logarithms and divide by the total number of tokens.

Up to this point nothing depends on neural networks. We have a family of distributions, a criterion to choose one of them, and a procedure to approach the best choice. The network will give us the family, that is, a flexible way to write how the probabilities depend on the context.

<span id="sec-1-3"></span>

## 1.3 Prediction error, entropy and generalization

A small training loss tells us that the model describes well the observations that were used to fit it. But we want to predict texts that were not used. A model with many parameters can reproduce accidents of the sample that will not appear again, and this failure is called *overfitting*. For this reason the data are separated into two parts, a *training set*, with which we adjust the parameters, and an *evaluation set*, which is never used in the fit. In this section we define the loss that we would like to control and ask how small it can be.

<span id="sec-1-3-1"></span>

### 1.3.1 The loss we would like to control

To write the loss on texts that we have not seen, we need a name for whatever produces the texts, and we call it the *source*. This is an idealization, in which we imagine a mechanism that produces pairs formed by a context $c$ and the next token $x$ with fixed probabilities $q(c,x)$, and regard our corpus as a finite sample of it. We never observe the source itself. A text with $T$ tokens gives $T$ of these pairs, one for each position, and we can imagine that a pair is produced by drawing a text and then one of its positions at random. The context $c$ is then the beginning of a text, with any length from $0$ to $T-1$, and $q(c,x)$ is $1/T$ times the probability that a text begins with $c$ followed by $x$. From $q(c,x)$ we obtain the probability of each context and the probability of the next token given the context,

$$
q(c)=\sum_xq(c,x),
 \qquad
 q(x\mid c)=\frac{q(c,x)}{q(c)} .
$$

We evaluate the model as before, by the average of $-\log p_\theta$, but now each pair is weighted by the probability with which the source produces it, <span id="eq-1-12"></span>

$$
\mathcal L(\theta)
=-\sum_c q(c)\sum_xq(x\mid c)\log p_\theta(x\mid c). \tag{1.12}
$$

This is the *expected loss*, also called the conditional cross-entropy between the source and the model. For a given context $c$, the inner sum is the average of $-\log p_\theta(x\mid c)$ over the tokens that the source produces after $c$, and the outer sum averages the result over the contexts. That is, Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-12|(1.12)]] is the average of Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-11|(1.11)]] over all the texts that the source can produce. It is the loss that the model would have on an unlimited amount of new text, while Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-11|(1.11)]] is its loss on the text that we have.

For a fixed model, the loss calculated on a sample approaches the expected loss as the sample grows. If the sample has many independent texts, this is the law of large numbers. With a single long text we need more hypotheses, because the contexts keep growing and never repeat, and it is enough that the model has a maximum length of context and that the source is stationary and ergodic. But none of this applies to the training loss, because the model was chosen with the help of the same sample on which it is evaluated. This is why we keep an evaluation set.

<span id="sec-1-3-2"></span>

### 1.3.2 The part of the loss that training can reduce

How small can the expected loss be? Part of it comes from the source, since the text can often continue in several ways after a given context and no model can know in advance which one will occur. The rest comes from the difference between the model and the source. We now separate these two parts, and the separation is exact.

First we need a way to measure how different two distributions are. Suppose that a variable $x$ is produced with probabilities $q(x)$, but we evaluate it with the probabilities $p(x)$ of a model. On average, $-\log p(x)$ exceeds $-\log q(x)$ by <span id="eq-1-13"></span>

$$
D\!\left(q\,\middle\|\,p\right)=\sum_{x:q(x)>0}q(x)\log\frac{q(x)}{p(x)}, \tag{1.13}
$$

where the sum runs over the values of $x$ that $q$ can produce. This quantity, called the *relative entropy* of $q$ with respect to $p$, or Kullback–Leibler divergence, is the price that we pay for using the wrong probabilities, and it is never negative. In fact, the logarithm is a concave function, and Jensen’s inequality gives <span id="eq-1-14"></span>

$$
-D\!\left(q\,\middle\|\,p\right)
 =\sum_{x:q(x)>0}q(x)\log\frac{p(x)}{q(x)}
 \leq\log\sum_{x:q(x)>0}p(x)
 \leq0, \tag{1.14}
$$

where in the last step we used that $p$ is normalized over a set at least as large as the one in the sum. Thus $D\!\left(q\,\middle\|\,p\right)\geq0$, and it vanishes only for $p=q$. Note that if $p$ gives zero probability to a value that $q$ can produce, the relative entropy is infinite. That is, a model that excludes something that does happen pays an infinite price.

Now fix a context $c$, and add and subtract $\log q(x\mid c)$ in the inner average of Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-12|(1.12)]], <span id="eq-1-15"></span>

$$
\begin{aligned}-\sum_xq(x\mid c)\log p_\theta(x\mid c)
&=-\sum_xq(x\mid c)\log q(x\mid c)\\ &\quad+\sum_xq(x\mid c)\log\frac{q(x\mid c)}{p_\theta(x\mid c)}.\end{aligned} \tag{1.15}
$$

The first term depends only on the source, and it is the entropy of the token that follows $c$. The second term is the relative entropy [[nn-llm-chapter-1-prediction-and-loss#eq-1-13|(1.13)]] between the probabilities of the source and those of the model in this context. Averaging over the contexts we obtain <span id="eq-1-16"></span>

$$
\mathcal L(\theta)
=\operatorname{H}_q(X\mid C)+
 \sum_cq(c)D\!\left(q(\cdot\mid c)\,\middle\|\,p_\theta(\cdot\mid c)\right), \tag{1.16}
$$

where the dot stands for the variable that is summed over, $X$ and $C$ denote the next token and its context regarded as random variables, and <span id="eq-1-17"></span>

$$
\operatorname{H}_q(X\mid C)
 =-\sum_cq(c)\sum_xq(x\mid c)\log q(x\mid c) \tag{1.17}
$$

is the *conditional entropy* of the next token given its context.

The parameters appear only in the second term of Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-16|(1.16)]]. Therefore, all that we can gain by adjusting the parameters is a reduction of the relative entropies, one for each context, and the best possible result is to bring all of them to zero. Note that the same parameters are used in all the contexts, so that some of these terms can increase while their weighted sum decreases. The expected loss is then equal to $\operatorname{H}_q(X\mid C)$ and cannot be reduced any further, no matter how many parameters the model has. What remains is the uncertainty of the text itself.

> [!info] Status: exact
>
> Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-16|(1.16)]] is an identity, valid for any distribution $q(c,x)$ and any model. Therefore the conditional entropy is a lower bound for the expected loss. To reach it two conditions are necessary. The family of distributions of the model has to contain the distribution of the source, and the fit has to find it. Note that the bound applies to the expected loss, while the training loss is calculated on a finite sample and can be smaller than the entropy of the source, as the next example shows.

> [!example] Worked example: Fitting the model to a fluctuation
>
> Suppose that the source produces two outcomes with equal probabilities, but that in a sample of four observations three are positive. This is not rare, since it happens with probability $1/4$. As we saw, the best model for this sample has $p(+1)=3/4$ and training loss $0.5623$. The expected loss of the same model is
>
> $$
> -\frac12\log\frac34-\frac12\log\frac14
> =\frac12\log\frac{16}{3}\simeq0.8370.
> $$
>
> A model with equal probabilities has expected loss $\log2\simeq0.6931$, which is also the entropy of the source. Thus the model with the smaller training loss makes the worse predictions for new observations. The difference between the two expected losses is
>
> $$
> \tfrac12\log\tfrac{16}{3}-\log2=\tfrac12\log\tfrac43\simeq0.1438,
> $$
>
> and by Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-16|(1.16)]] it must be equal to the relative entropy between the source and the fitted model. In fact,
>
> $$
> D\!\left(\left(\tfrac 12,\tfrac 12\right)\,\middle\|\,\left(\tfrac 34,\tfrac 14\right)\right)
>  =\tfrac12\log\tfrac23+\tfrac12\log2
>  =\tfrac12\log\tfrac43 .
> $$

> [!question] Checkpoint 2: Which entropy?
>
> If a model always gives probability one to a single token, its own entropy is zero. Does its expected loss also vanish? Say with which distribution each of these two averages is taken.

<span id="sec-1-4"></span>

## 1.4 Statistical weights, softmax and free energy

With two outcomes, one real parameter was enough to write any distribution without zeros. For a vocabulary with $V$ tokens we associate with each possible next token $x$ a real number $z_x(c)$, its score in the context $c$, and define <span id="eq-1-18"></span>

$$
p_\theta(x\mid c)=
\frac{\mathrm{e}^{z_x(c)}}{\sum_{y\in\mathcal{V}}\mathrm{e}^{z_y(c)}}. \tag{1.18}
$$

This is the softmax of Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-1|(1.1)]]. The exponentials guarantee that the probabilities are positive, and the denominator that they add to one. The scores depend on the context and on the parameters, and for the moment we do not need to know how.

Only the differences between scores have a meaning, since $p_\theta(x\mid c)/p_\theta(y\mid c)=\mathrm{e}^{z_x(c)-z_y(c)}$. For instance, a difference of $\log3$ says that one token is three times more probable than the other. If we add the same constant to all the scores the probabilities do not change, and this is the same freedom that we have to choose the zero of the energy. In fact, writing $E_c(x)=-z_x(c)$ we obtain <span id="eq-1-19"></span>

$$
p_\theta(x\mid c)=\frac{\mathrm{e}^{-E_c(x)}}{Z_c},
\qquad Z_c=\sum_y\mathrm{e}^{-E_c(y)},\qquad F_c=-\log Z_c, \tag{1.19}
$$

that is, the Gibbs distribution of a system with $V$ states at $\beta=1$, with partition function $Z_c$ and free energy $F_c$. We can use all the relations of equilibrium statistical mechanics that follow from this form. But we have not introduced a heat bath, nor a dynamics that takes the system to equilibrium, and the value $\beta=1$ only fixes the unit in which the scores are measured.

We will need the same relations for an arbitrary $\beta$ in Section [[nn-llm-chapter-2-memory-and-attention#sec-2-4|2.4]], where an energy of this type controls the dynamics of a memory. For this reason we define the function <span id="eq-1-20"></span>

$$
\mathop{\mathrm{lse}}_\beta(z)=\frac1\beta\log\sum_y\mathrm{e}^{\beta z_y},
\qquad F_c(\beta)=-\mathop{\mathrm{lse}}_\beta(z(c)),\qquad \beta>0, \tag{1.20}
$$

called log-sum-exp. It is a smooth version of the maximum. When $\beta$ is large the sum is dominated by its largest term, and $\mathop{\mathrm{lse}}_\beta(z)\to\max_yz_y$. In the language of statistical mechanics, this says that at zero temperature the free energy is the energy of the ground state.

At $\beta=1$ the loss of a token $x$ observed in the context $c$ is <span id="eq-1-21"></span>

$$
-\log p_\theta(x\mid c)=E_c(x)-F_c. \tag{1.21}
$$

That is, the loss is the energy of the observed token, measured from the free energy of its context. Averaging with the probabilities of the source, we obtain <span id="eq-1-22"></span>

$$
\mathcal L(\theta)
=\sum_c q(c)\left[U_c-F_c\right], \tag{1.22}
$$

where <span id="eq-1-23"></span>

$$
U_c=\sum_xq(x\mid c)E_c(x) \tag{1.23}
$$

is the mean energy that the model assigns to the tokens produced by the source after $c$.

The combination $U-F$ is familiar, since in equilibrium at $\beta=1$ it is the entropy. Is the expected loss then an entropy? The answer depends on how the model compares with the source, because the energies belong to the model while the average in $U_c$ is taken with the probabilities of the source. Suppose that $U_c$ coincides with the mean energy of the model itself, $\sum_xp_\theta(x\mid c)E_c(x)$. Then $U_c-F_c=S_c$, the entropy of the distribution $p_\theta(\cdot\mid c)$. This happens when the model reproduces the probabilities of the source, but it can also happen when it does not, because many distributions have the same mean energy. In this second case, comparing with Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-15|(1.15)]], we find that the entropy of the model exceeds the entropy of the source by exactly the relative entropy,

$$
S_c=-\sum_xq(x\mid c)\log q(x\mid c)
 +D\!\left(q(\cdot\mid c)\,\middle\|\,p_\theta(\cdot\mid c)\right) .
$$

We know this property from statistical mechanics, where the Gibbs distribution is the one with the largest entropy among all the distributions with the same mean energy.

> [!example] Worked example: Equal means and different distributions
>
> Consider a variable with three values, $s=+1,0,-1$, and a model with a single parameter, $p_\theta(s)=\mathrm{e}^{\theta s}/(1+2\cosh\theta)$. This is a spin $1$ in a magnetic field. Suppose that in the data the values $+1$ and $-1$ are equally frequent and the value $0$ never appears. The observed mean is zero, and the loss $\log(1+2\cosh\theta)$ has its minimum at $\theta_*=0$, where the model gives probability $1/3$ to each value. The predicted and the observed means are equal, as they should be at the minimum, but the two distributions are different. The loss of the best model is $\log3\simeq1.0986$, which is its own entropy, while the entropy of the data is $\log2\simeq0.6931$. The difference, $\log\frac32\simeq0.4055$, is the relative entropy between the two, and no other value of $\theta$ makes it smaller. To describe these data we need one more parameter, for instance a term $Ds^2$ in the exponent, which in a magnet represents the anisotropy of the crystal. At $\theta=0$ the probability of $s=0$ becomes $1/(1+2\mathrm{e}^{D})$. It decreases as $D$ grows, but it vanishes only in the limit $D\to+\infty$. This is the same situation that we found with four equal observations.

<span id="sec-1-4-1"></span>

### 1.4.1 Learning a set of scores

We can now repeat for $V$ scores the calculation that we did with one parameter. For a single context in which the token $x$ was observed with frequency $\widehat q_x$, the loss as a function of the scores is

$$
\widehat{\mathcal L}(z)=\log\sum_y\mathrm{e}^{z_y}-\sum_x\widehat q_xz_x .
$$

Differentiating the logarithm of the sum we obtain $p_x$, and differentiating once more we obtain the response of the probabilities to a change of the scores, <span id="eq-1-24"></span>

$$
\frac{\partial\widehat{\mathcal L}}{\partial z_x}=p_x-\widehat q_x,\qquad
\frac{\partial p_x}{\partial z_y}=p_x\delta_{xy}-p_xp_y . \tag{1.24}
$$

The derivative of the loss is again what the model predicts minus what was observed. The second expression defines the matrix $D=\operatorname{diag}(p)-pp^{\mathsf T}$, which is also the matrix of second derivatives of the loss. As in the case of two outcomes, it is a fluctuation. To see this, let $e_x$ be the vector with a one in the entry of the token $x$ and zeros elsewhere. When $x$ is drawn with the probabilities $p$, the covariance of this random vector is $\operatorname{Cov}(e_x)=D$, and for any vector $a$ we have $a^{\mathsf T}Da=\operatorname{Var}(a_x)\geq0$. The variance vanishes only when all the components of $a$ are equal, and this is the common shift of the scores, which does not change the probabilities.

For an arbitrary $\beta$ the same calculation gives $\nabla_z\mathop{\mathrm{lse}}_\beta=\mathop{\mathrm{softmax}}(\beta z)$ and $\nabla_z^2\mathop{\mathrm{lse}}_\beta=\beta D$, with $D$ calculated from the probabilities $\mathop{\mathrm{softmax}}(\beta z)$. In particular, $\mathop{\mathrm{lse}}_\beta$ is a convex function of the scores. We will use both results in Chapter [[nn-llm-chapter-2-memory-and-attention|2]]. But this convexity does not extend to the parameters of a network, because the scores are themselves complicated functions of them.

<span id="sec-1-4-2"></span>

### 1.4.2 Generation and decoding temperature

*(Further reading.)* After the parameters are adjusted, we can still modify the distribution with which the text is generated. The usual way is to divide all the scores by a positive number $\tau$, <span id="eq-1-25"></span>

$$
p^{(\beta)}(x\mid c)
=\frac{\mathrm{e}^{\beta z_x(c)}}{\sum_y\mathrm{e}^{\beta z_y(c)}},
\qquad \beta=\tau^{-1}, \tag{1.25}
$$

where $\tau$ is called the *decoding temperature*. The parameters and the scores stay the same, and only the rule used to draw the tokens changes. As $\beta\to0$ the distribution becomes uniform over the vocabulary, and as $\beta\to\infty$ it concentrates on the token with the largest score, or is shared equally among them if there is more than one. The rule that always chooses a token with the largest score is called *greedy decoding*.

> [!example] Worked example: Changing the temperature of a fitted model
>
> In the model fitted to three observations in four, the ratio between the two probabilities is $3$. At inverse temperature $\beta$ it becomes $3^\beta$, and
>
> $$
> p^{(\beta)}(+1)=\frac{3^\beta}{1+3^\beta}.
> $$
>
> For $\beta=2$, that is, $\tau=1/2$, this probability is $9/10$, although the observed frequency was $3/4$. The data and the scores are the same as before. The texts generated at this temperature are more predictable than the data.

<span id="sec-1-5"></span>

## 1.5 Perplexity and the information carried by context

*(Further reading.)* The loss is an average of logarithms. If we take its exponential we obtain a quantity that can be read as a number of alternatives, the *perplexity*, <span id="eq-1-26"></span>

$$
\widehat{\operatorname{PPL}}
=\exp\widehat{\mathcal L}_T
=\left[\prod_{t=1}^{T}p_\theta(x_t\mid x_{<t})\right]^{-1/T}. \tag{1.26}
$$

It is the inverse of the geometric mean of the probabilities given to the tokens that actually appeared. If at each step the source has $k$ equally probable alternatives and the model knows it, the loss is $\log k$ and the perplexity is $k$. For this reason it is often described as the number of tokens among which the model hesitates. But this reading requires care when the model is wrong, as the following example shows.

> [!example] Worked example: A confident model with a large perplexity
>
> Suppose that the source has two outcomes with equal probabilities and that the model gives them the probabilities $0.9$ and $0.1$. The exponential of the expected loss is
>
> $$
> \exp\left[-\tfrac12\log0.9-\tfrac12\log0.1\right]=\frac{10}{3}.
> $$
>
> There are only two outcomes, but the perplexity is larger than three. What is happening here is that the model is confident and half of the time it is wrong. Its own entropy is small, and the exponential of this entropy is only $1.38$. The perplexity also counts the disagreement between the model and the source.

We can use Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-16|(1.16)]] to see how much the context helps an ideal model. If the model knows the probabilities of the source in each context, all the relative entropies vanish and the expected loss is $\operatorname{H}_q(X\mid C)$. If it ignores the context, the best that it can do is to use the overall probability of each token, $q(x)=\sum_cq(c,x)$, and its expected loss is the entropy <span id="eq-1-27"></span>

$$
\operatorname{H}_q(X)=-\sum_xq(x)\log q(x). \tag{1.27}
$$

Subtracting the two, and using $q(x\mid c)=q(c,x)/q(c)$ to collect the logarithms, we obtain <span id="eq-1-28"></span>

$$
\operatorname{H}_q(X)-\operatorname{H}_q(X\mid C)
=\sum_{c,x}q(c,x)\log\frac{q(c,x)}{q(c)q(x)}
\equiv I_q(X;C)\geq0, \tag{1.28}
$$

which is called the *mutual information* between the context and the next token. It is the reduction of our uncertainty about $X$ when we know $C$. It is also the relative entropy between $q(c,x)$ and the product $q(c)q(x)$, and therefore it is never negative and vanishes only if the two are independent. Note that we compared two ideal models. A real model can become worse when its context is extended, if its probabilities are poorly estimated from the data.

> [!question] Checkpoint 3: A fair comparison
>
> A model that uses the context is evaluated only on the last word of each sentence, while a model that ignores it is evaluated on all the words. Can we conclude from their average losses how much the context helps? Propose a comparison from which we can.

<span id="sec-1-6"></span>

## 1.6 Finite context and the transfer matrix

In principle the next token depends on everything that came before it. But the number of possible contexts grows exponentially with their length, and we cannot estimate one distribution for each of them. The simplest approximation is to keep only the last $n-1$ tokens, <span id="eq-1-29"></span>

$$
p(x_t\mid x_{<t})\ \longrightarrow\
p(x_t\mid x_{t-n+1},\ldots,x_{t-1}), \tag{1.29}
$$

which defines an *$n$-gram* model. The bigram model, $n=2$, uses only the previous token, and the trigram model, $n=3$, uses the previous two. Their probabilities can be estimated by counting. For the bigram model we have $p(b\mid a)=N(a,b)/\sum_yN(a,y)$, where $N(a,b)$ is the number of times that $a$ is followed by $b$ in the corpus. A pair that never appeared receives zero probability, and we saw that this can make the loss infinite. The usual remedy is to add a small positive number to all the counts, a procedure called *smoothing*.

<span id="sec-1-6-1"></span>

### 1.6.1 A chain that can be solved completely

Consider a text written with two letters, $A$ and $B$, in which each letter repeats the previous one with probability $1-a$ and is different from it with probability $a$. These probabilities form the matrix <span id="eq-1-30"></span>

$$
\mathsf T=
\begin{pmatrix}1-a&a\\a&1-a\end{pmatrix},\qquad 0<a<\frac12, \tag{1.30}
$$

where the column gives the current letter and the row gives the next one, so that each column adds to one. If $v_t$ is the vector with the probabilities of the two letters at position $t$, then $v_{t+1}=\mathsf T v_t$. The vector $(1/2,1/2)^{\mathsf T}$ does not change under $\mathsf T$ and gives the stationary probabilities.

Each letter is chosen by looking only at the previous one, but this does not mean that letters far apart are independent. To see this we associate with the letters the values $s(A)=+1$ and $s(B)=-1$. Given $s_t$, the next value is $s_t$ with probability $1-a$ and $-s_t$ with probability $a$, and its mean is

$$
\left\langle s_{t+1}\mid s_t\right\rangle=(1-a)s_t-as_t=(1-2a)s_t .
$$

At each further step the mean is multiplied by the same factor, so that after $d$ steps $\left\langle s_d\mid s_0\right\rangle=(1-2a)^ds_0$. Multiplying by $s_0$, averaging over the stationary probabilities and using $s_0^2=1$, we obtain the correlation function <span id="eq-1-31"></span>

$$
C(d)=\left\langle s_0s_d\right\rangle=(1-2a)^d=\mathrm{e}^{-d/\xi},\qquad
\xi=-\frac1{\log(1-2a)}, \tag{1.31}
$$

where $\xi$ is the correlation length, measured in letters. For $a=0.2$, for instance, $C(d)=0.6^d$ and $\xi\simeq1.958$. Thus a rule that looks at a single letter produces correlations at all distances, which decay exponentially, just as in a spin chain the range of the interaction is one quantity and the correlation length is another.

In fact, this text is an Ising chain. In zero field the transfer matrix of the one-dimensional Ising model has the elements $\mathsf V_{s's}=\exp(Ks's)$, with $K=J/(k_{\mathrm B}T_{\rm phys})$. Each of its columns adds to $2\cosh K$. Dividing by this number we obtain exactly Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-30|(1.30)]], with

$$
a=\frac{\mathrm{e}^{-K}}{2\cosh K},\qquad 1-2a=\tanh K ,
$$

and the correlation length is $\xi=-1/\log\tanh K$, the known result for the chain.

Why does this division give the probability of the next spin? The Boltzmann weight of the chain also contains the spins that come after $s'$, and we have to sum over them. We start from the last one. Its only neighbor is the spin before it, and the sum gives $2\cosh K$ for the two values of this neighbor. The same happens with the spin before the last, and so on until we arrive at $s'$. Therefore the spins that come later contribute the same factor for $s'=+1$ and for $s'=-1$, this factor cancels in the normalization, and what remains is $p(s'\mid s)=\mathrm{e}^{Ks's}/(2\cosh K)$. Note that we used that all the columns of $\mathsf V$ have the same sum. In a magnetic field this is no longer true, and to obtain the transition probabilities we also need the eigenvector associated with the largest eigenvalue.

<span id="sec-1-6-2"></span>

### 1.6.2 Open chain and ring: when the first spin matters

Consider now a text with only four letters, that is, four spins $s_1,s_2,s_3,s_4$ with $A\leftrightarrow+1$ and $B\leftrightarrow-1$, in zero field and with coupling $K>0$. We read them from left to right. If the chain is open, its Boltzmann weight is $\exp[K(s_1s_2+s_2s_3+s_3s_4)]$. If we close the chain into a ring, the last spin also interacts with the first, and the weight is multiplied by $\exp(Ks_4s_1)$. We know the first three spins and want to predict the fourth. What do we need to know about the past?

We can treat the two cases together by writing the weight as

$$
\exp\left[K(s_1s_2+s_2s_3+s_3s_4+\lambda s_4s_1)\right],
$$

with $\lambda=0$ for the open chain and $\lambda=1$ for the ring. The conditional probability of $s_4$ is this weight divided by the sum of the weights with $s_4=+1$ and $s_4=-1$, for the same values of $s_1$, $s_2$ and $s_3$. The factor $\exp[K(s_1s_2+s_2s_3)]$ does not contain $s_4$ and cancels. What remains is <span id="eq-1-32"></span>

$$
p_\lambda(s_4=t\mid s_1,s_2,s_3)
 =\frac{\exp[Kt(s_3+\lambda s_1)]}{2\cosh[K(s_3+\lambda s_1)]},
 \qquad t\in\{+1,-1\}. \tag{1.32}
$$

That is, $s_4$ is distributed as a single spin in the field $K(s_3+\lambda s_1)$ produced by its neighbors. In the open chain the only neighbor is $s_3$, and it is enough to know the previous spin. In the ring the first spin is also a neighbor, and it enters with the same weight as the third, although it is the farthest in the order in which we read the text.

Note that there were no future spins to sum over, because $s_4$ is the last one. To predict $s_3$ from $s_1$ and $s_2$ in the ring we would have to sum over the two values of $s_4$, which has not been read yet. We will come back to this difference in chapter [[nn-llm-chapter-8-spins-and-free-energy|8]].

> [!example] Board calculation: two contexts that end in the same way
>
> Take $K=\log2$ and calculate the probability of $s_4=B$, that is $t=-1$, after the contexts $AAB$ and $BAB$. For the ring after $BAB$, for instance, $s_3+s_1=-2$, and Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-32|(1.32)]] gives
>
> $$
> p_1(B\mid BAB)=\frac{\mathrm{e}^{2K}}{\mathrm{e}^{2K}+\mathrm{e}^{-2K}}
>  =\frac{4}{4+\frac14}=\frac{16}{17}.
> $$
>
> The four results are the following.
>
> | Context $(s_1,s_2,s_3)$ | Open chain ($\lambda=0$) | Ring ($\lambda=1$) |
> |:---|:--:|:--:|
> | $AAB\ \leftrightarrow\ (+1,+1,-1)$ | $4/5$ | $1/2$ |
> | $BAB\ \leftrightarrow\ (-1,+1,-1)$ | $4/5$ | $16/17$ |

The two contexts end with the same letters, $AB$. In the open chain the two predictions are equal, and $4/5$ is the probability $1-a=\mathrm{e}^K/(2\cosh K)$ that a letter is repeated in Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-30|(1.30)]]. In the ring the neighbors of $s_4$ are $s_3$ and $s_1$. After $AAB$ they point in opposite directions, the field on $s_4$ vanishes, and the two letters are equally probable. After $BAB$ they point in the same direction, and the probability of $B$ rises to $16/17$.

A bigram model knows only $s_3$ and cannot distinguish the two contexts, and a trigram model, which knows $s_2$ and $s_3$, cannot distinguish them either, because the information that matters is in the first position. We could keep all the previous letters, but then we would be back to a table with one line for each possible context. What we need is an operation that consults the previous positions and brings to the last one only what matters for the prediction. This is the role of attention, and the ring will be our test system in the following chapters. In section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]] two attention heads bring $s_1$ to the last position and reproduce Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-32|(1.32)]] exactly. In section [[nn-llm-chapter-5-training-and-generation#sec-5-1|5.1]] we differentiate the loss with respect to $\lambda$, and see how this coupling can be learned from the data. And in chapter [[nn-llm-chapter-8-spins-and-free-energy|8]] we ask whether a model that predicts the last spin correctly has also learned the equilibrium distribution of the ring.

<span id="sec-1-6-3"></span>

### 1.6.3 The general case of a finite memory

*(Further reading.)* We now consider an arbitrary vocabulary and a model that remembers the last $n-1$ tokens. As in a spin chain with interactions beyond the nearest neighbors, we group these tokens into a single state, <span id="eq-1-33"></span>

$$
s_t=(x_{t-n+2},\ldots,x_t)\in\mathcal{V}^{n-1}, \tag{1.33}
$$

<span id="eq-1-34"></span>

$$
\mathsf T_{s's}=\mathbb{P}(s_{t+1}=s'\mid s_t=s), \tag{1.34}
$$

for $n\geq2$. At each step the oldest token leaves the state and the new one enters. There are $V^{n-1}$ states, and from each one only $V$ of them can be reached in one step. The matrix $\mathsf T$ is in general not symmetric, and it may even fail to be diagonalizable.

Suppose that every state can be reached from any other, and that the chain has no built-in period, as it would have if it were forced to alternate between two groups of states. In the language of Markov chains, it is *irreducible* and *aperiodic*. Then there is a single stationary distribution $\pi$, one eigenvalue of $\mathsf T$ is $\lambda_1=1$, and all the others satisfy $|\lambda_k|<1$. When $\mathsf T$ can be diagonalized we denote its right and left eigenvectors by $r_k$ and $l_k$, with $l_k^{\mathsf T}r_j=\delta_{kj}$. For the first eigenvalue $r_1=\pi$, and $l_1$ is the vector $\bm1$ with all components equal to one, because each column of $\mathsf T$ adds to one. Therefore $\mathsf T^d=\pi\bm1^{\mathsf T}+\sum_{k\geq2}\lambda_k^dr_kl_k^{\mathsf T}$. We insert this in the correlation between an observable $f$ at a given position and an observable $g$ at a distance $d$ after it. The first term gives $\left\langle f\right\rangle\left\langle g\right\rangle$ and cancels with the product that is subtracted. What remains is <span id="eq-1-35"></span>

$$
\left\langle f(s_0)g(s_d)\right\rangle-\left\langle f\right\rangle\left\langle g\right\rangle
=\sum_{k\geq2}\lambda_k^d
 \left(\sum_i g(i)r_k(i)\right)
 \left(\sum_j l_k(j)\pi(j)f(j)\right). \tag{1.35}
$$

This is a sum of exponentials in $d$. The eigenvalues depend only on the chain, and they determine which decays are possible. The two factors in parentheses depend on the observables, and they tell us how much each decay contributes to this particular correlation. At large distances the slowest one dominates, and the correlation length is <span id="eq-1-36"></span>

$$
\xi=-\frac1{\log|\lambda_2|}, \tag{1.36}
$$

where $\lambda_2$ is the second largest eigenvalue in absolute value. There are some complications, since the correlation decays faster if one of the two factors vanishes for the slowest mode, it oscillates while it decays if $\lambda_2$ is complex, and the exponentials are multiplied by polynomials in $d$ if $\mathsf T$ is not diagonalizable. But in none of these cases does a chain with a finite number of states have correlations that decay as a power of the distance. The reason is the same one that forbids a phase transition at finite temperature in a one-dimensional system with short-range interactions, namely that, under the conditions stated above, the largest eigenvalue of a finite transfer matrix is separated from the others.

> [!question] Checkpoint 4: Memory and correlation
>
> In Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-30|(1.30)]], what happens to $\xi$ as $a\to0^+$? Does the number of letters that the rule consults change? Which of the assumptions above fails at $a=0$?

<span id="sec-1-7"></span>

## 1.7 Correlations in natural text

*(Further reading.)* To find out whether the correlations of a real text decay in this way, we would like a quantity that does not require associating numbers with the tokens, as we did with the two letters. The mutual information between the tokens at two positions separated by a distance $d$ has this property, <span id="eq-1-37"></span>

$$
I(d)=\sum_{a,b}p_d(a,b)\log\frac{p_d(a,b)}{p(a)p(b)}, \tag{1.37}
$$

where $p_d(a,b)$ is the probability of finding $a$ at one position and $b$ at a distance $d$ after it. We assume that the text is stationary, so that this probability does not depend on the position. Since $I(d)$ is a relative entropy, it is never negative, and it vanishes when the two tokens are independent.

To relate $I(d)$ to the correlations that we calculated before, we suppose that the dependence is weak, write $p_d(a,b)=p(a)p(b)[1+\varepsilon_{ab}(d)]$ and expand the logarithm, <span id="eq-1-38"></span>

$$
\begin{aligned}I(d)&=\sum_{a,b}p(a)p(b)
 \left[\varepsilon_{ab}+\frac12\varepsilon_{ab}^2
 +\mathcal{O}(\varepsilon_{ab}^3)\right]\\ &=\frac12\sum_{a,b}p(a)p(b)\varepsilon_{ab}^2
 +\mathcal{O}(\|\varepsilon\|^3),\end{aligned} \tag{1.38}
$$

where the linear term vanishes because $p_d(a,b)$ and $p(a)p(b)$ are both normalized. If at large distances a single mode dominates, $\varepsilon\propto\lambda_2^d$, we obtain <span id="eq-1-39"></span>

$$
I(d)\sim\text{const}\,|\lambda_2|^{2d}
=\text{const}\,\mathrm{e}^{-2d/\xi}. \tag{1.39}
$$

That is, the mutual information is quadratic in the correlations, and its decay length is one half of the correlation length.

> [!example] Worked example: Mutual information of the chain with two letters
>
> For the chain [[nn-llm-chapter-1-prediction-and-loss#eq-1-30|(1.30)]] we can calculate $I(d)$ without any approximation. With $r=(1-2a)^d$, the joint probability of two letters at distance $d$ is $p(s_0,s_d)=\frac14(1+rs_0s_d)$. In fact, this expression has the correct marginals, equal to $1/2$, and the correct correlation, $\left\langle s_0s_d\right\rangle=r$. Then
>
> $$
> I(d)=\frac12\big[(1+r)\log(1+r)+(1-r)\log(1-r)\big]
> =\frac{r^2}{2}+\mathcal{O}(r^4),
> $$
>
> and we see again the factor of two between the two decays.

Lin and Tegmark measured the mutual information between symbols in several collections of texts and found that, over the range of distances that they could measure, it decreases approximately as a power ([[nn-llm-references#lintegmark2017|Lin and Tegmark 2017]]), <span id="eq-1-40"></span>

$$
I(d)\simeq A\,d^{-\gamma}. \tag{1.40}
$$

They also showed that a text produced by a hierarchical process, in which each symbol gives rise to others as in the branches of a tree, can have correlations of this type. The distance along the tree between two symbols grows only with the logarithm of their distance along the text, and an exponential decay in the first becomes a power in the second.

> [!info] Status: empirical
>
> What was measured is a fit over a finite range of distances in particular corpora. There are three difficulties in going from this result to a statement about language. A corpus mixes texts with different statistics, and the mixture can have long-range correlations that none of the texts has. When the tokens are independent, or nearly so, the estimate of $I(d)$ from observed frequencies has a positive bias, because the frequencies fluctuate around the product of the marginals, and this bias grows with the size of the vocabulary. Finally, a Markov chain with many states can imitate a slow decay over any finite range, although its correlations are exponential at sufficiently large distances.

In any case, a real text has relevant information at many distances, and we cannot keep a table with one line for each context. With attention each position can consult the content of all the previous positions that are available to it. This is a reason to study attention, and in the next chapter we derive its form. Note that a real model also has a maximum length of context, and cannot use anything that lies beyond it.

<span id="sec-1-8"></span>

## 1.8 Entropy rate and the unit of description

*(Further reading.)* We can also ask how much uncertainty remains when the whole past is known. For a stationary source with a finite alphabet, consider the entropy of a symbol when the $k$ previous ones are known, $h_k=\operatorname{H}(X_t\mid X_{t-k},\ldots,X_{t-1})$. Knowing more symbols cannot increase the uncertainty, so $h_k$ does not increase with $k$, and since it is never negative it has a limit, called the *entropy rate*, <span id="eq-1-41"></span>

$$
h=\lim_{k\to\infty}h_k
=\lim_{T\to\infty}\frac1T\operatorname{H}(X_1,\ldots,X_T), \tag{1.41}
$$

where $\operatorname{H}(X_1,\ldots,X_T)$ is the entropy of a block of $T$ symbols, given by Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-27|(1.27)]] with the single token replaced by the whole block. To see that the two limits are equal we use the chain rule, which writes the entropy of the block as the sum $\sum_{t=1}^{T}h_{t-1}$ of the conditional entropies that we have just defined. The second expression is therefore the average of the first $T$ terms of a sequence that converges, and this average converges to the same limit. We used that the source is stationary when we identified each term of the sum with one of the $h_k$. To estimate $h$ from a single long text we also need ergodicity, and a real text, in which the subject changes, may not satisfy these conditions.

Shannon estimated this quantity for printed English by asking people to guess the next letter of a text ([[nn-llm-references#shannon1951|Shannon 1951]]), using the theory that he had developed a few years earlier ([[nn-llm-references#shannon1948|Shannon 1948]]). The number of attempts needed to find each letter tells us how predictable the text is. If the $27$ symbols of his alphabet, the letters and the space, were equally probable, we would have $\log_227\simeq4.75$ bits per letter. When the $100$ previous letters are known, he found that the uncertainty that remains is between $0.6$ and $1.3$ bits. Today a language model can take the place of the person who guesses. By Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-16|(1.16)]] its expected loss is an upper bound for the conditional entropy of the source, and a better model gives a better bound.

<span id="sec-1-8-1"></span>

### 1.8.1 How the tokens are chosen

At the beginning of the chapter we said that in practice a token is often a piece of a word. We now see how these pieces are chosen. One possibility would be to use whole words, but then the vocabulary would have to contain all the words of the language with all their inflections, and a word that is not in the list could not be written. Another possibility would be to use letters, and then the vocabulary would be small, but the texts would become very long sequences and the model would have to learn how to put each word together. The solution used in practice is between the two, with frequent words as single tokens and rare words written with several.

The most common way to build such a vocabulary is called *byte-pair encoding*, or BPE. It was created to compress data ([[nn-llm-references#gage1994|Gage 1994]]), and Sennrich, Haddow and Birch adapted it to cut words into pieces ([[nn-llm-references#sennrich2016|Sennrich et al. 2016]]). The rule is simple. We start with a vocabulary that contains only the letters, and write the whole corpus with them. We count how many times each pair of neighboring symbols appears, and merge the most frequent pair into a new symbol, which enters the vocabulary. Then we write the corpus again with the new symbol, count again, and repeat until the vocabulary has the size that we want.

> [!example] Worked example: Four merges in a corpus with nine words
>
> Suppose that the corpus contains the words *spin* and *spins*, three times each, *chain*, twice, and *space*, once. At the beginning each letter is a symbol. The pair `i` `n` appears in all the words except *space*, a total of eight times, and it is the first to be merged. In the table, the dots separate the symbols with which each word is written after each merge.
>
> | Merge | Pair         | Count | *spin* (3) | *spins* (3) | *chain* (2) | *space* (1) |
> |:-----:|:-------------|:-----:|:-----------|:------------|:------------|:------------|
> |       |              |       | `s·p·i·n`  | `s·p·i·n·s` | `c·h·a·i·n` | `s·p·a·c·e` |
> |   1   | `i` + `n`    |   8   | `s·p·in`   | `s·p·in·s`  | `c·h·a·in`  | `s·p·a·c·e` |
> |   2   | `s` + `p`    |   7   | `sp·in`    | `sp·in·s`   | `c·h·a·in`  | `sp·a·c·e`  |
> |   3   | `sp` + `in`  |   6   | `spin`     | `spin·s`    | `c·h·a·in`  | `sp·a·c·e`  |
> |   4   | `spin` + `s` |   3   | `spin`     | `spins`     | `c·h·a·in`  | `sp·a·c·e`  |
>
> After four merges the two most frequent words are whole tokens, while *chain* and *space* are still written with four. A new word is cut by applying the merges in the order in which they were found. Thus *spinach*, which is not in the corpus, becomes `spin·a·c·h`.

In a real case the corpus is enormous and the merge is repeated tens of thousands of times. The procedure also starts from a level below the letters. In a computer each character is stored as one or more integers from $0$ to $255$, called *bytes*, and if the vocabulary begins with these $256$ symbols any text can be written with it, in any language. GPT-2, for instance, made $50{,}000$ merges and added one special symbol, so that its vocabulary has $V=256+50{,}000+1=50{,}257$ tokens ([[nn-llm-references#radford2019|Radford et al. 2019]]).

This choice affects the numbers that we report, because the loss [[nn-llm-chapter-1-prediction-and-loss#eq-1-11|(1.11)]] is an average per token and its value depends on what we call a token. Suppose that a text has $T_{\rm char}$ characters and is cut into $T_{\rm tok}$ tokens, and let $L_{\rm total}$ be the sum of $-\log p_\theta$ over all the tokens. Then

$$
\frac{L_{\rm total}}{T_{\rm char}}
=\frac{T_{\rm tok}}{T_{\rm char}}\,
 \frac{L_{\rm total}}{T_{\rm tok}} .
$$

That is, the loss per character is the loss per token multiplied by the mean number of tokens per character, which is different for each vocabulary. Therefore, to compare two models with different vocabularies we have to convert their losses to the same unit, on the same text. There is one more subtlety. In general the same text can be written with different sequences of tokens, and its probability is the sum over all of them, while the loss refers to only one.

In this chapter we followed a prediction as far as the loss, and then asked what the loss means. A language model builds a vector that depends on the context, converts it into scores and converts the scores into the probabilities of the next token. Its loss is the average of $-\log p$ over the tokens that actually appeared. For two outcomes, fitting the model means making the predicted mean equal to the observed one. In general the expected loss is the entropy of the source plus a relative entropy, and only the second part can be reduced by training. The scores define a Gibbs distribution at $\beta=1$, and the loss of a token is its energy measured from the free energy of the context. A chain that remembers one letter has correlations that decay exponentially, and its mutual information decays twice as fast. Finally, when we close four spins into a ring, the last one depends on the first. In the next chapter we begin to build the operation that makes this information available.

The first prediction also leaves some questions open. We still do not know what determines the weight $w$ with which the first letter entered the average, which operations a real model adds to this one, where it keeps what it learned from the corpus and is not written in the context, how the error of a prediction reaches all of its parameters, and what has to be calculated again when a new token arrives. They will guide us through chapters [[nn-llm-chapter-2-memory-and-attention|2]], [[nn-llm-chapter-3-transformer-block|3]], [[nn-llm-chapter-4-weights-and-circuits|4]] and [[nn-llm-chapter-5-training-and-generation|5]].

<span id="sec-1-9"></span>

## 1.9 Exercises and demonstrations

> [!note] Browser demonstrations for Chapter 1
>
> In Experiment 1 of the [page of demonstrations](https://msguima.github.io/redes-neurais-llms/) you can change the observed counts, take steps of gradient descent and follow the predicted mean. In Experiment 2 you can change the switching probability $a$ and compare $C(d)$ with $I(d)$. Before each change, try to predict its effect.

> [!todo] <span id="ex-1-1"></span>Exercise 1.1 (Core)
>
> For $n_+$ positive and $n_-$ negative observations, derive the value $\theta_*$ of the best model and the corresponding $p(+1)$. Discuss the case in which one of the counts is zero.

> [!todo] <span id="ex-1-2"></span>Exercise 1.2 (Core)
>
> Add the same number $b$ to all the scores. How do $E$, $F$, the probabilities and the loss of an observed token change? Repeat for an arbitrary $\beta>0$.

> [!todo] <span id="ex-1-3"></span>Exercise 1.3 (Core)
>
> For the ferromagnetic Ising chain in zero field, show that the ratio between the two eigenvalues of the transfer matrix is $\tanh K$, and find the behavior of $\xi$ at low temperatures. Compare with the switching probability in Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-30|(1.30)]].

> [!todo] <span id="ex-1-4"></span>Exercise 1.4 (Core)
>
> Calculate Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-32|(1.32)]] at $K=\log 2$ for the ring, $\lambda=1$, and the eight possible contexts $(s_1,s_2,s_3)\in\{\pm1\}^3$. Verify that the result does not depend on $s_2$, and explain why. Compare with the open chain, $\lambda=0$.

> [!todo] <span id="ex-1-5"></span>Exercise 1.5
>
> How many independent conditional probabilities does a general bigram model with $V$ tokens contain? Calculate this number for $V=32{,}000$. Suppose that the corpus is so large that each ordered pair appears once on average. Explain why this is not enough to estimate the probabilities, nor to guarantee that every pair appears.

> [!todo] <span id="ex-1-6"></span>Exercise 1.6
>
> For the stationary chain with two letters, calculate the best expected loss of a model that ignores the context and of a model that uses the previous letter. Relate the difference between them to $I(1)$.

> [!todo] <span id="ex-1-7"></span>Exercise 1.7 (Optional challenge)
>
> For the spin $1$ of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-4|1.4]] in the field $\theta=\log2$, calculate the probabilities of $s=+1,0,-1$. Compare them with the distribution $q=(9,2,3)/14$, in the same order. Show that the two have the same mean, and that the expected loss is equal to the entropy of the model. Is it also equal to the entropy of $q$?

> [!todo] <span id="ex-1-8"></span>Exercise 1.8 (Further investigation)
>
> Read the hierarchical construction in ([[nn-llm-references#lintegmark2017|Lin and Tegmark 2017]]). What is the difference between the distance along the final sequence and the distance along the tree that generates it? Explain how an exponential decay in the second can be compatible with an algebraic decay in the first. Is this enough to conclude that natural language is produced in this way?

<span id="sec-1-10"></span>

## 1.10 Answers and calculation checks

**Checkpoint 1.** The new parameter is $0-(1/2)(-1/2)=1/4$, and $p(+1)=1/(1+\mathrm{e}^{-1/2})\simeq0.622$, larger than $1/2$. In this step the observations are fixed and the parameter changes. When the model generates a continuation the parameter is fixed, and what changes is the result of the draw.

**Checkpoint 2.** The entropy of the model is the average of $-\log p$ with the probabilities $p$, while the expected loss is the average of the same quantity with the probabilities $q$. If $q$ gives a positive probability to a token that the model excludes, the expected loss is infinite. Thus a model with zero entropy can make very bad predictions.

**Checkpoint 3.** No, because the two averages refer to different words, and the last word of a sentence may be easier or harder to predict than the others. We should evaluate the two models at the same positions of the same texts, not used in the fit, and with the same tokens, so that the available context is the only difference between them.

**Checkpoint 4.** Since $\log(1-2a)\simeq-2a$ for small $a$, the correlation length $\xi\simeq1/(2a)$ diverges as $a\to0^+$. The rule continues to consult a single letter. At $a=0$ the letter never changes, the two states are disconnected, and the chain is no longer irreducible.

**Exercise [[nn-llm-chapter-1-prediction-and-loss#ex-1-1|1.1]].** When both counts are positive, $\widehat m=(n_+-n_-)/(n_++n_-)$ and $\theta_*=\frac12\log(n_+/n_-)$, which gives $p(+1)=n_+/(n_++n_-)$. If one of the counts is zero the loss has no minimum at finite $\theta$, and $\theta$ goes to $+\infty$ or $-\infty$. With no observations, the likelihood does not depend on $\theta$.

**Exercise [[nn-llm-chapter-1-prediction-and-loss#ex-1-2|1.2]].** $E_x\mapsto E_x-b$, $Z_\beta\mapsto\mathrm{e}^{\beta b}Z_\beta$ and $F_\beta\mapsto F_\beta-b$. The probabilities and the loss $-\log p_x=\beta(E_x-F_\beta)$ do not change.

**Exercise [[nn-llm-chapter-1-prediction-and-loss#ex-1-3|1.3]].** The eigenvalues are $2\cosh K$ and $2\sinh K$, and their ratio is $\tanh K$, so that $\xi^{-1}=-\log\tanh K$. As $K\to\infty$, $\tanh K=1-2\mathrm{e}^{-2K}+\mathcal{O}(\mathrm{e}^{-4K})$ and $\xi\simeq\frac12\mathrm{e}^{2K}$, in agreement with $a\simeq\mathrm{e}^{-2K}$.

**Exercise [[nn-llm-chapter-1-prediction-and-loss#ex-1-4|1.4]].** The Boltzmann weight is proportional to $\exp[K(s_1s_2+s_2s_3)]\exp[Ks_4(s_3+\lambda s_1)]$. The first factor does not depend on $s_4$ and cancels when we divide by the sum over $s_4=\pm1$. Since it is the only place where $s_2$ appears, the result does not depend on $s_2$. Physically, $s_2$ is not a neighbor of $s_4$. At $K=\log 2$ and $\lambda=1$ we have three cases. For $AAA$ and $ABA$, $s_1+s_3=+2$ and $p_1(B)=1/17$. For $AAB$, $ABB$, $BAA$ and $BBA$, $s_1+s_3=0$ and $p_1(B)=1/2$. For $BAB$ and $BBB$, $s_1+s_3=-2$ and $p_1(B)=16/17$. In the open chain $p_0(B)=1/5$ when $s_3=+1$ and $4/5$ when $s_3=-1$.

**Exercise [[nn-llm-chapter-1-prediction-and-loss#ex-1-5|1.5]].** For each of the $V$ contexts there are $V-1$ independent numbers, a total of $V(V-1)=1{,}023{,}968{,}000$. Suppose that the pairs are drawn independently and with equal probabilities. With one occurrence on average, the number of times that a given pair appears follows approximately a Poisson distribution of mean one. Its fluctuations are as large as its mean, and about $\mathrm{e}^{-1}\simeq37\%$ of the pairs do not appear at all. In a real text the pairs have very unequal frequencies, and the situation is worse.

**Exercise [[nn-llm-chapter-1-prediction-and-loss#ex-1-6|1.6]].** The two letters are equally frequent, so the best loss without the context is $\log2$. With the previous letter it is $h_{\rm b}(a)=-a\log a-(1-a)\log(1-a)$, and the difference is $I(1)=\log2-h_{\rm b}(a)$. At $a=0.2$ the second loss is approximately $0.5004$, and the previous letter gives us $0.1927$ nats about the next one.

**Exercise [[nn-llm-chapter-1-prediction-and-loss#ex-1-7|1.7]].** The weights are $2$, $1$ and $1/2$, so $p=(4,2,1)/7$. Both means are $3/7$. Since $q-p=(1,-2,1)/14$ is orthogonal to the constant and to $s$, the average of $-\log p$ is the same with $p$ and with $q$, and the expected loss is the entropy of the model, $0.9557$ nats. The entropy of $q$ is smaller, $0.8921$, and the difference, $0.0636$, is the relative entropy.

**Exercise [[nn-llm-chapter-1-prediction-and-loss#ex-1-8|1.8]]: guide.** If the distance along the tree grows as $\log d$, an exponential decay in this distance becomes a power of $d$. The exponent depends on how each symbol gives rise to the next ones. The construction shows that a process of this type can produce a power law. But other processes can also produce one, and the measurement alone does not distinguish them.

[[nn-llm-preface|← Preface]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-2-memory-and-attention|Chapter 2 →]]
