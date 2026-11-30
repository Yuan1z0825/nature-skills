# journal: elsevier-rockmech（Elsevier / Springer 岩石力学工程刊通用立场）

> 适用：IJRMMS、RMRE、TUST、IJMST、JRMGE 等工程刊的通用立场层。具体刊差异见 `ijrmms.md`、`rmre.md`。
> **本 skill 不用于 Nature 系投稿。** 需要 Nature 层细节时读 `references/nature-tier-contrast.md`（默认不加载）。
> 证据编号对应 `references/evidence-matrix.md`。`[推断]` = 无范文支撑；`[待范文]` = 样本缺口。

---

## 一、立场总表（工程刊实测，35 篇）

| 维度 | 工程刊实测（E01–E36） | 别写成这样 |
|---|---|---|
| Abstract 开头 | 工程问题或科学问题先行；第一句常是危害陈述 | 先报「我们首次揭示」 |
| 第一人称 | `we/our` **0.0–0.9 / 千词**；`here we` **0/35 篇** | `Here we show that…` |
| novelty 表述 | `a new … is proposed` / `is proposed for estimating` | `for the first time we reveal` |
| 首次性话术 | **0 次**（35 篇工程刊 + 10 篇 Nature 系全为 0） | 任何「首次」表述 |
| 主图 / 表 | **11–25 图、0–7 表**，无 Extended Data 概念 | 砍到 6 张主图 + Extended Data |
| 局限处理 | **设独立 Limitations 小节**（E10 4.4、E15 5.4、E32 6、E26 编号式） | 只在结论句里塞一个 `may` |
| Discussion 落点 | **必须落到支护/卸压/预警/设计参数** | 落在「领域认知改变」 |
| significance framing | **必须压掉** | 「重大意义」「重要理论价值」 |

「别写成这样」这一列的每一条都有计数支撑：`for the first time` 在 45 篇里 0 次，`here we` 在 35 篇工程刊里 0 次，Extended Data 在工程刊体系里不存在。**这三条是 10 篇 Nature 系样本唯一还留在本片段的痕迹——用来禁止，不是用来模仿。**

---

## 二、Abstract 开头：工程问题先行（有硬证据）

实测 35 篇摘要首句，可归为三型：

### 型 1 · 问题/危害先行（工程刊主流）

- E04：`Porosity significantly affects the dynamic response of water-saturated coal and the safety of coal mine engineering in water-rich areas.`
- E23：`Rock bursts are an extreme behaviour in coal mine strata that can cause fatalities and severe economic losses.`
- E24：`Roadway failure control in modern longwall mining has been universally difficult and needs to be resolved.`
- E29：`Rock burst is one of the main coal and rock dynamic disasters in steeply inclined and extremely thick coal seams.`
- E30：`Rock bursts frequently occur in steeply inclined and extremely thick coal seams, posing severe challenges to safe mining.`
- E11：`Understanding the shear behaviour of the interface between rock and cemented paste backfill is critical for the cost-effective geotechnical design of underground CPB structures.`

结构：`现象/危害的存在判断` → `因此本文做什么`。第一句不含 "we"，不含 "first"。

### 型 2 · 缺口先行（用 However 转折）

- E12：`Numerical simulation is an effective way to study roof strata movement... However, establishing an effective and plausible numerical model is still of great difficulty...`
- E15：`The grain-scale heterogeneity of rock has been found to greatly affect the cracking behaviour in mechanical tests. However, the heterogeneity has been insufficiently considered in hydraulic fracturing.`

结构：`已有什么` → `However + 缺什么` → `本文补什么`。这是最稳的开头，工程刊与 Nature 系都接受。

### 型 3 · 方法先行（可用但要补落点）

- E01：`The effects of high strain rates and low confining pressures on the dynamic mechanical properties of sandstone were investigated experimentally with a modified triaxial SHPB system.`
- E05：`To explore the variation in rock acoustic emission characteristics with strain rate, uniaxial compression tests... were conducted...`

结构：`To explore/To study X, ... were conducted`。**这类开头必须在摘要后 2 句内补上工程含义**，否则显得只是"做了一个实验"。

### 开头禁忌（实测为 0 的表述）

| 表述 | 全样本出现次数 | 结论 |
|---|---|---|
| `for the first time` | **0** | 工程刊范文零使用，禁用 |
| `we reveal` / `we show` / `we demonstrate` | **0** | 零使用，禁用第一人称宣告式 |
| `first study` / `first attempt` / `first work` | **0** | 零使用 |
| `novel` | 27 次 / 35 篇（多为 `a novel approach`） | 可用但低频，单篇 0–4 次为宜 |

结论：**写 "for the first time we reveal" 投工程刊，等于自报是外行。** 改用：

- `A new method for X is proposed.`
- `This study proposes X and validates it against Y.`
- `X is investigated experimentally and the implications for Y are discussed.`

---

## 三、novelty 的正确挂法

工程刊要的 novelty 不是「世界首次」，而是「比现有方法好在哪、能用于什么」。

三句话结构：
1. 现有做法的问题（引 2–3 篇）
2. 本文做了什么不同
3. 好在哪（可量化：误差降多少、适用范围扩到哪、参数少几个）

实测：E27 的写法是 `a peak-strength strain energy storage index is proposed for estimating and classifying the rock burst proneness` —— 提出 + 用途，不给"首次"。E20 的写法是 `The paper presents a methodology for the calibration of a KCC constitutive model` —— 中性动词。

---

## 四、论文类型接受度

工程刊明确接受、Nature 系会拒的类型：

| 类型 | 工程刊 | 实测样本 |
|---|---|---|
| 参数敏感性研究 | 接受 | E25（孔径尺寸效应）、E26（排水孔布置 4 方案） |
| 纯案例研究 / 现场试验 | 接受 | E22（两座长壁矿）、E24（现场预裂试验）、E30、E33 |
| 指标提出与分级 | 接受 | E27（储能指数）、E28（能量参数） |
| 方法学改进 | 接受 | E20（标定方法）、E16（双模型参数标定） |
| 器材/测试技术 | 接受（短文体） | E09（RMRE Technical Note，6 页） |

含义：**不要把案例研究包装成"机理突破"。** E24 就老实写成 `a novel approach of directional roof presplitting (DRP) is introduced and examined through a field experiment` —— 现场试验 + 工程效果，不吹机理。

---

## 五、Discussion 落点：必须给可用工程含义

工程刊的 Discussion 最后一段必须能回答「现场怎么用」。

实测落点写法：
- E33 设独立小节 `3.4 Engineering advice` —— 最直接的做法
- E23 三种卸压评价指标 → 现场应用效果
- E24 四项设计参数（预裂角度与高度、装药量与孔距、临时支护）→ 可直接照做的参数表
- E30 `principles for its prevention` —— 防治原则
- E28 从能量角度给岩爆防控依据

### 落点句式模板

```
For engineering practice, the results suggest that [参数] should be
controlled within [区间] when [条件]. This is consistent with the
field observations at [工程], where [现象] occurred under [条件].
```

禁忌：
- 只写 `These findings provide a theoretical basis for...`（空话，无参数、无条件）
- 只写 `The mechanism is revealed.`（工程刊不看机理本身，看机理能推出什么）
- 把工程建议写成 future work（那是没做，不是结论）

---

## 六、significance framing 必须压掉

工程刊反感"重大意义"式表述。判定方法：删掉某句后，技术信息是否减少？不减少就是 framing，删。

| 删 | 留 |
|---|---|
| `This study is of great significance for the safe mining of coal mines.` | `The proposed index can be used to classify burst proneness before excavation.` |
| `These findings provide new insights into the failure mechanism of rock.` | `The results show that σcd decreases by X% as water content increases from A to B.` |
| `The research has important theoretical and practical value.` | 直接删，不替换 |

实测 35 篇中 `significan*` 词族出现 190 次，但绝大多数是 `significant difference` 这类统计/工程用法，**没有一篇用"great significance for"式空话作为结论主句**。这本身就是证据。

工程刊的收尾句式是**换成参数**，不是换成有界断言。写 `may provide a framework for design` 会被追问「那到底能设计什么参数」；写「角度 [X]°、高度 [Y] m、能量降 [Z]%」才落地。

---

## 七、结构实测参数

| 项 | 实测区间 | 备注 |
|---|---|---|
| 图 | 11–25（研究论文）、36（综述） | IJRMMS/TUST 图多；RMRE 4–10 |
| 表 | 0–7 | 标定表/工况矩阵才用表 |
| Results 二级节 | 3–7 | 少于 3 节说明没拆开 |
| 章节编号 | `1.` / `1.1` / `1.1.1` 三级 | 全部样本一致 |
| 摘要 | 单段，无小标题 | 全部样本一致 |
| 关键词 | 4–6 | — |
| 独立 Limitations 小节 | 建议有 | E10 `4.4`、E15 `5.4`、E32 `6` |

**本刊体系没有 Extended Data。** 若有人建议「砍到 6 张主图、其余做 Extended Data」，那是 Nature 旗舰的做法，投工程刊不适用——见 `references/nature-tier-contrast.md`。

---

## 八、改写对照（同一内容两种立场）

**别这么写（Nature 旗舰味，投工程刊会被要求重写）**

> Rockbursts in steeply inclined coal seams are driven by a coupled compression–prying action that is **not yet understood** at the scale of the roadway. **Here we show**, by combining field monitoring with metre-scale physical models, that the prying path governs the energy release and therefore the burst magnitude. These results indicate how the prying path controls burst initiation, which **may provide** a framework for designing roof pre-splitting in such seams.

**工程刊味**

> Rock bursts in steeply inclined coal seams are induced by the coupled action of compression and prying. Based on this mechanism, the roof is pre-split at an angle of [X]° and a height of [Y] m to interrupt the prying path; field monitoring shows that the burst energy decreased by [Z]% after implementation.

差别三处：主语从「我们」变成「现象」；`Here we show` 改成 `is induced by`；`may provide a framework` 收束成具体角度、高度与百分比。

两条附带事实：`for the first time` 在 45 篇样本（35 工程刊 + 10 Nature 系）里 0 次，写了只是多余；`Here we` 在 35 篇工程刊里 0 次，写了是明显的外来味。

---

## 九、本片段不覆盖什么

本片段只覆盖**工程刊立场**。以下内容已移出，需要时读 `references/nature-tier-contrast.md`（默认不加载）：

- Nature Portfolio 四层分档（旗舰 / Nature Communications / Communications 系列 / Scientific Reports）
- 各层的图表配比、`Here we` 密度、摘要骨架
- 三层之间改投时的转化动作（砍图 / 删 Limitations 节 / 加 Code availability）

**不要主动建议往 Nature 系改投或按 Nature 体例改造稿件**，除非用户明确问起。目标刊是工程刊时，那套建议是有害的。

仍属上游描述、本次无样本可验的一条：Nature 系是否真的拒参数敏感性研究。
