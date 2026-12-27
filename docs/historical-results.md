# Historical model results

> **Evidence type: archived validation metrics, not new training or independent benchmarking.** All metrics below come from the public historical contribution commit [1a33fdd](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/README.md). No datasets, camera footage, checkpoints, inference or retraining were used to prepare this report.

The original team project combined train detection, rail segmentation, tracking and replay. The logged validation metrics demonstrate historical model experiments. The independent synthetic replay showcases software integration, not live inference. These are separate kinds of evidence.

![Historical validation curves](assets/validation-curves.svg)

## Final recorded epoch

| Run | Metric target | Epochs | Precision | Recall | mAP50 | mAP50–95 |
|---|---|---:|---:|---:|---:|---:|
| [`detect/train`](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/runs/detect/train/results.csv) | Train boxes | 80 | 36.54% | 50.00% | 56.70% | 45.02% |
| [`detect/train5`](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/runs/detect/train5/results.csv) | Train boxes | 60 | 92.19% | 78.95% | 89.90% | 70.07% |
| [`segment/train`](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/runs/segment/train/results.csv) | Rail masks (six classes) | 80 | 40.58% | 36.67% | 41.62% | 29.01% |
| [`segment/train2`](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/runs/segment/train2/results.csv) | Rail masks (one class) | 60 | 51.66% | 38.46% | 37.21% | 19.31% |

## Peak strict-mAP epoch (same-row values)

| Run | Epoch | Precision | Recall | mAP50 | mAP50–95 |
|---|---:|---:|---:|---:|---:|
| `detect/train` | 70 | 39.65% | 50.00% | 62.15% | 52.15% |
| `detect/train5` | 60 | 92.19% | 78.95% | 89.90% | 70.07% |
| `segment/train` | 43 | 55.86% | 23.33% | 58.87% | 30.84% |
| `segment/train2` | 60 | 51.66% | 38.46% | 37.21% | 19.31% |

The maximum mAP50–95 row is selected retrospectively within each validation history, not an estimate on an independent test set. mAP50 uses IoU threshold 0.50; mAP50–95 averages across thresholds 0.50 to 0.95. Detection reports box metrics (B); segmentation reports mask metrics (M), not mean IoU.

## Experiment context

| Run | Model | Epochs | Batch | Image size | Labels | Split |
|---|---|---:|---:|---:|---|---|
| [`detect/train`](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/runs/detect/train/args.yaml) | yolo11s.pt | 80 | 16 | 640 | 1 train | val |
| [`detect/train5`](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/runs/detect/train5/args.yaml) | yolo11s.pt | 60 | 8 | 640 | 1 train | val |
| [`segment/train`](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/runs/segment/train/args.yaml) | yolo11s-seg.pt | 80 | 8 | 640 | 6 rail classes | val |
| [`segment/train2`](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/runs/segment/train2/args.yaml) | yolo11s-seg.pt | 60 | 8 | 640 | 1 rail class | val |

All four configurations record CPU, seed 0, pretrained models and validation enabled. See [detection config](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/2_configs/yolo/data_trains.yaml), [six-class rail config](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/2_configs/yolo/data_rails.yaml), and [one-class rail config](https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/2_configs/yolo/data_rails_1class.yaml). Exact historical dataset versions and independence of validation images are not established by these logs. The segmentation label schemas differ, so differences are not a controlled comparison. The detection histories likewise cannot establish causality without verifying identical data and settings.

## Interpretation and limitations

- **Train detection:** `detect/train5` reached 89.90% validation mAP50 and 70.07% validation mAP50–95 at epoch 60. This is substantive historical model evidence, not test-set performance.
- **Rail segmentation:** the six-class run ended at 29.01% validation mask mAP50–95, and the single-class run at 19.31%. Segmentation remains a meaningful limitation. The different label schemas prevent a direct comparison.
- Tracking ID consistency, OCR accuracy, occupancy/dwell correctness on independent observations, real-video inference throughput and operational safety were not independently measured here. Do not use these figures to claim industrial validation.

## Traceability

[validation-metrics.csv](assets/validation-metrics.csv) contains the exact recorded metric points extracted from the four public CSV logs. It excludes source imagery, camera identifiers, weights and private code. The figures include all four available complete traces rather than selecting only the strongest. Source files are pinned by commit and Git blob SHA:

| Run | results.csv SHA | args.yaml SHA |
|---|---|---|
| `detect/train` | `3e2c5ee555c5fc7801f2d40811a1fff846f868fa` | `2035fd48e644577d253c6faa1ee4339043d56d72` |
| `detect/train5` | `d0c2e37c518412dc69218fe2013191f3043d33e6` | `51b69db0142e484d367cc906b6d09d67d624c7b5` |
| `segment/train` | `05c2ee52fb64d104060d4969ac107d1040bcf3c5` | `cd7529fb9896bcda2a1d1639514b586fd707be32` |
| `segment/train2` | `b6e8429e1e24d5ad4f6109cc434e22343b88d0dd` | `11a4f350a23f662bcd1af48f159c096550ae254d` |

The linked public commit records my contribution within the collaborative project, not sole authorship of the entire team project. The replay application is an independent reconstruction of the supervision concept. No private team assets are included.
