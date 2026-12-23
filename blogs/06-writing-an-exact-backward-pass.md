---
title: "Writing an Exact Backward Pass by Hand in TensorFlow.js"
slug: "writing-an-exact-backward-pass"
date: "2026-12-22"
updated: "2026-12-23"
author: "Photocrypt Team"
tags: ["tensorflow-js", "performance", "gradients", "webgpu"]
url: "https://photocrypt.theatom.lk/blog/writing-an-exact-backward-pass"
---

# Writing an Exact Backward Pass by Hand in TensorFlow.js

> **Update, 23 December 2026:** Photocrypt no longer adds noise, because ChatGPT still edited the photos. It now [locks photos with a password, so you can share them privately on any app](https://photocrypt.theatom.lk/how-it-works). This post describes the earlier version.

Each round of Projected Gradient Descent (PGD) runs a forward pass through the TAESD encoder, then a backward pass to find out which direction to nudge every pixel.

TensorFlow.js can work out the backward pass automatically with `tf.grad`. Photocrypt doesn't use it. We wrote the backward pass by hand, for two reasons.

## Reason 1: We Are Not Training the Encoder

During training, automatic differentiation computes two sets of gradients for every convolution layer:
1. **The input gradient** (how the result changes with the input image or activations)
2. **The weight gradient** (how the result changes with the convolution kernels and biases)

The TAESD weights are frozen, so Photocrypt only needs the first. Computing the second would be wasted work.

## Reason 2: The Resize Gradient Has to Match

Photocrypt also optimizes a smaller view of each photo, so gradients must flow back through a resize. The bilinear resize gradient in TensorFlow.js doesn't account for the half-pixel-center option we wanted to use, so the backward pass would not have matched the forward pass.

In `src/engine/shrink.ts`, resizing is a pair of matrix multiplications instead. Running it in reverse means multiplying by the same matrices, transposed, which is exact.

## One Small Interface

Every step is a `Layer` (`src/engine/layer.ts`). It returns its output, plus a `back` function that turns a change in the output into a change in the input:

```ts
export type Layer = (input: tf.Tensor4D) => {
  output: tf.Tensor4D;
  back: (change: tf.Tensor4D) => tf.Tensor4D;
};
```

For a convolution in `src/engine/encoder.ts`, `back` is a single transposed convolution:

```ts
return (input) => {
  const shape = input.shape;
  const output = tf.conv2d(input, kernel, stride, 1, "NHWC", 1, "floor");
  return {
    output: bias ? tf.add(output, bias) : output,
    back: (change) => tf.conv2dTranspose(change, kernel, shape, stride, 1, "floor"),
  };
};
```

`chain` runs layers in order, then calls their `back` functions in reverse.

## Checking the Math

Hand-written gradients are easy to get subtly wrong, so the tests compare them with the original model running in PyTorch. The encoder's output must match, and the two gradients must point the same way with a cosine similarity above `0.999`. A separate test checks that the resize runs exactly in reverse.
