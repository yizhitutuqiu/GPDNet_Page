# GPDNet · AAAI 2027

**Bidirectional Joint-Muscle Alignment via Discrete Global Priors and Prior-Guided Residualization**

Tengwei Li, Pengfei Ren, Chu Tang and Zhou Xue

[Implementation and benchmarks](https://github.com/yizhitutuqiu/GPDNet) · [BibTeX](assets/gpdnet.bib)

![GPDNet high kick visualization](assets/preview.jpg)

## Website

Open `index.html` in a recent browser. HTML, CSS, JavaScript, diagrams, pre-rendered sequences, fonts and icons are self-contained. There is no server, build step, tracking or inference service. For GitHub Pages, use **Settings → Pages → Deploy from a branch** and select the root of the published branch.

## What the demos show

- **Opening filmstrip:** recordings from [Muscles in Action](https://github.com/mchiquier/musclesinaction), not GPDNet estimates. High kick (Subject7/HighKick/107), squat (Subject5/Squat/103), jumping jack (Subject0/JumpingJack/342), front punch (Subject0/FrontPunch/713). Each WebP atlas contains 30 frames rendered offline with Three.js. The viewer shows multiple time offsets from one clip. Body colors use soft region masks and relative channel intensity within the clip; they are not a calibrated anatomical map. The background waveform is illustrative.
- **Paired predictions:** five selected 30-frame MIA windows from the strict Subject0 holdout. Recorded targets, ConvTrans and ConvTrans + GPDNet share the same frames. Each predictor receives the observed modality, not the output from the other direction. The channel with the largest recorded variation opens first. The playback speed is for visualization.
- **Scoring:** `assets/clips.js` stores display coordinates and clip scores. Scores were computed on the original predictions before projection and plot quantization. Pose MPJPE here uses both skeletons relative to the mid-hip; the strict table retains the predicted root offset. Raw EMG RMSE covers all frames and channels. These examples are not a test-set summary.
- **Results:** `assets/comparisons.js` aggregates [408 paired fold records](https://github.com/yizhitutuqiu/GPDNet/blob/main/gpdnet/benchmarks/reference.csv) for MIA and [Gait120](https://doi.org/10.6084/m9.figshare.27677016.v1). Its 60 pairs match the 120 rounded values of Table 1. Within each dataset the rows are grouped by target (motion then EMG), then ConvTrans, BiLSTM and FConv. Columns: ID, shared person, shared exercise, strict person, strict exercise. Each entry is [backbone, backbone + GPDNet]. Relative error reductions are calculated before rounding.

The site does not distribute source recordings, body meshes, trained weights or experiment logs. The two architecture figures come from the paper. See the respective upstream projects for dataset terms. Local assets include [Inter](assets/LICENSE-inter.txt), [Manrope](assets/LICENSE-manrope.txt) and [Lucide](assets/LICENSE-lucide.txt).
