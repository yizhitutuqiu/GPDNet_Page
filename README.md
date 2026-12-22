# GPDNet · AAAI 2027

**Bidirectional Joint-Muscle Alignment via Discrete Global Priors and Prior-Guided Residualization**

Tengwei Li, Pengfei Ren, Chu Tang and Zhou Xue

[Paper (arXiv)](https://arxiv.org/abs/2612.34254) · [Implementation and benchmarks](https://github.com/yizhitutuqiu/GPDNet) · [BibTeX](assets/gpdnet.bib)

![GPDNet high kick visualization](assets/preview.jpg)

Featured comparisons: [FConv · jumping jack](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=147&backbone=FConv#comparison) · [ConvTrans · side lunge](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=957&backbone=ConvTrans#comparison) · [BiLSTM · squat](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=102&backbone=BiLSTM#comparison) · [FConv · hook punch](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=294&backbone=FConv#comparison) · [FConv · knee kick](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=169&backbone=FConv#comparison) · [ConvTrans · kickback](https://yizhitutuqiu.github.io/GPDNet_Page/?clip=470&backbone=ConvTrans#comparison).

## Website

Open `index.html` in a recent browser. HTML, CSS, JavaScript, diagrams, pre-rendered sequences, fonts and icons are self-contained. There is no server, build step, tracking or inference service. For GitHub Pages, use **Settings → Pages → Deploy from a branch** and select the root of the published branch.

## What the demos show

- **Opening filmstrip:** recordings from [Muscles in Action](https://github.com/mchiquier/musclesinaction), not GPDNet estimates. High kick (Subject7/HighKick/107), squat (Subject5/Squat/103), jumping jack (Subject0/JumpingJack/342), front punch (Subject0/FrontPunch/713). Each WebP atlas contains 30 frames rendered offline with Three.js. The viewer shows multiple time offsets from one clip. Body colors use soft region masks and relative channel intensity within the clip; they are not a calibrated anatomical map. The background waveform is illustrative.
- **Paired predictions:** six MIA examples each for [Shared OOD](https://yizhitutuqiu.github.io/GPDNet_Page/?protocol=shared-person&clip=147#comparison) and [ID](https://yizhitutuqiu.github.io/GPDNet_Page/?protocol=id&clip=86#comparison). The eight-token Stage 1 prior was pretrained across participants. Stage 2 excludes the displayed participant in Shared OOD but not in ID. Switching protocols keeps the exercise and backbone, not the recording. Within each pair, the bare and augmented models use archived checkpoints for the same split and identical recorded inputs. Each direction uses its recorded source, not the other model's prediction.
- **Scoring:** `assets/clips.js` stores display coordinates and scores, not full 3D sequences. Each frame shows one joint's 3D position error in mm. Clip MPJPE averages over 30 frames and all 25 joints. The demo re-centers both predictions and targets at the mid-hip. These are per-clip visualization scores, not a reproduction of historical fold-level aggregation. Raw EMG RMSE covers all frames and all eight channels. Scores are computed before projection and plot quantization. The camera and the scale of each channel stay fixed across models.
- **Results:** `assets/comparisons.js` aggregates [408 paired fold records](https://github.com/yizhitutuqiu/GPDNet/blob/main/gpdnet/benchmarks/reference.csv) for MIA and [Gait120](https://doi.org/10.6084/m9.figshare.27677016.v1). Its 60 pairs match the 120 rounded values of Table 1. Within each dataset the rows are grouped by target (motion then EMG), then ConvTrans, BiLSTM and FConv. Columns: ID, shared person, shared exercise, strict person, strict exercise. Each entry is [backbone, backbone + GPDNet]. Relative error reductions are calculated before rounding.

## Example selection

These are curated examples, not a benchmark. Each example pairs one clip with a specific backbone. For each pair the augmented model has lower clip MPJPE and raw EMG RMSE, higher whole-pose temporal agreement and higher four-frame displacement agreement. The EMG trace can still underestimate individual bursts. The demo protocol selector is independent of the benchmark table.

Temporal agreement is the cosine similarity of flattened, hip-relative 3D trajectories after subtracting each joint's own temporal mean, with no time shift. Displacement agreement uses the same cosine on four-frame differences. The motion ratio is the norm of the centered prediction divided by that of the centered recording. All three statistics use all 25 joints and the original 3D data. We also required visible movement in both predictions at the marked joint. The camera is fixed within a clip. Trails show up to eight preceding frame intervals.

### Shared OOD

| MIA validation clip | Backbone | Frame | Joint | EMG | Temporal agreement (bare → augmented) | Motion ratio (+GPDNet) |
|---|---|---:|---|---|---:|---:|
| Subject9/JumpingJack/147 | FConv | 11 | Left wrist | C4 | 0.16 → 0.90 | 0.74 |
| Subject0/SideLunges/957 | ConvTrans | 6 | Right ankle | C1 | 0.56 → 0.85 | 0.90 |
| Subject5/Squat/102 | BiLSTM | 15 | Right wrist | C5 | 0.58 → 0.85 | 0.78 |
| Subject9/HookPunch/294 | FConv | 28 | Left wrist | C3 | 0.54 → 0.88 | 0.85 |
| Subject8/KneeKick/169 | FConv | 15 | Left ankle | C6 | 0.54 → 0.90 | 0.79 |
| Subject0/LegBack/470 | ConvTrans | 16 | Right ankle | C2 | 0.55 → 0.74 | 0.74 |

### ID

For illustration only, we excluded any window flagged by the exact paired-frame overlap audit. This left 1,666 candidates across the six exercises. The official ID results in the benchmark table are unchanged.

| MIA validation clip | Backbone | Frame | Joint | EMG | Temporal agreement (bare → augmented) | Motion ratio (+GPDNet) |
|---|---|---:|---|---|---:|---:|
| Subject3/JumpingJack/86 | FConv | 29 | Left wrist | C2 | 0.86 → 0.93 | 0.98 |
| Subject1/SideLunges/113 | ConvTrans | 23 | Right ankle | C1 | 0.34 → 0.95 | 0.97 |
| Subject3/Squat/139 | BiLSTM | 28 | Right wrist | C5 | 0.73 → 0.91 | 1.12 |
| Subject6/HookPunch/125 | FConv | 27 | Left wrist | C8 | 0.91 → 0.95 | 0.98 |
| Subject5/KneeKick/210 | FConv | 1 | Left ankle | C5 | 0.71 → 0.91 | 0.99 |
| Subject6/LegBack/267 | ConvTrans | 15 | Right ankle | C2 | -0.34 → 0.94 | 0.92 |

The marked joint, EMG channel, camera and opening frame were selected for illustration. Joint track shows the recorded joint's highest-variance axis, using the same axis for all three series. Values are hip-relative coordinates in mm before camera projection. The displayed tracking RMSE uses that axis over 30 frames, not the entire skeleton. The EMG view reports full-clip RMSE over all eight channels. Direct links open paused; normal browsing starts playback on first view unless reduced motion is requested.

The site does not distribute source recordings, body meshes, trained weights or experiment logs. The two architecture figures come from the paper. See the respective upstream projects for dataset terms. Local assets include [Inter](assets/LICENSE-inter.txt), [Manrope](assets/LICENSE-manrope.txt) and [Lucide](assets/LICENSE-lucide.txt).
