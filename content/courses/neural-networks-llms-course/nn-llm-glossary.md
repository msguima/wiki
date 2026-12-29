---
title: "Neural networks and language models — Glossary"
type: glossary
course: nn-llm-syllabus
modified: 2026-12-29
---

# Glossary

A page for looking up the words of machine learning that the notes use. Each term is defined in the notes where a calculation first needs it, and the last column gives that place. The notation is in the [[nn-llm-preface|preface]].

| Term | Meaning in the course | Where |
|---|---|---|
| Token; vocabulary | A unit of text, such as a letter, a word or a part of a word; the finite set of tokens that a model knows. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-1\|1.1]], [[nn-llm-chapter-1-prediction-and-loss#sec-1-8-1\|1.8.1]] |
| Context | The tokens already read, from which the next one is predicted. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-1\|1.1]] |
| Score; logit | A real number given to each possible token before the probabilities are calculated. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-1\|1.1]] |
| Softmax | The rule that turns scores into probabilities, proportional to the exponential of each score. It is the Gibbs distribution with the scores in place of minus the energies. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-4\|1.4]] |
| Likelihood; loss | The probability that a model gives to the observed data; its negative logarithm, divided by the number of observations, which training makes small. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-2\|1.2]] |
| Cross-entropy; relative entropy | The expected loss of a model on the data of a source; the part of it that training can reduce. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-3\|1.3]] |
| Generalization | How well a model predicts data that it did not see during training. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-3\|1.3]] |
| Gradient descent; learning rate | Changing the parameters a little against the derivative of the loss; the number that sets the size of the step. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-2-1\|1.2.1]] |
| Decoding temperature | A positive number that divides the scores when a text is generated. It changes the probabilities without changing the parameters. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-4-2\|1.4.2]] |
| Perplexity | The exponential of the loss: the number of equally probable tokens that would give the same loss. | [[nn-llm-chapter-1-prediction-and-loss#sec-1-5\|1.5]] |
| Neuron; weight; bias; activation | A unit that responds to a field linear in its inputs: the coefficients of the inputs, the field without inputs, and the function that gives the response. | [[nn-llm-chapter-2-memory-and-attention#sec-2-1\|2.1]] |
| Hidden layer; backpropagation | Neurons whose outputs are intermediate results; the chain rule applied from the output back to the inputs. | [[nn-llm-chapter-2-memory-and-attention#sec-2-1-1\|2.1.1]], [[nn-llm-chapter-5-training-and-generation#sec-5-1\|5.1]] |
| Query; key; value | In a memory, the vector that asks, the vectors with which it is compared, and the vectors that are averaged with the weights that the comparison gives. | [[nn-llm-chapter-2-memory-and-attention#sec-2-5\|2.5]] |
| Embedding | The vector that a model assigns to each token. | [[nn-llm-chapter-3-transformer-block#sec-3-1\|3.1]] |
| Attention head; causal mask | One comparison of queries and keys followed by an average of values; the rule that lets a position consult only itself and the positions before it. | [[nn-llm-chapter-3-transformer-block#sec-3-2-1\|3.2.1]], [[nn-llm-chapter-3-transformer-block#sec-3-5\|3.5]] |
| RoPE | Relative position by rotations: the query and the key are rotated by angles proportional to their positions. | [[nn-llm-chapter-3-transformer-block#sec-3-3\|3.3]] |
| Residual sum; normalization | Adding the result of a layer to the vector that entered it; dividing each vector by the square root of the mean of its squares (RMSNorm), or also subtracting its mean (LayerNorm). | [[nn-llm-chapter-3-transformer-block#sec-3-7\|3.7]] |
| Decoder | A model that predicts each token from the ones before it, and generates a text by adding the chosen token to the context. | [[nn-llm-chapter-3-transformer-block#sec-3-7-1\|3.7.1]] |
| Feed-forward layer; SwiGLU | A layer that acts on each position separately and works as a memory of keys and values kept in the weights; its version with a gate. | [[nn-llm-chapter-4-weights-and-circuits#sec-4-1\|4.1]] |
| Superposition | Storing more properties than the dimension of the vectors, in directions that are almost orthogonal. | [[nn-llm-chapter-4-weights-and-circuits#sec-4-2\|4.2]] |
| Induction head | A head of a second layer that finds the earlier occurrence of the current token and copies the token that followed it. | [[nn-llm-chapter-4-weights-and-circuits#sec-4-4\|4.4]] |
| Mini-batch; AdamW | A few examples chosen at random to estimate the gradient; an update with a learning rate for each parameter and a decay of the weights. | [[nn-llm-chapter-5-training-and-generation#sec-5-2\|5.2]] |
| Attention sink | A position, usually the first, that receives much of the weight of many heads. | [[nn-llm-chapter-5-training-and-generation#sec-5-4\|5.4]] |
| KV cache | Keeping the keys and the values of the positions already read, so that generating a new token does not recompute them. | [[nn-llm-chapter-5-training-and-generation#sec-5-5\|5.5]] |
| Preference training; DPO | Changing a model so that it gives more probability to the answers that people prefer, with a relative entropy that keeps it close to a reference model; a way of doing this directly from pairs of answers. | [[nn-llm-chapter-5-training-and-generation#sec-5-6\|5.6]] |
| Recurrence | Applying the same update many times to a state of fixed size. | [[nn-llm-chapter-5-training-and-generation#sec-5-7-4\|5.7.4]] |
| Capacity; load | The largest number of random patterns that a network can classify or recover, under a stated criterion; the number of patterns divided by the number of weights or of neurons. | [[nn-llm-chapter-6-capacity-and-replicas#sec-6-2\|6.2]], [[nn-llm-chapter-6-capacity-and-replicas#sec-6-4\|6.4]] |
| Overlap | The scalar product of two configurations divided by their size, between two replicas or between a state and a pattern. | [[nn-llm-chapter-6-capacity-and-replicas#sec-6-3-3\|6.3.3]] |
| Connected four-point function | The part of the four-point function of a random network that the Gaussian approximation misses; it decreases with the width of a layer. | [[nn-llm-chapter-7-wide-networks#sec-7-1-2\|7.1.2]] |
| Neural tangent kernel | The kernel that gives how the function of a network changes during training by gradient descent. | [[nn-llm-chapter-7-wide-networks#sec-7-3\|7.3]] |
| Lazy regime | The regime of very wide networks in which this kernel stays constant during training, and the network learns the data with the functions that its neurons already had at the start. | [[nn-llm-chapter-7-wide-networks#sec-7-3\|7.3]] |
| Interpolation threshold | The number of examples above which a model can no longer pass exactly through all the data. In a linear regression it is the number of parameters. | [[nn-llm-chapter-7-wide-networks#sec-7-4\|7.4]] |
| Variational autoregressive network | A network that writes the spins of a configuration one at a time, and gives a bound for the free energy. | [[nn-llm-chapter-8-spins-and-free-energy#sec-8-2\|8.2]] |
| Score of a diffusion model | The gradient of the logarithm of a probability density, which a diffusion model learns. It should not be confused with the score of a token. | [[nn-llm-chapter-9-diffusion#sec-9-4\|9.4]] |
