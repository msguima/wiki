---
title: "9. Diffusion and nonequilibrium thermodynamics"
type: course-note
course: nn-llm-syllabus
aliases:
  - courses/neural-networks-llms-course/notes/week-14-diffusion-and-thermodynamics
modified: 2026-12-29
---

[[nn-llm-chapter-8-spins-and-free-energy|← Chapter 8]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-references|References →]]

> [!abstract] Seminar topic
>
> A process that destroys the structure of the data and can be solved exactly; what is necessary to invert it; a free energy for the paths; the prediction of the noise and the force that it contains; the reverse stochastic equation; what is thermodynamic in this problem and what is only probability.

> [!note] How to read this chapter
>
> Diffusion models are a second family of models that generate data, and this chapter is for the seminars and for self-study. The shortest path goes through sections [[nn-llm-chapter-9-diffusion#sec-9-1|9.1]], [[nn-llm-chapter-9-diffusion#sec-9-2|9.2]], [[nn-llm-chapter-9-diffusion#sec-9-4|9.4]] and [[nn-llm-chapter-9-diffusion#sec-9-5|9.5]]. The calculations of sections [[nn-llm-chapter-9-diffusion#sec-9-2-1|9.2.1]] and [[nn-llm-chapter-9-diffusion#sec-9-3|9.3]] show how the training of these models follows from a bound like that of section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-2|8.2]]. Section [[nn-llm-chapter-9-diffusion#sec-9-6|9.6]] can be read separately, and discusses heat and work in a system with a thermal bath.

> [!abstract] What you should be able to do
>
> - Calculate the distribution obtained after several steps of Gaussian noise.
>
> - Explain why the inversion of a step requires information about the data.
>
> - Obtain the training objective of a diffusion model from the mean of a logarithm, and relate the prediction of the noise to the gradient of a density.
>
> - Explain why a perfect prediction, for a finite set of examples, is a memory.
>
> - Derive the reverse stochastic equation, and test it in a case that can be solved.
>
> - Say which of the identities of this chapter speak of heat and work.

Consider a drop of ink in a glass of water. The ink spreads, and after some time its distribution is uniform, whatever the initial form of the drop. We know how to describe this process, since each particle makes a random walk and the density obeys the diffusion equation. Can we do the opposite, and make a drop from a uniform distribution? If we had a movie of the process we could show it backwards, and we would see the particles moving, on average, towards the drop. To reproduce this motion we would have to tell each particle where to go, and the instructions depend on the form of the drop.

A diffusion model learns these instructions from examples. The data, which can be images, are the drop. We add noise to them until nothing of the original remains, and train a network to undo each step. To generate a new image we start from pure noise and apply the network many times. In a language model the text is written one token after the other, while here all the components of the image change together. But the problem is the same, since in both cases we want to produce samples of a distribution that we only know from examples. We will also find again several objects of the previous chapters, such as the variational free energy, the memory with continuous states and the Fokker–Planck equation.

We first solve the direct process, and find what is missing to go back. We then show how it can be learned, and take the limit of small steps. In the last section we ask when it is correct to speak of heat and work in this type of problem.

<span id="sec-9-1"></span>

## 9.1 Adding noise step by step

Let $\bm x_0\in\mathbb R^d$ be an observation, for instance the intensities of the pixels of a small image, with an unknown distribution $q_0$. In each step, $k=1,\ldots,K$, we reduce the signal a little and add noise, <span id="eq-9-1"></span>

$$
\bm x_k=\sqrt{\alpha_k}\,\bm x_{k-1}
             +\sqrt{b_k}\,\bm\epsilon_k,\qquad
 \alpha_k=1-b_k,\qquad
 \bm\epsilon_k\sim\mathcal N(0,I_d), \tag{9.1}
$$

where the numbers $0<b_k<1$ are chosen by us, the vectors $\bm\epsilon_k$ are independent, and $\mathcal N(\bm m,C)$ denotes a Gaussian distribution with mean $\bm m$ and covariance $C$. (In the literature $b_k$ is called $\beta_k$, and we use another letter because $\beta$ is an inverse temperature.) If we only added noise the variance would grow without limit. With the factor $\sqrt{\alpha_k}$, a component with unit variance keeps it, because $\alpha_k+b_k=1$, and the distribution $\mathcal N(0,I_d)$ does not change. This is the discrete version of a particle in a harmonic potential in contact with a thermal bath.

Suppose that we start from a certain $\bm x_0$ and make $k$ steps. Each of them multiplies the mean by $\sqrt{\alpha_k}$, and the variance obeys $v_k=\alpha_kv_{k-1}+b_k$, with $v_0=0$. Defining $\bar\alpha_k=\alpha_1\alpha_2\cdots\alpha_k$, the solution is $v_k=1-\bar\alpha_k$, as we can verify from $\alpha_k(1-\bar\alpha_{k-1})+b_k=1-\bar\alpha_k$. A sum of Gaussian numbers is Gaussian, and therefore <span id="eq-9-2"></span>

$$
q(\bm x_k\mid\bm x_0)
 =\mathcal N\!\left(\sqrt{\bar\alpha_k}\,\bm x_0,
                    (1-\bar\alpha_k)I_d\right). \tag{9.2}
$$

That is, $\bm x_k=\sqrt{\bar\alpha_k}\,\bm x_0+\sqrt{1-\bar\alpha_k}\,\bm\epsilon$ with a single Gaussian vector $\bm\epsilon$, and we can go to any level of noise in one step. The number $\bar\alpha_k$ decreases from one to zero, and says how much of the signal remains.

> [!example] Worked example: Two steps
>
> In one dimension, take $x_0=2$ and $\alpha_1=\alpha_2=0.64$. After the first step the mean is $1.6$ and the variance is $0.36$, and after the second the mean is $1.28$ and the variance is $0.64\times0.36+0.36=0.5904$, which is $1-0.64^2$. The mean goes to zero in a regular way, but in a single realization the value of $x_k$ can go up or down.

When $\bar\alpha_K$ is very small, $\bm x_K$ is almost pure noise, whatever $\bm x_0$ was, and we can calculate how far it is from $\mathcal N(0,I_d)$. The relative entropy between $\mathcal N(\bm m,vI_d)$ and $\mathcal N(0,I_d)$ is $\frac12\left[\left\lVert\bm m\right\rVert^2+d(v-1-\log v)\right]$, and with the mean and the variance of equation [[nn-llm-chapter-9-diffusion#eq-9-2|(9.2)]] we have <span id="eq-9-3"></span>

$$
D\!\left(q(\bm x_K\mid\bm x_0)\,\middle\|\,\mathcal N(0,I_d)\right)
 =\frac12\left[
   \bar\alpha_K\left\lVert\bm x_0\right\rVert^2-
   d\,\bar\alpha_K-d\log(1-\bar\alpha_K)\right], \tag{9.3}
$$

which goes to zero with $\bar\alpha_K$. Generation will start from $p_K=\mathcal N(0,I_d)$, which is called the *prior*. This construction was proposed by Sohl-Dickstein and collaborators, inspired by nonequilibrium statistical physics ([[nn-llm-references#sohl2015|Sohl-Dickstein et al. 2015]]), and the form that we present here is close to that of Ho, Jain and Abbeel ([[nn-llm-references#ho2020|Ho et al. 2020]]).

> [!info] Status: exact
>
> Equations [[nn-llm-chapter-9-diffusion#eq-9-2|(9.2)]] and [[nn-llm-chapter-9-diffusion#eq-9-3|(9.3)]] are exact for any distribution of the data. The approximation is to start the generation from $\mathcal N(0,I_d)$, when the correct starting point is the distribution $q_K$ of the noisy data. The mean of equation [[nn-llm-chapter-9-diffusion#eq-9-3|(9.3)]] over the data is an upper bound for the difference between the two. It can be far from the exact value, since for data that are already Gaussian with unit variance $q_K=p_K$ for any $b_k$. For other data, if $\bar\alpha_K$ is not small there is in general a difference that training does not remove.

<span id="sec-9-2"></span>

## 9.2 What do we need to know to go back?

Suppose that we have $\bm x_k$ and want to know where it was at the previous step. Bayes’ rule gives <span id="eq-9-4"></span>

$$
q(\bm x_{k-1}\mid\bm x_k)
 =\frac{q(\bm x_k\mid\bm x_{k-1})\,q_{k-1}(\bm x_{k-1})}
        {q_k(\bm x_k)}, \tag{9.4}
$$

where $q_k$ is the distribution of the noisy data at step $k$. The first factor is the step that we chose, but $q_{k-1}$ contains the distribution of the data, which we do not know. A noisy value can come from many places, and to know which of them are more probable we need to know where the data are. In the same way, we could not guess where a particle of ink was if we did not know the form of the drop.

Consider for instance data in one dimension that form two groups, centered at $\pm m$ and with variance $v_0$, <span id="eq-9-5"></span>

$$
q_0(x)=\tfrac12\mathcal N(x;m,v_0)
                  +\tfrac12\mathcal N(x;-m,v_0). \tag{9.5}
$$

At step $k$ the groups are centered at $\pm m_k$, with $m_k=\sqrt{\bar\alpha_k}\,m$, and have variance $v_k=\bar\alpha_kv_0+1-\bar\alpha_k$, as in figure [[nn-llm-chapter-9-diffusion#fig-9-1|9.1]]. A value close to zero can come from either of the two groups, and the distribution [[nn-llm-chapter-9-diffusion#eq-9-4|(9.4)]] of the previous value is in general a mixture of two Gaussians, although the direct step is Gaussian. If the step is small the situation is simpler, because the first factor in equation [[nn-llm-chapter-9-diffusion#eq-9-4|(9.4)]] is a very narrow Gaussian, and $q_{k-1}$ changes little inside it. Let us write $\bm x_{k-1}=\bm x_k+\bm\delta$, where $\bm\delta$ is of order $\sqrt{b_k}$. With $\sqrt{\alpha_k}\simeq1-b_k/2$ and $\log q_{k-1}(\bm x_k+\bm\delta)\simeq\log q_{k-1}(\bm x_k)+\bm\delta\cdot\nabla\log q_{k-1}(\bm x_k)$, the numerator is proportional to

$$
\exp\left[-\frac{\left\lVert\bm\delta-\frac{b_k}2\bm x_k\right\rVert^2}{2b_k}
 +\bm\delta\cdot\nabla\log q_{k-1}(\bm x_k)\right]
 \propto\exp\left[-\frac{\left\lVert\bm\delta-\frac{b_k}2\bm x_k
 -b_k\nabla\log q_{k-1}(\bm x_k)\right\rVert^2}{2b_k}\right] .
$$

Therefore a small step back is also Gaussian. Its variance is $b_k$, which we chose, and its mean is <span id="eq-9-6"></span>

$$
\bm x_k+\frac{b_k}2\,\bm x_k+b_k\nabla\log q_{k-1}(\bm x_k) . \tag{9.6}
$$

The second term undoes the contraction of the direct step, and the third takes the point to the regions where the data are more probable. The gradient in this term is the only thing that we do not know. This is the reason to use many small steps, in which the model only has to find the mean.

<span id="fig-9-1"></span>![[nn-llm-fig-9-1.svg|Figure 9.1]]

**Figure 9.1.** Distribution of the data of equation [[nn-llm-chapter-9-diffusion#eq-9-5|(9.5)]], with $m=2$ and $v_0=1/4$, after noise is added. For $\bar\alpha=0.02$ almost nothing remains of the two groups.

> [!question] Checkpoint 1: Why not subtract the noise?
>
> We know all the numbers $b_k$. Why can we not recover the data by subtracting a Gaussian noise with the same variance in each step? What information is missing? The answers are in Section [[nn-llm-chapter-9-diffusion#sec-9-8|9.8]].

<span id="sec-9-2-1"></span>

### 9.2.1 When the origin is known

During training we know the original $\bm x_0$, and we can ask an easier question. If a path started at $\bm x_0$ and is at $\bm x_k$ after $k$ steps, where was it at step $k-1$? This is a random walk with the two ends fixed, and everything is Gaussian. By Bayes’ rule, with $\bm x_0$ fixed, the probability of $\bm y=\bm x_{k-1}$ is proportional to $q(\bm x_k\mid\bm y)\,q(\bm y\mid\bm x_0)$, and minus its logarithm is <span id="eq-9-7"></span>

$$
\frac{\left\lVert\bm x_k-\sqrt{\alpha_k}\,\bm y\right\rVert^2}{2b_k}
 +\frac{\left\lVert\bm y-\sqrt{\bar\alpha_{k-1}}\,\bm x_0\right\rVert^2}
       {2(1-\bar\alpha_{k-1})}, \tag{9.7}
$$

up to a constant. It is the energy of a particle attached by two springs, one to each end of the path, and the sum of the two spring constants is the inverse of the variance,

$$
\frac{\alpha_k}{b_k}+\frac{1}{1-\bar\alpha_{k-1}}
 =\frac{\alpha_k(1-\bar\alpha_{k-1})+b_k}{b_k(1-\bar\alpha_{k-1})}
 =\frac{1-\bar\alpha_k}{b_k(1-\bar\alpha_{k-1})}\equiv\frac1{\widetilde b_k} .
$$

The mean is the point where the two forces cancel,

$$
\widetilde{\bm\mu}_k=\widetilde b_k\left[\frac{\sqrt{\alpha_k}}{b_k}\,\bm x_k
 +\frac{\sqrt{\bar\alpha_{k-1}}}{1-\bar\alpha_{k-1}}\,\bm x_0\right] ,
$$

and therefore <span id="eq-9-8"></span>

$$
q(\bm x_{k-1}\mid\bm x_k,\bm x_0)=\mathcal N(\widetilde{\bm\mu}_k,\widetilde b_k I_d),\qquad
 \widetilde b_k
 =\frac{b_k(1-\bar\alpha_{k-1})}{1-\bar\alpha_k}, \tag{9.8}
$$

<span id="eq-9-9"></span>

$$
\widetilde{\bm\mu}_k=\frac{\sqrt{\bar\alpha_{k-1}}\,b_k}{1-\bar\alpha_k}\,\bm x_0
 +\frac{\sqrt{\alpha_k}(1-\bar\alpha_{k-1})}
        {1-\bar\alpha_k}\,\bm x_k . \tag{9.9}
$$

The most probable position is an average of the two ends, with weights that depend on the step. Note that $\widetilde b_k<b_k$, because we know more than in the direct process. For $k=1$ the variance vanishes, since the previous point is $\bm x_0$ itself.

<span id="sec-9-3"></span>

## 9.3 A free energy for the paths

The model generates in the opposite direction. It starts from noise and makes $K$ steps whose probabilities depend on the parameters, <span id="eq-9-10"></span>

$$
p_\theta(\bm x_{0:K})
 =p_K(\bm x_K)\prod_{k=1}^K
                 p_\theta(\bm x_{k-1}\mid\bm x_k), \tag{9.10}
$$

where $\bm x_{0:K}$ denotes all the points of the path. To fit the parameters by maximum likelihood we need the probability of an observation $\bm x_0$, which is the integral of equation [[nn-llm-chapter-9-diffusion#eq-9-10|(9.10)]] over all the paths that end in $\bm x_0$. This integral is like a partition function, in which $\bm x_1,\ldots,\bm x_K$ are degrees of freedom that we do not observe, and we cannot calculate it.

But we have already solved a problem of this type. In section [[nn-llm-chapter-8-spins-and-free-energy#sec-8-2|8.2]] we did not know $Z$, and wrote it as the mean value of a weight in configurations that we could generate. Here we can generate paths with the direct process, starting from the observed $\bm x_0$, and to each of them we associate the weight

$$
w=\frac{p_\theta(\bm x_{0:K})}{q(\bm x_{1:K}\mid\bm x_0)} .
$$

Its mean value over the direct paths is $p_\theta(\bm x_0)$, and since the logarithm is concave <span id="eq-9-11"></span>

$$
\log p_\theta(\bm x_0)=\log\mathbb E_q[w]\geq\mathbb E_q[\log w]\equiv-\mathcal B_\theta(\bm x_0). \tag{9.11}
$$

That is, $\mathcal B_\theta(\bm x_0)$ is a variational free energy for the paths, and it is an upper bound for the loss $-\log p_\theta(\bm x_0)$. (In the literature $-\mathcal B_\theta$ is called the *evidence lower bound*, or ELBO.) We minimize its mean over the data, because it can be calculated with the examples and with noise that we generate. The difference between the bound and the loss is, as in equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-13|(8.13)]], a relative entropy, <span id="eq-9-12"></span>

$$
\mathcal B_\theta(\bm x_0)+\log p_\theta(\bm x_0)
 =D\!\left(q(\bm x_{1:K}\mid\bm x_0)\,\middle\|\,p_\theta(\bm x_{1:K}\mid\bm x_0)\right)\geq0 . \tag{9.12}
$$

There is one change with respect to chapter [[nn-llm-chapter-8-spins-and-free-energy|8]]. There the energy was fixed and we trained the distribution that generated the configurations. Here the process that generates the paths is fixed, and we train what is in the numerator of the weight.

To see what each step of the model has to learn, we write the direct process in the opposite order, with $\bm x_0$ fixed, <span id="eq-9-13"></span>

$$
q(\bm x_{1:K}\mid\bm x_0)=
q(\bm x_K\mid\bm x_0)
\prod_{k=2}^Kq(\bm x_{k-1}\mid\bm x_k,\bm x_0). \tag{9.13}
$$

To obtain it we use Bayes’ rule in each step. Since $\bm x_k$ depends only on $\bm x_{k-1}$, for $k\geq2$ we have

$$
q(\bm x_k\mid\bm x_{k-1})=q(\bm x_{k-1}\mid\bm x_k,\bm x_0)\,
 \frac{q(\bm x_k\mid\bm x_0)}{q(\bm x_{k-1}\mid\bm x_0)} ,
$$

and in the product over $k$ each numerator cancels with the next denominator. Of all these fractions only $q(\bm x_K\mid\bm x_0)/q(\bm x_1\mid\bm x_0)$ remains, and its denominator cancels with the first step. The logarithm of $w$ is then a sum, and <span id="eq-9-14"></span>

$$
\begin{aligned}\mathcal B_\theta(\bm x_0)
 &=D\!\left(q(\bm x_K\mid\bm x_0)\,\middle\|\,p_K(\bm x_K)\right)\\ &\quad+\sum_{k=2}^K
 \mathbb E_{q(\bm x_k\mid\bm x_0)}
 D\!\left(q(\bm x_{k-1}\mid\bm x_k,\bm x_0)\,\middle\|\,p_\theta(\bm x_{k-1}\mid\bm x_k)\right)\\ &\quad-\mathbb E_{q(\bm x_1\mid\bm x_0)}
                 \log p_\theta(\bm x_0\mid\bm x_1).\end{aligned} \tag{9.14}
$$

The first term compares the end of the direct process with the noise from which we will start, and it does not depend on the parameters. In each term of the sum a step of the model, which knows only $\bm x_k$, is compared with the step that we calculated in section [[nn-llm-chapter-9-diffusion#sec-9-2-1|9.2.1]], which also knows the origin. The last term is the final step, from a little noise to the data.

> [!info] Status: exact
>
> Equation [[nn-llm-chapter-9-diffusion#eq-9-14|(9.14)]] is an identity, and the only inequality is equation [[nn-llm-chapter-9-diffusion#eq-9-11|(9.11)]]. But what we minimize is the bound, and the gap [[nn-llm-chapter-9-diffusion#eq-9-12|(9.12)]] also depends on the parameters. A smaller bound does not guarantee a smaller loss.

> [!question] Checkpoint 2: What does the bound cost?
>
> Let $G$ be the gap in equation [[nn-llm-chapter-9-diffusion#eq-9-12|(9.12)]], so that the loss is $\mathcal B_\theta-G$. Suppose that after a step of training $\mathcal B_\theta$ decreases by one unit. What has to happen to $G$ for the loss to decrease as well? Give an example in which the loss increases.

<span id="sec-9-3-1"></span>

### 9.3.1 Learning to predict the noise

For each $k\geq2$ we have to compare two Gaussians. If the model uses $p_\theta(\bm x_{k-1}\mid\bm x_k)=\mathcal N(\bm m_\theta(\bm x_k,k),\rho_k^2I_d)$, with a fixed variance $\rho_k^2$, the relative entropy depends on the parameters only through the distance between the means. (For small steps the natural choice is $\rho_k^2=b_k$, as we saw in section [[nn-llm-chapter-9-diffusion#sec-9-2|9.2]].) We have <span id="eq-9-15"></span>

$$
\frac1{2\rho_k^2}
 \left\lVert\widetilde{\bm\mu}_k-\bm m_\theta(\bm x_k,k)\right\rVert^2 . \tag{9.15}
$$

The mean $\widetilde{\bm\mu}_k$ contains $\bm x_0$, which the network does not see. But we know how $\bm x_k$ was obtained, $\bm x_k=\sqrt{\bar\alpha_k}\,\bm x_0+\sqrt{1-\bar\alpha_k}\,\bm\epsilon$, and we can eliminate $\bm x_0$ in equation [[nn-llm-chapter-9-diffusion#eq-9-9|(9.9)]]. The coefficient of $\bm x_k$ becomes $[b_k+\alpha_k(1-\bar\alpha_{k-1})]/[\sqrt{\alpha_k}(1-\bar\alpha_k)]=1/\sqrt{\alpha_k}$, and <span id="eq-9-16"></span>

$$
\widetilde{\bm\mu}_k
 =\frac1{\sqrt{\alpha_k}}
       \left(\bm x_k-
           \frac{b_k}{\sqrt{1-\bar\alpha_k}}\,\bm\epsilon\right). \tag{9.16}
$$

Since $\bm x_k$ is known, the only thing that the network has to find is the noise. We then write $\bm m_\theta$ in the same way, with a vector $\bm\epsilon_\theta(\bm x_k,k)$ calculated by the network in place of $\bm\epsilon$, and each term of the bound becomes <span id="eq-9-17"></span>

$$
\omega_k\,
 \mathbb E_{\bm x_0,\bm\epsilon}
 \left\lVert\bm\epsilon-\bm\epsilon_\theta(\bm x_k,k)\right\rVert^2,\qquad
 \omega_k=\frac{b_k^2}{2\rho_k^2\alpha_k(1-\bar\alpha_k)}. \tag{9.17}
$$

Training is then simple, since we take an example, choose a level $k$ and a Gaussian vector, calculate $\bm x_k$, and ask the network which noise was added. In practice the coefficients $\omega_k$ are often replaced by a constant ([[nn-llm-references#ho2020|Ho et al. 2020]]). If the network could adjust its prediction independently for each $\bm x_k$ and each $k$ this would change nothing, because each term would be minimized separately. With a finite number of parameters it changes the importance given to each level of noise, and the result is different.

<span id="sec-9-4"></span>

## 9.4 The force that brings the data back

What does the network learn when we ask which noise was added? It cannot know the answer, because the same $\bm x_k$ can be obtained in many ways. The best that it can do is to give a mean value. In fact, for any random vector $Y$ and any prediction $f(X)$ that depends only on $X$, we can write $Y-f(X)$ as the sum of $Y-\mathbb E[Y\mid X]$ and $\mathbb E[Y\mid X]-f(X)$, and <span id="eq-9-18"></span>

$$
\mathbb E\left\lVert Y-f(X)\right\rVert^2
 =\mathbb E\left\lVert Y-\mathbb E[Y\mid X]\right\rVert^2
  +\mathbb E\left\lVert\mathbb E[Y\mid X]-f(X)\right\rVert^2, \tag{9.18}
$$

because the product of the two parts has zero mean when $X$ is fixed. The first term does not depend on $f$, and the best prediction is $f(X)=\mathbb E[Y\mid X]$. For the network this is $\mathbb E[\bm\epsilon\mid\bm x_k]$, the mean of all the noises that are compatible with what it sees.

This mean value has another interpretation. We define the *score* of the distribution of the noisy data as <span id="eq-9-19"></span>

$$
\bm s_k(\bm x)=\nabla_{\bm x}\log q_k(\bm x). \tag{9.19}
$$

(The name has nothing to do with the scores of a softmax.) If we write $q_k=\mathrm{e}^{-U_k}$, then $\bm s_k=-\nabla U_k$ is a force, and it points to the regions where the data are more probable. We do not know $q_k$, but it is an average of distributions that we know, $q_k(\bm x)=\int q_0(\bm x_0)\,q(\bm x\mid\bm x_0)\,\mathop{}\!\mathrm{d}\bm x_0$. Taking the gradient and dividing by $q_k$, <span id="eq-9-20"></span>

$$
\bm s_k(\bm x)
 =\int\frac{q_0(\bm x_0)\,q(\bm x\mid\bm x_0)}{q_k(\bm x)}\,
 \nabla_{\bm x}\log q(\bm x\mid\bm x_0)\,\mathop{}\!\mathrm{d}\bm x_0
 =\mathbb E\!\left[
 \nabla_{\bm x}\log q(\bm x\mid\bm X_0)
 \,\middle|\,\bm X_k=\bm x\right], \tag{9.20}
$$

because the fraction is the probability that the origin was $\bm x_0$ when we observe $\bm x$. Each origin pulls the point back with the force of a spring, <span id="eq-9-21"></span>

$$
\nabla_{\bm x}\log q(\bm x\mid\bm x_0)
 =-\frac{\bm x-\sqrt{\bar\alpha_k}\,\bm x_0}{1-\bar\alpha_k}
 =-\frac{\bm\epsilon}{\sqrt{1-\bar\alpha_k}} , \tag{9.21}
$$

and the score is the mean of these forces over the possible origins. Comparing with the best prediction of the noise, we conclude that a network that learned to predict the noise also gives the score, <span id="eq-9-22"></span>

$$
\bm s_\theta(\bm x,k)
 =-\frac{\bm\epsilon_\theta(\bm x,k)}
          {\sqrt{1-\bar\alpha_k}} . \tag{9.22}
$$

Note that we never had to calculate $q_k$. Training only uses the noise that we added, and the average over the examples does the rest.

The same identity gives the best estimate of the original. Since the force is linear in $\bm x_0$, we can take the mean inside it and obtain <span id="eq-9-23"></span>

$$
\mathbb E[\bm X_0\mid\bm X_k=\bm x]
 =\frac{\bm x+(1-\bar\alpha_k)\,\bm s_k(\bm x)}
        {\sqrt{\bar\alpha_k}}. \tag{9.23}
$$

But this is a mean value. If $\bm x$ can come from two different images, it is a mixture of the two, and does not look like either of them. This is why we do not generate the data in a single step, and why each small step back includes some noise.

> [!info] Status: exact
>
> Equations [[nn-llm-chapter-9-diffusion#eq-9-18|(9.18)]] and [[nn-llm-chapter-9-diffusion#eq-9-20|(9.20)]] are identities, valid for any data with finite variance and any $\bar\alpha_k<1$. They tell us what an ideal network would learn with an unlimited number of examples. A real network has a finite number of parameters and of examples, and equation [[nn-llm-chapter-9-diffusion#eq-9-22|(9.22)]] is then an approximation, whose error these identities do not control.

> [!question] Checkpoint 3: Two derivatives
>
> In equation [[nn-llm-chapter-9-diffusion#eq-9-19|(9.19)]] there is a derivative, and in training with equation [[nn-llm-chapter-9-diffusion#eq-9-17|(9.17)]] there is another. With respect to what is each of them taken, and what is fixed in each case?

<span id="sec-9-4-1"></span>

### 9.4.1 One valley that becomes two

For the two groups of equation [[nn-llm-chapter-9-diffusion#eq-9-5|(9.5)]] we can calculate the force. The density $q_k$ is proportional to $\mathrm{e}^{-x^2/(2v_k)}\cosh(m_kx/v_k)$, and <span id="eq-9-24"></span>

$$
s_k(x)=-\frac{x}{v_k}
       +\frac{m_k}{v_k}
          \tanh\!\left(\frac{m_kx}{v_k}\right). \tag{9.24}
$$

The points where it vanishes satisfy $a=\tanh(J_ka)$, with $a=x/m_k$ and the coupling $J_k=m_k^2/v_k$, and we meet once more the mean-field equation of the Ising model. When there is a lot of noise $J_k<1$, and the only solution is $x=0$. The force always points to the center, and the potential $-\log q_k$ has a single valley. When the noise decreases $J_k$ becomes larger than one, the center becomes unstable, and two valleys appear. They are born at the center, with $a^2\simeq3(J_k-1)$ when $J_k$ is close to one, and they approach $\pm m_k$ only when $J_k$ is large. During generation we go from much noise to little noise. After $J_k=1$ the force pulls the particle towards one of the two groups, but this does not tell us when a given trajectory makes its choice, since it still receives noise and can cross the center several times.

This is the bifurcation that we found in section [[nn-llm-chapter-2-memory-and-attention#sec-2-4|2.4]] with two memories. With one variable it is only a change in the form of a function. But in an image there are many components that distinguish one group from the other, and $J_k$ contains the sum of their contributions. Suppose that the centers of the two groups are $\pm m$ in each of the $d$ components. Along the line that joins them we have the same problem, with $J_k=\bar\alpha_kdm^2/v_k$, and for large $d$ the two valleys appear at $\bar\alpha_k\simeq1/(dm^2)$. With $m=1$ and $d=10^4$ this is $\bar\alpha_k\simeq10^{-4}$, when in each component the signal is only one percent of the noise. The separation also happens in a small part of the process. While $J_k$ goes from $\frac12$ to $2$ the number $\bar\alpha_k$ grows by a factor of four, for any $d$, and from there to the data it still has to grow by a factor of order $d$. Since $\bar\alpha_k$ changes exponentially with the number of steps when $b_k$ is constant, the separation takes a fraction of the steps of order $1/\log d$, and in the limit of a large number of components it becomes a transition. Raya and Ambrogioni studied it as a spontaneous symmetry breaking ([[nn-llm-references#raya2023|Raya and Ambrogioni 2023]]), and Biroli and collaborators calculated when it happens for data in high dimension ([[nn-llm-references#biroli2024|Biroli et al. 2024]]).

<span id="sec-9-4-2"></span>

### 9.4.2 A perfect prediction is a memory

Suppose now that the network represents exactly the score of its training set, with $P$ examples $\bm x^\mu$. The distribution $q_0$ is then concentrated at these points, and the estimate of the original is an average of the examples, <span id="eq-9-25"></span>

$$
\mathbb E[\bm X_0\mid\bm X_k=\bm x]=\sum_{\mu=1}^Pp_\mu\,\bm x^\mu,\qquad
 p_\mu\propto\exp\left[-\frac{\left\lVert\bm x-\sqrt{\bar\alpha_k}\,\bm x^\mu\right\rVert^2}{2(1-\bar\alpha_k)}\right]. \tag{9.25}
$$

In terms of $\bm\xi=\bm x/\sqrt{\bar\alpha_k}$, which is the noisy vector in the scale of the data, the exponent is $-\frac12\beta_k\left\lVert\bm\xi-\bm x^\mu\right\rVert^2$, with $\beta_k=\bar\alpha_k/(1-\bar\alpha_k)$. We know these weights. They are the probabilities of the harmonic wells with which we built the memory of section [[nn-llm-chapter-2-memory-and-attention#sec-2-4|2.4]], and for examples with the same norm they are the weights of attention. That is, the ideal prediction for a finite set of examples is an associative memory whose patterns are the examples, at an inverse temperature equal to the ratio between the signal and the noise ([[nn-llm-references#ambrogioni2023|Ambrogioni 2023]]; [[nn-llm-references#hoover2023memory|Hoover, Strobelt, et al. 2023]]).

During generation the temperature of this memory decreases from infinity to zero. At the beginning all the examples have the same weight, and the state is attracted by their mean. At the end a single one dominates, and the result is a copy of an example of the training set. In fact, if we start from the correct distribution of the noisy data and solve the reverse process exactly until there is no more noise, we have to recover the distribution from which we started, which is that of the examples, each with probability $1/P$. Biroli and collaborators call the moment in which one of the examples begins to dominate the *collapse*, and compare it with the condensation in a glass ([[nn-llm-references#biroli2024|Biroli et al. 2024]]). It is the same competition as in section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-6|6.6]], between one pattern and an exponential number of others, now with a state that has continuous components.

Therefore a model that learned the score of its training set to perfection, for all the levels of noise, would not create anything. Real models produce new images, and we conclude that they learned something else. It is not enough to say that a network has a finite number of parameters. For two examples $\pm\bm u$, for instance, the ideal prediction is $\bm u\tanh(\beta_k\bm\xi\cdot\bm u)$ when $\left\lVert\bm u\right\rVert=1$, and one neuron represents it exactly. What makes the function that is learned smoother than the ideal one, and why this function produces images that are similar to the data, are questions that are being studied now. They involve the architecture, the number of examples and the time of training.

<span id="sec-9-5"></span>

## 9.5 The limit of small steps

When the steps are small we can describe the process with a continuous time, writing $b_k=\lambda(t)\,\Delta t$ with a positive function $\lambda(t)$. Since $\sqrt{1-b_k}\simeq1-b_k/2$, equation [[nn-llm-chapter-9-diffusion#eq-9-1|(9.1)]] becomes <span id="eq-9-26"></span>

$$
\mathop{}\!\mathrm{d}\bm X_t=-\tfrac12\lambda(t)\bm X_t\,\mathop{}\!\mathrm{d}t
                    +\sqrt{\lambda(t)}\,\mathop{}\!\mathrm{d}W_t , \tag{9.26}
$$

where $W_t$ is a Wiener process, whose increments are independent Gaussian vectors with variance $\mathop{}\!\mathrm{d}t$. The time $t$ measures how much noise was added. We can consider a more general equation, $\mathop{}\!\mathrm{d}X_t=f(X_t,t)\,\mathop{}\!\mathrm{d}t+g(t)\,\mathop{}\!\mathrm{d} W_t$, for which the density obeys the Fokker–Planck equation <span id="eq-9-27"></span>

$$
\partial_tq_t=-\nabla\cdot(fq_t)+\frac{g(t)^2}{2}\nabla^2q_t. \tag{9.27}
$$

We used this equation in equation [[nn-llm-chapter-5-training-and-generation#eq-5-16|(5.16)]] for the density of the parameters during training. Here the variables are the components of the data.

Which process goes back? We look for another equation, with a drift $\widetilde f$ and the same noise, whose density goes through the same sequence in the opposite order. Let $u=t_f-t$ be the time counted from the end. The density $q_{t_f-u}$ has to satisfy

$$
\partial_uq=-\partial_tq=\nabla\cdot(fq)-\frac{g^2}2\nabla^2q,
$$

and for the process that we are looking for the Fokker–Planck equation is $\partial_uq=-\nabla\cdot(\widetilde fq)+\frac{g^2}2\nabla^2q$. The two are the same if

$$
\nabla\cdot(\widetilde fq)=-\nabla\cdot(fq)+g^2\nabla^2q
 =\nabla\cdot\left[(-f+g^2\nabla\log q)\,q\right],
$$

where we used that $\nabla q=q\nabla\log q$. This equation determines $\widetilde fq$ only up to a field without divergence, and the small step of equation [[nn-llm-chapter-9-diffusion#eq-9-6|(9.6)]] tells us which solution to take. There the mean was displaced by $\frac{b_k}2\bm x_k$, which is minus the drift of the direct process, plus the gradient multiplied by the variance of the noise. Therefore $\widetilde f=-f+g^2\nabla\log q_t$, and the process that goes back is <span id="eq-9-28"></span>

$$
\mathop{}\!\mathrm{d}Y_u=
 \left[-f(Y_u,t)+g(t)^2\nabla\log q_t(Y_u)\right]\mathop{}\!\mathrm{d}u
       +g(t)\,\mathop{}\!\mathrm{d}\overline W_u,\qquad t=t_f-u , \tag{9.28}
$$

where $\overline W_u$ is a new Wiener process. That is, it is not enough to change the sign of the drift. There is an additional force, proportional to the score, which takes the particles back to the regions from which they came. These are the instructions that we were looking for in the drop of ink, and equation [[nn-llm-chapter-9-diffusion#eq-9-22|(9.22)]] says that the network knows them.

The Fokker–Planck equation shows that the two processes have the same density at each time. Since each small step back came from Bayes’ rule, we expect more than this, and in fact Anderson proved that the paths of this process have the same probabilities as the direct paths traversed in the opposite direction ([[nn-llm-references#anderson1982|Anderson 1982]]). Song and collaborators used this equation to generate data ([[nn-llm-references#song2021|Song et al. 2021]]). For this we replace the score by that of the network, start from the prior, and make small steps, <span id="eq-9-29"></span>

$$
Y_{u+\Delta u}=Y_u+
 [-f(Y_u,t)+g(t)^2\bm s_\theta(Y_u,t)]\,\Delta u
 +g(t)\sqrt{\Delta u}\,\bm\epsilon,\qquad
 \bm\epsilon\sim\mathcal N(0,I_d). \tag{9.29}
$$

This is the rule of the discrete model. With $\rho_k^2=b_k$ and equation [[nn-llm-chapter-9-diffusion#eq-9-22|(9.22)]], the mean of section [[nn-llm-chapter-9-diffusion#sec-9-3|9.3]] is

$$
\bm m_\theta=\frac{\bm x_k+b_k\bm s_\theta}{\sqrt{\alpha_k}}
 \simeq\bm x_k+\frac{b_k}2\,\bm x_k+b_k\bm s_\theta ,
$$

which is the step above for $f=-\frac12\lambda\bm x$, $g^2=\lambda$ and $b_k=\lambda\Delta u$. There are three sources of error, which are the difference between the prior and the distribution of the noisy data, the error of the score, and the size of the steps. They are independent, and when we reduce one of them the other two remain.

> [!info] Status: controlled approximation
>
> Equation [[nn-llm-chapter-9-diffusion#eq-9-28|(9.28)]] is exact when $q_t$ is positive and regular and the noise does not depend on the position. The approximations appear when we generate data. The first of the three errors is limited by equation [[nn-llm-chapter-9-diffusion#eq-9-3|(9.3)]] and the last by the size of the step, and the error of the score has to be measured.

<span id="sec-9-5-1"></span>

### 9.5.1 A test with a harmonic oscillator

We can test the signs in a case that we know how to solve, a particle in a harmonic potential with a thermal bath, the Ornstein–Uhlenbeck process, <span id="eq-9-30"></span>

$$
\mathop{}\!\mathrm{d}X_t=-\gamma X_t\,\mathop{}\!\mathrm{d}t+\sqrt{2\gamma}\,\mathop{}\!\mathrm{d}W_t . \tag{9.30}
$$

The equilibrium distribution is $\mathcal N(0,1)$, and its score is $-x$. In equilibrium the drift of the reverse process is then $+\gamma x+2\gamma(-x)=-\gamma x$, the same as that of the direct process. This is what we should expect, since a movie of a system in equilibrium is the same in the two directions. If we had only changed the sign of the drift, the particle would go away to infinity.

Suppose now that the initial distribution is $\mathcal N(m_0,v_0)$. The mean and the variance at time $t$ are <span id="eq-9-31"></span>

$$
m_t=\mathrm{e}^{-\gamma t}m_0,\qquad
 v_t=1+(v_0-1)\mathrm{e}^{-2\gamma t}, \tag{9.31}
$$

and the drift of the reverse process is $\gamma x-2\gamma(x-m_t)/v_t$. The first term takes the particle away from the center, and the second attracts it to $m_t$, the position of the mean at that time. This is the information about the initial state that is not present in the equilibrium distribution.

We can now complete the test. At $x=m_t$ the second term vanishes and the drift is $\gamma m_t=-\dot m_t$, so that the mean goes back through the same values. The drift is linear in $x$, with the coefficient $\gamma-2\gamma/v_t$, and the variance of the reverse process changes at the rate

$$
2\left(\gamma-\frac{2\gamma}{v_t}\right)v_t+2\gamma=2\gamma(v_t-1)=-\dot v_t .
$$

The reverse process goes through the same Gaussian distributions in the opposite order, until it recovers $\mathcal N(m_0,v_0)$.

> [!question] Checkpoint 4: Why does the drift keep its sign?
>
> Why is the drift of the reverse process in equilibrium the same as that of the direct process? In a trained model, which errors remain if the steps are infinitely small?

<span id="sec-9-6"></span>

## 9.6 What is thermodynamic in this problem?

We have used words such as noise, diffusion and free energy, and we can ask whether there is heat and work in a diffusion model. To speak about them we need a physical system, with an energy $U(x)$, a bath at the temperature $T_{\rm bath}$, and a dynamics that takes the system to the Gibbs distribution of this energy. An example is a particle in a viscous medium, <span id="eq-9-32"></span>

$$
\mathop{}\!\mathrm{d}X_t=-\frac1\zeta\nabla U(X_t)\,\mathop{}\!\mathrm{d}t+
               \sqrt{\frac{2k_{\mathrm B}T_{\rm bath}}\zeta}\;\mathop{}\!\mathrm{d}W_t, \tag{9.32}
$$

where $\zeta$ is the friction coefficient. The friction and the noise come from the same collisions with the medium, and this is why the temperature appears in the relation between the two. The noise that we add to an image does not come from a bath, and its intensity was chosen for convenience. The same equations can describe the two situations, but the words heat and work only make sense in the first.

<span id="sec-9-6-1"></span>

### 9.6.1 The approach to equilibrium

In equation [[nn-llm-chapter-8-spins-and-free-energy#eq-8-13|(8.13)]] we saw that the relative entropy between a distribution $q$ and the Gibbs distribution $\pi$ is the excess of free energy, in units of $k_{\mathrm B}T_{\rm bath}$. We can calculate how it decreases in the Ornstein–Uhlenbeck process. The probability current is $j=-\gamma xq-\gamma\partial_xq=-\gamma q\,\partial_x\log(q/\pi)$, with $\pi(x)\propto\mathrm{e}^{-x^2/2}$. Using $\partial_tq=-\partial_xj$ and integrating by parts we have <span id="eq-9-33"></span>

$$
\frac{\mathop{}\!\mathrm{d}}{\mathop{}\!\mathrm{d}t}D\!\left(q_t\,\middle\|\,\pi\right)
 =-\gamma\int q_t(x)
       \left[\partial_x\log\frac{q_t(x)}{\pi(x)}\right]^2\mathop{}\!\mathrm{d}x
 \leq0 , \tag{9.33}
$$

that is, the free energy always decreases, and stops only in equilibrium. Note that what appears in the bracket is the difference between the scores of the two distributions. For a Gaussian we can verify the result with equation [[nn-llm-chapter-9-diffusion#eq-9-31|(9.31)]], <span id="eq-9-34"></span>

$$
D\!\left(q_t\,\middle\|\,\pi\right)=\frac12(m_t^2+v_t-1-\log v_t), \tag{9.34}
$$

<span id="eq-9-35"></span>

$$
\frac{\mathop{}\!\mathrm{d}}{\mathop{}\!\mathrm{d}t}D\!\left(q_t\,\middle\|\,\pi\right)=-\gamma\left[m_t^2+\frac{(v_t-1)^2}{v_t}\right]. \tag{9.35}
$$

For a particle in contact with a bath, this decrease of the free energy is the entropy produced in the process, in units of $k_{\mathrm B}$. If we only solve the same equation in a computer the relative entropy also decreases, but there is no bath and this has nothing to do with heat.

<span id="sec-9-6-2"></span>

### 9.6.2 Work and paths

We now consider a system on which we do work. It has a finite number of states $x$, and we can change its energies through a sequence $E_0(x),E_1(x),\ldots,E_K(x)$. For each of them there is a Gibbs distribution $\pi_k(x)=\mathrm{e}^{-\beta_{\rm th}E_k(x)}/Z_k$, with $\beta_{\rm th}=1/(k_{\mathrm B}T_{\rm bath})$. The system starts in equilibrium with the energies $E_0$, and in each step we do two things. First we change the energies from $E_k$ to $E_{k+1}$, with the system fixed in the state $x_k$ where it is, and this requires the work $E_{k+1}(x_k)-E_k(x_k)$. Then we let the system change its state in contact with the bath, with transition probabilities that do not change the distribution $\pi_{k+1}$. The total work is <span id="eq-9-36"></span>

$$
W=\sum_{k=0}^{K-1}
          [E_{k+1}(x_k)-E_k(x_k)], \tag{9.36}
$$

which is different in each realization. If the changes are fast the system has no time to follow them, and it is out of equilibrium during the process. In the second part of each step the energies $E_{k+1}(x)$ are fixed, and what the system gains when it goes from $x_k$ to $x_{k+1}$ comes from the bath. This is the heat, <span id="eq-9-37"></span>

$$
Q=\sum_{k=0}^{K-1}[E_{k+1}(x_{k+1})-E_{k+1}(x_k)] , \tag{9.37}
$$

and adding the two parts we have $W+Q=E_K(x_K)-E_0(x_0)$, which is the first law for one realization.

The work fluctuates, but the mean value of $\mathrm{e}^{-\beta_{\rm th}W}$ can be calculated for any protocol. In the first step we have

$$
\pi_0(x_0)\,\mathrm{e}^{-\beta_{\rm th}[E_1(x_0)-E_0(x_0)]}
 =\frac{\mathrm{e}^{-\beta_{\rm th}E_1(x_0)}}{Z_0}
 =\frac{Z_1}{Z_0}\,\pi_1(x_0).
$$

The exponential of the work converts one Gibbs distribution into the next, with a ratio of partition functions. The transitions of the first step do not change $\pi_1$, and we can repeat the argument in the second. At the end the factors are $(Z_1/Z_0)(Z_2/Z_1)\cdots(Z_K/Z_{K-1})$, and <span id="eq-9-38"></span>

$$
\mathbb E[\mathrm{e}^{-\beta_{\rm th}W}]
 =\frac{Z_K}{Z_0}
 =\mathrm{e}^{-\beta_{\rm th}\Delta F},\qquad
 \Delta F=-\frac1{\beta_{\rm th}}\log\frac{Z_K}{Z_0}. \tag{9.38}
$$

This is the Jarzynski equality ([[nn-llm-references#jarzynski1997|Jarzynski 1996]]). It gives a difference of free energies of equilibrium from a process that can be as far from equilibrium as we want. Since the logarithm is concave, it implies $\mathbb E[W]\geq\Delta F$, which is the second law.

> [!example] Worked example: A system with two states
>
> Take $\beta_{\rm th}=1$ and two states with zero energy, each with probability $1/2$. We raise the energy of the second state to $\log3$, and the work is zero or $\log3$ with equal probabilities. Then
>
> $$
> \mathbb E[\mathrm{e}^{-W}]=\frac12\left(1+\frac13\right)=\frac23
>  =\frac{Z_1}{Z_0},\qquad
>  \Delta F=\log\frac32 .
> $$
>
> The mean work is $\frac12\log3\simeq0.549$, larger than $\Delta F\simeq0.405$, as it should be. But in one half of the realizations $W=0$, which is smaller than $\Delta F$, and there is no contradiction, because the second law is a statement about the mean value.

<span id="sec-9-6-3"></span>

### 9.6.3 The same calculation for the third time

The last derivation should look familiar. In three problems of these notes we had a quantity $w$ whose mean value was what we wanted to know, and the mean of its logarithm gave a bound.

| Problem | Weight $w$ | Mean of $w$ | Mean of $\log w$ |
|:---|:--:|:--:|:--:|
| Spins written by a network | $\mathrm{e}^{-\beta H}/p_\theta$ | $Z$ | $-\beta F_\theta$ |
| Paths of a diffusion model | $p_\theta(\bm x_{0:K})/q(\bm x_{1:K}\mid\bm x_0)$ | $p_\theta(\bm x_0)$ | $-\mathcal B_\theta(\bm x_0)$ |
| Work on a system with a bath | $\mathrm{e}^{-\beta_{\rm th}W}$ | $Z_K/Z_0$ | $-\beta_{\rm th}\,\mathbb E[W]$ |

The inequality is the same in the three lines. It says that the variational free energy is never smaller than the exact one, that the bound of the diffusion model is never smaller than the loss, and that the mean work is never smaller than the difference of free energy.

We can also write the weight as a ratio between the probabilities of a path in two processes. Let $P_F(\omega)$ be the probability of a path in a direct process, and $P_R$ the probability of the paths of a process that goes back. With $\mathcal R\omega$ the path traversed in the opposite direction, we define <span id="eq-9-39"></span>

$$
\Sigma(\omega)
 =\log\frac{P_F(\omega)}{P_R(\mathcal R\omega)}. \tag{9.39}
$$

Summing over the paths we find $\mathbb E_F[\mathrm{e}^{-\Sigma}]=1$, if every path of the reverse process can occur in the direct one, and therefore $\mathbb E_F[\Sigma]\geq0$. This is valid for any two processes, and for the two processes of a diffusion model it only measures how different they are.

For the system with a bath we can choose the reverse process in such a way that $\Sigma$ has a physical meaning. We let it follow the same protocol backwards, and require that the transitions with the energies $E_k$ obey detailed balance,

$$
\frac{T_k(x'\mid x)}{T_k(x\mid x')}
 =\mathrm{e}^{-\beta_{\rm th}\left[E_k(x')-E_k(x)\right]} .
$$

In each step the exponent contains the heat of equation [[nn-llm-chapter-9-diffusion#eq-9-37|(9.37)]], and the product of these ratios along the path is $\mathrm{e}^{-\beta_{\rm th}Q}$. We still have to say how the reverse process starts. If it starts from the equilibrium distribution $\pi_K$ of the final energies, then

$$
\Sigma=\log\frac{\pi_0(x_0)}{\pi_K(x_K)}-\beta_{\rm th}Q
 =\beta_{\rm th}\left[E_K(x_K)-E_0(x_0)-\Delta F-Q\right]
 =\beta_{\rm th}(W-\Delta F) ,
$$

as Crooks showed ([[nn-llm-references#crooks1999|Crooks 1999]]), and $\Sigma$ is the work that was dissipated. If it starts from the distribution $p_K$ with which the direct process actually ended, we obtain <span id="eq-9-40"></span>

$$
\Sigma_{\rm tot}=\log\frac{\pi_0(x_0)}{p_K(x_K)}-\beta_{\rm th}Q
 =\beta_{\rm th}(W-\Delta F)-\log\frac{p_K(x_K)}{\pi_K(x_K)} , \tag{9.40}
$$

which is the total entropy produced until this moment, in units of $k_{\mathrm B}$ ([[nn-llm-references#seifert2012|Seifert 2012]]). In the first form, the mean value of the logarithm is the change of the entropy of the system, and $-\beta_{\rm th}Q$ is the entropy that the bath received. The second form shows that the mean values of $\Sigma$ and $\Sigma_{\rm tot}$ differ by the relative entropy between $p_K$ and $\pi_K$.

> [!example] Worked example: Stopping the clock before the heat
>
> In the system with two states, let us stop right after the change of the energies, before any transition. No heat was exchanged with the bath, and the probabilities are still $1/2$. The mean dissipated work is $\frac12\log3-\log\frac32\simeq0.144$, but $\Sigma_{\rm tot}=0$ in the two possible realizations, since nothing irreversible has happened yet. The difference is the relative entropy between $(\frac12,\frac12)$ and the equilibrium distribution $(\frac34,\frac14)$, which is $\frac12\log\frac43\simeq0.144$. This is the excess of free energy that is stored in the system, and it is also the entropy that will be produced if we let the system relax.

> [!info] Status: model-specific exact result
>
> Equation [[nn-llm-chapter-9-diffusion#eq-9-38|(9.38)]] is exact for the protocol that we described. It requires that the system starts in equilibrium and that the transitions of each step do not change the corresponding Gibbs distribution. In a diffusion model there are no energies that are changed from the outside, no bath and no work, and the identity does not apply to it.

We can now return to the drop of ink. The addition of Gaussian noise step by step is a process that we can solve, and to invert it we need information about the data, which is contained in the gradient of the logarithm of the density. A network learns this gradient when it tries to predict the noise, and the objective of training is a variational free energy for the paths. If the prediction were perfect for a finite set of examples, the model would be a memory, and it would only repeat them. The thermodynamics of this problem is in the method. The inequalities are those that we use for free energies and for work, and the quantities that appear in them become physical only when there is a physical system.

> [!note] Ideas for projects
>
> *On paper.* Take the $P$ examples of section [[nn-llm-chapter-9-diffusion#sec-9-4-2|9.4.2]] as random vectors with components $\pm1$, with $P=\mathrm{e}^{cd}$, and find at which level of noise one of them begins to dominate. The method is that of section [[nn-llm-chapter-6-capacity-and-replicas#sec-6-6|6.6]], but now the state $\bm\xi=\bm x^1+\bm\epsilon/\sqrt{\beta_k}$ has continuous components, and the first step is to show that the mean of $\mathrm{e}^{\beta_k\bm x^\mu\cdot\bm\xi}$ over a random pattern is $\prod_i\cosh(\beta_k\xi_i)$. Calculate the reverse process for data with two groups of different sizes.\
> *With a computer.* Generate samples of the two groups of equation [[nn-llm-chapter-9-diffusion#eq-9-5|(9.5)]] with the exact score, and measure separately the effects of the size of the steps and of the final level of noise. Then replace the score by one that was fitted to a finite number of samples, and observe when the generated points become copies of them.

<span id="sec-9-7"></span>

## 9.7 Exercises

> [!todo] <span id="ex-9-1"></span>Exercise 9.1
>
> Derive [[nn-llm-chapter-9-diffusion#eq-9-2|(9.2)]] by induction. For a constant $\alpha_k=0.9$, how many steps are necessary to reduce the amplitude of the signal, $\sqrt{\bar\alpha_k}$, to less than $0.1$?

> [!todo] <span id="ex-9-2"></span>Exercise 9.2
>
> In the worked example with two steps, calculate $\widetilde b_2$ and the two coefficients of equation [[nn-llm-chapter-9-diffusion#eq-9-9|(9.9)]]. Why is this variance smaller than that of $q(x_1\mid x_0)$?

> [!todo] <span id="ex-9-3"></span>Exercise 9.3
>
> Derive [[nn-llm-chapter-9-diffusion#eq-9-18|(9.18)]] by expanding the square, and use it to obtain [[nn-llm-chapter-9-diffusion#eq-9-23|(9.23)]]. If we know the mean value of the original, do we know its distribution?

> [!todo] <span id="ex-9-4"></span>Exercise 9.4
>
> In [[nn-llm-chapter-9-diffusion#eq-9-5|(9.5)]] take $m=2$ and $v_0=1/4$. For which value of $\bar\alpha_k$ does the potential $-\log q_k$ change from one valley to two? Is this a phase transition?

> [!todo] <span id="ex-9-5"></span>Exercise 9.5
>
> Apply equation [[nn-llm-chapter-9-diffusion#eq-9-25|(9.25)]] to two examples $\pm\bm u$, with $\left\lVert\bm u\right\rVert=1$. Show that the force vanishes at $\bm\xi=a\bm u$ with $a=\tanh(\beta_ka)$, and find the value of $\bar\alpha_k$ at which the center becomes unstable. Compare with equation [[nn-llm-chapter-2-memory-and-attention#eq-2-15|(2.15)]].

> [!todo] <span id="ex-9-6"></span>Exercise 9.6
>
> For $\gamma=1$, $m_0=2$ and $v_0=1$, calculate the relative entropy between $q_t$ and the equilibrium distribution, and how fast it decreases. Does each trajectory also approach the origin in a regular way?

> [!todo] <span id="ex-9-7"></span>Exercise 9.7
>
> In the worked example with two states, suppose that the second state is prepared with probability $p$ instead of $1/2$. Calculate $\mathbb E[\mathrm{e}^{-W}]$. For which $p$ is equation [[nn-llm-chapter-9-diffusion#eq-9-38|(9.38)]] valid? Can the mean work be smaller than $\Delta F$?

<span id="sec-9-8"></span>

## 9.8 Answers and calculation checks

**Checkpoint 1.** The noise that we would subtract is a new one, and has nothing to do with the noise that was added. Subtracting it only increases the variance. The probability of the previous point contains the distribution of the data at the previous step, and this is the information that is missing.

**Checkpoint 2.** The loss is $\mathcal B_\theta-G$ with $G\geq0$, and it decreases if $G$ increases, if $G$ does not change, or if $G$ decreases by less than one unit. If $G$ decreases by more than one unit the loss increases. For instance, if $(\mathcal B_\theta,G)$ goes from $(5,3)$ to $(4,1)$ the bound improves and the loss goes from $2$ to $3$. Since the direct process is fixed, what changes $G$ is how well the reverse process of the model describes the direct paths.

**Checkpoint 3.** In the score the derivative is with respect to the point $\bm x$ where we calculate the density, with the level of noise and the distribution fixed. During training it is with respect to the parameters $\theta$, with the example and the noise fixed. After training, the output of the network approximates the first derivative, and no derivative has to be calculated.

**Checkpoint 4.** In equilibrium there is no difference between the two directions of time, and the statistical properties of a movie shown backwards are the same. With infinitely small steps the errors of the prior and of the score remain.

**Exercise [[nn-llm-chapter-9-diffusion#ex-9-1|9.1]].** If the formula is valid for $k-1$, the mean at step $k$ is $\sqrt{\alpha_k}\sqrt{\bar\alpha_{k-1}}\,\bm x_0$ and the variance is $\alpha_k(1-\bar\alpha_{k-1})+b_k=1-\bar\alpha_k$. With $\alpha_k=0.9$ the condition is $0.9^{k/2}<0.1$, that is, $k>2\log(0.1)/\log(0.9)\simeq43.7$, and $44$ steps are enough.

**Exercise [[nn-llm-chapter-9-diffusion#ex-9-2|9.2]].** $\widetilde b_2=0.36^2/0.5904\simeq0.2195$, and the two coefficients are equal, $0.8\times0.36/0.5904\simeq0.4878$. The variance of $q(x_1\mid x_0)$ is $0.36$. When we also know $x_2$ there is a second spring attached to the particle, and it fluctuates less.

**Exercise [[nn-llm-chapter-9-diffusion#ex-9-3|9.3]].** The product of $Y-\mathbb E[Y\mid X]$ and $\mathbb E[Y\mid X]-f(X)$ has zero mean for each value of $X$, because the second factor is fixed and the first has zero mean. Equation [[nn-llm-chapter-9-diffusion#eq-9-23|(9.23)]] follows from [[nn-llm-chapter-9-diffusion#eq-9-20|(9.20)]] with the force of the spring. The mean does not determine the distribution, and in the example of the two groups it can be zero, where there are almost no data.

**Exercise [[nn-llm-chapter-9-diffusion#ex-9-4|9.4]].** The condition $m_k^2=v_k$ is $4\bar\alpha_k=1-\frac34\bar\alpha_k$, and $\bar\alpha_k=4/19\simeq0.21$. The form of the potential of a single variable changes, and there is no limit of a large system, so that it is a bifurcation and not a phase transition.

**Exercise [[nn-llm-chapter-9-diffusion#ex-9-5|9.5]].** The weights of the two examples are proportional to $\mathrm{e}^{\pm\beta_k\bm\xi\cdot\bm u}$, and the estimate of the original is $\bm u\tanh(\beta_k\bm\xi\cdot\bm u)$. By equation [[nn-llm-chapter-9-diffusion#eq-9-23|(9.23)]] the force vanishes when the estimate is equal to $\bm\xi$, which gives $a=\tanh(\beta_ka)$, the equation of [[nn-llm-chapter-2-memory-and-attention#eq-2-15|(2.15)]]. The center becomes unstable at $\beta_k=1$, that is, $\bar\alpha_k=1/2$, when the signal and the noise are equal.

**Exercise [[nn-llm-chapter-9-diffusion#ex-9-6|9.6]].** We have $m_t=2\mathrm{e}^{-t}$ and $v_t=1$, the relative entropy is $2\mathrm{e}^{-2t}$, and its derivative is $-4\mathrm{e}^{-2t}$. This is a property of the distribution, which changes in a regular way. Each trajectory fluctuates, and can go away from the origin for some time.

**Exercise [[nn-llm-chapter-9-diffusion#ex-9-7|9.7]].** Now $\mathbb E[\mathrm{e}^{-W}]=1-p+\frac p3=1-\frac{2p}3$, which is equal to $Z_1/Z_0=\frac23$ only for $p=\frac12$. The mean work is $p\log3$, and it is smaller than $\Delta F=\log\frac32$ for $p<\log(3/2)/\log3\simeq0.37$. There is no contradiction with the second law, because for $p\neq\frac12$ the system does not start in equilibrium with the bath, and to prepare this initial state we would also need work.

[[nn-llm-chapter-8-spins-and-free-energy|← Chapter 8]] · [[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-references|References →]]
