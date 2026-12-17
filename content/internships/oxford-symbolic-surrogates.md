---
build:
  render: never
  list: always
title: "Symbolic Surrogates for Iterative Numerical Solvers"
date: 2025-09-15
company: "University of Oxford, Denys Wilkinson Laboratory"
role: "Paid Research Intern (Invited)"
period: "Aug 2025 – Sept 2025"
location: "Oxford, UK"
stack: ["Python", "Symbolic Regression", "SciPy", "JAX"]
tags: ["symbolic-regression", "scientific-ml", "oxford"]
summary: "Replaced iterative numerical solvers with physically constrained symbolic surrogates for near-instantaneous function approximation."
---

## Context & Problem

Iterative numerical solvers in physics can become a major computational bottleneck when evaluated repeatedly across large parameter spaces. During an invited research internship at the **Denys Wilkinson Laboratory, University of Oxford**, I explored replacing expensive numerical solvers with fast, interpretable **symbolic surrogates**.

{{< manim "symbolic-fit" "Symbolic surrogate f̂(x) converging to numerical solver samples" >}}

## What I Built

- **Near-instantaneous approximation:** Replaced iterative numerical solvers with compact symbolic expressions, substantially reducing computational overhead.
- **Automated physical constraints:** Implemented custom algorithms to enforce specific limiting behaviours and asymptotic consistency directly within discovered symbolic expressions.
- **Rigorous error analysis:** Evaluated surrogate precision across diverse parameter regimes to map method boundaries and define clear operational constraints.
- **Symposium presentation:** Presented findings at the Oxford intern symposium in front of senior members of the department.
