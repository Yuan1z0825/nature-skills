# nature-rockmech · 安装与维护

[English](README_EN.md)

> **名字里的 `nature-` 是本仓库的命名空间，不是期刊。** 本技能服务岩石力学与采矿工程**英文工程刊**（IJRMMS、RMRE、TUST、IJMST、JRMGE），**不用于 Nature 系投稿**——两者立场冲突，Nature 系请用 `nature-polishing`。

## 一、这是什么

`nature-skills` 的**覆盖层技能**，把通用的 Nature 味写作纪律适配到**岩石力学 / 采矿工程英文期刊**投稿。

不是模型，没有权重，不可 fine-tune。改造方式是：加轴值、写片段、挂 manifest。全部内容为 Markdown。

## 二、放置在什么位置

本目录必须位于上游 clone 的 `skills/` 下：

```
nature-skills/                        ← 上游 clone，保持只读
├── skills/
│   ├── nature-shared/                ← 不动（共享层，随上游更新）
│   ├── nature-polishing/             ← 不动
│   ├── nature-ref-verifier/          ← 不动
│   └── nature-rockmech/              ← 本目录，唯一需要维护的地方
│       ├── SKILL.md
│       ├── manifest.yaml
│       ├── README.md                 ← 本文件
│       ├── static/
│       │   ├── core/
│       │   │   ├── failure-modes-rockmech.md    ← 8 条失败模式 + 3 条高压线
│       │   │   └── output-format.md
│       │   └── fragments/
│       │       ├── paper_type/{experimental,numerical,mixed,review,research}.md
│       │       └── journal/{elsevier-rockmech,ijrmms,rmre,ijmst}.md
│       └── references/
│           ├── terminology-baseline.md
│           ├── topic-borehole-relief-rockburst.md
│           ├── nature-tier-contrast.md      ← 默认不加载
│           └── evidence-matrix.md
└── refs/                             ← 不属于 skill，是证据库（36 篇 PDF + 10 篇对照）
```

`manifest.yaml` 里的 `../nature-shared/core/*` 是相对路径，**只有放进 `skills/` 下才解析得到**。放在别处会全部 404。

## 三、获取上游

本机没有 git。两种方式：

**方式 A（推荐，需 git）**

```
git clone https://github.com/Yuan1z0825/nature-skills.git
cd nature-skills
git log -1 --format=%H        # 记下 commit SHA，定版用
```

**方式 B（无 git）**

下载 `https://codeload.github.com/Yuan1z0825/nature-skills/zip/refs/heads/main`，解压后把
`nature-skills-main/` 重命名为 `nature-skills/`。

然后把本目录整体复制进 `nature-skills/skills/nature-rockmech/`。

## 四、与上游的边界（不要破）

| 允许 | 禁止 |
|---|---|
| 在本目录内新增/修改任意文件 | 修改 `nature-shared/` 下任何文件 |
| 用相对路径引用共享层 | 把领域内容写进共享层（会污染上游、git pull 冲突） |
| 覆盖 `paper_type` 与 `journal` 轴 | 覆盖 `section` 与 `language` 轴（已设计为回退上游） |

上游迭代快（`nature-polishing` 已到 v6.6.0），直接改原文件会在 `git pull` 时产生最难合并的 Markdown 冲突。这是本层存在的唯一理由。

## 五、同步上游更新与路径核对

```
cd nature-skills
git pull
# 若 upstream 的 manifest.yaml 结构变化（新增轴、改 condition 字段语法），
# 需要人工核对本目录 manifest.yaml 是否需要跟随
git log -1 --format=%H    # 更新记录的 commit SHA
```

触发人工核对的条件：上游改了 `always_load` 的文件名、改了 `references.on_demand` 的 `condition` 语法、新增了轴。只是片段内容更新则无需动作。

### 首次就位必做：路径核对

`manifest.yaml` 里指向 `../nature-shared/` 的 7 条路径是**上游结构假设**。第一次放进 clone 后必须核对：

```powershell
cd nature-skills\skills\nature-rockmech
$paths = Select-String -Path manifest.yaml -Pattern '\.\./nature-shared/[^ ]+' -AllMatches |
         ForEach-Object { $_.Matches.Value } | Sort-Object -Unique
foreach ($p in $paths) {
  $f = Resolve-Path $p -ErrorAction SilentlyContinue
  if ($f) { "OK   $p" } else { "MISS $p" }
}
```

- 全部 `OK` → 共享层引用有效，进入验收。
- 出现 `MISS` → 说明上游结构与假设不符。此时**不要改本层文件去适配**，先确认上游真实结构（`git ls-tree -r HEAD --name-only | Select-String 'shared|manifest'`），再决定是改路径还是去掉该条。

本层已做降级设计：`always_load_shared` 与三条共享 `on_demand` 缺失时**跳过而非报错**，`static/core/` 两个文件自带等价约束兜底。所以共享层不可用不影响本层工作，只影响与上游的一致性。

### 结构核实记录（2026-11-30）

上游已用 **git clone** 落到 `D:\AI storge\skill 制作\nature-skills\`：

```
commit  efcd39d975ef7db817c9513e91ea83f6556739eb
date    2026-11-28 02:24:26 +0000
msg     chore: update star history
clone   --depth 1（shallow，无历史；需要历史时 git fetch --unshallow）
```

> 本机 `github.com:443` 直连不通，系统代理在 `127.0.0.1:7900`。已在该仓库内设为本地配置：
> `git config http.proxy http://127.0.0.1:7900`。换机器或换代理端口要重设。

解压后实测结构：

```
skills/                 25 个技能目录（含 nature-shared、nature-polishing、nature-rockmech）
  nature-shared/core/    reader-workflow / paper-type-taxonomy / ethics / terminology-ledger
                         / consistency-sweep / main-text-discipline / discussion-argument-language ...
  nature-polishing/      SKILL.md + manifest.yaml v6.6.0 + static/ + references/ + agents/
scripts/                 validate-skill-metadata.py / validate-repository.py / validate-readmes.py ...
```

**交接单描述的架构成立**：`skills/` 包装目录、`nature-shared/` 共享层、router + manifest + axes 都在。

一个教训：`data.jsdelivr.com` 的包索引当时只返回 42 个文件、6 个顶层项（缺 `skills/`、缺 `nature-shared`），
而实际仓库有 35.9 MB。**第三方索引不可作为结构依据**，以 clone 结果为准。

zip 快照与 git 克隆逐文件比对后仅换行差异（CRLF vs LF），内容一致，说明先前用 zip 装的那一版没有走样。

三项上游校验全部通过：

```
python scripts/validate-skill-metadata.py   → 25 skill directories, 24 triggerable skills
python scripts/validate-repository.py       → 25 skill directories checked
python scripts/validate-readmes.py          → README validation passed
```

### 当前 git 工作区状态

```
 M README.md                ← 徽章 23→24
 M README_EN.md             ← 徽章 23→24
?? skills/nature-rockmech/  ← 本覆盖层（未跟踪）
```

**尚未提交**。要不要提交、提交信息怎么写、是否 fork 后向上游提 PR，由你决定；需要时说一句即可。

为加本技能，改过上游两处（**这是唯一的上游改动，git pull 时会冲突，需重放**）：

1. `README.md` / `README_EN.md` 的 skills 徽章：23 → 24
2. 两份 README 的技能索引表各加一行 `nature-rockmech`

上游校验器强制要求这两项，不加就是红的。重放方法：pull 之后重跑
`python scripts/validate-repository.py`，按报错补徽章与索引行即可。

### 就位后的自检

```powershell
cd nature-skills\skills\nature-rockmech
$paths = Select-String -Path manifest.yaml -Pattern '(\.\./nature-shared/|static/|references/)[^ ]+' -AllMatches |
         ForEach-Object { $_.Matches.Value } | Sort-Object -Unique
foreach ($p in $paths) { if (Test-Path $p) { "OK   $p" } else { "MISS $p" } }
```

预期全部 `OK`。`../nature-shared/` 的 7 条是跨目录引用，也是上游唯一允许离开技能目录的目标
（`check_manifest_path` 里写死了这条规则：`referenced path may only leave the skill directory for ../nature-shared/`）。

## 六、证据库与规则出处

`references/evidence-matrix.md` 记录 36 槽范文的反推结果，片段里每条规则挂编号（`[E23]`）。
PDF 全文抽取副本在 `_work/txt/`（不在 skill 内，属工作目录）。

规则改动流程：
1. 先在 `evidence-matrix.md` 补证据
2. 再改片段
3. 最后更新片段里的编号

反过来做（先改片段后找证据）会让编号失真，本层就退化成"又一个凭印象写的 prompt"。

## 七、当前状态：Beta

**目标刊：英文工程刊。** 四个 journal 值全部是英文刊，中文稿投英文刊时语言层用 `zh-to-en`（继承自 `nature-polishing`）。

已达 Beta 的依据：35 篇工程刊全文 + 10 篇 Nature Portfolio 全文抽取完毕，12 维规则反推完成，36 槽 + N01–N10 全部有引用。

**核心发现（2026-11-30 第三批样本后）：Nature Portfolio 不是一个写作体例，是四层。**

| 层 | 样本 | 主图 | Extended Data | `we`/千词 | `here we` | 摘要 |
|---|---|---|---|---|---|---|
| 旗舰 / Nat Geosci | N01–N03 | 5–6 | 7–8 | 7.1–7.5 | 有 | 现象→缺口→`Here we` |
| Nature Communications | N10 | 6 | 0 | 4.4 | 有 | 同上 + Code availability |
| Communications 系列 | N04 | 7 | 0 | 2.2 | 有 | 同上 + 量化 |
| Scientific Reports | N05–N09 | 12–24 | 0 | 0.0–0.3 | **0/5** | 工程刊式 |

**不宣称 Stable 的原因**：

- 规则尚未在真实投稿稿件上验证（上游对 Stable 的定义是"已在真实学术内容上验证"）；
- Scientific Reports 层 5 篇全部来自同一刊；npj 系列与 Communications Earth & Environment 仍未测；
- 旗舰刊（Nature / Nat Geosci）本身仍无卸压题材样本（N10 是 NatComms 的断层力学）；
- 网格无关性仅 3/35 工程刊、0/10 Nature 系报告，故只能写成建议而非硬规则；
- 阻尼样本仍只有局部阻尼（E12 与 N06），无一篇给 Rayleigh 参数。

已关闭的缺口（2026-11-30）：

- ~~Nature 系无对照样本~~ → N01–N04
- ~~Nature 系无卸压主题样本~~ → N05、N07
- ~~Nature 系无数值主导样本~~ → N06（理论+试验+PFC3D+FLAC3D）、N10（纯数值双尺度）
- ~~高门槛层无数值样本~~ → N10（Nature Communications）
- ~~岩爆数值类无样本~~ → N08（断层滑移型，FLAC3D 动力模块）、N09（能量驱动 + 分类控制）

**顺带证伪了一条旧规则**：Nature 系并不用 `for the first time`（7 篇全 0 次，35 篇工程刊也全 0 次）。真正的分层标记是第一人称密度、`here we` 的有无、主图与 Extended Data 的配比。详见 `references/evidence-matrix.md` 第六节。

关闭剩余缺口需要：SciRep 层再补 2–3 篇（其他 Nature Portfolio 子刊）+ 一轮实投。

## 八、验收方法

先跑本层自带自检（三条断言：manifest 路径全部存在、每个 `[E##]` 都能在证据矩阵查到、SKILL.md 与 manifest 的 name 一致）：

```
cd nature-skills\skills\nature-rockmech
python tests\test_manifest_paths.py
# paths checked: 20 / evidence IDs: 36 in matrix, 35 cited / PASS
```

当前已知「未被任何片段引用」的只有 E31 —— 它没有 PDF，只用于证据矩阵里记录缺口。

再跑上游三项校验，应全绿：

```
cd ..\..
python scripts\validate-skill-metadata.py
python scripts\validate-repository.py
python scripts\validate-readmes.py
```

最后拿一段真实段落（最好是自己的稿子）跑一遍，检查三件事：

1. 实际加载了哪些片段？（对照 `manifest.yaml` 的两条轴）
2. 输出是否按 `static/core/output-format.md` 的五步走？
3. 每条判断是否挂了编号，编号是否能在 `evidence-matrix.md` 里查到？

三项全过才算装好。
