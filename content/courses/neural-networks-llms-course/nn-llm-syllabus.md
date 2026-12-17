---
title: "Statistical Physics and Field Theory of Neural Networks and Language Models"
type: course
instructor: Marcelo S. Guimarães
institution: UERJ — Departamento de Física Teórica
duration: one semester, 2027.1, in three parts of 30 class hours
audience: M.Sc. and Ph.D. students; open to undergraduates close to the end of their degree
prerequisites: Statistical Mechanics; Mathematical Methods of Physics
language: lectures in Portuguese; written material in English
aliases:
  - courses/neural-networks-llms-course/nn-llm-week-map
  - courses/neural-networks-llms-course/nn-llm-resources
  - courses/neural-networks-llms-course/notes/week-15-seminars-and-projects
modified: 2026-12-17
---

# Statistical Physics and Field Theory of Neural Networks and Language Models

*Written by AI assistants under the scientific and pedagogical supervision of Marcelo S. Guimarães; see [[ai-authorship]] for the division of labour and the models involved.*

A graduate course at UERJ planned for the first semester of 2027. These pages are its lecture notes, one page for each chapter. They come from the same source as the [PDF of the notes](https://msguima.github.io/cursos/redes-neurais-llms/notas/neural-networks-language-models-2027.pdf) and have the same numbers, so that an equation or an exercise can be found in either. The [page of the course](https://msguima.github.io/cursos/redes-neurais-llms/) has the program in English and in Portuguese, and the [browser demonstrations](https://msguima.github.io/redes-neurais-llms/) show some of the examples of Chapters 1, 2 and 5.

## Two questions

The course has two questions. How does a language model use what it has already read to predict the next word? And what can we learn about a physical system when we try to describe it with one of these models?

For the first question we take the model apart, with examples that are small enough to be calculated by hand. In the first class we follow a prediction, from the text to the probabilities of the next letter, and ask how the numbers that it uses could be found from a text. This leads to maximum likelihood, to the Gibbs distribution and to the transfer matrix. Attention appears as a step that decreases an energy when the memories are fixed, and with it we build a complete block of the Transformer. Then we study what the network keeps in its weights, how it learns, and how many patterns fit in its memory.

For the second question we use a system that every student of physics knows, a ring of four Ising spins. In the open chain without a field, it is enough to know the third spin to predict the fourth. But in the ring we also need the first. We return to this example whenever the network becomes more complete, and at the end of the course we build an attention head that writes the four spins with the exact probabilities.

The two questions meet in field theory. A network with random parameters is a random field, and its connected four-point function tells us which number has to be large for the field to be free.

We assume that the reader knows statistical mechanics, calculus and linear algebra, and is perhaps seeing a neural network for the first time. No activity of the course needs programming.

## The notes

[[nn-llm-preface|Preface and conventions]]: how to study the chapters, the notation, and how the notes are being written.

**Part 1. From language to the Transformer**

1. [[nn-llm-chapter-1-prediction-and-loss|First prediction, loss and correlations]]
2. [[nn-llm-chapter-2-memory-and-attention|Learning, memory and the attention rule]]
3. [[nn-llm-chapter-3-transformer-block|The Transformer block: representations, attention and normalization]]

**Part 2. What a network keeps and how it learns**

4. [[nn-llm-chapter-4-weights-and-circuits|Memory in the weights and computation in context]]
5. [[nn-llm-chapter-5-training-and-generation|Training, generation and preferences]]
6. [[nn-llm-chapter-6-capacity-and-replicas|Capacity, replicas and associative retrieval]]

**Part 3. Field theory of networks and problems of physics**

7. [[nn-llm-chapter-7-wide-networks|Wide networks: Gaussian limits, learning and generalization]]
8. [[nn-llm-chapter-8-spins-and-free-energy|Inverse inference, variational free energy and collective observables]]
9. [[nn-llm-chapter-9-diffusion|Diffusion and nonequilibrium thermodynamics]]

[[nn-llm-references|References]] · [[nn-llm-glossary|Glossary]]

Each chapter begins with a note that separates three levels: what is done at the board, further reading, and questions for the seminars. The worked examples and the board calculations show each idea in a system with a few numbers, and the checkpoints and exercises have their answers at the end of the chapter. Boxes with the title *Status* say how much we can trust a result.

## The meetings

The semester has 33 meetings of 100 minutes, two a week: 24 lectures, 7 meetings for problem sets and discussion, and 2 for seminars. In the lectures we do the main derivations at the board. In the discussion meetings the students go to the board, solve exercises of the notes and discuss the hypotheses behind each result. At the end of the semester each group presents a project, which can start from an article or from a calculation of their own. The rules of the evaluation are presented in the first class.

| # | Meeting | Subject | Notes |
|---|---|---|---|
| 1 | Lecture 1 | A complete prediction | [[nn-llm-chapter-1-prediction-and-loss#sec-1-1\|1.1]], [[nn-llm-chapter-1-prediction-and-loss#sec-1-2\|1.2]] |
| 2 | Lecture 2 | What does the past tell us? | [[nn-llm-chapter-1-prediction-and-loss#sec-1-3\|1.3]], [[nn-llm-chapter-1-prediction-and-loss#sec-1-4\|1.4]], [[nn-llm-chapter-1-prediction-and-loss#sec-1-6\|1.6]] |
| 3 | Discussion 1 | The open chain and the ring | [[nn-llm-chapter-1-prediction-and-loss#sec-1-9\|1.9]] |
| 4 | Lecture 3 | Learning and recalling | [[nn-llm-chapter-2-memory-and-attention#sec-2-1\|2.1]], [[nn-llm-chapter-2-memory-and-attention#sec-2-2\|2.2]] |
| 5 | Lecture 4 | From memory to attention | [[nn-llm-chapter-2-memory-and-attention#sec-2-3\|2.3]] to [[nn-llm-chapter-2-memory-and-attention#sec-2-5\|2.5]] |
| 6 | Discussion 2 | When does attention come from an energy? | [[nn-llm-chapter-2-memory-and-attention#sec-2-6\|2.6]] |
| 7 | Lecture 5 | From labels to vectors | [[nn-llm-chapter-3-transformer-block#sec-3-1\|3.1]], [[nn-llm-chapter-3-transformer-block#sec-3-2\|3.2]] |
| 8 | Lecture 6 | From the context to the prediction | [[nn-llm-chapter-3-transformer-block#sec-3-3\|3.3]], [[nn-llm-chapter-3-transformer-block#sec-3-4\|3.4]] |
| 9 | Lecture 7 | Where to look and what to write | [[nn-llm-chapter-3-transformer-block#sec-3-5\|3.5]], [[nn-llm-chapter-3-transformer-block#sec-3-6\|3.6]] |
| 10 | Lecture 8 | What does the next layer receive? | [[nn-llm-chapter-3-transformer-block#sec-3-7\|3.7]] |
| 11 | Discussion 3 | A decoder by hand | [[nn-llm-chapter-3-transformer-block#sec-3-9\|3.9]] |
| 12 | Lecture 9 | What stays in the weights? | [[nn-llm-chapter-4-weights-and-circuits#sec-4-1\|4.1]] to [[nn-llm-chapter-4-weights-and-circuits#sec-4-3\|4.3]] |
| 13 | Lecture 10 | How do the layers cooperate? | [[nn-llm-chapter-4-weights-and-circuits#sec-4-4\|4.4]] |
| 14 | Lecture 11 | How does the error reach the weights? | [[nn-llm-chapter-5-training-and-generation#sec-5-1\|5.1]] |
| 15 | Lecture 12 | One step of training | [[nn-llm-chapter-5-training-and-generation#sec-5-2\|5.2]] |
| 16 | Lecture 13 | How is a text generated? | [[nn-llm-chapter-5-training-and-generation#sec-5-3\|5.3]] to [[nn-llm-chapter-5-training-and-generation#sec-5-5\|5.5]] |
| 17 | Lecture 14 | How are preferences included? | [[nn-llm-chapter-5-training-and-generation#sec-5-6\|5.6]] |
| 18 | Discussion 4 | From the circuit to the training; groups for the final projects | [[nn-llm-chapter-4-weights-and-circuits#sec-4-6\|4.6]], [[nn-llm-chapter-5-training-and-generation#sec-5-8\|5.8]] |
| 19 | Lecture 15 | How many constraints fit in the weights? | [[nn-llm-chapter-6-capacity-and-replicas#sec-6-1\|6.1]] to [[nn-llm-chapter-6-capacity-and-replicas#sec-6-3\|6.3]] |
| 20 | Lecture 16 | How does the margin change the capacity? | [[nn-llm-chapter-6-capacity-and-replicas#sec-6-3\|6.3]] |
| 21 | Lecture 17 | Which patterns survive the interference? | [[nn-llm-chapter-6-capacity-and-replicas#sec-6-4\|6.4]] |
| 22 | Lecture 18 | What does it mean to recover a pattern? | [[nn-llm-chapter-6-capacity-and-replicas#sec-6-5\|6.5]], [[nn-llm-chapter-6-capacity-and-replicas#sec-6-6\|6.6]] |
| 23 | Discussion 5 | Two thresholds | [[nn-llm-chapter-6-capacity-and-replicas#sec-6-7\|6.7]] |
| 24 | Lecture 19 | When is the network Gaussian? | [[nn-llm-chapter-7-wide-networks#sec-7-1\|7.1]] |
| 25 | Lecture 20 | What is the large *N* of attention? | [[nn-llm-chapter-7-wide-networks#sec-7-2\|7.2]] |
| 26 | Lecture 21 | How does the learned function evolve? | [[nn-llm-chapter-7-wide-networks#sec-7-3\|7.3]] |
| 27 | Lecture 22 | Why can the error grow near interpolation? | [[nn-llm-chapter-7-wide-networks#sec-7-4\|7.4]] |
| 28 | Discussion 6 | Fluctuations and noise | [[nn-llm-chapter-7-wide-networks#sec-7-5\|7.5]] |
| 29 | Lecture 23 | From the data to the couplings | [[nn-llm-chapter-8-spins-and-free-energy#sec-8-1\|8.1]] |
| 30 | Lecture 24 | From the Hamiltonian to the distribution | [[nn-llm-chapter-8-spins-and-free-energy#sec-8-2\|8.2]], [[nn-llm-chapter-8-spins-and-free-energy#sec-8-3\|8.3]] |
| 31 | Discussion 7 | A head that writes the ring | [[nn-llm-chapter-8-spins-and-free-energy#sec-8-3-2\|8.3.2]] |
| 32–33 | Seminars | Final projects | [[nn-llm-chapter-8-spins-and-free-energy#sec-8-4\|8.4]] to [[nn-llm-chapter-8-spins-and-free-energy#sec-8-7\|8.7]], [[nn-llm-chapter-9-diffusion\|9]] |

## Relation to the other courses

The [[courses/generalized-symmetries-course/syllabus|course on generalized symmetries]] also begins with a transfer matrix, for a chain of rotors, where this one begins with a chain of two letters. Relative entropy appears in Chapter 1 as the part of the loss that training can reduce, and in the [[courses/2026-algebraic-qft-course/syllabus|course on algebraic quantum field theory]] as the [[araki-uhlmann-relative-entropy|Araki–Uhlmann relative entropy]] of two states on an algebra of observables. It is the same quantity in a classical and in an algebraic setting.
