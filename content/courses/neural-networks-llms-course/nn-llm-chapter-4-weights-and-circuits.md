---
title: "4. Memory in the weights and computation in context"
type: course-note
course: nn-llm-syllabus
modified: 2026-12-29
---

[[nn-llm-chapter-3-transformer-block|← Chapter 3]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-5-training-and-generation|Chapter 5 →]]

> [!abstract] Lectures 9 and 10
>
> The feed-forward layer as a memory kept in the parameters; a gated response; more properties than dimensions; counting the parameters of a real model; two layers that complete a pattern seen only in the context, and how to read an experiment on trained models.

> [!note] Study tracks for Lectures 9 and 10
>
> *At the board:* Lecture 9 covers section [[nn-llm-chapter-4-weights-and-circuits#sec-4-1|4.1]], with the two-neuron example and the gate of SwiGLU, section [[nn-llm-chapter-4-weights-and-circuits#sec-4-2|4.2]], with three directions in a plane, and the count of the parameters of LLaMA-7B (section [[nn-llm-chapter-4-weights-and-circuits#sec-4-3|4.3]]). Lecture 10 covers section [[nn-llm-chapter-4-weights-and-circuits#sec-4-4|4.4]], where we build a circuit with two layers, test it with three contexts and read a published experiment.\
> *Further reading in this chapter:* the estimate of the number of nearly orthogonal directions in section [[nn-llm-chapter-4-weights-and-circuits#sec-4-2|4.2]], and the mixtures of experts of section [[nn-llm-chapter-4-weights-and-circuits#sec-4-5|4.5]].

> [!abstract] What you should be able to do
>
> - Write the feed-forward layer as a sum of activated vectors, and compare what it stores with what attention consults.
>
> - Calculate the output of a neuron with a gate.
>
> - Recover one property among three in a plane, and explain the interference when two are present.
>
> - Count the parameters of a documented model and say where each number comes from.
>
> - Build a circuit with two layers that completes a pattern given in the context, and choose tests that distinguish it from simpler rules.
>
> - Identify the model, the intervention, the measured quantity and the control in a published experiment.

In the ring, the network brought to the last position what it needed from the context. But a model also has to answer questions whose answer is not in the context. After *the capital of Brazil is*, the name *Brasília* has to come from somewhere, and the only other place where information can be is in the parameters. In this chapter we ask how the parameters can keep what was learned from the corpus, and what becomes possible when several layers work together. We first study the second half of each layer, the feed-forward part, and count the parameters of a real model, where we will see that this part holds most of them. We then put two layers of attention to work together, and build a circuit that completes a pattern that it sees for the first time in the context.

<span id="sec-4-1"></span>

## 4.1 The feed-forward layer as a memory

Attention is already a nonlinear operation, because its weights depend on the vectors. With two positions that hold the numbers $0$ and $x$, for instance, and all the matrices equal to one, the head brings to the second position the value $x\mathrm{e}^{x^2}/(1+\mathrm{e}^{x^2})$. But this nonlinearity only decides how to distribute an average over the positions. The feed-forward part takes the vector of each position by itself and transforms it with a nonlinear function whose form is adjustable. It is the network with two layers of section [[nn-llm-chapter-2-memory-and-attention#sec-2-1|2.1]], also called a *multilayer perceptron*, or MLP,

$$
\operatorname{MLP}(\bm h)=W_2 f(W_1\bm h+\bm b_1)+\bm b_2,
 \qquad
 W_1\in\mathbb R^{d_f\times d},\quad
 W_2\in\mathbb R^{d\times d_f},
$$

where $f$ acts on each component and the number $d_f$ of hidden neurons is usually larger than $d$, often $d_f=4d$. The parameters are the same for all the positions. To see what this layer does, let $\bm k_\alpha^{\mathsf T}$ be the rows of $W_1$ and $\bm v_\alpha$ the columns of $W_2$, for $\alpha=1,\ldots,d_f$. Writing the product by $W_2$ as a sum over its columns we obtain ([[nn-llm-references#geva2021|Geva et al. 2021]]) <span id="eq-4-1"></span>

$$
\operatorname{MLP}(\bm h)
 =\bm b_2+\sum_{\alpha=1}^{d_f} f(\bm k_\alpha\cdot\bm h+b_{1,\alpha})\,\bm v_\alpha . \tag{4.1}
$$

That is, each hidden neuron compares the vector $\bm h$ with its own vector $\bm k_\alpha$ and, depending on the result, adds its vector $\bm v_\alpha$ to the representation. This is the structure of a key and a value, as in section [[nn-llm-chapter-2-memory-and-attention#sec-2-5|2.5]], and the neuron works like an instruction of the type *if this pattern is present, write that*.

There are two differences with respect to attention. In attention the keys and the values are calculated from the tokens of the context, while here they are parameters, the same for all the texts. In attention the weights add to one, so that the positions compete with each other, while here each neuron responds by itself and many of them can be active at the same time. For these reasons we can think of the feed-forward part as a memory of what was in the corpus, and of attention as a way of consulting what is in the context.

> [!example] Worked example: Two neurons
>
> Take $d=d_f=2$, no bias, and the response $f(z)=\mathop{\mathrm{ReLU}}(z)=\max(0,z)$, known as the rectified linear unit. The keys are $\bm k_1=(1,0)$ and $\bm k_2=(0,1)$, and the values are $\bm v_1=(0,3)$ and $\bm v_2=(-2,0)$. For $\bm h=(2,-1)$ the first neuron receives $\bm k_1\cdot\bm h=2$ and responds with $2$, while the second receives $-1$ and does not respond. The layer writes $2\bm v_1=(0,6)$. Note that what is written does not have to resemble what was recognized, since the neuron looked at the first component and wrote in the second.

> [!example] Worked example: A neuron that answers a question
>
> We can now build a neuron for the question of the beginning of the chapter. Suppose that attention has already brought to the last position two orthogonal unit vectors, $\bm e_1$, which says that the text asks for a capital, and $\bm e_2$, which says that the country is Brazil. A neuron with the ReLU, the key $\bm k=\bm e_1+\bm e_2$ and the bias $-1$ responds with $1+1-1=1$ when both are present, and with zero when only one of them is, as in a question about the capital of another country. Its value is $\bm v=4\bm u$, where $\bm u$ is a vector that the readout converts into one unit of score for *Brasília* and zero for the other tokens. When the neuron is active this score increases by $4$, and the ratio between the probability of *Brasília* and that of any other token is multiplied by $\mathrm{e}^4\simeq55$. The fact is kept in one row of $W_1$ and one column of $W_2$. This is our construction, and how a trained model keeps a fact is a question for experiments.

Equation [[nn-llm-chapter-4-weights-and-circuits#eq-4-1|(4.1)]] is an identity, but to say that a trained network uses it as a memory is a statement about the network, and it has to be tested. Geva and collaborators studied a model with $16$ layers, trained on texts of Wikipedia ([[nn-llm-references#geva2021|Geva et al. 2021]]). They chose $160$ hidden neurons at random, found for each one the $25$ passages of the training texts that activated it most strongly, and asked people to look for something in common in these passages. At least one pattern was found for every neuron, $3.6$ on average, and between $65\%$ and $80\%$ of the passages contained one of the patterns. In the first layers the patterns were related to the last words of the passage, and in the last layers to its subject. This is evidence that the neurons respond to things that we can recognize, and it leaves open how the model combines hundreds of active neurons to produce an answer.

<span id="sec-4-1-1"></span>

### 4.1.1 A neuron with a gate: SwiGLU

In many recent models the response of each neuron is the product of two factors. Instead of equation [[nn-llm-chapter-4-weights-and-circuits#eq-4-1|(4.1)]], the layer calculates <span id="eq-4-2"></span>

$$
\operatorname{SwiGLU}(\bm h)
 =W_{\mathrm{down}}\!\Bigl(\mathop{\mathrm{SiLU}}(W_{\mathrm{gate}}\bm h)\odot(W_{\mathrm{up}}\bm h)\Bigr)
 =\sum_{\alpha=1}^{d_f}\mathop{\mathrm{SiLU}}(\bm g_\alpha\cdot\bm h)\,(\bm u_\alpha\cdot\bm h)\,\bm v_\alpha , \tag{4.2}
$$

where $\odot$ is the product component by component, $\bm g_\alpha$ and $\bm u_\alpha$ are the rows of $W_{\mathrm{gate}}$ and $W_{\mathrm{up}}$, both in $\mathbb R^{d_f\times d}$, $\bm v_\alpha$ are the columns of $W_{\mathrm{down}}\in\mathbb R^{d\times d_f}$, and $\mathop{\mathrm{SiLU}}(z)=z/(1+\mathrm{e}^{-z})$ is a smooth version of the ReLU. The projection $\bm u_\alpha\cdot\bm h$ is the signal of the neuron, and the factor that contains $\bm g_\alpha$ works as a gate, which decides how much of this signal passes.

> [!example] Worked example: Opening and closing the gate
>
> Suppose that the signal of a neuron is $\bm u\cdot\bm h=1$. If the projection on the gate is $\bm g\cdot\bm h=\log2$, the neuron writes $\bm v$ multiplied by $\mathop{\mathrm{SiLU}}(\log2)=\log2/(1+\frac12)=\frac23\log2\simeq0.462$. If the projection is $-\log2$, the coefficient is $\mathop{\mathrm{SiLU}}(-\log2)=-\log2/(1+2)=-\frac13\log2\simeq-0.231$, smaller and with the opposite sign. For a large positive projection the gate lets through a signal proportional to it, and for a large negative one the gate closes, because $\mathop{\mathrm{SiLU}}(z)\to0$ as $z\to-\infty$.

Since the layer now has three matrices, its width is reduced to keep the number of parameters. The usual MLP with $d_f=4d$ has $2dd_f=8d^2$ parameters, and the new layer has $3dd_f$, so that the two numbers are equal for $d_f=8d/3$. There is no derivation that leads to the gate. Shazeer compared several variants, kept those with the smallest loss, and attributed their success “to divine benevolence” ([[nn-llm-references#shazeer2020|Shazeer 2020]]). A good part of the architecture of these models was chosen in this way, by experiment, and it is useful to know which parts we can derive and which we cannot.

<span id="sec-4-2"></span>

## 4.2 More properties than dimensions

In a space with $d$ dimensions there are at most $d$ orthogonal directions. If each property that the model has to represent needed a direction orthogonal to all the others, the number of properties would be limited by $d$. But in a given text only a few of the properties are present, and this leaves more room. The smallest example has three directions in a plane.

> [!example] Worked example: Three directions in two dimensions
>
> We associate with three properties the unit vectors
>
> $$
> \bm w_1=(1,0),\qquad
>  \bm w_2=\left(-\frac12,\frac{\sqrt3}{2}\right),\qquad
>  \bm w_3=\left(-\frac12,-\frac{\sqrt3}{2}\right),
> $$
>
> at angles of $120^\circ$, as in figure [[nn-llm-chapter-4-weights-and-circuits#fig-4-1|4.1]], so that $\bm w_a\cdot\bm w_b=-\frac12$ for $a\neq b$. The intensities of the properties are $c_1,c_2,c_3\geq0$, the representation is $\bm h=\sum_ac_a\bm w_a$, and each property is read by a neuron with key $\bm w_a$, $\widehat c_a=\mathop{\mathrm{ReLU}}(\bm w_a\cdot\bm h)$.
>
> *One property.* If only the first is present, $\bm h=c_1\bm w_1$. The three projections are $c_1$, $-c_1/2$ and $-c_1/2$, the ReLU eliminates the two negative ones, and we read $(c_1,0,0)$. The reading is exact, although the three directions are not orthogonal.
>
> *Two properties.* If $c_1=c_2=1$ and $c_3=0$, then $\bm h=(1/2,\sqrt3/2)$. The projections are $1/2$, $1/2$ and $-1$, and we read $(1/2,1/2,0)$, so that the two properties interfere and each appears with half of its intensity.

<span id="fig-4-1"></span>![[nn-llm-fig-4-1.svg|Figure 4.1]]

**Figure 4.1.** Three properties represented in a plane. When only one is present, its projections on the other two directions are negative and the ReLU eliminates them. When two are present, each one reduces the reading of the other.

This way of keeping more properties than dimensions is called *superposition* ([[nn-llm-references#elhage2022|Elhage et al. 2022]]), and in our example it works because the wrong signals are negative. But this cannot take us very far, since in $d$ dimensions there are at most $2d$ directions whose products with each other are all negative or zero. To see why, we take one of these directions, $\bm w_c$, and project the others on the space orthogonal to it. The products of the projections, $\bm w_a\cdot\bm w_b-(\bm w_a\cdot\bm w_c)(\bm w_b\cdot\bm w_c)$, are still negative or zero, and the only projection that can vanish is that of the direction opposite to $\bm w_c$. Therefore for each dimension that we remove we lose at most two directions, and in one dimension there are only two. To have many more properties than dimensions we need another mechanism, and it appears when $d$ is large.

Two random directions in a space with many dimensions are almost orthogonal. The squares of the $d$ components of a unit vector add to one, so that the product of two independent random unit vectors has zero mean and variance $1/d$. For large $d$ its distribution is close to a Gaussian, so that the probability that it is larger than $\epsilon$ in absolute value is at most of order $\mathrm{e}^{-d\epsilon^2/2}$. Among $m$ directions there are about $m^2/2$ pairs, and we expect no pair above $\epsilon$ as long as $m^2\mathrm{e}^{-d\epsilon^2/2}$ is small, that is, up to

$$
m\sim\mathrm{e}^{d\epsilon^2/4} .
$$

The number of directions grows exponentially with the dimension. For $d=4096$ the typical product is $1/\sqrt d\simeq0.016$. If we accept products up to $0.1$ the estimate gives $m\sim3\times10^4$, and if we accept up to $0.15$ it gives $10^{10}$. The price is again interference. If $k$ properties are present with intensity one, each of them adds to the reading of any other a random contribution of order $1/\sqrt d$, and the sum is of order $\sqrt{k/d}$, which is small as long as $k\ll d$. Now the wrong signals can be positive, and the ReLU alone does not eliminate them. A neuron with a negative bias can do it, at the cost of also reducing the correct signal.

> [!info] Status: model-specific exact result
>
> The calculation in the plane is exact for nonnegative intensities and for this reading. The estimate for large $d$ is a counting argument with random directions. Elhage and collaborators trained very small networks on data in which few properties are present at a time, and found arrangements such as the one in our figure ([[nn-llm-references#elhage2022|Elhage et al. 2022]]). How much of this happens in a large model, and which properties it represents, are questions under study.

> [!question] Checkpoint 1: Why do we need both?
>
> In the example of Figure [[nn-llm-chapter-4-weights-and-circuits#fig-4-1|4.1]], what do we read when a single property is present and we remove the ReLU? And why does the ReLU not solve the problem when two properties are present? The answers are in Section [[nn-llm-chapter-4-weights-and-circuits#sec-4-7|4.7]].

<span id="sec-4-3"></span>

## 4.3 The parameters of a real model: LLaMA-7B

We now have all the pieces of a modern decoder, and we can look for them in a model that was published with its code. LLaMA-7B, of 2023, is the decoder of section [[nn-llm-chapter-3-transformer-block#sec-3-7-1|3.7.1]] with RMSNorm, positions by rotation and SwiGLU ([[nn-llm-references#touvron2023llama|Touvron et al. 2023]]). The article gives the dimension, the number of layers and the number of heads, and the other numbers that we need to count the parameters are in the published code ([[nn-llm-references#llamacode2023|Meta AI 2023]]). The width of the feed-forward part is $8d/3$, rounded up to a multiple of $256$, which gives $d_f=11008$. The maps are linear without bias, the tokenizer distributed with the model has $V=32{,}000$ tokens, and the tables that read and write the tokens are independent.

|          |  $d$   | heads | $d_k=d_v$ | layers |  $d_f$  |    $V$     |
|:---------|:------:|:-----:|:---------:|:------:|:-------:|:----------:|
| LLaMA-7B | $4096$ | $32$  |   $128$   |  $32$  | $11008$ | $32{,}000$ |

> [!example] Board calculation: where are the parameters?
>
> 1.  *Attention.* Since $n_hd_k=32\times128=d$, the matrices $W_{\!Q}$, $W_{\!K}$ and $W_{\!V}$ of all the heads form three matrices $d\times d$, and $W_O$ is a fourth one,
>
>     $$
>     4d^2 = 4\times 4096^2 = 67{,}108{,}864 .
>     $$
>
> 2.  *Feed-forward.* The three matrices of SwiGLU have
>
>     $$
>     3dd_f = 3\times 4096\times 11008 = 135{,}266{,}304 .
>     $$
>
> 3.  *Normalizations.* Two vectors of gains, $2d=8{,}192$.
>
> The sum is $202{,}383{,}360$ parameters for each layer. About two thirds of them, $66.8\%$, are in the feed-forward part. The $32$ layers have $6{,}476{,}267{,}520$. Adding the table $E$ and the readout $W_U$, with $Vd=131{,}072{,}000$ each, and the final normalization, with $4{,}096$, we find
>
> $$
> 6{,}476{,}267{,}520 + 2\times131{,}072{,}000+4{,}096 = 6{,}738{,}415{,}616 .
> $$

The result agrees with the $6.7$ billion given in Table 2 of the article, but note that this is not a very precise test. If the width were exactly $8d/3$, without rounding, the total would be $6.70\times10^9$, and the comparison would not see the difference. The fraction of two thirds depends on the choice of $d_f$. It is the same for the usual MLP with $d_f=4d$, and other choices give other fractions.

> [!question] Checkpoint 2: What changes the fraction?
>
> Suppose that we keep $d=4096$ and replace SwiGLU by the usual MLP with two matrices and $d_f=4d$. Does the number of parameters of the feed-forward part increase or decrease? What happens to its fraction in each layer? And how does the total change if the same table is used to read and to write the tokens, $W_U=E$?

<span id="sec-4-4"></span>

## 4.4 Two layers that complete a pattern

Suppose that a text mentions a person whose name the model has never seen. The second time that the first name appears, we expect the surname to come next. No parameter can contain this information, because it was not in the corpus, and it has to be found in the context. In letters, after $A\,B\,C\,D\,A$ we would like the model to predict $B$, which followed $A$ the first time, and after $A\,C\,B\,D\,A$ we would like it to predict $C$, with the same parameters.

Can one head do this? In the last position the query is calculated from $A$, and it should find the position of $B$, because $B$ came after $A$. But in the first layer the vector of $B$ only says that this is a $B$, and nothing in it tells which token came before. With two layers the problem can be solved. In the first layer, a head looks at the previous position and writes, in the vector of each token, which token came before it. In the second layer, the query of the last position looks for the position whose *previous* token is equal to the current one, and brings the token that is there. A head that works in this way is called an *induction head* ([[nn-llm-references#elhage2021|Elhage et al. 2021]]; [[nn-llm-references#olsson2022|Olsson et al. 2022]]). In the language of section [[nn-llm-chapter-3-transformer-block#sec-3-5|3.5]], the key of the second layer reads what a head of the first layer wrote, and the two heads are said to be composed.

The following table shows what each position knows after the first layer, for the context $\langle\mathrm s\rangle\,A\,B\,C\,D\,A$, where $\langle\mathrm s\rangle$ marks the beginning of the text. <span id="eq-4-3"></span>

$$
\begin{array}{lcccccc}
\text{position} & 0&1&2&3&4&5\\
\text{token} & \langle\mathrm s\rangle & A&\bm B&C&D&A\\
\text{previous token} & - & \langle\mathrm s\rangle & \bm A&B&C&D
\end{array} \tag{4.3}
$$

The last position holds an $A$, it finds an $A$ in the third row only at position $2$, and the token at this position is $B$. Figure [[nn-llm-chapter-4-weights-and-circuits#fig-4-2|4.2]] shows the two steps.

<span id="fig-4-2"></span>![[nn-llm-fig-4-2.svg|Figure 4.2]]

**Figure 4.2.** The two layers that complete the pattern. The lower row has the tokens. In the first layer each position looks at the previous one and records its token (blue arrows). In the second layer the last $A$ looks for the position that came after an $A$, and brings the token that is there (red arrow).

> [!example] Board calculation: the circuit with its matrices
>
> The vocabulary has the four letters and the mark $\langle\mathrm s\rangle$. We use vectors with three parts,
>
> $$
> \bm h_i=(\,\text{token},\ \text{previous token},\ \text{position}\,)
>  \in\mathbb R^4\oplus\mathbb R^4\oplus\mathbb R^2 ,
> $$
>
> without normalization and without the feed-forward part. The letters are the vectors $\bm e_A,\bm e_B,\bm e_C,\bm e_D$ of the canonical basis of $\mathbb R^4$, the mark is the zero vector, and the second part is initially zero. Position $i$ is represented by a point on a circle, $\bm p_i=(\cos\frac{i\pi}3,\sin\frac{i\pi}3)$.
>
> *First layer.* The query is the position rotated backwards by one step, and the key is the position itself. Choosing the scale of $W_{\!Q}$ so that it compensates the factor $\sqrt{d_k}$, the scores are
>
> $$
> s_{ij}^{(1)}=\beta_1\,\bm p_{i-1}\cdot\bm p_j=\beta_1\cos\frac{(j-i+1)\pi}3 ,\qquad j\leq i,
> $$
>
> which for $i\geq1$ have their maximum at $j=i-1$. For large $\beta_1$ the head looks only at the previous position. Its OV circuit reads the first part of $\bm h_j$ and writes it in the second part of $\bm h_i$.
>
> *Second layer.* The query is the first part of $\bm h_i$, the key is the second part of $\bm h_j$, and the scores are $s_{ij}^{(2)}=\beta_2\,(\text{token})_i\cdot(\text{previous token})_j$. The OV circuit reads the first part of $\bm h_j$, multiplies it by $\gamma$, and adds it to the first part of $\bm h_i$, from which the four scores of the output are read.
>
> *The result.* For the context of equation [[nn-llm-chapter-4-weights-and-circuits#eq-4-3|(4.3)]] and $i=5$ only $j=2$ has a score different from zero. When $\beta_1$ is large, its weight is $\mathrm{e}^{\beta_2}/(\mathrm{e}^{\beta_2}+5)$, which for $\beta_2=10$ is $0.99977$. With $\gamma=4$ the scores of the output are close to $1$ for $A$, which was already there, $4$ for $B$, and zero for $C$ and $D$, so that
>
> $$
> p(B)\simeq\frac{\mathrm{e}^4}{\mathrm{e}+\mathrm{e}^4+2}\simeq0.9205 .
> $$
>
> For $\beta_1=\beta_2=10$, taking into account that the first head also looks a little at the other positions, the weight is $0.99973$ and $p(B)\simeq0.9204$.

The mark $\langle\mathrm s\rangle$ is necessary because, with the causal mask, the first letter has no previous position to look at. Without it the first letter would look at itself and write that it comes after itself, and this would confuse the second layer, as we see in exercise [[nn-llm-chapter-4-weights-and-circuits#ex-4-2|4.2]].

Is this circuit really following the rule? With the context $\langle\mathrm s\rangle\,A\,C\,B\,D\,A$ it predicts $C$ with the same probability, but this test is not enough. In both contexts the answer was at position $2$, and a much simpler network, which always copies the second letter, would also pass. We need a context in which the two rules give different answers. In $\langle\mathrm s\rangle\,A\,B\,C\,D\,C$ the last letter appeared before at position $3$ and was followed by $D$. The circuit moves its attention to position $4$ and gives $p(D)\simeq0.9204$, while the simpler network would answer $B$.

With fixed parameters, the circuit completes any pair of letters that it finds in a context such as these, in which the last letter appeared only once before. The contexts also have to be short. The points that represent the positions repeat after six steps, and at position $7$ the first head would give the same weight to positions $0$ and $6$. A longer text requires more planes, as in section [[nn-llm-chapter-3-transformer-block#sec-3-3|3.3]]. This ability is called *in-context learning*, where the word learning does not have the meaning that it had in chapter [[nn-llm-chapter-1-prediction-and-loss|1]]. There we changed the parameters to describe a corpus, while here the parameters are the same and what changes is the context. Note also that we chose the matrices by hand. The construction shows that two layers of attention are able to represent this rule, and whether a trained model uses it is another question.

<span id="sec-4-4-1"></span>

### 4.4.1 Reading an experiment on trained models

Olsson and collaborators studied this question in $34$ models during their training ([[nn-llm-references#olsson2022|Olsson et al. 2022]]). Their work is a good example of how to read an experimental result, and we organize it with four questions.

*Which model?* The small models have from $1$ to $6$ layers, with and without the feed-forward part, and the large ones have from $4$ to $40$ layers and up to $13$ billion parameters. *What was changed?* In the small models the authors removed one head at a time. They first calculated the attention weights of all the heads in the intact model, and then repeated the calculation with the same weights, replacing the output of the chosen head by zero. In this way the other heads look at the same places as before, and the difference in the result comes from what the removed head wrote.

*What was measured?* The loss at token $500$ of a text minus the loss at token $50$, averaged over many texts. If the model uses its context, it predicts better when the context is longer, and this number is negative. During training there is a short interval in which its absolute value goes from less than $0.15$ to about $0.4$ nats, and the induction heads are formed in the same interval. *What is the comparison?* For each head that is removed, the comparison is the intact model and the removal of the other heads. The models with one layer are also a control, because in them induction heads are not formed, and the improvement with the context is small.

In the small models without the feed-forward part, removing the induction heads eliminates most of the gain obtained with the context, and the authors consider this strong evidence that they are its main cause. In the small models with the feed-forward part the effect also exists, but its interpretation is less direct. The large models were not subjected to this experiment, which would be too expensive, and for them the evidence is the coincidence in time between the two changes.

> [!info] Status: empirical
>
> We have three statements of different types. Our construction proves that two layers of attention can represent the rule. The removal of heads shows that small trained models depend on heads of this type to take advantage of the context. For the large models there is a correlation, observed during training, between the appearance of these heads and the improvement with the context.

> [!question] Checkpoint 3: Changing the context and changing the weights
>
> Why did the prediction of the circuit change from $B$ to $C$ when we replaced $A\,B\,C\,D\,A$ by $A\,C\,B\,D\,A$, if all the matrices are the same? Compare with what happens in a step of gradient descent.

<span id="sec-4-5"></span>

## 4.5 Mixtures of experts (MoE)

*(Further reading.)* If the feed-forward part is a memory, we may want to make it larger. But then every token has to be compared with all the keys, and the number of operations grows in the same proportion as the number of parameters. In a *mixture of experts*, or MoE ([[nn-llm-references#shazeer2017|Shazeer et al. 2017]]), the layer has $N_E$ independent feed-forward networks, the experts, and each token uses only a few of them. A matrix $W_r\in\mathbb R^{N_E\times d}$, called the router, gives a weight to each expert, $g(\bm h)=\mathop{\mathrm{softmax}}(W_r\bm h)$, and the set $\mathcal T_k(\bm h)$ of the $k$ experts with the largest weights is used in <span id="eq-4-4"></span>

$$
\operatorname{MoE}(\bm h)
 =\sum_{e\in\mathcal T_k(\bm h)}
  \frac{g_e(\bm h)}{\sum_{e'\in\mathcal T_k(\bm h)} g_{e'}(\bm h)}\,
  \operatorname{FF}^{(e)}(\bm h) . \tag{4.4}
$$

With $N_E=8$ and $k=2$, for instance, the number of parameters of the feed-forward part is multiplied by $8$, while the number of operations for each token is multiplied only by $2$. For this reason, when we read that a model has a certain number of parameters, we have to ask how many of them are used for each token. A difficulty of this design is that, if a few experts start with a small advantage, the router can send almost all the tokens to them, and the others never learn. For this reason a term that favors a balanced use of the experts is added to the loss during training.

We asked where a model keeps what it cannot find in the context. The feed-forward part of each layer can be written as a set of keys and values that are parameters, and in a model such as LLaMA-7B it holds two thirds of them. More properties than dimensions can be represented in the same space when only a few are present at a time, at the price of interference. And two layers of attention, the second reading what the first wrote, can complete a pattern that is given only in the context. In all the examples we chose the matrices by hand. In the next chapter we ask how the error of a prediction changes all of these parameters during training, and what can be done with a model after they are fixed.

<span id="sec-4-6"></span>

## 4.6 Exercises

> [!todo] <span id="ex-4-1"></span>Exercise 4.1 (Core)
>
> Take $d=d_f=2$, the ReLU response, no bias, $W_1=\left(\begin{smallmatrix}1&-1\\1&1\end{smallmatrix}\right)$ and $W_2=\left(\begin{smallmatrix}2&0\\0&-3\end{smallmatrix}\right)$. Identify the vectors $\bm k_\alpha$ and $\bm v_\alpha$ of Equation [[nn-llm-chapter-4-weights-and-circuits#eq-4-1|(4.1)]], and calculate $\operatorname{MLP}(\bm h)$ for $\bm h=(1,2)$ and $\bm h=(2,1)$. Which neurons are active in each case?

> [!todo] <span id="ex-4-2"></span>Exercise 4.2 (Core)
>
> Use the circuit of Section [[nn-llm-chapter-4-weights-and-circuits#sec-4-4|4.4]] with $\gamma=4$.
>
> 1.  In the context $\langle\mathrm{s}\rangle\,A\,B\,A\,C\,A$ the letter $A$ was followed by two different letters. Write the table [[nn-llm-chapter-4-weights-and-circuits#eq-4-3|(4.3)]] for this context. How is the attention of the second layer distributed, and what does the circuit predict?
>
> 2.  Remove the mark $\langle\mathrm{s}\rangle$ and present $A\,B\,C\,D\,A$, with positions $0,\ldots,4$. What does the first layer write in the first two positions when $\beta_1$ is large? Show that the second layer can no longer identify the position of $B$.

> [!todo] <span id="ex-4-3"></span>Exercise 4.3 (Core)
>
> Starting from LLaMA-7B, calculate the number of parameters of each layer and the total when (a) $d$ is doubled to $8192$, with the same ratio $d_f/d$ and the same number of layers, and (b) SwiGLU is replaced by the usual MLP with two matrices and $d_f=4d$, with $d=4096$.

> [!todo] <span id="ex-4-4"></span>Exercise 4.4 (Optional challenge)
>
> Represent four properties in the plane with the vectors $(1,0)$, $(0,1)$, $(-1,0)$ and $(0,-1)$, and read them with the ReLU. What do we read when a single property is present, when two neighbors are present, and when two opposite ones are present? Consider now a negative bias, $\widehat c_a=\mathop{\mathrm{ReLU}}(\bm w_a\cdot\bm h+b)$ with $b<0$. Is it useful for the three directions of Figure [[nn-llm-chapter-4-weights-and-circuits#fig-4-1|4.1]]? And for five directions at angles of $72^\circ$?

<span id="sec-4-7"></span>

## 4.7 Answers and calculation checks

**Checkpoint 1.** Without the ReLU, when only the first property is present, we read $(c_1,-c_1/2,-c_1/2)$. The two absent properties appear with negative intensities. When $c_1=c_2=1$ the interference reduces two positive projections from $1$ to $1/2$, and the ReLU does not change positive numbers.

**Checkpoint 2.** The usual MLP has $8d^2$ parameters and SwiGLU has $3dd_f\simeq8.06d^2$, so the number decreases a little. The fraction is $8/(4+8)=2/3$, almost the same. With $W_U=E$ we save $Vd=131{,}072{,}000$ parameters, and the total becomes $6{,}607{,}343{,}616$.

**Checkpoint 3.** The token at position $2$ changed, and the second layer brings whatever token is there when it finds an $A$ in the record of previous tokens. In a step of gradient descent the matrices change, and with them the predictions for all the contexts.

**Exercise [[nn-llm-chapter-4-weights-and-circuits#ex-4-1|4.1]].** The keys are $\bm k_1=(1,-1)$ and $\bm k_2=(1,1)$, and the values are $\bm v_1=(2,0)$ and $\bm v_2=(0,-3)$. For $\bm h=(1,2)$ the projections are $-1$ and $3$. Only the second neuron is active, and the result is $3\bm v_2=(0,-9)$. For $\bm h=(2,1)$ the projections are $1$ and $3$, both neurons are active, and the result is $\bm v_1+3\bm v_2=(2,-9)$.

**Exercise [[nn-llm-chapter-4-weights-and-circuits#ex-4-2|4.2]].** (a) The previous tokens are $-,\langle\mathrm s\rangle,A,B,A,C$. The query $A$ finds two positions, $j=2$, which holds $B$, and $j=4$, which holds $C$, and gives the same weight to both. The scores of the output are close to $(1,2,2,0)$, and $p(B)=p(C)\simeq\mathrm{e}^2/(\mathrm{e}+2\mathrm{e}^2+1)\simeq0.399$. The circuit does not know which pair is the most recent. (b) Position $0$ can only look at itself and writes $A$ as its own previous token. Position $1$ looks at position $0$ and also writes $A$. The query $A$ finds the two positions, and with $\beta_1=\beta_2=10$ their weights are $0.517$ and $0.483$. The circuit brings a mixture of $A$ and $B$, and gives $p(A)\simeq0.707$ and $p(B)\simeq0.227$.

**Exercise [[nn-llm-chapter-4-weights-and-circuits#ex-4-3|4.3]].** (a) With $d=8192$ and $d_f=22016$ the attention and the feed-forward part are multiplied by $4$ and the normalizations by $2$. Each layer has $809{,}517{,}056$ parameters, the $32$ layers have $25{,}904{,}545{,}792$, and the total with the tables and the final normalization is $26{,}428{,}841{,}984$. (b) The feed-forward part has $8d^2=134{,}217{,}728$ parameters, each layer has $201{,}334{,}784$, and the total is $6{,}704{,}861{,}184$.

**Exercise [[nn-llm-chapter-4-weights-and-circuits#ex-4-4|4.4]].** With four vectors along the axes, the product of two neighbors is zero and that of two opposite vectors is $-1$. A single property, or a pair of neighbors, is read exactly. If two opposite properties are present, $\bm h=(c_1-c_3)\bm w_1$, and we read only the difference between them, in the direction of the larger. For the three directions at $120^\circ$ all the products are negative, an absent property never has a positive projection, and the bias only reduces the reading of the others. With five directions at $72^\circ$ the product of two neighbors is $\cos72^\circ\simeq0.31$, and a single property of intensity one gives a wrong positive signal to its neighbors. A bias $b=-0.31$ eliminates this signal, and reduces the correct reading from $1$ to $0.69$.

[[nn-llm-chapter-3-transformer-block|← Chapter 3]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-5-training-and-generation|Chapter 5 →]]
