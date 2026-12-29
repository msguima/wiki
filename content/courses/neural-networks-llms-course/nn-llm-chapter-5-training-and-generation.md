---
title: "5. Training, generation and preferences"
type: course-note
course: nn-llm-syllabus
aliases:
  - courses/neural-networks-llms-course/notes/week-09-four-indices
  - courses/neural-networks-llms-course/notes/week-10-gradients-and-generation
modified: 2026-12-29
---

[[nn-llm-chapter-4-weights-and-circuits|← Chapter 4]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-6-capacity-and-replicas|Chapter 6 →]]

> [!abstract] Lectures 11 through 14
>
> How the error of a prediction reaches all the parameters; what happens in one step of training; how much a model uses its context; generating a text token by token; from imitation to preferences.

> [!note] Study tracks for Lectures 11 to 14
>
> *At the board:* Lecture 11 covers section [[nn-llm-chapter-5-training-and-generation#sec-5-1|5.1]], with the backward calculation and the derivative of the loss of the ring. Lecture 12 covers section [[nn-llm-chapter-5-training-and-generation#sec-5-2|5.2]], with the passage of the error through many layers, the noise of the mini-batches and two steps of AdamW. Lecture 13 covers sections [[nn-llm-chapter-5-training-and-generation#sec-5-3|5.3]], [[nn-llm-chapter-5-training-and-generation#sec-5-4|5.4]] and [[nn-llm-chapter-5-training-and-generation#sec-5-5|5.5]], on the use of the context and the generation of a text. Lecture 14 covers section [[nn-llm-chapter-5-training-and-generation#sec-5-6|5.6]], where we solve a variational problem with a Gibbs distribution and return to the calculation of Lecture 1.\
> *Further reading in this chapter:* Section [[nn-llm-chapter-5-training-and-generation#sec-5-7|5.7]] treats the depth of the network and the steps of training as continuous variables, and discusses recurrent models and the chain defined by an attention matrix.\
> *Optional browser demonstration:* Experiment 5 of the [page of demonstrations](https://msguima.github.io/redes-neurais-llms/) shows the model of section [[nn-llm-chapter-5-training-and-generation#sec-5-7-4|5.7.4]].

> [!abstract] What you should be able to do
>
> - Calculate the derivative of the loss with respect to a parameter that is used in several places, by propagating the error backwards.
>
> - Explain what the residual sum does to the error, and carry out two steps of AdamW.
>
> - Distinguish the layer, the internal iteration, the position in the text and the training step.
>
> - Measure how much a model uses its context, and compare the weights of attention with those of a uniform average.
>
> - Say what can be reused when a new token is generated, and compare a change of temperature with the truncation of the distribution.
>
> - Solve the problem of maximizing a reward close to a reference model, and show why the normalization disappears when two responses are compared.

In the previous chapters we chose the matrices by hand. In a real model they contain billions of numbers, which were fitted to a corpus. In this chapter we follow these numbers during and after training. We first ask how the error of one prediction reaches all of them, and how a step of training is taken when the corpus is too large to be used at once. We then take a model that is already trained, and ask how much it uses its context and how it generates a text. Finally, we ask how it can be changed to give the answers that people prefer, and we will find a problem that we know from statistical mechanics.

<span id="sec-5-1"></span>

## 5.1 How the error reaches the parameters

The loss of the decoder on a text is the average of $-\log p$ over its tokens, as in equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-11|(1.11)]]. With the probabilities of equation [[nn-llm-chapter-3-transformer-block#eq-3-22|(3.22)]], <span id="eq-5-1"></span>

$$
\widehat{\mathcal L}(\theta)
 =-\frac1{T-1}\sum_{i=1}^{T-1}
   \log p_\theta(x_{i+1}\mid x_{\leq i}), \tag{5.1}
$$

where $x_{\leq i}$ denotes the tokens up to position $i$. Note that the contexts always come from the corpus, even when the model would have written something else, a procedure called *teacher forcing*. Because of the causal mask, what is calculated at one position does not depend on the tokens that come later, and therefore the $T-1$ predictions are obtained in a single calculation.

This number depends on all the parameters. If we varied one of them at a time and repeated the calculation, we would need billions of calculations to take one step. Backpropagation gives all the derivatives at a cost similar to that of the loss itself. We saw it for two layers in section [[nn-llm-chapter-2-memory-and-attention#sec-2-1|2.1]], and now we write its general form. Consider first a chain of transformations $\bm h_{\ell+1}=F_\ell(\bm h_\ell,\theta_\ell)$, with $\ell=0,\ldots,L-1$, and a loss that depends only on the last vector. We define the *adjoint* vector $\bm\delta_\ell=\partial\widehat{\mathcal L}/\partial\bm h_\ell$, which tells us how the loss responds to a small change of the state in layer $\ell$. This change can only reach the loss through $\bm h_{\ell+1}$, and therefore <span id="eq-5-2"></span>

$$
\bm\delta_\ell
 =\left(\frac{\partial F_\ell}{\partial\bm h_\ell}\right)^{\!\mathsf T}\bm\delta_{\ell+1},
 \qquad
 \frac{\partial\widehat{\mathcal L}}{\partial\theta_\ell}
 =\left(\frac{\partial F_\ell}{\partial\theta_\ell}\right)^{\!\mathsf T}\bm\delta_{\ell+1} . \tag{5.2}
$$

We calculate $\bm\delta_L$ directly from the loss and go back layer by layer, and in each layer the product with $\bm\delta_{\ell+1}$ gives the derivatives with respect to its parameters. For the product by a matrix, $\bm h_{\ell+1}=W\bm h_\ell$, the two relations are $\bm\delta_\ell=W^{\mathsf T}\bm\delta_{\ell+1}$ and $\partial\widehat{\mathcal L}/\partial W=\bm\delta_{\ell+1}\bm h_\ell^{\mathsf T}$. Each of them requires one multiplication for each element of $W$, like the product $W\bm h_\ell$ itself, and for this reason the loss with all its derivatives costs only about three times as much as the loss.

This structure is familiar from mechanics and from optimal control. We impose the equations $\bm h_{\ell+1}=F_\ell(\bm h_\ell,\theta_\ell)$ as constraints, adding to the loss the terms $\sum_\ell\bm\lambda_{\ell+1}\cdot[F_\ell(\bm h_\ell,\theta_\ell)-\bm h_{\ell+1}]$. If the result does not change when we vary $\bm h_\ell$, then $\bm\lambda_\ell=(\partial F_\ell/\partial\bm h_\ell)^{\mathsf T}\bm\lambda_{\ell+1}$, which is the first of the two relations. That is, the vectors $\bm\delta_\ell$ are the Lagrange multipliers of the constraints.

In a decoder the state of a layer is the set of the vectors of all the positions. By causality, the vector $\bm h_j^{(\ell)}$ influences only its own position and the later ones, and the first relation in equation [[nn-llm-chapter-5-training-and-generation#eq-5-2|(5.2)]] becomes

$$
\bm\delta_j^{(\ell)}=\sum_{i\geq j}
 \left(\frac{\partial\bm h_i^{(\ell+1)}}{\partial\bm h_j^{(\ell)}}\right)^{\!\mathsf T}
 \bm\delta_i^{(\ell+1)} .
$$

In the calculation of the loss the information goes from the past to the future, and in the backward calculation the error goes from the future to the past. That is, the error in the prediction of the last token also tells the first positions what they should have written.

The same matrices are used in all the positions, and a parameter that appears in several places receives one contribution from each of them. We can calculate the derivatives as if these were different parameters, and add the results at the end.

> [!example] Worked example: A parameter that is used twice
>
> Consider two steps with the same parameter, $h_1=wh_0$ and $h_2=wh_1$, with $h_0=1$, and the loss $\frac12(h_2-y)^2$. Since $h_2=w^2$, the derivative is $2w(w^2-y)$. Going backwards we have $\delta_2=h_2-y=w^2-y$ and $\delta_1=w\delta_2$. The second use of $w$ contributes $\delta_2h_1=w(w^2-y)$ and the first contributes $\delta_1h_0=w(w^2-y)$. If we forgot one of the uses, we would lose half of the derivative.

We can now teach the network of section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]] to recognize the ring. Suppose that the coupling $\lambda$, which multiplies the contribution of the first spin, is unknown, and that we have to find it from observations of the four spins.

> [!example] Board calculation: learning that the chain is closed
>
> For one observation $(s_1,s_2,s_3,s_4)$, with $K$ fixed, the loss of the last prediction is
>
> $$
> \ell(\lambda)=-\log p_\lambda(s_4\mid s_1,s_2,s_3)
>  =\log\!\bigl(2\cosh[K(s_3+\lambda s_1)]\bigr)-K s_4(s_3+\lambda s_1).
> $$
>
> This is the loss of a spin in a field, equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-5|(1.5)]], with the field $K(s_3+\lambda s_1)$. The derivative with respect to the field is the predicted mean minus the observed spin, and the field changes by $Ks_1$ when $\lambda$ changes by one unit. Therefore <span id="eq-5-3"></span>
>
> $$
> \frac{\partial\ell}{\partial\lambda}
>  =K s_1\Bigl[\tanh\!\bigl(K(s_3+\lambda s_1)\bigr)-s_4\Bigr]. \tag{5.3}
> $$
>
> In the network, $\lambda$ appears twice in the matrix $W_O$, as $4\lambda$ and as $-3\lambda$. With $e=K[\tanh(K(s_3+\lambda s_1))-s_4]$, the first head contributes $4o_1e$ and the second $-3o_2e$, and the sum is $(4o_1-3o_2)e=s_1e$.
>
> Start from the open chain, $\lambda=0$, with $K=\log2$, where $\tanh(Ks_3)=\frac35s_3$.
>
> - After $AAB$ comes $A$. Then $\partial_\lambda\ell=\log2\,(-\frac35-1)=-\frac85\log2\simeq-1.109$, and a step of gradient descent increases $\lambda$. The fourth spin agreed with the first and disagreed with the third.
>
> - After $BAB$ comes $B$. Then $\partial_\lambda\ell=-\log2\,(-\frac35+1)=-\frac25\log2\simeq-0.277$, and $\lambda$ also increases.
>
> - After $AAB$ comes $B$. Then $\partial_\lambda\ell=\log2\,(-\frac35+1)=+\frac25\log2\simeq+0.277$, and $\lambda$ decreases. This time the fourth spin disagreed with the first.
>
> To average over all the observations we need only two correlations of the ring. At $\lambda=0$ we have $\tanh(Ks_3)=us_3$, with $u=\tanh K=\frac35$, and the average of equation [[nn-llm-chapter-5-training-and-generation#eq-5-3|(5.3)]] is $K\left[u\left\langle s_1s_3\right\rangle-\left\langle s_1s_4\right\rangle\right]$. The spins $s_1$ and $s_4$ are neighbors, and we saw in section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]] that two neighbors are equal with probability $304/353$, so that $\left\langle s_1s_4\right\rangle=2\times\frac{304}{353}-1=\frac{255}{353}$. Between $s_1$ and $s_3$ there are two paths with two bonds, and the same sum gives $\left\langle s_1s_3\right\rangle=2u^2/(1+u^4)=\frac{225}{353}$. The average is $-\frac{120}{353}\log2\simeq-0.2356$. That is, on average the observations push $\lambda$ up, and the average derivative vanishes at $\lambda=1$.

In this example the error changed what the heads write. How does a head learn where to look? Its output is $\bm o=\sum_jA_j\bm v_j$, with $A=\mathop{\mathrm{softmax}}(s)$, and with the derivative of the softmax, equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-24|(1.24)]], we obtain <span id="eq-5-4"></span>

$$
\frac{\partial\ell}{\partial s_j}=A_j\,(\bm v_j-\bm o)\cdot\bm\delta,
 \qquad \bm\delta=\frac{\partial\ell}{\partial\bm o} . \tag{5.4}
$$

That is, a step of gradient descent raises the score of the positions whose value would have reduced the loss more than the average that was brought. From the scores the error goes on to $W_{\!Q}$ and $W_{\!K}$. Take for instance the first head of the ring, with $\lambda=1$ and the context $AAB$. The weights are $(\frac12,\frac14,\frac14)$, the output is $o_1=\frac12$, and if the next letter is $A$ then $\delta=-4\log2$. The derivatives with respect to the three scores are $-\log2$, $-\frac12\log2$ and $\frac32\log2$, and the head learns to look more at the two positions with an $A$ and less at the position with $B$. Note the factor $A_j$. Almost no error reaches the score of a position that receives almost no weight, and this is one more reason to start with scores of order one, as we did in section [[nn-llm-chapter-3-transformer-block#sec-3-2-1|3.2.1]].

> [!question] Checkpoint 1: Why does it keep moving?
>
> Suppose that we already have the correct coupling, $\lambda=1$. Is the derivative [[nn-llm-chapter-5-training-and-generation#eq-5-3|(5.3)]] zero for the next observation? If not, what vanishes at the correct value? The answers are in Section [[nn-llm-chapter-5-training-and-generation#sec-5-9|5.9]].

<span id="sec-5-2"></span>

## 5.2 One step of training

<span id="sec-5-2-1"></span>

### 5.2.1 Crossing many layers

In equation [[nn-llm-chapter-5-training-and-generation#eq-5-2|(5.2)]] the error is multiplied by one matrix in each layer, and a real model has dozens of them. If each matrix reduced the error by a factor $0.8$, after $64$ multiplications only $6\times10^{-7}$ of it would remain, and if each increased it by a factor $1.2$, it would be multiplied by $10^5$. In the first case the first layers would not learn, and in the second training would explode. The residual sum helps to avoid both situations. With $\bm h_{\ell+1}=\bm h_\ell+G_\ell(\bm h_\ell)$ each matrix has the form $I+J_\ell$, where $J_\ell$ is the derivative of what the layer adds. The product of all of them contains the identity, which takes the error from the last layer to the first without any change, and terms with one or more factors $J_\ell$. If what each layer adds is small, the error arrives with a similar size in all the layers ([[nn-llm-references#he2016|He et al. 2015]]). But this is not a guarantee, since if $J_\ell\bm v=-\bm v$ for some direction $\bm v$ the layer cancels the error in this direction.

The place of the normalization also matters. In the pre-normalized form of equation [[nn-llm-chapter-3-transformer-block#eq-3-21|(3.21)]] the direct path does not go through any normalization. In the first transformer the normalization came after the sum, $\bm h_{\ell+1}=\operatorname{Norm}(\bm h_\ell+G_\ell(\bm h_\ell))$, and its derivative multiplies everything, including the identity. A simple estimate shows the consequence. Suppose that, at the beginning of training, the components of $\bm h_\ell$ and of $G_\ell(\bm h_\ell)$ are independent and have unit variance. The sum has variance $2$, the normalization divides it by $\sqrt2$, and the direct path is reduced by this factor in each step. After $12$ steps it is reduced by $2^{-6}=1/64$, and after $64$ steps by $2^{-32}$. Xiong and collaborators studied this problem with a mean-field calculation and with experiments ([[nn-llm-references#xiong2020|Xiong et al. 2020]]). With the normalization after the sum, the gradients at the beginning are much larger in the last layers than in the first, and training has to start with a very small learning rate that increases slowly, a procedure called *warm-up*. In the pre-normalized form the gradients have similar sizes, and the warm-up can be avoided.

<span id="sec-5-2-2"></span>

### 5.2.2 Learning from a few examples at a time

The derivative of the loss is an average over the whole corpus, and to calculate it at each step would be too expensive. Instead, at each step we choose at random a set of $B$ examples, called a *mini-batch*, and calculate the average over them,

$$
\widehat{\bm g}_n=\nabla\widehat{\mathcal L}(\theta_n)+\bm\xi_n,\qquad
 \mathbb E[\bm\xi_n\mid\theta_n]=\bm 0,\qquad
 \operatorname{Cov}(\bm\xi_n\mid\theta_n)=\frac{C(\theta_n)}{B},
$$

where $\bm\xi_n$ is the difference between the average over the mini-batch and the complete average, and $C(\theta)$ is the covariance of the gradient of a single example. The rule $\theta_{n+1}=\theta_n-\eta\widehat{\bm g}_n$ is called *stochastic gradient descent*, or SGD. As we saw in the ring, each example pulls the parameters in its own direction even at the correct value, and therefore the parameters never stop. For a loss $\frac12h\theta^2$ in one dimension, with noise of variance $c/B$, they fluctuate around the minimum with variance

$$
\Sigma=\frac{\eta c}{Bh(2-\eta h)} ,
$$

as you will show in exercise [[nn-llm-chapter-5-training-and-generation#ex-5-4|5.4]]. The fluctuation grows with the learning rate and decreases with the size of the mini-batch. For a small step the variance is $\eta c/(2Bh)$, which is what we would find for a particle in a harmonic potential at a temperature proportional to $\eta/B$. In section [[nn-llm-chapter-5-training-and-generation#sec-5-7|5.7]] we will see when this comparison can be made precise.

<span id="sec-5-2-3"></span>

### 5.2.3 A learning rate for each parameter: AdamW

In section [[nn-llm-chapter-1-prediction-and-loss#sec-1-2|1.2]] we saw that the largest curvature limits the size of the step. In a network the curvatures and the gradients are very different for different parameters. The vector of a rare token in the embedding table, for instance, only receives a gradient when this token appears. With a single learning rate, the limit is fixed by the most sensitive parameters, and the others move very slowly. In the method called *AdamW*, used to train most language models, the step of each parameter is adapted to the history of its own gradient ([[nn-llm-references#loshchilov2019|Loshchilov and Hutter 2019]]). For each parameter we keep two averages with a memory that decays exponentially, one of the gradient $\widehat g_n$ and the other of its square, <span id="eq-5-5"></span>

$$
\begin{aligned}m_n&=\rho_1 m_{n-1}+(1-\rho_1)\widehat g_n, &
 v_n&=\rho_2 v_{n-1}+(1-\rho_2)\widehat g_n^2,\\ \widehat m_n&=\frac{m_n}{1-\rho_1^n}, &
 \widehat v_n&=\frac{v_n}{1-\rho_2^n},\\ \theta_{n+1}&=(1-\eta\kappa)\theta_n
 -\eta\,\frac{\widehat m_n}{\sqrt{\widehat v_n}+\epsilon},\end{aligned} \tag{5.5}
$$

where $m_0=v_0=0$, and typical values are $\rho_1=0.9$ and $\rho_2$ between $0.95$ and $0.999$. In the literature these two numbers are called $\beta_1$ and $\beta_2$, and we use another letter because $\beta$ is here an inverse temperature. The divisions by $1-\rho_1^n$ and $1-\rho_2^n$ correct the beginning of the averages, when there are few terms, and the small number $\epsilon$ avoids a division by zero. The constant $\kappa$ is explained below.

> [!example] Worked example: Two steps of AdamW
>
> Consider one parameter with $\kappa=0$ and $\epsilon$ negligible, and suppose that the first gradient is $g_1=1$. Then $m_1=1-\rho_1$ and $v_1=1-\rho_2$, the corrections give $\widehat m_1=\widehat v_1=1$, and the parameter moves by $-\eta$. If the gradient were $1000$ or $0.001$ the step would be the same, that is, in the first step only the sign of the gradient matters.
>
> Suppose now that the second gradient is $g_2=-\rho_1=-0.9$. The average becomes $m_2=\rho_1(1-\rho_1)-(1-\rho_1)\rho_1=0$, while $v_2>0$, and therefore the parameter does not move. In the same situation SGD would go back by $0.9\,\eta$. In AdamW the new gradient is compared with the memory of the previous ones, and here they cancel. A gradient that changes sign at every step produces small displacements, and one that keeps its sign produces displacements of size $\eta$.

The factor $1-\eta\kappa$ makes the parameters decay to zero when the data do not act on them, which is called *weight decay*. We want this because a parameter that grew to describe an accident of the sample, and that the next examples do not confirm, then goes back to zero, and this reduces the overfitting of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-3|1.3]]. We could try to obtain the same effect by adding $\frac12\kappa\theta^2$ to the loss. But then the term $\kappa\theta$ would enter $m_n$ and $v_n$, and after the division by $\sqrt{\widehat v_n}$ the decay would have a different strength for each parameter. In AdamW the decay acts directly on the parameters, with the same rate for all of them.

> [!question] Checkpoint 2: The size of a step
>
> Suppose that the gradient of a parameter is constant, $g\neq0$, during many steps, with $\epsilon\ll|g|$ and $\kappa=0$. What is the displacement in each step of AdamW? And in SGD? What happens in each case if we measure the loss in other units, multiplying it by $10$?

<span id="sec-5-3"></span>

## 5.3 Four indices that should not all be called time

We are used to calling time the variable along which something evolves. In a language model there are at least four variables of this type, and it is easy to confuse them.

| Index | What happens when it increases by one |
|:---|:---|
| $\ell$ | The vectors go to the next layer of a network with fixed parameters. |
| $r$ | An internal calculation is repeated before the model gives an output. |
| $i$ | One more token is read or written, and the context grows. |
| $n$ | The parameters change in a step of training. |

When $\ell$ increases, each layer applies a different transformation, while an internal iteration applies the same one several times. When $i$ increases, the inputs change and there are more keys to consult. And when $n$ increases the data are fixed and the parameters change, while in the generation of a text the parameters are fixed and the text changes. In what follows we have a model that was already trained, and the index that advances is $i$.

<span id="sec-5-4"></span>

## 5.4 How much does the model use its context?

A simple answer comes from the loss at each position. For an ideal model, which knows the probabilities of the source, the expected loss of a token predicted from the $k$ previous ones is the conditional entropy $h_k$ of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-8|1.8]], which cannot increase with $k$. The difference between the loss with a short context and the one with a long context is then the information that the additional tokens carry about the next one. For a real model the same difference measures how much it takes advantage of them. This is the quantity used in the experiment of section [[nn-llm-chapter-4-weights-and-circuits#sec-4-4|4.4]], where the loss at token $500$ was smaller than the loss at token $50$ by about $0.4$ nats. This means that the probability given to the correct token was larger by a factor $\mathrm{e}^{0.4}\simeq1.5$, in geometric mean.

We can also ask where each head looks. Each row $i$ of an attention matrix is a probability distribution over positions $j\leq i$, and its entropy <span id="eq-5-6"></span>

$$
H_i^A=-\sum_{j\leq i} A_{ij}\log A_{ij},\qquad
 0\leq H_i^A\leq\log i , \tag{5.6}
$$

tells us how spread out the weights are. The upper limit corresponds to equal weights, and it follows from equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-14|(1.14)]] when we compare the row with the uniform distribution. The exponential $\mathrm{e}^{H_i^A}$ can be read as the number of positions that the head effectively consults. In the two heads of the ring, for instance, the one with weights $(\frac12,\frac14,\frac14)$ consults $2^{3/2}\simeq2.83$ positions and the uniform one consults $3$, while the induction head of section [[nn-llm-chapter-4-weights-and-circuits#sec-4-4|4.4]] consults $1.003$ positions among $6$. Since the limit $\log i$ grows with the position, rows at different positions should be compared through $H_i^A/\log i$. The first row always has zero entropy, because there is only one position to look at. In some experiments a very small entropy during training was associated with instabilities ([[nn-llm-references#zhai2023|Zhai et al. 2023]]).

In many trained models the first position receives a large part of the weight of almost all the heads, a phenomenon called *attention sink* ([[nn-llm-references#xiao2024|Xiao et al. 2024]]). To measure it we average the weight that each position receives, $S_j=\frac1T\sum_{i}A_{ij}$. But we have to be careful, because even a head that does not prefer any position gives an advantage to the first. With the uniform weights $A_{ij}=1/i$ for $j\leq i$ we have

$$
S_j=\frac1T\sum_{i=j}^T\frac1i ,
$$

which for $T=3$ gives $\frac{11}{18}$, $\frac5{18}$ and $\frac2{18}$. The first position receives more than half of the total just because all the others can see it. A model has a sink only if its first position receives more than this.

Note also that a large weight is not the same as a large contribution. What position $j$ writes at position $i$ is $A_{ij}(W_{OV})^{\mathsf T}\bm h_j$, and this vector can be small even when $A_{ij}$ is close to one. Since the weights of a head have to add to one, a head that does not find what it looks for needs a place to put them, and a position with a small output serves this purpose. Even so the weight that goes there has an effect, because it is taken from the other positions.

<span id="sec-5-5"></span>

## 5.5 Generating a text

With the parameters fixed, the model receives a prompt $x_1,\ldots,x_{T_0}$, calculates the vectors of all its positions, and gives the probabilities of the next token. This first calculation is called *prefill*. Then a token is drawn and added to the text, and the calculation is repeated for the new position, until a special token marks the end.

Do we have to calculate everything again for each new token? Because of the causal mask, the vectors of the previous positions do not change when the text grows, in any of the layers, and therefore their keys and values do not change either. We can store them, in what is called a *KV-cache*, and calculate only the query, the key and the value of the new position.

> [!example] Worked example: One more letter in the first decoder
>
> In section [[nn-llm-chapter-3-transformer-block#sec-3-4|3.4]] we calculated the prediction after $AB$. Suppose that $B$ was drawn, so that the text is now $ABB$. The stored keys and values of the first two positions are $(1,0)$ and $(0,1)$. The new position has query, key and value equal to $(0,1)$, and it finds the scores $0$, $1/\sqrt2$ and $1/\sqrt2$. The weights are $(0.1978,0.4011,0.4011)$, the last vector is $(0.1978,1.8022)$, and $p(B\mid ABB)\simeq0.8326$. The first two rows of the attention matrix are the same as before, and we did not need them.

With the cache, the cost of a new token grows in proportion to the length $T$ of the text, and without it the cost would grow with $T^2$. The price is the memory. With $L$ layers and $n_{kv}$ sets of keys and values in each layer, we store $Ln_{kv}T(d_k+d_v)$ numbers. For LLaMA-7B this is $32\times32\times256\simeq2.6\times10^5$ numbers for each token, and a text with $2048$ tokens occupies one gigabyte if each number uses two bytes. This is the motivation of the grouped queries of section [[nn-llm-chapter-3-transformer-block#sec-3-8|3.8]]. The reuse is exact as long as the parameters and the positions are the same. If the parameters change, the stored vectors are no longer those that the new model would calculate.

To draw the token we can use the probabilities of the model, or modify them. Why should we modify probabilities that were fitted to the corpus? The tokens with very small probabilities are those for which the fit had the least data, and in a long text they have many opportunities to appear. Suppose that at each position there is a probability $0.028$ of drawing a token that does not make sense there. A text with $100$ tokens avoids them with probability $0.972^{100}\simeq0.06$, and each one that is drawn becomes part of the context of everything that comes next. We then want to reduce the weight of the tail of the distribution.

Dividing the scores by a temperature $\tau$, as in equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-25|(1.25)]], makes the distribution more concentrated or more uniform, and no token is excluded. Another possibility is to exclude the tokens with small probability and to normalize the others again. In the *top-$k$* rule we keep the $k$ most probable tokens. In the *top-$p$* rule ([[nn-llm-references#holtzman2020|Holtzman et al. 2020]]) we order the tokens from the most to the least probable, and keep the first of them until the sum of their probabilities reaches a chosen value $p_{\mathrm{nuc}}$. In this way the number of candidates is small when the model is confident and large when it hesitates.

> [!example] Worked example: Changing the temperature and cutting the tail
>
> Suppose that four tokens have the scores $(2,\,1.4,\,0.2,\,-1)$. The probabilities are $(0.567,0.311,0.094,0.028)$. With $\tau=1/2$ they become $(0.751,0.226,0.021,0.002)$, more concentrated, but the last token can still be drawn. With the top-$p$ rule and $p_{\mathrm{nuc}}=0.8$, the first token is not enough, and the first two add to $0.878$. We keep these two, with probabilities $(0.646,0.354)$, and the other two will never be drawn. If the last token is the one that does not make sense, and there are $100$ positions like this one, a text avoids it in all of them with probability $0.06$ in the first case, $0.83$ in the second and $1$ in the third.

<span id="sec-5-6"></span>

## 5.6 From imitation to preferences

A model trained on a corpus continues texts. If we write a question, it may answer, but it may also write other questions, since this is what comes next in many documents. To obtain an assistant, training continues in two stages. In the first, called *supervised fine-tuning*, or SFT, the corpus is replaced by examples of questions with good answers, and the same loss [[nn-llm-chapter-5-training-and-generation#eq-5-1|(5.1)]] is minimized, counting only the tokens of the answers. In the second, which we study now, the model is changed according to preferences expressed by people.

Let $x$ be the question and $y$ a complete answer. The model gives to each answer a probability $\pi(y\mid x)$, which is the product of the probabilities of its tokens, as in equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-10|(1.10)]]. In this context the distribution $\pi$ is called a *policy*, and we call $\pi_{\mathrm{ref}}$ the policy that results from the first stage. Suppose for the moment that we know a function $r(x,y)$, the *reward*, which says how good each answer is. If we just maximized the mean reward, the best policy would always give the answer with the largest $r$, and it would forget everything that it had learned about how to write. We then look for a compromise, in which the policy pays a price to move away from the reference, <span id="eq-5-7"></span>

$$
\max_{\pi(\cdot\mid x)}
 \Bigl\{\mathbb E_{y\sim\pi(\cdot\mid x)}[r(x,y)]
 -T_{\mathrm{KL}}\,D\!\left(\pi(\cdot\mid x)\,\middle\|\,\pi_{\mathrm{ref}}(\cdot\mid x)\right)\Bigr\}, \tag{5.7}
$$

where $T_{\mathrm{KL}}>0$ fixes the price. We know this problem. With $-r$ in place of the energy and the relative entropy in place of minus the entropy, we are minimizing a free energy at the temperature $T_{\mathrm{KL}}$. (In the literature this number is called $\beta$, although for us it is a temperature.) The solution must then be a Gibbs distribution, <span id="eq-5-8"></span>

$$
\pi^*(y\mid x)=\frac{1}{Z(x)}\,\pi_{\mathrm{ref}}(y\mid x)\,
 \mathrm{e}^{r(x,y)/T_{\mathrm{KL}}},
 \qquad
 Z(x)=\sum_y \pi_{\mathrm{ref}}(y\mid x)\,\mathrm{e}^{r(x,y)/T_{\mathrm{KL}}}, \tag{5.8}
$$

where the sum runs over all the possible answers. To prove it, we write the reward as $r=T_{\mathrm{KL}}\log(\pi^*/\pi_{\mathrm{ref}})+T_{\mathrm{KL}}\log Z$ and substitute it in equation [[nn-llm-chapter-5-training-and-generation#eq-5-7|(5.7)]]. The terms with $\pi_{\mathrm{ref}}$ cancel, and we obtain

$$
\mathbb E_\pi[r]-T_{\mathrm{KL}}\,D\!\left(\pi\,\middle\|\,\pi_{\mathrm{ref}}\right)
 =T_{\mathrm{KL}}\log Z(x)-T_{\mathrm{KL}}\,D\!\left(\pi\,\middle\|\,\pi^*\right) .
$$

The first term on the right does not depend on $\pi$, and the second is never positive and vanishes only for $\pi=\pi^*$, by equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-14|(1.14)]]. This is the variational principle of the free energy, and we will use it again in section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-2|8.2]].

> [!example] Board calculation: temperature and reward
>
> Suppose that only two answers are possible, each of them with a single token, and that the reference gives them the probabilities $\pi_{\mathrm{ref}}=(1/4,3/4)$.
>
> *Changing the temperature.* With $\tau=1/2$ the probabilities are squared and normalized again, $(1/16,9/16)\to(1/10,9/10)$. For any $\tau>0$ the second answer remains the most probable one.
>
> *Changing the reward.* Take $T_{\mathrm{KL}}=1/\log3$, so that one unit of reward multiplies the weight by $3$. With $r=(1,0)$ the weights are $(3/4,3/4)$ and $\pi^*=(1/2,1/2)$. With $r=(2,0)$ they are $(9/4,3/4)$ and $\pi^*=(3/4,1/4)$, so that the order of the two answers is inverted.

The conclusion that a change of temperature preserves the order is valid for a single token. For answers with several tokens we have to be more careful, because the temperature acts on each token, and the distribution is normalized again at each step. Suppose that the first token can be $A$, with probability $0.4$, which ends the answer, or $B$, with probability $0.6$, which is followed by $C$ or $D$ with equal probabilities. The three answers $A$, $BC$ and $BD$ have probabilities $0.4$, $0.3$ and $0.3$. With $\tau=1/2$ the first choice becomes $(4/13,9/13)$ and the second does not change, so that the three answers now have the probabilities $4/13$, $9/26$ and $9/26$, that is, about $0.31$, $0.35$ and $0.35$. The most probable answer became the least probable.

<span id="sec-5-6-1"></span>

### 5.6.1 Learning from comparisons

Where does the reward come from? It is difficult to give a grade to an answer, and it is easier to compare two of them. In the model of Bradley and Terry each answer has a score $r$, and the probability that $y_w$ is preferred to $y_l$ depends only on the difference of the scores,

$$
P(y_w\succ y_l\mid x)=\sigma\!\bigl(r(x,y_w)-r(x,y_l)\bigr),\qquad \sigma(u)=\frac1{1+\mathrm{e}^{-u}} .
$$

This is the probability that a spin points up in a field equal to half of the difference. In the method called *reinforcement learning from human feedback*, or RLHF, a network is trained to represent $r$ from many comparisons made by people, and then the policy is trained to solve equation [[nn-llm-chapter-5-training-and-generation#eq-5-7|(5.7)]]. Since $\nabla_\theta\pi_\theta=\pi_\theta\nabla_\theta\log\pi_\theta$, the derivative of the mean reward is also a mean value, $\nabla_\theta\mathbb E_{\pi_\theta}[r]=\mathbb E_{\pi_\theta}[r\,\nabla_\theta\log\pi_\theta]$, and it can be estimated with answers written by the model itself. The network that represents the reward was fitted to a finite number of comparisons, and far from the reference model there can be answers to which it gives a large reward and that people would not like. The relative entropy makes the policy stay where the reward is reliable, and this reduces the problem without eliminating it ([[nn-llm-references#gao2023|Gao et al. 2023]]).

In *direct preference optimization*, or DPO ([[nn-llm-references#rafailov2023|Rafailov et al. 2023]]), the reward is eliminated from the calculation. Inverting equation [[nn-llm-chapter-5-training-and-generation#eq-5-8|(5.8)]] we have <span id="eq-5-9"></span>

$$
r(x,y)=T_{\mathrm{KL}}\log\frac{\pi^*(y\mid x)}{\pi_{\mathrm{ref}}(y\mid x)}
 +T_{\mathrm{KL}}\log Z(x). \tag{5.9}
$$

The normalization $Z(x)$ is a sum over all the possible answers, and we have no way to calculate it. But it is the same for the two answers that are compared, and it disappears from the difference of the rewards.

We can also read equation [[nn-llm-chapter-5-training-and-generation#eq-5-9|(5.9)]] in the opposite direction. Any policy $\pi_\theta$ with the same support as the reference is the solution of equation [[nn-llm-chapter-5-training-and-generation#eq-5-7|(5.7)]] for some reward, which is $r_\theta(x,y)=T_{\mathrm{KL}}\log[\pi_\theta(y\mid x)/\pi_{\mathrm{ref}}(y\mid x)]$, up to a function of $x$ that does not affect the comparisons. Therefore we can put this reward in the model of Bradley and Terry, and fit the parameters of $\pi_\theta$ to the observed preferences by maximum likelihood, <span id="eq-5-10"></span>

$$
\mathcal L_{\mathrm{DPO}}(\theta)
 =-\mathbb E_{(x,y_w,y_l)}
   \log\sigma\!\left(
    T_{\mathrm{KL}}\log\frac{\pi_\theta(y_w\mid x)}{\pi_{\mathrm{ref}}(y_w\mid x)}
   -T_{\mathrm{KL}}\log\frac{\pi_\theta(y_l\mid x)}{\pi_{\mathrm{ref}}(y_l\mid x)}
   \right). \tag{5.10}
$$

This is still the fit of a reward to comparisons, as in RLHF. The difference appears at the end of the fit, when we do not have to look for the best policy for the reward that we found, because it is $\pi_\theta$ itself.

> [!example] Worked example: We have already solved this problem
>
> Take again two answers with $\pi_{\mathrm{ref}}=(1/4,3/4)$, now with $T_{\mathrm{KL}}=1$, and suppose that in four comparisons the first answer was preferred three times. Let $\Delta$ be the argument of $\sigma$ when the first answer is the preferred one. Since $-\log\sigma(\pm\Delta)=\log(2\cosh\frac\Delta2)\mp\frac\Delta2$, the loss is
>
> $$
> \mathcal L_{\mathrm{DPO}}=\log\bigl(2\cosh\tfrac\Delta2\bigr)-\tfrac12\cdot\tfrac\Delta2 ,
> $$
>
> which is equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-5|(1.5)]] with $\theta=\Delta/2$ and $\widehat m=1/2$. The minimum is again at $\Delta/2=\frac12\log3$, with the same loss $0.5623$. The difference of rewards is $\log3$, the ratio $\pi_1/\pi_2$ is multiplied by $3$ and goes from $1/3$ to $1$, and the new policy is $(1/2,1/2)$.

> [!info] Status: exact
>
> When the reward is known and the policy can be any distribution with the same support as the reference, equation [[nn-llm-chapter-5-training-and-generation#eq-5-8|(5.8)]] is the exact solution of equation [[nn-llm-chapter-5-training-and-generation#eq-5-7|(5.7)]], and the only one. DPO starts from this relation, but there the preferences are assumed to follow the model of Bradley and Terry, and the policy is only the best that the network can represent, fitted to a finite number of comparisons.

> [!question] Checkpoint 3: What is summed over?
>
> Can a finite reward give a positive probability to an answer $y$ with $\pi_{\mathrm{ref}}(y\mid x)=0$? Over what is the sum in $Z(x)$, and why can we not calculate it? To calculate $\mathcal L_{\mathrm{DPO}}$, do we still need the normalization of the softmax over the vocabulary?

We now know where the numbers in the matrices come from. The error of a prediction goes back through the network along the same paths as the signal, and a parameter that is used in several places receives the sum of their contributions. The residual sums give it a direct path. Each step of training uses a few examples, and the parameters fluctuate around the minimum even when the model is correct. With the parameters fixed, a text is generated one token at a time, and the keys and the values of the previous positions are reused. Finally, the problem of changing a model according to preferences is the variational principle of the free energy, with the reference model in place of the uniform distribution. In the next two chapters we change the question. Instead of one network that performs a task, we consider a typical network, and ask how many patterns it can store and what happens when its width goes to infinity.

<span id="sec-5-7"></span>

## 5.7 Further reading: continuous limits, recurrence and paths

<span id="sec-5-7-1"></span>

### 5.7.1 When is the depth a continuous variable?

A residual layer adds a correction to the vector, and this resembles a step in the numerical solution of a differential equation. To see when this is more than a resemblance, consider a family of networks with a depth $L$ that can grow, <span id="eq-5-11"></span>

$$
\bm h_{\ell+1}=\bm h_\ell+\Delta s\,
 F(\bm h_\ell,s_\ell),\qquad
 \Delta s=S/L,\quad s_\ell=\ell\Delta s , \tag{5.11}
$$

where $S$ is fixed. This is the Euler method for $\mathop{}\!\mathrm{d}\bm h/\mathop{}\!\mathrm{d}s=F(\bm h,s)$. Suppose that $F$ is regular, that $\left\lVert F(\bm h,s)-F(\bm h',s)\right\rVert\leq K\left\lVert\bm h-\bm h'\right\rVert$ with the same constant $K$ for all the networks, and that the vectors stay in a bounded region. In each step the method makes a new error, of order $\Delta s^2$, and the error that was already there is multiplied by at most $1+K\Delta s$. If $e_\ell$ is the accumulated error, <span id="eq-5-12"></span>

$$
e_{\ell+1}\leq(1+K\Delta s)e_\ell+C\Delta s^2
 \quad\Longrightarrow\quad
 e_L\leq\frac{C\Delta s}{K}(\mathrm{e}^{KS}-1) , \tag{5.12}
$$

where the implication follows from the geometric sum $C\Delta s^2\sum_{j<L}(1+K\Delta s)^j$ and from $(1+K\Delta s)^L\leq\mathrm{e}^{KS}$. The error is proportional to $\Delta s$ and goes to zero when the number of layers grows. Some models use the differential equation directly ([[nn-llm-references#chen2018|Chen et al. 2019]]). With $\bm h_{\ell+1}=\bm h_\ell+\Delta s F$ the recursion [[nn-llm-chapter-5-training-and-generation#eq-5-2|(5.2)]] becomes <span id="eq-5-13"></span>

$$
\frac{\mathop{}\!\mathrm{d}\bm\delta}{\mathop{}\!\mathrm{d}s}
 =-[\partial_{\bm h}F(\bm h,s)]^{\mathsf T}\bm\delta,\qquad
 \bm\delta(S)=\nabla_{\bm h(S)}\widehat{\mathcal L} , \tag{5.13}
$$

which is integrated backwards from its value at the end.

But a trained network is a single network, with a certain number of layers, and nothing in it says that what each layer adds is of order $1/L$. Before we treat its depth as continuous we have to measure the size of these corrections compared with the vectors. The following example shows what can go wrong.

> [!example] Worked example: A stable equation with an unstable step
>
> For $F(h)=-ah$ with $a>0$, the network gives $h_L=(1-aS/L)^Lh_0$, which tends to $\mathrm{e}^{-aS}h_0$ when $L\to\infty$. The differential equation always decays, but the discrete step only contracts for $0<a\Delta s<2$. With $a=1$ and $\Delta s=3$, the first step takes $h_0=1$ to $h_1=-2$, and the following values keep growing in size.

> [!info] Status: controlled approximation
>
> Equation [[nn-llm-chapter-5-training-and-generation#eq-5-12|(5.12)]] is a controlled approximation for a family of networks with corrections of order $1/L$, a common constant $K$ and bounded vectors. A single trained network satisfies none of these hypotheses automatically. Also, differentiating the discrete calculation and discretizing equation [[nn-llm-chapter-5-training-and-generation#eq-5-13|(5.13)]] are different procedures, and for a finite step they can give different gradients.

<span id="sec-5-7-2"></span>

### 5.7.2 SGD as a diffusion

The fluctuations of SGD suggest a comparison with Brownian motion. One step changes the parameters by $-\eta\nabla\widehat{\mathcal L}-\eta\bm\xi_n$, which, given $\theta_n$, has mean $-\eta\nabla\widehat{\mathcal L}$ and covariance $\eta^2C/B$. We look for a stochastic differential equation that, in an interval $\mathop{}\!\mathrm{d}s=\eta$, produces the same mean and the same covariance. It is <span id="eq-5-14"></span>

$$
\mathop{}\!\mathrm{d}\theta=-\nabla\widehat{\mathcal L}\,\mathop{}\!\mathrm{d}s+
       \sqrt{\frac{\eta}{B}}\,C(\theta)^{1/2}\mathop{}\!\mathrm{d}W_s , \tag{5.14}
$$

where $W_s$ is a Wiener process, whose increments are independent and have covariance $I\,\mathop{}\!\mathrm{d}s$. In fact, a step of size $\eta$ of this equation has mean $-\eta\nabla\widehat{\mathcal L}$ and covariance $(\eta/B)C\,\eta$, and these two moments are all that we imposed ([[nn-llm-references#mandt2017|Mandt et al. 2018]]).

Near a minimum with $\widehat{\mathcal L}\simeq\frac12\theta^{\mathsf T}H\theta$ and constant $C$, the force is linear. It contracts the covariance $\Sigma$ of the parameters from both sides, while the noise feeds it at a constant rate, <span id="eq-5-15"></span>

$$
\frac{\mathop{}\!\mathrm{d}\Sigma}{\mathop{}\!\mathrm{d}s}
 =-H\Sigma-\Sigma H+\frac{\eta}{B}C,\qquad
 H\Sigma_*+\Sigma_*H=\frac{\eta}{B}C . \tag{5.15}
$$

Is there a temperature? For the Langevin equation $\mathop{}\!\mathrm{d}\theta=-\nabla\widehat{\mathcal L}\,\mathop{}\!\mathrm{d}s+\sqrt{2T_{\rm eff}}\,\mathop{}\!\mathrm{d}W_s$ the density of the parameters obeys the Fokker–Planck equation <span id="eq-5-16"></span>

$$
\partial_s\rho
 =\nabla\cdot(\rho\nabla\widehat{\mathcal L})+T_{\rm eff}\nabla^2\rho , \tag{5.16}
$$

whose stationary solution is $\rho\propto\mathrm{e}^{-\widehat{\mathcal L}/T_{\rm eff}}$, when this can be normalized. Comparing the two equations, we see that SGD has an effective temperature $T_{\rm eff}=\eta c/(2B)$ only if the noise is the same in all the directions, $C=cI$. In general different directions fluctuate with different temperatures, and in AdamW, where each parameter has its own step, the comparison is even less direct.

> [!info] Status: controlled approximation
>
> Equation [[nn-llm-chapter-5-training-and-generation#eq-5-14|(5.14)]] reproduces the mean and the covariance of one step of SGD when it is also solved with steps of size $\eta$. Solved exactly, it gives different results for a finite step. In a parabola with curvature $h$, the mean of the parameter is multiplied by $\mathrm{e}^{-\eta h}$ in an interval $\eta$, while in SGD it is multiplied by $1-\eta h$. The stationary variances also differ by corrections of relative order $\eta h$, as in exercise [[nn-llm-chapter-5-training-and-generation#ex-5-4|5.4]]. The approximation requires a small step, a covariance that varies slowly, and a regular loss.

> [!question] Checkpoint 4: What is fluctuating?
>
> We have met three probability distributions. In [[nn-llm-chapter-5-training-and-generation#eq-5-14|(5.14)]] there is a distribution of the positions of the parameters after many steps, in [[nn-llm-chapter-5-training-and-generation#eq-5-16|(5.16)]] a stationary density of the Gibbs form, and in Equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-18|(1.18)]] a distribution of tokens. In each case, say what is random, where the randomness comes from, and what is fixed.

<span id="sec-5-7-3"></span>

### 5.7.3 Changing the width: $\mu$P

Training a large model is expensive, and one would like to choose the learning rate with a small one. But when the width $N$ of the layers grows, the size of the products of matrices and the effect of a step also change. With the usual initial values, a learning rate that works for a small width can make a wide network diverge, or leave it in the regime of chapter [[nn-llm-chapter-7-wide-networks|7]], in which its vectors almost do not change during training. In the *maximal update parametrization*, or $\mu$P ([[nn-llm-references#yang2022|Yang et al. 2022]]), the initial variances and the learning rates of each type of layer are multiplied by powers of $N$, chosen so that the vectors change by an amount of order one at any width. With this choice, the learning rate found in a narrow network can be used in a wide one.

<span id="sec-5-7-4"></span>

### 5.7.4 Recurrence and what survives of the past

In a transformer the past is kept in the context, which grows. Another possibility is to keep it in a state of fixed size that is updated with each new input. How much of the past survives in this state? Consider a single variable that receives an input $u_i$ at each step, <span id="eq-5-17"></span>

$$
a_{i+1}=\tanh(\beta a_i+u_i),\qquad \beta>0 , \tag{5.17}
$$

which is the rule of the two memories, equation [[nn-llm-chapter-2-memory-and-attention#eq-2-15|(2.15)]], driven by a field. Compare two histories with the same inputs and different initial states. Since $|\tanh'|\leq1$, the mean value theorem gives <span id="eq-5-18"></span>

$$
|a_i-\widetilde a_i|\leq\beta^i|a_0-\widetilde a_0| , \tag{5.18}
$$

and for $\beta<1$ the initial difference is forgotten exponentially. The sensitivity along a given history is <span id="eq-5-19"></span>

$$
\frac{\partial a_i}{\partial a_j}
 =\prod_{k=j}^{i-1}\beta(1-a_{k+1}^2),\qquad i>j , \tag{5.19}
$$

and it can be small even for $\beta>1$, if the variable is saturated, with $|a|$ close to one. The existence of a path from the past to the present does not mean that something survives along it.

> [!example] Worked example: The trace of a short input
>
> Start at $a_0=0$, apply $u_0=0.1$ in the first step, and set all the other inputs to zero. Then $a_1=\tanh(0.1)\simeq0.0997$. For $\beta=1/2$ we have $a_2\simeq0.0498$, and ten steps after the first $|a_{11}|\leq2^{-10}a_1<10^{-4}$. The input still has a path to the present, and its effect has almost disappeared.

With a constant input $u$ and $\beta<1$ there is a single fixed point, $a_*=\tanh(\beta a_*+u)$. Differentiating this equation we find its response to the input, <span id="eq-5-20"></span>

$$
\frac{\mathop{}\!\mathrm{d}a_*}{\mathop{}\!\mathrm{d}u}
 =\frac{1-a_*^2}{1-\beta(1-a_*^2)} , \tag{5.20}
$$

which at $u=0$ is $1/(1-\beta)$. This is the mean-field susceptibility, which diverges when $\beta\to1$. For a constant input there is also an energy, $E_u(a)=\frac12a^2-f_u(a)$, with $f_u(a)=\frac1\beta\log[2\cosh(\beta a+u)]$. Since $f_u$ is convex and $f_u'(a)=\tanh(\beta a+u)$, the argument that led to equation [[nn-llm-chapter-2-memory-and-attention#eq-2-14|(2.14)]] gives <span id="eq-5-21"></span>

$$
E_u(b)\leq E_u(a)-\frac12(b-a)^2,\qquad b=\tanh(\beta a+u) . \tag{5.21}
$$

But if the input changes, the energy also changes from one step to the next, and $E_{u_{i+1}}(a_{i+1})-E_{u_i}(a_{i+1})$ can have any sign. A system that receives new information all the time does not have to go down in any fixed energy.

> [!question] Checkpoint 5: Which map is being iterated?
>
> Two recurrent models use the same parameters at every step. One always receives the same input, and the other receives a new token at each step. Which of them can be studied as the iteration of a fixed map? Does a longer history guarantee a better memory?

<span id="sec-5-7-5"></span>

### 5.7.5 Recurrent transformers

There are several ways to combine recurrence and attention. Universal Transformers repeat the same layer several times ([[nn-llm-references#dehghani2019|Dehghani et al. 2019]]), other models carry a memory of past states along the text ([[nn-llm-references#fan2020|Fan et al. 2021]]), and others repeat an internal calculation a variable number of times for each token ([[nn-llm-references#geiping2025|Geiping et al. 2025]]). In the language of section [[nn-llm-chapter-5-training-and-generation#sec-5-3|5.3]], these proposals differ in the index along which the recurrence acts. In the *Recurrent Looped Transformer* proposed by Zhang ([[nn-llm-references#zhang2026rlt|Zhang 2026]]), an encoder calculates a vector $\bm e_i$ for each token and accumulates them in a memory $M_{\leq i}$, while a decoder combines the current vector with its own previous state $\bm s_{i-1}$ and with the stored keys and values $C^D_{i-1}$, <span id="eq-5-22"></span>

$$
(\bm s_i,C_i^D)
 =D_\phi\bigl(\operatorname{Merge}(\bm e_i,\bm s_{i-1});
              M_{\leq i},C_{i-1}^D,i\bigr). \tag{5.22}
$$

The memory and the cache grow with the text, so the evolution of $\bm s_i$ is not the iteration of one map on a space of fixed dimension.

> [!info] Status: a proposal, consulted on 13 September 2026
>
> The text that presents this architecture describes it and discusses its dependencies, and it does not report measurements of its performance. We include it as an exercise of reading. The model [[nn-llm-chapter-5-training-and-generation#eq-5-17|(5.17)]] is an independent example, which we chose because we can solve it, and it was not derived from this architecture.

<span id="sec-5-7-6"></span>

### 5.7.6 The chain defined by an attention matrix

Each row of an attention matrix adds to one, and we can think of it as the transition probabilities of a random walk over the positions, $\pi_{n+1}=\pi_nA$. This walk is an auxiliary construction, which the model does not perform. With the causal mask and positive weights it can only go back or stay, so that sooner or later it reaches the first position and stops. Separating this position from the others, <span id="eq-5-23"></span>

$$
A=\begin{pmatrix}1&0\\\bm r&Q\end{pmatrix},\qquad
 \bm t=\bm1+Q\bm t
 \quad\Longrightarrow\quad
 \bm t=(I-Q)^{-1}\bm1 , \tag{5.23}
$$

where $t_i$ is the mean number of steps until the walk that starts at $i$ is absorbed. For a stationary chain in which every transition has a reverse, the quantity <span id="eq-5-24"></span>

$$
\sigma=\sum_{ij}\pi_i A_{ij}\log\frac{\pi_i A_{ij}}{\pi_j A_{ji}} \tag{5.24}
$$

measures the irreversibility. Here it does not help us, since it vanishes in the stationary state, where the walk is stopped at the first position, and it is infinite for the transitions that lead there, which have no reverse.

We can also associate a number with each generated text, minus the logarithm of its probability, <span id="eq-5-25"></span>

$$
\mathcal A[y_{0:T}]
 =-\log P(y_0)-\sum_{i=0}^{T-1}\log P(y_{i+1}\mid y_{\leq i}) , \tag{5.25}
$$

which has the form of an action for the path. It tells us how improbable the text is for the model, but to interpret it as work or as entropy production we would need a reversed process and a relation between the transition probabilities and an exchange of energy, as we discuss in section [[nn-llm-chapter-9-diffusion#sec-9-6|9.6]]. In the same way, the repetition of a map is not by itself a renormalization transformation. For this we have to say which degrees of freedom are eliminated, what is rescaled, and which observables are preserved.

> [!warning] Scope warning
>
> The entropy of a row of attention, the loss of a text and the production of entropy in thermodynamics are three different quantities. An attention sink is not a heat reservoir.

<span id="sec-5-8"></span>

## 5.8 Exercises

> [!todo] <span id="ex-5-1"></span>Exercise 5.1 (Core)
>
> Consider two steps with a nonlinear response, $h_{r+1}=\tanh(w h_r)$, with $h_0=1$, and the loss $\widehat{\mathcal L}=\frac12(h_2-y)^2$. Use [[nn-llm-chapter-5-training-and-generation#eq-5-2|(5.2)]] to calculate $\delta_2$, $\delta_1$ and the derivative with respect to $w$, showing the contribution of each use of $w$.

> [!todo] <span id="ex-5-2"></span>Exercise 5.2 (Core)
>
> For the ring with coupling $K>0$ in equilibrium, show that the average of Equation [[nn-llm-chapter-5-training-and-generation#eq-5-3|(5.3)]] vanishes at $\lambda=1$ for any $K$, without enumerating the configurations. Show also that the average loss has no other minimum.

> [!todo] <span id="ex-5-3"></span>Exercise 5.3 (Core)
>
> Consider two answers with $\pi_{\mathrm{ref}}=(1/4,3/4)$, rewards $(r_1,r_2)$ and $T_{\mathrm{KL}}>0$.
>
> 1.  Find the solution of [[nn-llm-chapter-5-training-and-generation#eq-5-7|(5.7)]] with a Lagrange multiplier for the condition $\pi_1+\pi_2=1$, and compare with [[nn-llm-chapter-5-training-and-generation#eq-5-8|(5.8)]].
>
> 2.  Show that $T_{\mathrm{KL}}\log(\pi^*_1/\pi_{\mathrm{ref},1})-T_{\mathrm{KL}}\log(\pi^*_2/\pi_{\mathrm{ref},2})=r_1-r_2$, whatever the value of $Z(x)$ is.

> [!todo] <span id="ex-5-4"></span>Exercise 5.4 (Core)
>
> Consider SGD in one dimension with the loss $h\theta^2/2$ and independent noise of variance $c/B$ in each gradient. Calculate the stationary variance of $\theta$ for $0<\eta h<2$, and compare with the result of [[nn-llm-chapter-5-training-and-generation#eq-5-15|(5.15)]]. What happens when $\eta h\to2$?

> [!todo] <span id="ex-5-5"></span>Exercise 5.5 (Core)
>
> For the uniform attention $A_{ij}=1/i$ with $j\leq i$, calculate $S_j=\frac1T\sum_iA_{ij}$ for $T=4$, and show that $S_j$ decreases with $j$ for any $T$. If we find that a model gives $50\%$ of the weight to the first of $4$ positions, can we say that it has an attention sink?

> [!todo] <span id="ex-5-6"></span>Exercise 5.6
>
> A chain with two states starts in each of them with probability $1/2$, keeps its state with probability $3/4$ and changes it with probability $1/4$. Calculate the probability and the cost [[nn-llm-chapter-5-training-and-generation#eq-5-25|(5.25)]] of the path $(+,+,-)$, and those of the reversed path. Does a positive cost say that the process is irreversible?

> [!todo] <span id="ex-5-7"></span>Exercise 5.7 (Further investigation)
>
> For [[nn-llm-chapter-5-training-and-generation#eq-5-17|(5.17)]] with $0<\beta<1$, find a bound for the difference between two histories in which both the initial states and the inputs are different. If $|u_i-\widetilde u_i|\leq\delta$ at every step, what remains after a long time?

<span id="sec-5-9"></span>

## 5.9 Answers and calculation checks

**Checkpoint 1.** No. The hyperbolic tangent of a finite field is always between $-1$ and $1$, while $s_4$ is $+1$ or $-1$, and therefore the difference never vanishes. At $\lambda=1$ the prediction $\tanh[K(s_3+s_1)]$ is the mean value of $s_4$ in the ring, and what vanishes is the average of the derivative over many observations. Each observation still pushes $\lambda$ to one side or the other, and the average of the pushes is zero.

**Checkpoint 2.** For a constant gradient $\widehat m_n\to g$ and $\widehat v_n\to g^2$, and the displacement is $-\eta g/|g|=-\eta\operatorname{sgn}(g)$, of size $\eta$ for any $g$. In SGD it is $-\eta g$. If the loss is multiplied by $10$, the steps of SGD are multiplied by $10$ and those of AdamW do not change.

**Checkpoint 3.** No. In [[nn-llm-chapter-5-training-and-generation#eq-5-8|(5.8)]] the reward multiplies $\pi_{\mathrm{ref}}$ by a finite number, and zero remains zero. The sum in $Z(x)$ runs over all the complete answers, whose number grows exponentially with their length. In the loss of DPO this sum cancels, but to calculate $\pi_\theta(y\mid x)$ we still need the probability of each token of $y$, and each of them contains the normalization over the vocabulary, which has only $V$ terms.

**Checkpoint 4.** In SGD the parameters are random because the mini-batches are chosen at random, and the corpus is fixed. In the Langevin equation the parameters are random because of an external noise of strength $T_{\rm eff}$, and the loss is fixed. In the softmax the token is random because we draw it, and the context and the parameters are fixed.

**Checkpoint 5.** The one with a constant input. With a new token at each step the map changes from one step to the next. A longer history does not guarantee a better memory, because by [[nn-llm-chapter-5-training-and-generation#eq-5-18|(5.18)]] the differences between past states can be forgotten exponentially.

**Exercise [[nn-llm-chapter-5-training-and-generation#ex-5-1|5.1]].** With $h_1=\tanh w$ and $h_2=\tanh(wh_1)$ we have $\delta_2=h_2-y$ and $\delta_1=w(1-h_2^2)\delta_2$. The second use of $w$ contributes $\delta_2(1-h_2^2)h_1$ and the first contributes $\delta_1(1-h_1^2)h_0$. The sum is

$$
\frac{\mathop{}\!\mathrm{d}\widehat{\mathcal L}}{\mathop{}\!\mathrm{d}w}
 =(h_2-y)(1-h_2^2)\bigl[h_1+w(1-h_1^2)\bigr].
$$

**Exercise [[nn-llm-chapter-5-training-and-generation#ex-5-2|5.2]].** Fix the first three spins. In the ring the mean value of $s_4$ is then $\tanh[K(s_3+s_1)]$, by [[nn-llm-chapter-1-prediction-and-loss#eq-1-32|(1.32)]]. Therefore at $\lambda=1$ the average of [[nn-llm-chapter-5-training-and-generation#eq-5-3|(5.3)]] over $s_4$ is zero for each context, and the average over the contexts is also zero. The second derivative of the loss is $K^2\operatorname{sech}^2[K(s_3+\lambda s_1)]>0$, so the average loss is convex and has no other minimum.

**Exercise [[nn-llm-chapter-5-training-and-generation#ex-5-3|5.3]].** (a) The derivative of $\sum_a\pi_ar_a-T_{\mathrm{KL}}\sum_a\pi_a\log(\pi_a/\pi_{\mathrm{ref},a})-\mu(\sum_a\pi_a-1)$ with respect to $\pi_a$ is $r_a-T_{\mathrm{KL}}[\log(\pi_a/\pi_{\mathrm{ref},a})+1]-\mu$. It vanishes for $\pi_a\propto\pi_{\mathrm{ref},a}\mathrm{e}^{r_a/T_{\mathrm{KL}}}$, and the multiplier fixes the normalization. (b) From [[nn-llm-chapter-5-training-and-generation#eq-5-8|(5.8)]], $T_{\mathrm{KL}}\log(\pi^*_a/\pi_{\mathrm{ref},a})=r_a-T_{\mathrm{KL}}\log Z(x)$. The last term is the same for the two answers and cancels in the difference.

**Exercise [[nn-llm-chapter-5-training-and-generation#ex-5-4|5.4]].** The rule is $\theta_{n+1}=(1-\eta h)\theta_n-\eta\xi_n$, and the noise is independent of $\theta_n$. In the stationary state $\Sigma=(1-\eta h)^2\Sigma+\eta^2c/B$, and

$$
\Sigma=\frac{\eta c}{Bh(2-\eta h)}
 =\frac{\eta c}{2Bh}\left[1+\frac{\eta h}2+\cdots\right].
$$

The first term is the one given by [[nn-llm-chapter-5-training-and-generation#eq-5-15|(5.15)]]. The variance diverges when $\eta h\to2$, which is the limit of stability that we found in section [[nn-llm-chapter-1-prediction-and-loss#sec-1-2|1.2]].

**Exercise [[nn-llm-chapter-5-training-and-generation#ex-5-5|5.5]].** For $T=4$, $S_1=\frac14(1+\frac12+\frac13+\frac14)=\frac{25}{48}\simeq0.521$, $S_2=\frac{13}{48}$, $S_3=\frac7{48}$ and $S_4=\frac3{48}$. Since $S_j-S_{j+1}=1/(jT)>0$, the sequence always decreases. The first position already receives $52\%$ of the weight in a uniform attention, so $50\%$ is not a sign of a sink.

**Exercise [[nn-llm-chapter-5-training-and-generation#ex-5-6|5.6]].** The probability is $\frac12\cdot\frac34\cdot\frac14=\frac3{32}$ and the cost is $\log\frac{32}3$. The reversed path $(-,+,+)$ has the same probability and the same cost. The cost is positive just because the probability is smaller than one. To detect irreversibility we have to compare a path with its reverse, and here the two are equally probable.

**Exercise [[nn-llm-chapter-5-training-and-generation#ex-5-7|5.7]].** In one step the difference is at most $\beta|a_i-\widetilde a_i|+|u_i-\widetilde u_i|$. Iterating,

$$
|a_i-\widetilde a_i|
 \leq\beta^i|a_0-\widetilde a_0|
 +\sum_{j=0}^{i-1}\beta^{i-1-j}|u_j-\widetilde u_j| ,
$$

and after a long time the difference is at most $\delta/(1-\beta)$. It is also never larger than $2$, because both states are between $-1$ and $1$. The initial states are forgotten, but a persistent difference in the inputs is not.

[[nn-llm-chapter-4-weights-and-circuits|← Chapter 4]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-6-capacity-and-replicas|Chapter 6 →]]
