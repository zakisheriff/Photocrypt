---
title: "Cutting Gradient Work in Half with TensorFlow.js tf.customGrad"
slug: "cutting-gradient-work-in-half-with-customgrad"
date: "2026-12-22"
author: "Photocrypt Team"
tags: ["tensorflow-js", "performance", "gradients", "webgpu"]
url: "https://photocrypt.theatom.lk/blog/cutting-gradient-work-in-half-with-customgrad"
---

# Cutting Gradient Work in Half with TensorFlow.js `tf.customGrad`

When you run Projected Gradient Descent (PGD) in a browser, performance is everything. Each optimization round runs a forward pass through the TAESD encoder and a backward pass (`tf.grad`) to find out which direction to nudge every pixel.

There is a subtle optimization hidden in that backward pass — and it cuts the gradient work roughly in half.

## Training Weights vs. Perturbing Pixels

Normally, automatic differentiation during neural network training computes two sets of gradients for every convolution layer:
1. **The input gradient** (how the loss changes with respect to the input image/activations)
2. **The weight gradient** (how the loss changes with respect to the convolution kernels and biases)

In Photocrypt, **we are not training the encoder**. The TAESD weights are completely frozen. The only tensor we ever differentiate with respect to is the input `noise`.

## Using `tf.customGrad` in `src/engine/encoder.ts`

Instead of letting TensorFlow.js compute unused weight gradients at every convolution layer, `convolution()` wraps `tf.conv2d` in `tf.customGrad`:

```ts
return tf.customGrad((input) => {
  const x = input as tf.Tensor4D;
  const inputShape = x.shape;
  const output = tf.conv2d(x, kernel, stride, 1, "NHWC", 1, "floor");
  return {
    value: bias ? tf.add(output, bias) : output,
    gradFunc: (dy: tf.Tensor) =>
      tf.conv2dTranspose(dy as tf.Tensor4D, kernel, inputShape, stride, 1, "floor"),
  };
}) as Encoder;
```

By providing `gradFunc` explicitly with `tf.conv2dTranspose`, we compute **only** the gradient with respect to the input `x` and skip kernel/bias gradient computation entirely.

## Faster Protection, Cooler Devices

Skipping half the backward-pass math means faster protection rounds on WebGPU and WebGL, less GPU memory pressure, and smoother progress updates on laptops and phones.
