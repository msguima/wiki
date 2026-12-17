---
title: "Preface and conventions"
type: course-note
course: nn-llm-syllabus
aliases:
  - courses/neural-networks-llms-course/nn-llm-conventions
modified: 2026-12-17
---

[[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-1-prediction-and-loss|Chapter 1 →]]

These notes were prepared for a graduate course at UERJ on the statistical physics and field theory of neural networks and language models. We assume that the reader knows statistical mechanics, calculus and linear algebra, and is perhaps seeing a neural network for the first time. The lectures are given at the board, and between them there are meetings in which the students solve problems and discuss the results. The last meetings are for seminars. Programming is not necessary in any of the activities.

The course has two questions. How does a language model use what it has already read to predict the next word? And what can we learn about a physical system when we try to describe it with one of these models? For the first question we take the model apart, with examples that are small enough to be calculated by hand. For the second we use a system that every student of physics knows, a ring of four Ising spins. The ring appears for the first time in the second class, and we return to it whenever the network becomes more complete.

The notes have three parts, like the course. Part 1 goes from a first prediction to the Transformer. The first class begins with a prediction. We give the numbers of a very small decoder, follow them until the probabilities of the next letter, and ask how these numbers could be found from a text. This leads to maximum likelihood, to the Gibbs distribution and to the transfer matrix, and in the ring we find a prediction that depends on the letter that is farthest away. In Chapter 2 we go from a single neuron to the Hopfield model, and from there to attention, which appears as a step that decreases an energy when the memories are fixed. We also calculate when this energy does not exist. In Chapter 3 we build a complete block of the decoder, separate the places where a head looks from what it writes, and use two heads to predict the last spin of the ring.

Part 2 asks what a network keeps and how it learns. In Chapter 4 we ask what is kept in the weights, count the parameters of a published model, and build a circuit that completes a pattern that it sees for the first time in the context. In Chapter 5 the error goes back through the network until it reaches the parameters. We study one step of training and the generation of a text, and ask how a model can be changed to follow the preferences of people, which turns out to be a problem of free energy. Chapter 6 asks how many patterns fit in the weights, with Cover’s count and Gardner’s calculation, and what limits the memory of the Hopfield model.

In Part 3 the network becomes a physical system, and then a tool to study one. In Chapter 7 a network with random parameters is a random field, and its connected four-point function tells us which number has to be large for the field to be free. We then follow the function during training, and find why the error can grow when we have more data. In Chapter 8 a network that predicts a hidden spin finds the couplings from the data, and a network that writes the spins one by one gives a bound for the free energy. With this bound we can say how much is lost by a network that predicts only the last spin of the ring correctly, and we build an attention head that writes the whole ring. The last sections of this chapter and Chapter 9, on diffusion models, are material for the seminars.

An analogy with a physical system is useful when it allows us to calculate something about the model, and it is valid under the hypotheses of the calculation. The energy of Chapter 2, for instance, exists for fixed memories, and it does not give an energy for a complete transformer.

## How to study these chapters

Each chapter begins with a note that separates its content in three levels.

1.  *At the board* are the derivations and the small calculations of the classes. The lists of exercises are based on them.

2.  *Further reading* are longer proofs, variations of the architecture and additional examples.

3.  *Seminars* are questions closer to the research literature, from which the groups can choose the subject of their final work.

The worked examples and the board calculations show each idea in a system with a few numbers, and it is worth repeating them with other numbers. The checkpoints are short questions about what was just calculated. Their answers, and those of the exercises, are at the end of each chapter.

The page of the course, [msguima.github.io/cursos/redes-neurais-llms](https://msguima.github.io/cursos/redes-neurais-llms/), has small demonstrations of some of the examples. They open in any browser and are optional.

## Conventions

A sequence has $T$ tokens, and for this reason the decoding temperature is $\tau$. The letter $\beta$ is always an inverse temperature. In the literature it is also used for the decay rates of AdamW and for the weight of the relative entropy when a model is trained on preferences, and here these quantities are $\rho_1$, $\rho_2$ and $T_{\mathrm{KL}}$, which is in fact a temperature. The distribution of a model with parameters $\theta$ is $p_\theta$, and the distribution that produced the data is $q$. Some letters change their meaning from one chapter to another, and are then defined again. In Chapter 5 a model that answers questions is called a policy and is denoted by $\pi$, while in Chapter 8 $\pi$ is the Gibbs distribution of the spins and $q$ is the number of colors of a Potts spin. In Chapter 6 $q_{ab}$ is the overlap between two replicas, and $\kappa$, which was the decay of the weights in Chapter 5, is the margin of the perceptron. A hat indicates a quantity calculated with a finite set of data. The logarithms are natural, so that information is measured in nats, and we divide by $\log2$ to obtain bits.

The boxes with the title *Status* say how much we can trust a result. It can be an exact identity, a result that is exact for a certain model or in a certain limit, a controlled approximation, a calculation that assumes replica symmetry, or an observation made in trained models.

## How these notes are being written

These notes are being written and revised by Codex, an AI assistant from OpenAI, by Claude, an AI assistant from Anthropic, and by Gemini, an AI assistant from Google, under the scientific and pedagogical supervision of Marcelo Santos Guimarães. Earlier drafts were developed with other AI models. This work includes the explanations, derivations, worked examples, exercises, computational demonstrations and typesetting, as well as checks of selected calculations. The revision records state which model carried out each revision.

Marcelo defines the course’s aims and teaching approach, evaluates the material as it develops, and directs its revision. Writing and scientific review remain ongoing; the attribution does not imply that every argument has already been independently verified.

[[nn-llm-syllabus|Course]] · [PDF](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) · [[nn-llm-chapter-1-prediction-and-loss|Chapter 1 →]]
