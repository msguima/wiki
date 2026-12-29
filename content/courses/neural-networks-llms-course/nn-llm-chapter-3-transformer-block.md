---
title: "3. The Transformer block: representations, attention and normalization"
type: course-note
course: nn-llm-syllabus
aliases:
  - courses/neural-networks-llms-course/notes/week-07-representations-and-position
  - courses/neural-networks-llms-course/notes/week-08-one-head-and-a-decoder
modified: 2026-12-29
---

[[nn-llm-chapter-2-memory-and-attention|← Chapter 2]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-4-weights-and-circuits|Chapter 4 →]]

> [!abstract] Lectures 5 through 8
>
> From labels to vectors; one head with a causal mask and the problem of order; positions as rotations; the first decoder by hand; several heads and the last spin of the ring; residual sums, normalization and the complete block.

> [!note] Study tracks for Lectures 5 to 8
>
> *At the board:* Lecture 5 covers section [[nn-llm-chapter-3-transformer-block#sec-3-1|3.1]] and section [[nn-llm-chapter-3-transformer-block#sec-3-2|3.2]], from the table of vectors to the proof that a layer without positions does not see the order of the tokens. Lecture 6 represents the positions by rotations (section [[nn-llm-chapter-3-transformer-block#sec-3-3|3.3]]) and calculates the first decoder of Lecture 1 from its matrices (section [[nn-llm-chapter-3-transformer-block#sec-3-4|3.4]]). Lecture 7 separates where a head looks from what it writes (section [[nn-llm-chapter-3-transformer-block#sec-3-5|3.5]]) and uses two heads to predict the last spin of the ring (section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]]). Lecture 8 covers the residual sum, the two normalizations and the complete block (section [[nn-llm-chapter-3-transformer-block#sec-3-7|3.7]]).\
> *Further reading in this chapter:* Section [[nn-llm-chapter-3-transformer-block#sec-3-8|3.8]], on how the cost of attention grows with the length of the context.

> [!abstract] What you should be able to do
>
> - Follow the dimensions of vectors and matrices from the labels of the tokens to the probabilities.
>
> - Show that a layer of attention without positions does not distinguish two orders of the previous tokens, and derive the dependence on the relative distance in RoPE.
>
> - Separate a head into the part that decides where to look and the part that decides what to write.
>
> - Build two heads that reproduce the conditional probability of the last spin of the ring, and say what this construction does not solve.
>
> - Compare LayerNorm and RMSNorm, and state when the normalized vector lies on a sphere.

In chapter [[nn-llm-chapter-2-memory-and-attention|2]] we derived the rule with which one vector consults a set of other vectors. We now place this rule inside a network and follow a sequence of tokens from their labels to the probabilities of equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-1|(1.1)]]. For this we need to decide how a token becomes a vector, how a position knows which other positions it can consult and in which order they are, how several heads work together, and what keeps the numbers under control when many layers are applied one after the other. The dimensions of all the matrices will be explicit, so that each operation can be verified by hand in a small example. The ring of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-6-2|1.6.2]] gives us a test, since a layer that looks at the right place must be able to bring the first spin to the last position.

<span id="sec-3-1"></span>

## 3.1 What does a token become inside the network?

A token is a label, and a network operates on vectors. The most neutral way to associate a vector with a label is to use a space with one dimension for each token of the vocabulary. The token $a$ becomes the vector $\bm e_a\in\mathbb R^V$, with a one at position $a$ and zeros elsewhere, which is called a *one-hot* vector. All the tokens are then at the same distance from each other, $\bm e_a\cdot\bm e_b=\delta_{ab}$, and nothing in this representation says that two words are related.

The network replaces each of these vectors by another, with fewer components, whose values can be adjusted. The vectors of all the tokens are the rows of a matrix $E\in\mathbb R^{V\times d}$, called the *embedding* table, and the vector with which position $i$ starts is <span id="eq-3-1"></span>

$$
\bm h_i^{(0)}=E^{\mathsf T}\bm e_{x_i}\in\mathbb R^d . \tag{3.1}
$$

This multiplication only selects the row $x_i$ of the table. The dimension $d$ is chosen independently of $V$, and in the model that we will study in section [[nn-llm-chapter-4-weights-and-circuits#sec-4-3|4.3]], for instance, $V=32{,}000$ and $d=4096$. When we treat the whole sequence, we place the vectors of its $T$ positions in the rows of a matrix $H^{(0)}\in\mathbb R^{T\times d}$, and we keep the notation $\bm h_i$ for the column vector of position $i$.

Since the entries of $E$ are parameters, tokens that are used in similar contexts can end the training with similar vectors. To see why, consider a decoder without layers, in which the scores of the next token are obtained by applying the readout directly to the vector of the current one. For a given readout, the part of the loss that comes from the positions after the token $a$ depends only on the vector of $a$ and on the frequencies with which the other tokens follow it. Suppose that two tokens are followed by the others with the same frequencies. Then the same function has to be minimized for both, and the vector that is good for one of them is good for the other.

> [!example] Worked example: Dot products and angles
>
> Suppose that three tokens have the vectors $\bm h_A=(1,0)$, $\bm h_B=(1,1)$ and $\bm h_C=(-1,0)$. Their dot products with $\bm h_A$ are $1$, $1$ and $-1$, while the cosines of the angles with $\bm h_A$ are $1$, $1/\sqrt2$ and $-1$. For the dot product, $A$ and $B$ are equally similar to $A$, and only the angle distinguishes them. The scores of attention are dot products, and therefore they depend on the norms of the vectors as well as on their directions.

After the first layer the vector at position $i$ depends on the previous tokens, and the same word has different vectors in different sentences. These vectors are called *hidden states*, which only means that they are internal to the calculation. An individual component of a hidden state has in general no meaning of its own. If we replace $\bm h$ by $S\bm h$, with an invertible matrix $S$, and multiply by $S^{-1}$ the matrix that reads $\bm h$, the result is the same. This is our freedom to choose a basis. The nonlinear functions that act on each component, which we will meet below, reduce this freedom because they select particular directions.

<span id="sec-3-2"></span>

## 3.2 Attention in a sequence and the problem of order

<span id="sec-3-2-1"></span>

### 3.2.1 One head with a causal mask

In section [[nn-llm-chapter-2-memory-and-attention#sec-2-5|2.5]] one vector consulted a set of others. In a sequence all the positions ask at the same time, and they consult each other. With the vectors of the positions in the rows of $H\in\mathbb R^{T\times d}$, the queries, the keys and the values are <span id="eq-3-2"></span>

$$
Q=HW_{\!Q},\quad K=HW_{\!K},\quad V_{\mathrm{val}}=HW_{\!V},
 \qquad
 W_{\!Q},W_{\!K}\in\mathbb R^{d\times d_k},\quad
 W_{\!V}\in\mathbb R^{d\times d_v}, \tag{3.2}
$$

where the row $i$ of each matrix belongs to position $i$, and the subscript of $V_{\mathrm{val}}$ distinguishes the values from the size $V$ of the vocabulary. In column form, $\bm q_i=W_{\!Q}^{\mathsf T}\bm h_i$, $\bm k_i=W_{\!K}^{\mathsf T}\bm h_i$ and $\bm v_i=W_{\!V}^{\mathsf T}\bm h_i$. The score with which position $i$ looks at position $j$ is the dot product $\bm q_i\cdot\bm k_j$, divided by $\sqrt{d_k}$.

But a position is not allowed to consult all the others. The vector at position $i$ is used to predict the token $x_{i+1}$, and when a text is being generated this token does not exist yet. If during training position $i$ could look at position $i+1$, it would copy the answer, and what it learned would be useless to generate a text. For this reason the average is restricted to $j\leq i$, <span id="eq-3-3"></span>

$$
s_{ij}=\frac{\bm q_i\cdot\bm k_j}{\sqrt{d_k}}, \tag{3.3}
$$

<span id="eq-3-4"></span>

$$
A_{ij}=
 \begin{cases}
 \displaystyle\frac{\mathrm{e}^{s_{ij}}}{\sum_{r\leq i}\mathrm{e}^{s_{ir}}},&j\leq i,\\
 0,&j>i ,
 \end{cases}
 \qquad
 O=A V_{\mathrm{val}}\in\mathbb R^{T\times d_v}, \tag{3.4}
$$

which is called a *causal mask*. Each row of $A$ is a probability distribution over the positions that can be consulted, and the output of the head at position $i$ is the average $\bm o_i=\sum_{j\leq i}A_{ij}\bm v_j$. Note that a decoder uses the softmax in two different places. Here it distributes weights among the positions of the context, while in equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-1|(1.1)]] it distributes probability among the tokens of the vocabulary.

Why do we divide the scores by $\sqrt{d_k}$? At the beginning of training the entries of $W_{\!Q}$ and $W_{\!K}$ are random, and we can think of the components of $\bm q_i$ and $\bm k_j$ as independent numbers with zero mean and unit variance, a hypothesis to which we return in section [[nn-llm-chapter-3-transformer-block#sec-3-7|3.7]]. Their dot product is a sum of $d_k$ terms with zero mean and unit variance, so its typical size is $\sqrt{d_k}$. For $d_k=128$ the scores would differ by something of order ten just by chance, and the softmax would give almost all the weight to a single position before the model had learned anything. Dividing by $\sqrt{d_k}$ we keep the scores of order one ([[nn-llm-references#vaswani2017|Vaswani et al. 2017]]). In the language of section [[nn-llm-chapter-2-memory-and-attention#sec-2-4|2.4]], the memory starts at a temperature at which it still consults all the positions. During training the norms of the queries and of the keys can grow, and a head can become as selective as it needs.

<span id="sec-3-2-2"></span>

### 3.2.2 What a layer without positions cannot see

Is this enough to predict the last spin of the ring? Consider the contexts $ABB$ and $BAB$, which end with $B$ and contain one $A$ and two $B$. In the last position the query is the same, because it is calculated from the same letter. The keys and the values that this query finds are also the same, one pair that comes from $A$ and two pairs that come from $B$, and only their order is different. But the sums in equation [[nn-llm-chapter-3-transformer-block#eq-3-4|(3.4)]] do not depend on the order of their terms, and therefore the output is the same in the two contexts. In our first decoder, for instance, whose matrices are all equal to the identity, the last position gives to $A$ the weight $1/(1+2\mathrm{e}^{1/\sqrt2})\simeq0.198$ wherever $A$ is, and we find $p(B\mid ABB)=p(B\mid BAB)\simeq0.832639$. In the ring with $K=\log2$ the correct probabilities are $1/2$ and $16/17$. No choice of the matrices can solve this problem, because the information about which letter came first does not reach the head.

We can state this property in general. Let $\Pi$ be a matrix that permutes the rows of $H$, and consider first a head without the mask. Since the matrices in equation [[nn-llm-chapter-3-transformer-block#eq-3-2|(3.2)]] multiply $H$ on the right, the queries, the keys and the values are permuted in the same way, and the scores become

$$
\frac{(\Pi Q)(\Pi K)^{\mathsf T}}{\sqrt{d_k}}
 =\Pi\left(\frac{QK^{\mathsf T}}{\sqrt{d_k}}\right)\Pi^{\mathsf T}.
$$

In fact, the softmax acts on each row separately and does not depend on the order of the entries in the row, so it commutes with this permutation, and when we multiply by $\Pi V_{\mathrm{val}}$ the factor $\Pi^{\mathsf T}\Pi$ disappears. We obtain <span id="eq-3-5"></span>

$$
\operatorname{Attn}_{\mathrm{unmasked}}(\Pi H)
 =\Pi\operatorname{Attn}_{\mathrm{unmasked}}(H). \tag{3.5}
$$

That is, if we permute the tokens the outputs are permuted in the same way, and each token receives the same vector as before wherever it is placed. This property is called *equivariance* under permutations. The causal mask breaks the symmetry, because each position has access to a different set of tokens. But, as our example shows, it does not tell a position the order of the previous ones.

Note that the argument applies to one layer, with input vectors that depend only on the identity of each token. In the next layer the vector of each position already depends on the tokens that came before it, and some information about the order can reach the last position. In our decoder, for instance, the first two positions leave the layer with the vectors $(2,0)$ and $(w,2-w)$ for the context $ABB$, where $w\simeq0.33$ is the weight of the first class, and with $(0,2)$ and $(2-w,w)$ for $BAB$. These are not the same two vectors in another order, and a second layer can distinguish the two contexts. But it is simpler to give this information to the model from the beginning, and this is what we do now.

<span id="sec-3-3"></span>

## 3.3 Relative position by rotation (RoPE)

One possibility is to add to the vector of each token another vector that depends on its position, as in the first transformer ([[nn-llm-references#vaswani2017|Vaswani et al. 2017]]). We will do this in section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]], with coordinates that mark the positions that interest us. Another possibility is suggested by a symmetry. In a text what usually matters is the distance between two words, and the relation between them should not change if we write a few more lines before both. We then look for a way to include the position in the queries and in the keys such that the scores depend only on the difference $j-i$.

Suppose that the position acts on the query and on the key through a matrix, $\bm q_i'=U_i\bm q_i$ and $\bm k_j'=U_j\bm k_j$, so that the dot product becomes $\bm q_i^{\mathsf T}U_i^{\mathsf T}U_j\bm k_j$. If $U_i=U^i$ is a power of a single orthogonal matrix $U$, then $U_i^{\mathsf T}U_j=U^{j-i}$, and the score depends only on the distance, as we want. In other words, the translations along the text are represented by orthogonal matrices. In two dimensions this matrix is a rotation, <span id="eq-3-6"></span>

$$
R(\phi)=
 \begin{pmatrix}\cos\phi&-\sin\phi\\ \sin\phi&\cos\phi\end{pmatrix},
 \qquad
 \bm q_i'=R(i\omega)\bm q_i,\quad
 \bm k_j'=R(j\omega)\bm k_j , \tag{3.6}
$$

where $\omega$ is the angle associated with one step along the text, and <span id="eq-3-7"></span>

$$
(\bm q_i')^{\mathsf T}\bm k_j'
 =\bm q_i^{\mathsf T}R(-i\omega)R(j\omega)\bm k_j
 =\bm q_i^{\mathsf T}R((j-i)\omega)\bm k_j . \tag{3.7}
$$

In a space with $d_k=2m$ dimensions we can rotate $m$ planes with different frequencies $\omega_1,\ldots,\omega_m$, and the matrix of position $i$ is $R_{\bm\omega}(i)=\operatorname{diag}\bigl(R(i\omega_1),\ldots,R(i\omega_m)\bigr)$. The usual choice is $\omega_r=10{,}000^{-2(r-1)/d_k}$, with which the first planes turn fast and distinguish nearby positions, while the last turn slowly and distinguish positions that are far apart. This construction is called *rotary position embedding*, or RoPE ([[nn-llm-references#su2021|Su et al. 2023]]). The values are not rotated, because the position is only needed to decide where to look.

> [!example] Worked example: A phase that depends on the distance
>
> Take $\bm q_i=\bm k_j=(1,0)^{\mathsf T}$ and $\omega=\pi/2$. The dot product is $\cos((j-i)\pi/2)$, which for the distances $0,1,2,3$ gives $1,0,-1,0$, so that the rotation changes the score without changing the norm of the vectors. But at distance $4$ the turn is complete, the score is the same as at distance $0$ for any query and any key, and the head confuses a position four steps back with the current one. This is different from what happens with the distances $1$ and $3$. Their scores are equal here, but the rotations are not, and with another key the two scores would be different. With several frequencies two distances are confused only when all the planes complete their turns at the same time.

We can now return to the contexts $ABB$ and $BAB$. In our first decoder the query of the last position is the vector of $B$, and the keys are the vectors of the letters. Without positions the scores of the three keys, before the division by $\sqrt2$, are $(0,1,1)$ for $ABB$ and $(1,0,1)$ for $BAB$, the same numbers in another order. With a rotation of $\omega=\pi/2$ at each step they become $(0,0,1)$ and $(-1,-1,1)$. The letter $A$ receives the weight $0.248$ in the first context and $0.164$ in the second, and the two predictions are no longer the same.

|                                    | $p(B\mid ABB)$ | $p(B\mid BAB)$ |
|:-----------------------------------|:--------------:|:--------------:|
| One layer without positions        |    $0.833$     |    $0.833$     |
| Two equal layers without positions |    $0.946$     |    $0.960$     |
| One layer with $\omega=\pi/2$      |    $0.818$     |    $0.842$     |
| Ring with $K=\log2$                |    $0.500$     |    $0.941$     |

The second layer and the rotation distinguish the two contexts, but the probabilities are still far from those of the ring, because the matrices were not chosen for it. We will choose them in section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]].

> [!question] Checkpoint 1: How far can a phase distinguish?
>
> With $\omega=\pi/2$, are all the distances in a context with $T=4$ positions represented by different rotations? And with $T=5$? Find the condition on a set of frequencies $\omega_1,\ldots,\omega_m$ under which no two of the distances $0,1,\ldots,T-1$ are confused. The answers are in Section [[nn-llm-chapter-3-transformer-block#sec-3-10|3.10]].

<span id="sec-3-4"></span>

## 3.4 The first decoder, from its matrices

We can now calculate, with the matrices of a head, the number that we received in the first class. The decoder of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-1|1.1]] has one layer and one head, with $d=d_k=d_v=2$. It has no positions, no normalization and none of the nonlinear functions of the next chapter, which we leave out on purpose to see the attention alone. Removing a component to isolate the effect of the others is called an *ablation*. The vectors of $A$ and $B$ are $(1,0)$ and $(0,1)$, so that for the context $AB$ the matrix $H^{(0)}$ is the identity. We also take $W_{\!Q}=W_{\!K}=W_{\!V}=W_O=I_2$, where the matrix $W_O\in\mathbb R^{d_v\times d}$ takes the output of the head back to the space of the representations. The result is added to the input, $H^{(1)}=H^{(0)}+OW_O$, an operation called *residual connection* to which we return in section [[nn-llm-chapter-3-transformer-block#sec-3-7|3.7]].

> [!example] Board calculation: the two softmax functions
>
> 1.  *Where to look.* Since $Q=K=I_2$, the scores before the mask are
>
>     $$
>     \frac{QK^{\mathsf T}}{\sqrt2}
>      =\begin{pmatrix}1/\sqrt2&0\\0&1/\sqrt2\end{pmatrix}.
>     $$
>
>     The first position can only look at itself, so $A_{11}=1$. The second can look at both, with scores $0$ and $1/\sqrt2$, and the first softmax gives
>
>     $$
>     A=\begin{pmatrix}1&0\\w&1-w\end{pmatrix},\qquad
>      w=\frac{1}{1+\mathrm{e}^{1/\sqrt2}}\simeq 0.330238 .
>     $$
>
> 2.  *What to bring.* The values are also the vectors of the tokens, and the output of the head is $O=A$. Adding the input we obtain <span id="eq-3-8"></span>
>
>     $$
>     H^{(1)}=H^{(0)}+AH^{(0)}
>      =\begin{pmatrix}2&0\\w&2-w\end{pmatrix}. \tag{3.8}
>     $$
>
>     The second row is the vector $(w,2-w)$ of the first class. It contains the original vector of $B$ and a part $w$ of the vector of $A$.
>
> 3.  *What comes next.* With $W_U=I_2$ and $\bm b_U=\bm0$, the second softmax acts on the scores $w$ and $2-w$ and gives
>
>     $$
>     p_\theta(B\mid AB)
>      =\frac{\mathrm{e}^{2-w}}{\mathrm{e}^w+\mathrm{e}^{2-w}}
>      =\frac{1}{1+\mathrm{e}^{-2(1-w)}}\simeq 0.792412 ,
>     $$
>
>     with the loss $0.232674$ that we already know.
>
> Suppose now that we set the value of the first token to zero, $\bm v_1=(0,0)$, and keep its key. The matrix $A$ does not change, because it depends only on queries and keys, but the vector brought to the second position goes from $(w,1-w)$ to $(0,1-w)$. The head looks at the same place and brings something else.

> [!question] Checkpoint 2: Two softmax functions, two questions
>
> When we train the model on a known sentence, the next token is available in the data. Why do we still need the causal mask? Which of the two softmax functions gives the probability of the next token?

> [!question] Checkpoint 3: What the residual sum keeps
>
> In [[nn-llm-chapter-3-transformer-block#eq-3-8|(3.8)]] the second position ends with $(w,2-w)$. Without the residual sum it would end with $(w,1-w)$. Which part of the vector tells us about the first token, and which part about the second? What would be lost if each layer replaced its input?

<span id="sec-3-5"></span>

## 3.5 Several heads: where to look and what to write

A position may need to consult different places for different reasons, and a head has a single set of weights. For this reason each layer has $n_h$ heads that work in parallel, each one with its own matrices. Head $r$ calculates its weights $A^{(r)}$ and its output $O^{(r)}=A^{(r)}HW_{\!V}^{(r)}\in\mathbb R^{T\times d_v}$. The outputs are placed side by side and multiplied by a matrix $W_O\in\mathbb R^{(n_h d_v)\times d}$, <span id="eq-3-9"></span>

$$
\operatorname{MHA}(H)
 =[O^{(1)}\mid\cdots\mid O^{(n_h)}]W_O
 =\sum_{r=1}^{n_h}O^{(r)}W_O^{(r)}, \tag{3.9}
$$

where $W_O^{(r)}\in\mathbb R^{d_v\times d}$ is the block of $W_O$ that multiplies the output of head $r$, and MHA stands for multi-head attention. That is, each head writes its own contribution in the space of the representations, and the contributions are added.

Substituting the definitions we note that $W_{\!Q}$ and $W_{\!K}$ appear only in the scores, always in the same product, and that $W_{\!V}$ and $W_O$ appear only in what is written, also in a single product ([[nn-llm-references#elhage2021|Elhage et al. 2021]]), <span id="eq-3-10"></span>

$$
S^{(r)}= \frac{1}{\sqrt{d_k}}\,H\,W_{QK}^{(r)}\,H^{\mathsf T},\qquad W_{QK}^{(r)}= W_{\!Q}^{(r)}(W_{\!K}^{(r)})^{\mathsf T}\in\mathbb R^{d\times d}, \tag{3.10}
$$

<span id="eq-3-11"></span>

$$
\operatorname{MHA}(H)= \sum_{r=1}^{n_h} A^{(r)}\,H\,W_{OV}^{(r)},\qquad W_{OV}^{(r)}= W_{\!V}^{(r)} W_O^{(r)}\in\mathbb R^{d\times d} . \tag{3.11}
$$

Each head is therefore described by two matrices with different roles. The first, called the *QK circuit*, takes the vector of the position that asks and the vector of a position that can be consulted and gives the score between them. It decides where the head looks. The second, called the *OV circuit*, takes the vector of the position that was consulted and gives what is written in the position that asked, that is, it decides what the head brings. Adding the vector that was already there, position $i$ ends with <span id="eq-3-12"></span>

$$
\bm h_i' = \bm h_i + \sum_{r=1}^{n_h}\sum_{j\leq i} A_{ij}^{(r)}\,
 \bigl(W_{OV}^{(r)}\bigr)^{\mathsf T}\bm h_j . \tag{3.12}
$$

Note the difference between the two operations. With the weights $A^{(r)}$ fixed, what is written is linear in the vectors $\bm h_j$. But the weights themselves depend on these vectors through a quadratic form and a softmax, and this is where the nonlinearity of attention lies.

The matrices $W_{QK}$ and $W_{OV}$ have dimension $d\times d$, but their ranks are at most $d_k$ and $d_v$. In a model with $d=4096$ and $32$ heads with $d_k=d_v=128$, each head reads and writes in a small part of the space of the representations, and different heads can use different parts of it. The vectors $\bm h_i$, to which each layer adds its contributions and from which the next layers read, are called the *residual stream* ([[nn-llm-references#elhage2021|Elhage et al. 2021]]). When positions are represented by rotations, the rotation enters the QK circuit between the two matrices, and the score becomes $\bm h_i^{\mathsf T}W_{\!Q}^{(r)}R_{\bm\omega}(j-i)(W_{\!K}^{(r)})^{\mathsf T}\bm h_j/\sqrt{d_k}$.

<span id="sec-3-6"></span>

## 3.6 Two heads predicting the last spin of the ring

We now return to the ring of section [[nn-llm-chapter-1-prediction-and-loss#sec-1-6-2|1.6.2]], with $s(A)=+1$, $s(B)=-1$ and coupling $K>0$, which should not be confused with the matrix of the keys. The last spin feels the field $K(s_3+\lambda s_1)$, with $\lambda=1$ for the ring and $\lambda=0$ for the open chain. The spin $s_3$ is already in the last position of the context, and what is missing is $s_1$. We then need a head that looks at the first position and brings its spin. But there is a difficulty. The weights of a softmax are positive and add to one, so a head cannot look only at the first position. Whatever its scores are, a part of $s_2$ and $s_3$ comes together with $s_1$, and $s_2$ should not be there, because it is not a neighbor of $s_4$. The solution is to use a second head. If it brings a different mixture of the same three spins, we can combine the two mixtures and cancel what we do not want. In general one combination of two mixtures cannot cancel two spins. But if both heads treat the second and the third positions in the same way, the two mixtures contain only $s_1$ and the sum $s_2+s_3$, and there is a combination in which this sum disappears.

> [!example] Board calculation: two heads that bring $s_1$
>
> We use one layer without normalization, with $d=3$, $n_h=2$ and $d_k=d_v=1$. The vector of position $j$ contains the spin and two marks, which say whether this is the first or the third position,
>
> $$
> \bm h_j=(s_j,\;\delta_{j,1},\;\delta_{j,3})^{\mathsf T}.
> $$
>
> *Head 1 prefers the first position.* With $W_{\!Q}^{(1)}=(0,0,\log 2)^{\mathsf T}$ and $W_{\!K}^{(1)}=(0,1,0)^{\mathsf T}$, the query of the third position is $\log2$, and the key is one in the first position and zero in the others. The scores are $(\log2,0,0)$ and the weights are $\bigl(\frac12,\frac14,\frac14\bigr)$. With $W_{\!V}^{(1)}=(1,0,0)^{\mathsf T}$ the values are the spins, and the head brings $o_1=\frac14(2s_1+s_2+s_3)$.
>
> *Head 2 looks at all the positions in the same way.* With $W_{\!Q}^{(2)}=W_{\!K}^{(2)}=0$ all the scores are zero, the weights are $\bigl(\frac13,\frac13,\frac13\bigr)$, and with the same values $o_2=\frac13(s_1+s_2+s_3)$.
>
> *The combination.* Since $4o_1=2s_1+s_2+s_3$ and $3o_2=s_1+s_2+s_3$, we have $4o_1-3o_2=s_1$. We take the rows of $W_O\in\mathbb R^{2\times3}$ equal to $(4\lambda,0,0)$ and $(-3\lambda,0,0)$, so that $\lambda s_1$ is written in the first component. Adding the vector that was already in the third position, <span id="eq-3-13"></span>
>
> $$
> \bm h_3'=\bm h_3+\lambda(4o_1-3o_2)\,\bm e_1
>  =(s_3+\lambda s_1,\;0,\;1)^{\mathsf T}. \tag{3.13}
> $$
>
> With the readout $W_U=\left(\begin{smallmatrix}K&0&0\\-K&0&0\end{smallmatrix}\right)$ and $\bm b_U=\bm0$, the scores of $A$ and $B$ are $\pm K(s_3+\lambda s_1)$, and the softmax gives equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-32|(1.32)]] exactly, for the eight possible contexts.

We can read this construction in the matrices of section [[nn-llm-chapter-3-transformer-block#sec-3-5|3.5]]. For the first head, $W_{QK}^{(1)}$ has a single element different from zero, $\log2$, in row $3$ and column $2$. The row belongs to the position that asks and the column to the position that is consulted, so that the mark of the third position looks for the mark of the first. $W_{OV}^{(1)}$ also has a single element different from zero, $4\lambda$, in row $1$ and column $1$, that is, the head reads the spin and writes it in the component of the spin. For the second head $W_{QK}^{(2)}=0$, because it has no preference, and $W_{OV}^{(2)}$ has $-3\lambda$ in the same place as the first.

The number $\log2$ in the first head has nothing to do with the coupling $K$. With any score $c>0$ the first head brings $o_1=(\mathrm{e}^cs_1+s_2+s_3)/(\mathrm{e}^c+2)$, and the combination

$$
\frac{\mathrm{e}^c+2}{\mathrm{e}^c-1}\,o_1-\frac{3}{\mathrm{e}^c-1}\,o_2=s_1
$$

also works. When $c$ is small the two heads bring almost the same mixture, and large coefficients are needed to extract $s_1$ from the difference. When $c$ is large the first head is almost enough by itself.

The construction also shows the two roles of a head at work. The coupling $\lambda$ appears only in $W_O$, so that by changing $\lambda$ from $1$ to $0$ we go from the ring to the open chain, and with $\lambda=-1$ we have a ring in which the bond between $s_4$ and $s_1$ is antiferromagnetic. In the three cases the heads look at the same places with the same weights, and what changes is what they write.

Did we solve the ring? We found a network that gives the exact probability of the fourth spin when the other three are known. But a language model uses the same matrices to predict every token of the sequence, and we can ask what this network says after the first spin. In the first position the mask leaves only $s_1$, the two heads bring $s_1$, and the first component becomes $s_1+(4-3)s_1=2s_1$ for $\lambda=1$. With $K=\log2$, the network repeats the first spin with probability $16/17\simeq0.941$. To find the correct value we have to sum over $s_3$ and $s_4$, which close the ring on the other side and were not read yet. With $u=\tanh K$, each bond has the weight $\mathrm{e}^{Kss'}=\cosh K\,(1+uss')$. In the product of the three bonds that contain $s_3$ or $s_4$, only two terms survive the sum over these spins, the one without any spin and the one with the three bonds, in which $s_3$ and $s_4$ appear twice,

$$
\sum_{s_3,s_4}(1+us_2s_3)(1+us_3s_4)(1+us_4s_1)=4\,(1+u^3s_1s_2) .
$$

If $\pi$ is the Gibbs distribution of the ring, the probability of a pair is then $\pi(s_1,s_2)\propto\mathrm{e}^{Ks_1s_2}(1+u^3s_1s_2)$. For $K=\log2$, with $u=3/5$, we obtain

$$
\pi(s_2=s_1)=\frac{\mathrm{e}^K(1+u^3)}{\mathrm{e}^K(1+u^3)+\mathrm{e}^{-K}(1-u^3)}
 =\frac{304}{353}\simeq0.861 .
$$

The prediction of the last spin is exact, and that of the second is wrong. When $s_4$ is predicted all the other spins were already read, and when $s_2$ is predicted there are two that were not. The sum over them left the factor $1+u^3s_1s_2$, which is a new interaction between the spins that were already read. We will meet it again in section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-3|8.3]], where we find that a network that ignores it has too large a free energy.

> [!question] Checkpoint 4: Writing something else without looking elsewhere
>
> In [[nn-llm-chapter-3-transformer-block#eq-3-13|(3.13)]], change the sign of the two rows of $W_O$ and keep the other matrices, so that $\lambda=1$ becomes $\lambda=-1$. Do the weights of the two heads change? Which system of four spins has the conditional probability that we obtain?

<span id="sec-3-7"></span>

## 3.7 Residual sums and normalization

In all our examples the output of the heads was added to the vector that was already there. In the ring we saw one reason for this, since the spin $s_3$ was in the last position and by adding $\lambda s_1$ we did not lose it. In general a layer only has to calculate a correction to the representation, and if it has nothing to say it can write zero and leave the vector as it is. The transformation $\bm h\mapsto\bm h+F(\bm h)$ is the residual connection that we have already used ([[nn-llm-references#he2016|He et al. 2015]]). It also has a consequence for the derivatives, since the identity gives a direct path from the last layer to the first, and we come back to this in chapter [[nn-llm-chapter-5-training-and-generation|5]].

But adding has a price. If $L$ layers add independent contributions of similar size, the norm of the vector grows like $\sqrt L$, as in a random walk, and the scores of attention, which are quadratic in these vectors, grow even more. To control this scale, each part of the network reads a normalized copy of the vector. In *layer normalization*, or LayerNorm ([[nn-llm-references#ba2016|Ba et al. 2016]]), we subtract the mean of the $d$ components and divide by their standard deviation, <span id="eq-3-14"></span>

$$
\mu(\bm h)=\frac1d\sum_{a=1}^d h_a,\qquad
 v(\bm h)=\frac1d\sum_{a=1}^d(h_a-\mu(\bm h))^2, \tag{3.14}
$$

<span id="eq-3-15"></span>

$$
\operatorname{LN}(\bm h)_a=\gamma_a\,\frac{h_a-\mu(\bm h)}{\sqrt{v(\bm h)+\epsilon}}+b_a , \tag{3.15}
$$

where the gains $\gamma_a$ and the shifts $b_a$ are adjustable, and $\epsilon$ is a small positive number that avoids a division by zero. In *root-mean-square normalization*, or RMSNorm ([[nn-llm-references#zhang2019|Zhang and Sennrich 2019]]), the mean is not subtracted and there is no shift, <span id="eq-3-16"></span>

$$
\operatorname{RMS}(\bm h)=\sqrt{\frac1d\sum_{a=1}^d h_a^2},\qquad
 \mathop{\mathrm{RMSNorm}}(\bm h)_a=\gamma_a\,\frac{h_a}{\sqrt{\operatorname{RMS}(\bm h)^2+\epsilon}} . \tag{3.16}
$$

This simpler form is the one used in LLaMA ([[nn-llm-references#touvron2023llama|Touvron et al. 2023]]). In both cases the vector of each position is normalized by itself, without any reference to the other positions or to other texts.

These operations have a simple geometric meaning. For RMSNorm with $\bm h\neq\bm0$, $\epsilon=0$ and gains equal to one, the normalized vector $\widehat{\bm h}$ has the direction of $\bm h$ and satisfies <span id="eq-3-17"></span>

$$
\left\lVert\widehat{\bm h}\right\rVert^2
 =\sum_{a=1}^d \frac{h_a^2}{\frac1d\sum_{b=1}^d h_b^2}
 =d , \tag{3.17}
$$

that is, it lies on a sphere of radius $\sqrt d$. For LayerNorm with $v(\bm h)>0$, $\epsilon=0$, gains equal to one and zero shifts, we have <span id="eq-3-18"></span>

$$
\sum_{a=1}^d \widehat h_a=0,\qquad \left\lVert\widehat{\bm h}\right\rVert^2=d , \tag{3.18}
$$

and the vector lies where this sphere meets the hyperplane of the vectors with zero mean.

The radius of the sphere explains the hypothesis that we made in section [[nn-llm-chapter-3-transformer-block#sec-3-2-1|3.2.1]], that the components of the queries and of the keys have unit variance. If the entries of $W_{\!Q}$ are independent, with zero mean and variance $1/d$, each component of $\bm q_i=W_{\!Q}^{\mathsf T}\bm h_i$ has variance $\left\lVert\bm h_i\right\rVert^2/d$, and this is equal to one when $\bm h_i$ is on the sphere. With the normalization this is true in all the layers.

We can also return to a question of section [[nn-llm-chapter-2-memory-and-attention#sec-2-5|2.5]], which is what happens to the energy of a memory when the average is added to the state. The next layer reads the sum after a normalization, and on a sphere the quadratic term of the energy [[nn-llm-chapter-2-memory-and-attention#eq-2-11|(2.11)]] is a constant. For one head with fixed keys and with values equal to the keys, we show in exercise [[nn-llm-chapter-3-transformer-block#ex-3-6|3.6]] that the energy of the normalized vector decreases.

> [!info] Status: exact
>
> Equations [[nn-llm-chapter-3-transformer-block#eq-3-17|(3.17)]] and [[nn-llm-chapter-3-transformer-block#eq-3-18|(3.18)]] hold under the conditions stated with each of them. With $\epsilon>0$ the squared norm is a little smaller than $d$, equal to $d\operatorname{RMS}^2/(\operatorname{RMS}^2+\epsilon)$ for RMSNorm and to $dv/(v+\epsilon)$ for LayerNorm. Gains different from one transform the sphere into an ellipsoid. And when the output of the layer is added to the original vector, the sum is in general outside the sphere. Therefore the description of the tokens as particles that move on a sphere, which we use in section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-5|8.5]], is a simplified model of a transformer.

> [!example] Worked example: Normalizing a vector and adding it back
>
> Take $\bm h=(1,3)^{\mathsf T}$, with $\epsilon=0$, gains equal to one and no shifts. For LayerNorm the mean is $2$ and the variance is $1$, so $\operatorname{LN}(\bm h)=(-1,1)^{\mathsf T}$, while for RMSNorm the root mean square is $\sqrt5$ and $\mathop{\mathrm{RMSNorm}}(\bm h)=(1,3)^{\mathsf T}/\sqrt5$. Both results have norm $\sqrt2$, as they should for $d=2$. Suppose now that the layer does nothing with the normalized vector, and that we just add it to $\bm h$. We obtain $(0,4)^{\mathsf T}$, of norm $4$, in the first case, and $(1+1/\sqrt5)(1,3)^{\mathsf T}$, of norm $\sqrt{10}+\sqrt2$, in the second. Neither of them is on the sphere of radius $\sqrt2$.

<span id="sec-3-7-1"></span>

### 3.7.1 The complete decoder block

We can now write the complete network. Besides the attention, which takes information from one position to another, each layer has a second part, called the *feed-forward* sublayer, that acts on each position separately with a nonlinear function, <span id="eq-3-19"></span>

$$
\operatorname{FF}(\bm h)=W_2 f(W_1\bm h+\bm b_1)+\bm b_2,\qquad
 W_1\in\mathbb R^{d_f\times d},\quad W_2\in\mathbb R^{d\times d_f}, \tag{3.19}
$$

where $f$ acts on each component. This is the network with two layers of section [[nn-llm-chapter-2-memory-and-attention#sec-2-1|2.1]], with the same parameters in all the positions, and we study it in chapter [[nn-llm-chapter-4-weights-and-circuits|4]]. In the *pre-normalized* form, each part reads a normalized copy of the vectors and adds its output to the original ones, <span id="eq-3-20"></span>

$$
U^{(\ell)}=H^{(\ell)}+
   \operatorname{MHA}_{\ell}(\operatorname{Norm}_{\ell,1}(H^{(\ell)})), \tag{3.20}
$$

<span id="eq-3-21"></span>

$$
H^{(\ell+1)}=U^{(\ell)}+
   \operatorname{FF}_{\ell}(\operatorname{Norm}_{\ell,2}(U^{(\ell)})),
 \qquad \ell=0,\ldots,L-1 , \tag{3.21}
$$

where Norm is one of the two normalizations, applied to each row. After $L$ layers there is one more normalization, followed by the readout, <span id="eq-3-22"></span>

$$
\bm z_i=W_U\operatorname{Norm}_{f}(\bm h_i^{(L)})+\bm b_U,\qquad
 p_\theta(x_{i+1}=a\mid x_{\leq i})=\mathop{\mathrm{softmax}}(\bm z_i)_a ,
 \quad W_U\in\mathbb R^{V\times d} . \tag{3.22}
$$

This is equation [[nn-llm-chapter-1-prediction-and-loss#eq-1-1|(1.1)]] with the final normalization, which we had omitted in the first class. Equations [[nn-llm-chapter-3-transformer-block#eq-3-1|(3.1)]], [[nn-llm-chapter-3-transformer-block#eq-3-21|(3.21)]] and [[nn-llm-chapter-3-transformer-block#eq-3-22|(3.22)]] define the complete decoder, with the positions included in the queries and in the keys of each head. In some models $W_U=E$, and the same table is used to read the tokens and to write them, while in others the two matrices are independent.

<span id="fig-3-1"></span>![[nn-llm-fig-3-1.svg|Figure 3.1]]

**Figure 3.1.** The complete decoder. The two central boxes form one layer, which is repeated $L$ times with different parameters. Attention takes information from one position to another, and the feed-forward part acts on each position separately.

<span id="sec-3-8"></span>

## 3.8 The cost of a long context and grouped queries

*(Further reading.)* In a context with $T$ tokens each head calculates $T(T+1)/2$ scores, so the cost of attention grows with the square of the length. When a text is generated token by token, the keys and the values of the previous positions do not change and can be stored, as we will see in section [[nn-llm-chapter-5-training-and-generation#sec-5-5|5.5]]. In this way the calculations are not repeated, but the memory occupied by the stored keys and values grows in proportion to $T$ and to the number of heads, and in a long text it can become the main limitation.

One way to reduce this memory is to let several heads share the same keys and values. In *grouped-query attention*, or GQA ([[nn-llm-references#ainslie2023|Ainslie et al. 2023]]), the $n_h$ heads are divided into $n_{kv}$ groups. Each head has its own queries, while all the heads of a group use the same keys and the same values, so that with $n_{kv}=n_h$ we have the attention of equation [[nn-llm-chapter-3-transformer-block#eq-3-9|(3.9)]], and with $n_{kv}=1$ all the heads share a single set of keys and values. The number of parameters in $W_{\!K}$ and $W_{\!V}$ and the memory of the stored vectors are both multiplied by $n_{kv}/n_h$. Each head can still look at a different place, because its scores depend on its own queries.

We can now follow a token through a decoder. It starts as a row of a table, and each layer adds to its vector what the heads bring from the previous positions. Without positions a layer sees the previous tokens without any order, and rotations of the queries and of the keys give scores that depend on the distance. A head has two independent parts, one that decides where it looks and one that decides what it writes. Two heads are enough to bring the first spin of the ring to the last position and to predict the fourth spin exactly, but the same network fails when there are spins that were not read yet. The normalization keeps the scale of the vectors under control, and only under special conditions does it place them on a sphere. In the next chapter we study the other half of each layer, where most of the parameters are, and we put two layers to work together.

<span id="sec-3-9"></span>

## 3.9 Exercises

> [!todo] <span id="ex-3-1"></span>Exercise 3.1 (Core)
>
> Expand $\bm q^{\mathsf T}R(\delta)\bm k$ for two arbitrary vectors $\bm q,\bm k\in\mathbb R^2$. Verify that $\delta=0$ gives the usual dot product. Which term changes sign with $\delta$, and what does it allow a head to distinguish? Why are the values not rotated?

> [!todo] <span id="ex-3-2"></span>Exercise 3.2 (Core)
>
> In [[nn-llm-chapter-3-transformer-block#eq-3-8|(3.8)]], remove the residual sum and calculate $p(B\mid AB)$ with the same readout. Then keep the residual sum and divide the scores by $\tau=2$. Are these two changes equivalent?

> [!todo] <span id="ex-3-3"></span>Exercise 3.3 (Core)
>
> Derive [[nn-llm-chapter-3-transformer-block#eq-3-17|(3.17)]] and [[nn-llm-chapter-3-transformer-block#eq-3-18|(3.18)]]. With $\epsilon=0$, gains equal to one and no shifts, find how LayerNorm and RMSNorm change when $\bm h$ is replaced by $c\bm h+b\bm1$, for $c>0$, for $c<0$ and for $b\neq0$.

> [!todo] <span id="ex-3-4"></span>Exercise 3.4 (Core)
>
> In the construction of Section [[nn-llm-chapter-3-transformer-block#sec-3-6|3.6]], change only the matrix $W_O$, whose rows become $(2\lambda,0,0)$ and $(0,0,0)$. Which combination of $s_1$, $s_2$ and $s_3$ enters the scores now? For $K=\log 2$ and $\lambda=1$, calculate $p(B\mid AAB)$ and $p(B\mid BAB)$ and compare with the ring. Find all the contexts in which the modified network gives the correct answer.

> [!todo] <span id="ex-3-5"></span>Exercise 3.5 (Optional challenge)
>
> Suppose that RoPE uses $m=d_k/2$ planes with frequencies $\omega_1,\ldots,\omega_m>0$. Find the necessary and sufficient condition for two different distances to have exactly the same rotations in all the planes. Is it enough that the ratios between the frequencies are rational? Apply your condition to $\omega=(\pi/2,\pi/3)$ and to $\omega=(1,2)$.

> [!todo] <span id="ex-3-6"></span>Exercise 3.6 (Optional challenge)
>
> A head with fixed keys $X$, and with values equal to the keys, reads the normalized vector $\bm u=R\,\bm h/\left\lVert\bm h\right\rVert$ and adds its output to $\bm h$,
>
> $$
> \bm h'=\bm h+X^{\mathsf T}\mathop{\mathrm{softmax}}(\beta X\bm u),\qquad
>  \bm u'=R\,\bm h'/\left\lVert\bm h'\right\rVert .
> $$
>
> Show that the energy [[nn-llm-chapter-2-memory-and-attention#eq-2-11|(2.11)]] satisfies $E(\bm u')\leq E(\bm u)-\frac c2\left\lVert\bm u'-\bm u\right\rVert^2$, with $c=\left\lVert\bm h\right\rVert/R$. (On the sphere of radius $R$, $\bm u'$ is the vector with the largest scalar product with $\bm h'$.) Where do we use that the values are equal to the keys?

<span id="sec-3-10"></span>

## 3.10 Answers and calculation checks

**Checkpoint 1.** With $\omega=\pi/2$ the rotation completes a turn after four steps. The distances $0,1,2,3$, the only ones that occur for $T=4$, have different rotations, while for $T=5$ the distances $0$ and $4$ have the same rotation. In general two distances are confused when their difference $n$ is such that $n\omega_r$ is a multiple of $2\pi$ for all $r$. In a context with $T$ positions these differences go from $1$ to $T-1$, and the condition is that none of these integers, including $T-1$, completes a turn in all the planes at the same time.

**Checkpoint 2.** Without the mask position $i$ would receive the token $x_{i+1}$ as an input, and the model would be trained on a task that is different from the one that it has to perform when it generates a text. The probability of the next token comes from the softmax of the readout. The softmax of the attention distributes weights among the positions of the context.

**Checkpoint 3.** The part $(w,1-w)$ is the average of the values of the two positions, and its first component comes from $A$. The part $(0,1)$ is the original vector of $B$. If each layer replaced its input, a position would keep only an average of the vectors that it consulted, without any record of the token that was there.

**Checkpoint 4.** The weights depend only on $W_{\!Q}$ and $W_{\!K}$ and do not change. With $\lambda=-1$ the field on the last spin is $K(s_3-s_1)$. This is the ring in which the bond between $s_4$ and $s_1$ is antiferromagnetic, with the term $-Ks_4s_1$ in the exponent of the Boltzmann weight.

**Exercise [[nn-llm-chapter-3-transformer-block#ex-3-1|3.1]].** We obtain $\cos\delta\,(q_1k_1+q_2k_2)+\sin\delta\,(q_2k_1-q_1k_2)$, which is the dot product for $\delta=0$. The second term changes sign with $\delta$, and therefore a head can distinguish what comes before from what comes after, besides the distance. The position is needed only in the weights. If the values were also rotated, the vector that is brought would depend on the absolute position of the token.

**Exercise [[nn-llm-chapter-3-transformer-block#ex-3-2|3.2]].** Without the residual sum the last position has the vector $(w,1-w)$, and $p(B\mid AB)=[1+\mathrm{e}^{-(1-2w)}]^{-1}\simeq0.584075$. With the residual sum and $\tau=2$, $p(B\mid AB)=[1+\mathrm{e}^{-(1-w)}]^{-1}\simeq0.661450$. They are not equivalent. The first change removes a part of the representation, while the second only changes the scale of the scores.

**Exercise [[nn-llm-chapter-3-transformer-block#ex-3-3|3.3]].** For RMSNorm, $\sum_a\widehat h_a^2=d\,(\sum_ah_a^2)/(\sum_bh_b^2)=d$. For LayerNorm, $\sum_a(h_a-\mu)=0$ and $\sum_a\widehat h_a^2=d\,v/v=d$. When $\bm h$ is replaced by $c\bm h+b\bm1$, the mean removes $b$ and the standard deviation is multiplied by $|c|$, so LayerNorm does not change for $c>0$ and changes sign for $c<0$. RMSNorm has the same property for $b=0$. For $b\neq0$ its result changes in general, because the vector $c\bm h+b\bm1$ has another direction. The exception is a vector $\bm h$ that is already proportional to $\bm1$.

**Exercise [[nn-llm-chapter-3-transformer-block#ex-3-4|3.4]].** Only the first head writes, and the first component becomes $s_3+\frac\lambda2(2s_1+s_2+s_3)=\lambda s_1+\frac\lambda2s_2+\left(1+\frac\lambda2\right)s_3$. For $\lambda=1$ the field is proportional to $s_1+\frac12s_2+\frac32s_3$. For $AAB$ it vanishes, and $p(B\mid AAB)=1/2$. For $BAB$ it is equal to $-2$, and $p(B\mid BAB)=16/17$. These are the values of the ring. The difference between this field and the correct one, $s_1+s_3$, is $\frac12(s_2+s_3)$, and therefore the network is correct if and only if $s_2=-s_3$, that is, for $AAB$, $BAB$, $ABA$ and $BBA$. In the other four contexts it fails. For $ABB$, for instance, the field is $-1$ and it gives $p(B\mid ABB)=4/5$, while the correct value is $1/2$.

**Exercise [[nn-llm-chapter-3-transformer-block#ex-3-5|3.5]].** The distances $\Delta_1$ and $\Delta_2$ have the same rotations if and only if, with $n=\Delta_2-\Delta_1$, the product $n\omega_r$ is an integer multiple of $2\pi$ for every $r$. Such an integer $n\neq0$ exists if and only if all the numbers $\omega_r/2\pi$ are rational. Rational ratios between the frequencies are necessary, but they are not enough. For $\omega=(\pi/2,\pi/3)$ the two planes complete their turns after $4$ and $6$ steps, and the distances are repeated after $12$. For $\omega=(1,2)$ the ratio is rational, but no integer is a multiple of $2\pi$, and two different distances never have exactly the same rotations. They can still be very similar when $n\omega_r/2\pi$ is close to an integer for all $r$.

**Exercise [[nn-llm-chapter-3-transformer-block#ex-3-6|3.6]].** On the sphere the quadratic term is constant, and $E(\bm u)-E(\bm u')=f(\bm u')-f(\bm u)$, where $f(\bm v)=\mathop{\mathrm{lse}}_\beta(X\bm v)$. The output of the head, $\bm o=X^{\mathsf T}\mathop{\mathrm{softmax}}(\beta X\bm u)$, is the gradient of $f$ at $\bm u$, and since $f$ is convex, $f(\bm u')-f(\bm u)\geq\bm o\cdot(\bm u'-\bm u)$. We have $\bm h'=c\bm u+\bm o$, and from $\bm h'\cdot\bm u'\geq\bm h'\cdot\bm u$ we obtain $\bm o\cdot(\bm u'-\bm u)\geq c\,\bm u\cdot(\bm u-\bm u')=\frac c2\left\lVert\bm u'-\bm u\right\rVert^2$, because the two vectors have the same norm. If the values are different from the keys, $\bm o$ is not the gradient of $f$ and the first inequality is lost. In the first decoder, with $\bm u=\bm h=(0,1)$ and $R=1$, the energy goes from $-1.067$ to $-1.122$.

[[nn-llm-chapter-2-memory-and-attention|← Chapter 2]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-4-weights-and-circuits|Chapter 4 →]]
