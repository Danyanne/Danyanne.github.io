---
build:
  render: never
  list: always
title: "How Neural Networks Encode Physical Symmetries"
date: 2025-07-15
context: "Imperial College London · Summer Project"
period: "Summer 2025"
stack: ["Python", "PyTorch", "scikit-learn", "PCA"]
tags: ["machine-learning", "physics", "interpretability"]
repo: ""
summary: "Analysed internal neural network representations of physical data using PCA and dimensionality reduction, showing inductive biases toward conserving energy and angular momentum."
---

## Overview

During a summer project at **Imperial College London**, I investigated how neural networks interpret physical data and internally encode symmetries and conservation laws.

## Method & Approach

- Trained neural network models on physical dynamical systems and inspected their learned latent representations.
- Applied **PCA** and other dimensionality reduction techniques to probe the geometry of the hidden layers.
- Tested whether learned features align with conserved physical invariants.

## Key Finding

> The analysis showed that neural networks exhibit a measurable bias toward conserving invariant physical quantities, specifically **energy** and **total angular momentum**.
