# `nature-rockmech` Skill

[中文说明](README.md)

> **The `nature-` prefix is this repository's namespace, not the journal.** This
> skill serves English-language engineering journals in rock mechanics and mining
> (IJRMMS, RMRE, TUST, IJMST, JRMGE) and is **not for Nature-portfolio targets** —
> the stance conflicts; use `nature-polishing` for those.

`nature-rockmech` is an overlay for `nature-skills` that adapts general
Nature-leaning writing discipline to **rock mechanics / mining engineering**
submissions to English-language engineering journals: IJRMMS, RMRE, TUST,
IJMST, JRMGE.

It is not a model. There are no weights and nothing is fine-tuned. The
adaptation is: add axis values, write fragments, wire them into the manifest.
Everything is Markdown.

## What it is for

- Diagnosing why a rock-mechanics manuscript reads like a Nature paper and gets
  rejected by an engineering journal
- Checking that experimental papers report the eight specimen-condition items
  reviewers always ask for
- Checking that numerical papers keep the calibration set separate from the
  validation set
- Enforcing a domain terminology and symbol baseline (`rockburst` spelling,
  `UCS` versus `peak strength`, the four conflicting meanings of `σc`,
  `confining pressure` versus `lateral pressure`, AE acquisition parameters)
- Supplying the evidence chain that borehole-pressure-relief and rockburst
  papers are expected to present

## What it does not do

- Nature / Science portfolio targets. The stance conflicts: `for the first time`
  and `we reveal` framing is normal there and measurably absent from all 35
  engineering-journal samples behind this layer.
- Section-level moves and sentence-level English. Those stay in
  `nature-polishing` and are inherited, not copied.

## Layout

```
nature-rockmech/
├── SKILL.md                     # router
├── manifest.yaml                # two axes: paper_type, journal
├── README.md / README_EN.md
├── agents/openai.yaml
├── static/
│   ├── core/
│   │   ├── failure-modes-rockmech.md    # 8 failure modes + 3 red lines
│   │   └── output-format.md             # 5-step output, evidence-ID discipline
│   └── fragments/
│       ├── paper_type/{experimental,numerical,mixed,review,research}.md
│       └── journal/{elsevier-rockmech,ijrmms,rmre,ijmst}.md
└── references/
    ├── terminology-baseline.md          # measured, per-journal evidence
    ├── topic-borehole-relief-rockburst.md
    └── evidence-matrix.md               # 36-slot table, rule provenance
```

## Install

This directory must sit under the upstream clone's `skills/`:

```
nature-skills/
└── skills/
    ├── nature-shared/          # untouched; shared discipline layer
    ├── nature-polishing/       # untouched; section + language rules
    └── nature-rockmech/        # this directory — the only place you maintain
```

Manifest paths such as `../nature-shared/core/ethics.md` are relative; they
resolve only from inside `skills/`. Placed anywhere else, every shared-layer
path breaks.

Requires the repository-relative files `SKILL.md`, `README.md`, `README_EN.md`,
`manifest.yaml`, plus `agents/openai.yaml` for implicit invocation metadata —
the same set the upstream validators enforce:

```
python scripts/validate-skill-metadata.py
python scripts/validate-repository.py
```

Both pass with this directory in place. See `README.md` Section 5 for the
path-check procedure after every upstream pull.

## Boundary with upstream

| Allowed | Not allowed |
|---|---|
| Add or edit anything in this directory | Edit anything under `nature-shared/` |
| Reference `../nature-shared/` by relative path | Put domain content into the shared layer |
| Override `paper_type` and `journal` | Override `section` and `language` (inherited from `nature-polishing`) |

Upstream iterates fast. Editing its files produces Markdown merge conflicts that
are the hardest kind to resolve. That is the only reason this layer exists.

## Provenance

Every technical rule in the fragments carries an evidence ID (`[E23]`), resolved
in `references/evidence-matrix.md` — 36 slots, 35 full-text PDFs extracted and
read. Rules with no sample behind them are marked `[推断]`; the one gap that
matters is marked `[待范文]`.

Workflow for changing a rule:

1. add the evidence to `evidence-matrix.md`
2. change the fragment
3. update the IDs in the fragment

Doing it in the other order — write the rule, then hunt for support — makes the
IDs decorative and the layer degrades into another impression-driven prompt.

## Status: Beta

**Target venues: English-language engineering journals.** All four `journal`
values are English titles; a Chinese draft headed for an English journal uses the
`zh-to-en` language fragment inherited from `nature-polishing`.

Beta, not Stable. 35 engineering-journal papers plus 10 Nature Portfolio papers
are extracted, all twelve writing dimensions have at least three independent
supports, and every slot plus N01–N10 carries citations — but:

**The key finding: Nature Portfolio is not one house style, it is four tiers.**

| Tier | Samples | Main figures | Extended Data | `we`/1k words | `here we` | Abstract |
|---|---|---|---|---|---|---|
| Flagship / Nat Geosci | N01–N03 | 5–6 | 7–8 | 7.1–7.5 | yes | phenomenon → gap → `Here we` |
| Nature Communications | N10 | 6 | 0 | 4.4 | yes | same, plus Code availability |
| Communications series | N04 | 7 | 0 | 2.2 | yes | same, plus numbers |
| Scientific Reports | N05–N09 | 12–24 | 0 | 0.0–0.3 | **no** | engineering-journal style |

Open items:

- the rules have not been validated on a real submission;
- all five Scientific Reports samples come from one journal; npj and
  Communications Earth & Environment remain unmeasured;
- the flagship journals still have no pressure-relief sample (N10 is Nature
  Communications on fault mechanics);
- mesh independence is reported by 3 of 35 engineering samples and 0 of 10 Nature
  samples, so it stays a recommendation, not a rule;
- damping samples still only report local damping (E12, N06); none gives
  Rayleigh parameters.

Closed on 2026-11-30: missing Nature-family contrast (N01–N04), missing
pressure-relief sample (N05, N07), missing numerical-led sample (N06, N10),
missing high-tier numerical sample (N10, Nature Communications), missing
rockburst-numerical sample (N08, N09). One inherited rule was **falsified**:
Nature-family writing does *not* use `for the first time` (0 hits in all ten,
0 in all 35 engineering papers). See `references/evidence-matrix.md` Section 6.

## Acceptance test

Run a real passage through it and check three things:

1. Which fragments actually loaded? (against the manifest's two axes)
2. Did the output follow the five steps in `static/core/output-format.md`?
3. Does every judgement carry an ID, and does that ID resolve in
   `evidence-matrix.md`?

All three, or it is not installed correctly.
