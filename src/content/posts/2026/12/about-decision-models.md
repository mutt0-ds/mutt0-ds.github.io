---
title: "So, about Jev and decision models..."
date: 2026-12-11
github_link: "https://github.com/mutt0-ds/mutt0-ds.github.io"
description: ""
image: /images/decision_models/cover.webp
draft: false
author: "Davide Muttoni"
tags:
  - ai
  - machine-learning
  - llm
  - jev
  - classifier
---
Couldn't we end this year of hype without mentioning the trend of the moment? Jev, and all its copycats: **decision models**, which have been released in the past months.

I took my time to try Jev before writing an overview and, as usual, here is my honest take: **it's mostly hype, but there is a lot of good for some specific tasks**.

## What is Jev?

[Jev](https://simonwillison.net/2026/Sep/21/jev/) is a decision model released by TypeSafe AI in September, simplified and hyper-tuned to do 1 thing well: **classify** (mostly). 
It doesn't write replies, code, or explanations. You define the possible answers, and the model stays within those boundaries:

| Primitive | Question | Example answer space | Example output |
|---|---|---|---|
| Choice | Which team should handle this ticket? | billing, technical, or account | `choice: "billing"` |
| Score | How frustrated is this customer? | 0 = calm, 1 = frustrated, 2 = very frustrated | `score: 1.4` |
| Noul | Does this message request a refund? | True or false | `noul: 0.95` |
| Box | Where is the damage on this car? | Four edges, each a fraction of the image's width or height, from 0 to 1 | `box: {top: 0.41, bottom: 0.68, left: 0.22, right: 0.57}` |

That makes it simpler and faster, and it never answers with something outside your boundaries. 👏
And since a lot of jobs, especially automations working at large scale, need to move fast, this has helped a lot. Instead of a big prompt asking an LLM to classify a transaction with a set of possible choices, you can plug in Jev and make it much cheaper.

By how much? Amazon replaced Sonnet with a decision model to label internal tickets and [said it cost 98% less](https://strandsagents.com/blog/amazon-saves-millions-replacing-sonnet-with-strands-decider/)!

![Accuracy vs cost of Jev, OpenAI, Anthropic and open models on four workflows](/images/decision_models/jev-accuracy-vs-cost.webp)

_Accuracy vs cost on four workflows: Jev sits far to the left. Credits: [TypeSafe](https://typesafe.ai/blog/introducing-system-one-models-and-jev)_

[The Jev demo is impressive](https://typesafe.ai/blog/introducing-system-one-models-and-jev): the model is so fast that it can play [live video games](https://www.youtube.com/watch?v=jOdkVNsVW8M). Then the world went into full crazy mode: everyone scrambled to slap some Jev around, and competitors immediately published their own versions ([Gemini Decision 1](https://www.marktechpost.com/2026/11/11/google-gemini-decisions-api-gemini-decision-1/), [OpenAI Decisions API](https://dev.to/ahmad_dogar_7d098f5e48f72/jev-vs-openai-decisions-vs-gemini-decision-1-three-decision-apis-one-adapter-565k), etc.), before discovering a very important thing...

<div class="embed"><iframe src="https://www.youtube.com/embed/jOdkVNsVW8M" title="Jev playing Doom" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>

_Fun fact: the Doom bot doesn't look at the screen, it receives the game state as structured text, and TypeSafe itself admits that a classic, non-AI Doom bot plays better_

## We already have classifiers

First: we already have [classifiers](https://en.wikipedia.org/wiki/Statistical_classification). For DECADES. Logistic regression, Naive Bayes for spam filters, fine-tuned BERT... You give a classic model a lot of examples, it learns the pattern, and then it labels new inputs.
So most of the tasks you would use a decision model for are already solved, and those models are faster and cheaper than an LLM. Some researchers already [compared a classic baseline](https://arxiv.org/pdf/2610.32955) with decision models and an LLM.

![A classic classifier separating two classes with a line](/images/decision_models/classifier.webp)

_A classic classifier: find the line that separates the two classes. Credits: [ZackWeinberg](https://commons.wikimedia.org/wiki/File:Svm_separating_hyperplanes_(SVG).svg)_

Second: you can do the same with a normal LLM. 
With [structured output](https://developers.openai.com/api/docs/guides/structured-outputs), you restrict the answer to a list of labels. Some APIs even return the probability of each token, so you get a confidence score too. Sure, it's the expensive option I mentioned above, but it's a model you already have in your stack, and for low volumes the difference is small. There is even [a paper](https://arxiv.org/html/2610.02076v2) arguing that regular LLMs already work as decision models, without changing anything in their architecture.

Third: for some of the tasks below, there is also [semantic search](https://en.wikipedia.org/wiki/Semantic_search) (like Elasticsearch).
You turn your labels and your inputs into embeddings, and the closest label wins. No training and no LLM call.

So this is not a new thing! Just an upgrade with modern technologies.

## Where decision models are useful

I am oversimplifying, of course. Decision models behave better when there is ambiguity, and you can skip the training phase (it usually requires a lot of data and resources), so it's an important improvement over classic classifiers.

And ambiguity is everywhere. Here is where a decision model can really help:

1. **Judges** -> for evals, a cheap and fast model helps (I wrote about LLM judges in [my post about evals](https://mutto.fyi/posts/2026/01/evals-help-build-reliable-ai/), and someone already [tested decision models as judges](https://arxiv.org/pdf/2611.22949)). This is the best tradeoff I've seen: it's the definition of a classifier, but one that needs to interpret ambiguity.
2. **Intent classifiers/routers** -> excellent to immediately switch to a cheaper model or a different prompt before a chat.
3. **Messy tagging**. This is where the technology will have an impact at large scale. I remember working on a project where we had to tag news articles from thousands of sources into specific categories. This was incredibly hard (and slow), and Jev can improve the accuracy by a large margin compared to the classifiers we used back then. Not always, though: one study found Jev [much cheaper but less accurate](https://arxiv.org/pdf/2610.08829) than the best LLM.
4. **Search engines**. Sure, semantic search finds similar things, but a decision model can understand what the user is asking. You can make a super smart search engine like Airbnb does with its [AI Search mode](https://www.airbnb.com/help/article/4280): you can type a long query like "beachfront property in Mallorca with a pool", and the model can understand what you want instead of matching keywords.

## So, would I use Jev in production today?

Yes, for some classifying flows. And evals. 
For the rest, follow the rule: **use the right tool for each task**. And if you need a blind classifier, you can save even more money by training one yourself and calling it a day.