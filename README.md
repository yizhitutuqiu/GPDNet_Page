# GPDNet · AAAI 2027

**Bidirectional Joint-Muscle Alignment via Discrete Global Priors and Prior-Guided Residualization**

Tengwei Li, Pengfei Ren, Chu Tang and Zhou Xue

[Implementation and benchmarks](https://github.com/yizhitutuqiu/GPDNet) · [BibTeX](assets/gpdnet.bib)

![GPDNet high kick visualization](assets/preview.jpg)

Featured comparisons: [FConv · side lunge](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=882&backbone=FConv#comparison) · [BiLSTM · leg circle](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=1040&backbone=BiLSTM#comparison) · [ConvTrans · alternating lunges](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=950&backbone=ConvTrans#comparison) · [BiLSTM · skater step](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=1394&backbone=BiLSTM#comparison).

## Website

Open `index.html` in a recent browser. HTML, CSS, JavaScript, diagrams, pre-rendered sequences, fonts and icons are self-contained. There is no server, build step, tracking or inference service. For GitHub Pages, use **Settings → Pages → Deploy from a branch** and select the root of the published branch.

## What the demos show

- **Opening filmstrip:** recordings from [Muscles in Action](https://github.com/mchiquier/musclesinaction), not GPDNet estimates. High kick (Subject7/HighKick/107), squat (Subject5/Squat/103), jumping jack (Subject0/JumpingJack/342), front punch (Subject0/FrontPunch/713). Each WebP atlas contains 30 frames rendered offline with Three.js. The viewer shows multiple time offsets from one clip. Body colors use soft region masks and relative channel intensity within the clip; they are not a calibrated anatomical map. The background waveform is illustrative.
- **Paired predictions:** four selected 30-frame MIA windows, each available for FConv, BiLSTM and ConvTrans, with and without internal GPDNet. Each predictor receives the recorded source modality, not the output from the other direction. Clip IDs, recorded inputs and targets were matched across the two directions and all three backbones before export. ConvTrans uses archived checkpoints. BiLSTM and FConv use independent replays of the strict recipes, reusing the archived bare BiLSTM. These illustrative runs do not replace Table 1.
- **Scoring:** `assets/clips.js` stores display coordinates and scores, not full 3D sequences. Each frame shows one joint's 3D position error in mm. Clip MPJPE averages over 30 frames and all 25 joints. Both errors use poses relative to the mid-hip; the strict table retains the predicted root offset. Raw EMG RMSE covers all frames and all eight channels. Scores are computed before projection and plot quantization. The camera and the scale of each channel stay fixed across models.
- **Results:** `assets/comparisons.js` aggregates [408 paired fold records](https://github.com/yizhitutuqiu/GPDNet/blob/main/gpdnet/benchmarks/reference.csv) for MIA and [Gait120](https://doi.org/10.6084/m9.figshare.27677016.v1). Its 60 pairs match the 120 rounded values of Table 1. Within each dataset the rows are grouped by target (motion then EMG), then ConvTrans, BiLSTM and FConv. Columns: ID, shared person, shared exercise, strict person, strict exercise. Each entry is [backbone, backbone + GPDNet]. Relative error reductions are calculated before rounding.

## Example selection

These are curated contrasts, not random samples. We screened 1,724 Subject0 and 314 ElbowPunch strict OOD windows for visible motion in both predictions. All four examples are from the held-out Subject0 fold. Each of the six predictions per clip has at least one wrist or ankle whose projected range exceeds 15 pixels on the 320 × 250 reference canvas (diagonal of its per-axis 5th–95th percentile box). The camera is fixed within a clip. The fading trail connects the highlighted joint's last eight frame intervals without wrapping or extrapolation.

Pose error decreases in all twelve comparisons. EMG error decreases in the first three examples and increases in the skater step. Opening frames, joints and channels were chosen for visible differences, not as additional aggregate metrics. The viewer keeps the current frame and channel when switching backbones. Direct links open paused; normal browsing starts playback on first view unless reduced motion is requested.

| Strict holdout | MIA validation clip | Opening frame | Joint | EMG |
|---|---|---:|---|---|
| Person | Subject0/SideLunges/882 | 9 | Right ankle | C1 |
| Person | Subject0/RonddeJambe/1040 | 11 | Left wrist | C7 |
| Person | Subject0/SideLunges/950 | 1 | Right ankle | C1 |
| Person | Subject0/SlowSkater/1394 | 21 | Left ankle | C5 |

The site does not distribute source recordings, body meshes, trained weights or experiment logs. The two architecture figures come from the paper. See the respective upstream projects for dataset terms. Local assets include [Inter](assets/LICENSE-inter.txt), [Manrope](assets/LICENSE-manrope.txt) and [Lucide](assets/LICENSE-lucide.txt).
