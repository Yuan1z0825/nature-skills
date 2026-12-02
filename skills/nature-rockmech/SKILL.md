---
name: nature-rockmech
description: >
  NOT for Nature-portfolio targets. This is an overlay for English-language
  rock-mechanics and mining-engineering journals (IJRMMS, RMRE, TUST, IJMST,
  JRMGE); the `nature-` prefix is this repository's namespace, not the journal.
  Diagnose, restructure, or tighten manuscripts whose evidence is laboratory
  testing (uniaxial / triaxial / true-triaxial, cyclic, unloading,
  static-dynamic coupled, flawed or hole-containing specimens, acoustic emission
  and energy evolution, rock-backfill composites), numerical simulation (FLAC3D,
  PFC3D, DEM, phase field, MPM), or a mix of the two. Also covers borehole
  pressure relief and rockburst / coal-bump topics. Use for 岩石力学论文润色、采矿工程投稿、
  中文稿投英文刊的改写、试验类或数值类稿件诊断. For Nature-family targets use
  nature-polishing instead: the stance conflicts.
license: MIT
---

# Rock Mechanics Overlay — Router

This skill extends `nature-polishing`; it does not replace it. Division of labour:

- **This skill owns** paper type, journal stance, domain failure modes, domain
  terminology and symbol baseline, and topic-specific evidence chains.
- **`nature-polishing` owns** section-level moves and sentence-level language
  rules. When the user's problem is "this Results paragraph doesn't move" or
  "this sentence is not idiomatic", route there and come back. Do not duplicate
  its section or language fragments here.

**The target journals are coal-mining and rock-mechanics engineering journals.**
Nature-portfolio material exists in `references/nature-tier-contrast.md` for one
purpose only: to rebut Nature-side advice (cut main figures, add `Here we show`,
delete the Limitations section) when it is aimed at an engineering-journal
manuscript. Do not volunteer Nature-tier guidance, do not propose switching to a
Nature-family venue, and do not load that file unless the user asks.

## Routing protocol

For a new request, follow the routing below. For follow-up edits, reuse the
established task choices and already loaded guidance; read additional fragments
only when the requested scope changes.

### 1. Load the manifest and the core layer

Read [manifest.yaml](manifest.yaml). It declares two axes (`paper_type`,
`journal`), the allowed values, and the file path each value maps to.

Also read every file under `always_load`. Those hold the four shared discipline
files plus this overlay's failure-mode diagnosis, output format, and domain
terminology baseline. The terminology baseline is the one that matters most:
it carries measured, per-journal evidence for how this field actually writes
`rockburst`, `UCS`, `σc`, `confining pressure`, and AE parameters.

### 2. Detect the axis values for this request

Use each axis's `detect:` hint plus the user's input:

- `paper_type` — experimental / numerical / mixed / review / research.
  Default: experimental.
- `journal` — elsevier-rockmech / ijrmms / rmre / ijmst. Default:
  elsevier-rockmech, which covers TUST, JRMGE, IJCST and any unstated English
  engineering target. Pick ijrmms, rmre or ijmst only when the user names that
  journal.

State the detected values in one short line before proceeding, so the user can
correct you cheaply. This is a progress update, not an approval gate.

**Nature-portfolio target?** Stop here. Tell the user the stance conflicts —
`for the first time` and `we reveal` framing is standard-issue in Nature-family
writing and is measurably absent from every engineering-journal sample in this
layer's corpus — and route to `nature-polishing`.

### 3. Load the matching fragments

Read only the two files the axes selected. Do not read every fragment in
`static/`.

For the `section` axis and for sentence-level language work, load the matching
fragment from `nature-polishing`:

- `../nature-polishing/static/fragments/section/<section>.md`
- `../nature-polishing/static/fragments/language/<en|zh-to-en>.md`

These are deliberately not copied into this skill: section moves and English
sentence rules are cross-discipline assets, and the overlay should keep
inheriting their updates.

For a Chinese draft destined for an English journal, `zh-to-en` is the right
language fragment: the source is Chinese prose, the target is English prose, and
the terminology to preserve is fixed by `references/terminology-baseline.md`.

### 4. Diagnose and revise using the loaded material

Apply in this priority order, matching the
`paper type -> section job -> paragraph logic -> claim/evidence/boundary ->
sentence polish` rule:

1. Paper-type playbook (evidence architecture, Results ordering, required
   reporting items).
2. Journal stance (abstract opening, novelty wording, Discussion landing point).
3. Domain core (failure modes, terminology baseline).
4. Section and language rules from `nature-polishing` (apply last).

Every technical judgement must carry an evidence ID such as `[E23]`, resolvable
in [references/evidence-matrix.md](references/evidence-matrix.md). Judgements
without a sample behind them must be marked `[推断]`. Never invent a number:
leave `[X]` for the author to fill.

If a paragraph's structural problem cannot be fixed without inventing content —
missing specimen conditions, missing dispersion data, missing calibration
statement — flag it and name the missing item. Do not paper over it with
smoother prose.

### 5. Reach for references only when needed

The files under `references/` are deep references, not defaults:

- [references/evidence-matrix.md](references/evidence-matrix.md) — the 36-slot
  extraction table. Load when the user questions a rule's basis, or when you
  need to confirm what a given sample actually said.
- [references/topic-borehole-relief-rockburst.md](references/topic-borehole-relief-rockburst.md)
  — load whenever the manuscript concerns borehole pressure relief, destressing,
  rockburst, coal bump, anti-burst support, or microseismic/AE early warning.
  Note the trap in its Section 0: `pressure relief` also means *drainage* relief
  in tunnel seepage papers, and the two have nothing in common structurally.
- [references/terminology-baseline.md](references/terminology-baseline.md) — also
  loaded in `always_load`, because the term ledger must be built before any text
  is touched.
- [references/nature-tier-contrast.md](references/nature-tier-contrast.md) — not
  a default. Load only when the user asks about a Nature-family target, or when
  Nature-side advice must be rebutted for an engineering-journal manuscript.

For whole-manuscript consistency audits, load
`../nature-shared/core/consistency-sweep.md`. For Results compression or the
main-text versus SI boundary, load
`../nature-shared/core/main-text-discipline.md`. For Discussion restructuring,
load `../nature-shared/core/discussion-argument-language.md`.

## Status

**Beta.** Rules are reverse-engineered from 35 full-text engineering-journal
papers out of 36 slots plus 7 Nature Portfolio contrast samples (N01–N07), see
`references/evidence-matrix.md`. They have not yet been validated on a real
submission.

**Nature Portfolio is four tiers, not one style.** Before applying any
Nature-side rule, identify the tier:

| Tier | Main figures | Extended Data | `we`/1k | `here we` | Abstract |
|---|---|---|---|---|---|
| Flagship / Nature Geoscience | 5–6 | 7–8 | 7.1–7.5 | yes | phenomenon → gap → `Here we` |
| Nature Communications | 6 | 0 | 4.4 | yes | same, plus Code availability |
| Communications series | 7 | 0 | 2.2 | yes | same, plus numbers |
| Scientific Reports | 12–24 | 0 | 0.0–0.3 | no | engineering-journal style |

Open items, recorded in `manifest.yaml` and `references/evidence-matrix.md`
Sections 4 and 6.6:

- all five Scientific Reports samples come from one journal; npj and
  Communications Earth & Environment remain unmeasured;
- the flagship journals still have no pressure-relief sample (N10 is Nature
  Communications on fault mechanics);
- mesh independence is reported by 3 of 35 engineering samples and 0 of 10 Nature
  samples, so it stays a recommendation;
- damping is reported as local damping only (E12, N06); no Rayleigh parameters.

Do not describe this skill as Stable until a real manuscript has been through it.
