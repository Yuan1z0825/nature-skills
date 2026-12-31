<div align="center">
  <p>
    <img src="assets/readme-banner-en.png" alt="Nature Skills: Reusable Research Skills for AI Scholars" width="100%">
  </p>
  <p>
    <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-2ea44f"></a>
    <a href="#6-skill-index"><img alt="Skills" src="https://img.shields.io/badge/skills-25-0ea5e9"></a>
    <a href="README.md"><img alt="Language" src="https://img.shields.io/badge/language-English%20%7C%20中文-1f6feb"></a>
  </p>
  <p>
    <a href="#1-install-with-one-prompt">Install</a>
    · <a href="#2-quick-start">Quick Start</a>
    · <a href="#6-skill-index">Skill Index</a>
    · <a href="#5-project-philosophy-and-community">Community</a>
    · <a href="#7-contribution-and-development">Contributing</a>
    · <a href="https://yuan1z0825.github.io/nature-skills/">Website</a>
    · <a href="README.md">中文</a>
  </p>
</div>

**Nature Skills** helps your AI agent find and read papers, plot data, edit manuscripts and prepare journal club slides.

<a id="5-installation"></a>

## 1. Install with One Prompt

Copy this message into the chat of an agent that supports skill installation.

```text
Please install all the skills from https://github.com/Yuan1z0825/nature-skills for me.
```

**Pi, oh-my-pi and custom directories** (Node.js 20+ on Windows PowerShell, macOS or Linux)

```sh
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --list
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --agent pi
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --agent oh-my-pi
npx https://codeload.github.com/Yuan1z0825/nature-skills/tar.gz/refs/heads/main --dest "./my skills" --dry-run
```

Choose one install command or omit the arguments for an interactive prompt. From a clone, replace the first two words with `node scripts/install.mjs`. `--list` reports configuration directories under your home and commands on PATH. You can select any target even when neither is found. Pi and oh-my-pi (alias `omp`) default to `~/.pi/agent/skills` and `~/.omp/agent/skills` respectively. For custom profiles, point `--dest` at the skills directory your client reads. Remove `--dry-run` to copy files. The installer adds missing directories including `nature-shared` and preserves existing directories and links.

The [skills CLI](https://github.com/vercel-labs/skills) controls the menu in `npx skills add Yuan1z0825/nature-skills --global`. Version 1.13.1 groups Pi under the shared `~/.agents/skills` directory, so it can detect Pi without listing a separate choice. You can also run `npx skills add Yuan1z0825/nature-skills --global --agent pi`. Choose one installation method per client to avoid duplicate discovery.

<a id="4-quick-start"></a>

## 2. Quick Start

After installation, start a new chat, attach a file or paste some text, and describe what you need.

| Task | Message to your agent |
| --- | --- |
| Read a paper | Turn this PDF into a bilingual Chinese–English Markdown document. Place each figure next to the text that discusses it. |
| Prepare a journal club talk | Create slides in Chinese for a 10-minute talk on this paper. Keep the key figures and credit their sources. |
| Edit a manuscript | Polish this abstract and explain the main edits. Preserve the numbers and the strength of the claims. |
| Draft an abstract | Draft an abstract from these results and figures. Flag any information you still need from me. |
| Simulate peer review | Identify the three claims with the weakest support and point me to the relevant figures or passages. |
| Respond to reviewers | Compare the reviewer comments with my revised manuscript. Draft a point-by-point response and flag unresolved issues. |
| Find papers | Find studies from the last three years that cite this paper. List each title, DOI and reason for citing it. |
| Plot data | Compare the group distributions in this CSV, label the sample sizes and export an editable SVG. |

To request a specific skill, try “Use `nature-reader` to read this paper.” Some skills require additional software or services. See the individual guides in the [skill index](#6-skill-index) for details.

**Web app** · Try manuscript editing and scientific plotting at [natureskills.cn](https://natureskills.cn).

## 3. Project Founder and Operations

### 3.1 Founder Introduction

Hello, I am Yizhe Yuan, the founder of `nature-skills`. Thank you for following this project. We have published many video tutorials on Douyin; search by topic name to find them, and I sincerely hope they help with real research work. I am currently looking for a job. You are welcome to scan the QR code below to get in touch with me.

### 3.2 Nature AI GPT / Claude Top-ups and Ready-Made Accounts

We carefully screen service channels and provide legitimate top-up channels and
support. Visit **Nature AI Recharge Card Store**:

<table>
  <tr>
    <td align="center" width="68%">
      <a href="https://apiciyuan.top/">
        <img src="assets/nature-ai-gpt-claude-service.png" alt="Nature AI GPT and Claude top-up and ready-made account services" width="100%">
      </a>
      <br>
      <strong>Nature AI Recharge Card Store</strong>
      <br>
      <a href="https://apiciyuan.top/">https://apiciyuan.top/</a>
    </td>
    <td align="center" width="32%">
      <img src="assets/nature-ai-wecom-support.png" alt="Nature AI customer-service WeCom QR code" width="280">
      <br>
      <strong>WeCom Support</strong>
      <br>
      <sub>Scan to add customer service</sub>
    </td>
  </tr>
</table>

### 3.3 Business Cooperation

For business cooperation, please contact us at [natureskills2026@outlook.com](mailto:natureskills2026@outlook.com).

## 4. Nature Skills Core Developers

| Developer | Project Role | Main Focus and Contributions | Profiles and Contact |
|---|---|---|---|
| **Yizhe Yuan** | Founder / Maintainer | Project initiation, skill-system design, and community operations | — |
| **Xin-Rui Ma** | Core Developer | Core development and architecture maintenance | [Gmail](mailto:travisma2233@gmail.com) |
| **Bin Hu** | Major Contributor | Agentic agents and AI for Science | [GitHub](https://github.com/Flyme886) · [Email](mailto:mhoang12205@gmail.com) |

## 5. Project Philosophy and Community

### 5.1 Some Personal Views

- Recently, I noticed that the Nature Skills design has drawn attention from
  Google DeepMind and has been referenced by them. They drew on its citation
  system, script ideas, and skill-design philosophy to launch Science Skills. To
  be honest, this makes me pleased: when leading international AI institutions
  begin to draw inspiration from our work, it means original ideas from Chinese
  developers are being seen by the world. This is not a feeling of loss from
  being copied, but a sign of Chinese strength taking root in open source and
  naturally growing outward.
- The focus of our skill design has never been to require every user to fully
  master the whole philosophy. The point is that the philosophy itself can be
  understood and reused by machines. If you want to create a new skill or adapt
  this system to your own field, you can give the Nature Skills GitHub repository
  to Codex and let it learn the design pattern, then help you create or modify a
  skill. This is how ideas become operational rather than remaining oral
  explanations.
- The real value of Nature Skills may not be limited to any individual module.
  It may be that the project has quietly opened a new door: many people realize
  for the first time that Codex or other agents can operate a local computer for
  research. I have been fortunate to witness and accompany many people through
  this shift in research workflow. When they say, "so research can be done this
  way," that break in understanding and liberation of thought matters more to me
  than the skills themselves. This is not merely the success of a tool, but the
  beginning of a new way of thinking spreading among people.
- In practice, almost every useful tool can be distilled into a standardized
  process, and standardized processes can be packaged as reusable skills.

### 5.2 Tutorials and Community

<table>
  <tr>
    <td align="center">
      <b>Follow Douyin for video tutorials</b><br>
      <img width="300" alt="Douyin tutorials" src="https://github.com/user-attachments/assets/37d4b0b6-3d22-4492-bb01-c0d9bae5a9e0" />
    </td>
    <td align="center">
      <b>Agent Research Community</b><br>
      <img width="300" alt="Agent Research Community" src="https://github.com/user-attachments/assets/28d1886a-69be-46bc-a1cb-777d7510ddab" />
    </td>
    <td align="center">
      <b>Yuan's personal WeChat</b><br>
      <img width="300" alt="personal WeChat" src="https://github.com/user-attachments/assets/88e6b293-bda3-4094-94f9-aff4aa5a8842" />
    </td>
  </tr>
</table>

## 6. Skill Index

Select a skill to see instructions and examples. A full installation also includes `nature-shared`, a support package that other skills use automatically.

| Skill | Status | Purpose | Example Triggers | Details |
|---|---|---|---|---|
| [`nature-figure`](skills/nature-figure/README_EN.md) | Stable | Submission-grade Python or R scientific figure workflow for Nature / high-impact journals, with Results-level multi-panel evidence architecture, a render-time panel-alignment gate, automatic final-PDF text/graphic collision QA, separately noticed third-party figures4papers references, original templates, and OpenRouter GPT Image 2 schematic drafts | "Nature figure", "submission-grade figure", "publication plot", "scientific figure", "figures4papers", "paper schematic", "GPT Image 2" | [Details](skills/nature-figure/README_EN.md) |
| [`nature-gds-figure`](skills/nature-gds-figure/README_EN.md) | Beta | Build editable Blender models, process figures and exploded views from GDSII layouts and process records. Check holes and compare parts before and after release. | "GDSII to 3D", "fabrication figure", "exploded device view", "KLayout" | [Details](skills/nature-gds-figure/README_EN.md) |
| [`nature-polishing`](skills/nature-polishing/README_EN.md) | Stable | Polish, restructure, or translate academic prose into Nature-style English, with manuscript-wide terminology, unit, precision, and claim-drift checks | "Nature style", "polishing", "academic writing", "English manuscript" | [Details](skills/nature-polishing/README_EN.md) |
| [`nature-rockmech`](skills/nature-rockmech/README_EN.md) | Beta | Adapt Nature-leaning writing discipline to rock-mechanics and mining-engineering engineering journals (IJRMMS, RMRE, TUST, IJMST, JRMGE); covers experimental, numerical, mixed, and review paper types, with borehole-pressure-relief and rockburst evidence chains; every rule carries a 36-slot evidence ID | "rock mechanics", "mining engineering", "rockburst", "pressure relief", "IJRMMS", "RMRE" | [Details](skills/nature-rockmech/README_EN.md) |
| [`nature-writing`](skills/nature-writing/README_EN.md) | Draft | Draft Nature-style manuscript sections and rebuild a paper argument | "Nature writing", "write an abstract", "write introduction", "manuscript draft", "paper writing" | [Details](skills/nature-writing/README_EN.md) |
| [`nature-reviewer`](skills/nature-reviewer/README_EN.md) | Draft | Simulate Nature-style reviewer assessment with three mutually blind reports, tiered Major/Minor comments, and manuscript-internal consistency checks | "Nature reviewer", "pre-submission review", "reviewer report", "reviewer-perspective assessment" | [Details](skills/nature-reviewer/README_EN.md) |
| [`nature-citation`](skills/nature-citation/README_EN.md) | Beta | Search support literature strictly within Nature / CNS families and export ENW, RIS, or Zotero RDF | "Nature citation", "CNS citation", "segmented citation", "supporting references", "Zotero RDF" | [Details](skills/nature-citation/README_EN.md) |
| [`nature-data`](skills/nature-data/README_EN.md) | Draft | Prepare Data Availability statements, data repository plans, and FAIR checks | "Data Availability", "data availability", "repository", "FAIR metadata" | [Details](skills/nature-data/README_EN.md) |
| [`nature-statistics`](skills/nature-statistics/README_EN.md) | Draft | Audit, revise, or draft statistical reporting, covering experimental units, replicates, p values, multiple comparisons, effect sizes, confidence intervals, figure statistics, and cross-section numeric consistency | "Nature statistics", "statistical analysis", "p value", "sample size", "replicates", "multiple comparisons", "figure statistics", "statistics review" | [Details](skills/nature-statistics/README_EN.md) |
| [`nature-reader`](skills/nature-reader/README_EN.md) | Beta | Generate full-paper Markdown readers with source anchors, figure-text alignment, rendered equations, and Chinese-English side-by-side translation | "nature reader", "full Markdown", "source-aligned text", "figure-text alignment", "rendered equations", "full translation" | [Details](skills/nature-reader/README_EN.md) |
| [`nature-paper-xray`](skills/nature-paper-xray/README_EN.md) | Beta | Read one paper closely enough to retell the authors' reasoning: the real starting point, load-bearing versus decorative design, formulas grounded in worked examples, and the evidence boundary | "paper x-ray", "close reading", "deep read", "how did the authors get here", "explain this paper" | [Details](skills/nature-paper-xray/README_EN.md) |
| [`nature-paper-trans`](skills/nature-paper-trans/README_EN.md) | Beta | Translate a full English paper PDF or selected pages into a Chinese image-based PDF after page comparison, preserving source sizes; A4 on request | "paper translation", "translate paper PDF", "nature paper trans" | [Details](skills/nature-paper-trans/README_EN.md) |
| [`nature-paper-card`](skills/nature-paper-card/README_EN.md) | Beta | Deep-read one paper into a source-grounded Sections 01–16 Paper Card covering method logic, experiment-to-claim evidence, conclusion boundaries, critical analysis, and testable research ideas | "nature paper card", "deep-read paper", "Paper Card", "evidence chain", "conclusion boundaries" | [Details](skills/nature-paper-card/README_EN.md) |
| [`nature-response`](skills/nature-response/README_EN.md) | Beta | Parse revision emails; create separate mutually blind reviewer responses, cover letters, red-marked manuscripts, LaTeX templates, and revision-package consistency checks | "response to reviewers", "rebuttal letter", "cover letter", "major revision", "revision email", "reviewer-comment response", "LaTeX template" | [Details](skills/nature-response/README_EN.md) |
| [`nature-paper2ppt`](skills/nature-paper2ppt/README_EN.md) | Beta | Generate Chinese PPTX journal-club or paper-presentation decks from research papers | "paper PPT", "journal club", "paper to slides", "paper presentation" | [Details](skills/nature-paper2ppt/README_EN.md) |
| [`nature-paper2word`](skills/nature-paper2word/README_EN.md) | Beta | Compile academic Markdown manuscripts into journal- or school-compliant Word: declared typography, native editable equations, three-line tables, equation numbering and cross-references, CSL-JSON and common citation styles, Simplified-Chinese pinyin sorting, and school-template cover/front-matter preservation | "paper to word", "manuscript to docx", "thesis formatting", "journal submission docx", "school template formatting", "pinyin bibliography sorting", "academic Word" | [Details](skills/nature-paper2word/README_EN.md) |
| [`nature-image2ppt`](skills/nature-image2ppt/README_EN.md) | Beta | Reconstruct slide images, scanned PDFs, and image-only PPTX files as object-level editable PowerPoint with rendered QA | "image to editable PowerPoint", "reconstruct slide screenshot", "scanned PDF to PPTX", "editable PPT" | [Details](skills/nature-image2ppt/README_EN.md) |
| [`nature-paper-to-patent`](skills/nature-paper-to-patent/README_EN.md) | Beta | Generate evidence-constrained Chinese invention patent drafts and support patent-point mining, prior-art search, and iterative technical disclosure drafting | "paper to patent", "Chinese patent", "paper-to-patent", "claims drafting", "technical disclosure", "patent points" | [Details](skills/nature-paper-to-patent/README_EN.md) |
| [`nature-ref-verifier`](skills/nature-ref-verifier/README_EN.md) | Stable | Cross-check references across multiple sources and flag author, title, year, volume, issue, and page inconsistencies | "verify refs", "check references", "reference verification", "ref check" | [Details](skills/nature-ref-verifier/README_EN.md) |
| [`nature-academic-search`](skills/nature-academic-search/README_EN.md) | Beta | Multi-source literature search, citation verification, strict other-citation audits, article-level citation metric tables, influential citer profiling, and reference management | "search papers", "find articles", "literature search", "literature lookup", "verify DOI", "strict other citation", "article citation table", "influential citer" | [Details](skills/nature-academic-search/README_EN.md) |
| [`nature-downloader`](skills/nature-downloader/README_EN.md) | Beta | Legally obtain academic full text/PDFs through library access, Chrome login state, and open-access routes | "download papers", "library paper download", "CARSI", "Web of Science", "PDF download" | [Details](skills/nature-downloader/README_EN.md) |
| [`nature-literature-pipeline`](skills/nature-literature-pipeline/README_EN.md) | Stable | Automated literature discovery pipeline: multi-source retrieval, six-axis scoring, deep-reading delivery, and local archiving | "literature pipeline", "daily literature", "literature push", "daily literature push", "cron" | [Details](skills/nature-literature-pipeline/README_EN.md) |
| [`nature-experiment-log`](skills/nature-experiment-log/README_EN.md) | Draft | Standardize experiment images, voice, and text into Obsidian experiment logs with YAML frontmatter and archived source materials | "experiment log", "record experiment", "Obsidian vault", "Feishu research group" | [Details](skills/nature-experiment-log/README_EN.md) |
| [`nature-proposal-writer`](skills/nature-proposal-writer/README_EN.md) | Beta | Proposal-first research writing state machine: establish evidence, argument, and section contracts before drafting or reviewing text | "researchwrite", "proposal", "opening report", "research plan", "research writing QA" | [Details](skills/nature-proposal-writer/README_EN.md) |
| [`nature-social-science`](skills/nature-social-science/README_EN.md) | Draft | Social-science and adjacent-humanities writing and topic-argumentation workbench: topic development, literature landscape, evidence routes with claim ceiling, novelty audit, feasibility assessment, honest-expression self-check | "social science paper", "topic development", "research question", "literature review", "proposal", "overclaiming" | [Details](skills/nature-social-science/README_EN.md) |

## 7. Contribution and Development

### 7.1 Shared Design Principles

1. **Prefer primary sources**: rules should be grounded in published Nature
   content, official journal guidance, or explicit local sources rather than
   generic taste.
2. **Make rules explicit**: explain the reason behind each rule instead of
   giving unsupported assertions.
3. **Respect section and task context**: writing, figures, citations, and
   responses depend on the manuscript section and task.
4. **Output first**: every skill should produce something directly usable, such
   as paste-ready text, `.svg`, `.pptx`, `.docx`, or concrete instructions.
5. **Keep skills extensible**: each skill should be self-contained, and adding a
   new skill should not require modifying existing skills.

### 7.2 Repository Layout

```text
skills/
├── nature-shared/              # keep this when skills reference ../nature-shared
├── nature-<topic>/
│   ├── README.md
│   ├── README_EN.md
│   ├── SKILL.md
│   ├── manifest.yaml     # present in router-style skills
│   ├── static/           # present in router-style skills
│   └── references/...
└── nature-proposal-writer/
    ├── README.md
    ├── README_EN.md
    ├── SKILL.md
    ├── scripts/...
    ├── templates/...
    └── references/...
```

### 7.3 Adding a Skill

When adding a skill to this repository, follow this process.

**1. Create the skill directory**

```text
skills/nature-<topic>/
```

**2. Add required files**

| File | Required | Purpose |
|---|---:|---|
| `SKILL.md` | Yes | Frontmatter (`name`, `description`) plus rules and workflow loaded by the agent |
| `README.md` | Yes | Human-facing Chinese documentation |
| `README_EN.md` | Yes | English documentation paired with the Chinese details page |
| `references/*.md` | Recommended for complex skills | Modular rule files, API references, design theory, tutorials, chart types, and similar material |

**3. Write the Chinese and English READMEs**

Every new skill must include both `README.md` and `README_EN.md`. The README is a human-facing entry page, not a duplicate of `SKILL.md` and not an installation manual. Its job is to help users decide within 30 seconds whether the skill fits their task, what they need to provide, what it will output, and where its boundaries are.

Basic rules:

- The Chinese and English README files must be one-to-one mirrors: same heading count, same order, and same information points. Do not let the English page become a separate template.
- Start with the skill name, language switch link, and one positioning sentence.
- Use the base structure below by default; add optional sections only when they are genuinely needed.
- Do not repeat repository installation instructions, author bios, changelogs, development history, full file trees, or long internal implementation details inside a single skill README.
- Put complex rules, API parameters, long tutorials, script explanations, and template indexes in `references/`, `static/`, `scripts/`, or `SKILL.md`. Keep only navigational pointers in the README.
- If the skill has visual assets, a small preview table is fine; do not turn the README into a large gallery or long technical manual.

Chinese README base structure:

```markdown
# `nature-<topic>` 技能

[English](README_EN.md)

一句话说明这个技能的定位、主要任务和使用边界。

## 适合用它做什么
## 典型请求
## 你需要提供
## 产出
## 边界
## 相关技能
```

The English README must mirror it as:

```markdown
# `nature-<topic>` Skill

[中文说明](README.md)

One sentence describing the skill's role, main task, and usage boundary.

## What To Use It For
## Typical Requests
## What You Need To Provide
## Outputs
## Boundaries
## Related Skills
```

Optional sections must be inserted in both languages and in the same order. Common optional sections:

| Chinese Section | English Section | Use Case |
|---|---|---|
| `## 工作方式` | `## Workflow` | Explain the core workflow or routing behavior |
| `## 运行和依赖` | `## Runtime and Dependencies` | Scripts, MCP services, API keys, local config, or external dependencies |
| `## 示例预览` | `## Example Preview` | A few figures, screenshots, or visual assets are worth showing |
| `## 内置参考` | `## Built-In References` | Point to `references/`, `assets/`, or demos |
| `## 方法来源` | `## Method Sources` | Writing, review, or analysis rules come from specific sources |
| `## 三种模式` | `## Three Modes` | The skill has clear compose/revise/hybrid-style modes |
| `## 与 ... 的关系` | `## Relationship With ...` | The skill is easy to confuse with another skill and needs a division-of-labor note |

Before submitting, run at least these README checks:

```bash
python scripts/validate-readmes.py
git diff --check
for d in skills/nature-*; do
  [ -f "$d/README.md" ] && [ -f "$d/README_EN.md" ] || continue
  rg -q '^\[English\]\(README_EN\.md\)$' "$d/README.md"
  rg -q '^\[中文说明\]\(README\.md\)$' "$d/README_EN.md"
  test "$(rg -c '^## ' "$d/README.md")" = "$(rg -c '^## ' "$d/README_EN.md")"
done
```

**4. Record a usage tutorial**

When submitting a PR, please also record a short usage tutorial explaining what
problem the skill solves, how to trigger it, what inputs it needs, and what
outputs it produces. Add the video, screencast link, or public tutorial URL to
the PR description.

**5. Configure `SKILL.md` frontmatter**

```yaml
---
name: nature-<topic>
description: >-
  One sentence explaining what the skill does, when it should trigger, primary
  outputs, and core use cases.
---
```

**6. Update the skill index**

After adding a skill, update the [Skill Index](#6-skill-index) table:

```markdown
| [`nature-<topic>`](skills/nature-<topic>/README_EN.md) | Draft / Stable | One-sentence purpose | Trigger terms | [Details](skills/nature-<topic>/README_EN.md) |
```

**7. Set the status label**

| Status | Meaning |
|---|---|
| `Draft` | Rules are defined but not yet tested on real cases |
| `Beta` | Tested on examples, with possible edge-case issues |
| `Stable` | Validated on real academic content and relatively stable |

---

## 8. Star History

[![Star History Chart](assets/star-history-20261231T022445Z.svg)](https://star-history.com/#Yuan1z0825/nature-skills&Date)
