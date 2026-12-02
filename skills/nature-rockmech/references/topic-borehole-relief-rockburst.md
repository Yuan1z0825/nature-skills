# 主题基线 · 钻孔卸压 与 冲击地压（rockburst）

## Contents

- [零 · 先避开一个语义陷阱](#零--先避开一个语义陷阱)
- [一、卸压类论文的证据链（四段式）](#一卸压类论文的证据链四段式)
- [一之一、五个 Nature Portfolio 卸压/岩爆样本的实测参照（N05–N09）](#一之一五个-nature-portfolio-卸压岩爆样本的实测参照n05n09)
- [二、岩爆/冲击地压类论文的证据链](#二岩爆冲击地压类论文的证据链)
- [三、这个主题最容易犯的四个越界](#三这个主题最容易犯的四个越界)
- [四、术语与符号（主题专用）](#四术语与符号主题专用)
- [五、结构模板](#五结构模板)
- [六、交稿前自检](#六交稿前自检)

> 定位：`paper_type` 片段管「试验类/数值类论文怎么写」，本文件管「**这两个主题的论文该拿什么当证据、结论能推到哪**」。
> 为什么单独成文：卸压类与岩爆类有固定的证据链要求，写进 paper_type 会污染其他子方向（写成"每篇都像卸压论文"）。
> 证据编号对应 `references/evidence-matrix.md`。`[推断]` = 无范文支撑。

---

## 零 · 先避开一个语义陷阱

**`pressure relief` 在岩石力学文献里有两个完全不同的意思：**

| 含义 | 典型语境 | 样本 |
|---|---|---|
| 应力卸压（本文档的主题） | 钻孔卸压、顶板预裂、卸压开采 | E23、E24 |
| 排水降压（渗流） | 隧道排水孔降低衬砌外水压 | **E26（TUST 2023）** |

E26 标题为 `Analytical study on the seepage field of different drainage and pressure relief options for tunnels in high water-rich areas` —— 此处的 pressure relief 指排水降压，与应力卸压无关。**它的论证结构（解析解三重验证）不能搬来解释卸压钻孔。**

写稿时若同时涉及两者，必须分别定义，例如 `stress relief (mechanical)` 与 `drainage relief (hydraulic)`。

---

## 一、卸压类论文的证据链（四段式）

实测最完整的结构是 E23，四段递进：

```
1. 卸压效果的评价指标（先定义"怎么算卸压有效"）
2. 室内验证（相似材料 / 含孔试样，变量隔离）
3. 参数优化（孔数、孔径、间距、布置）
4. 现场应用与效果（对照段、监测指标、时间窗）
```

### 第 1 段 · 先给指标，再谈效果

E23 给了三个互相独立的指标：

- **能量耗散指数**（energy dissipation index）
- **强度折减指数**（strength reduction index）
- **局部起裂与扩展程度**（local fracture initiation and propagation degree）

写法要求：每个指标给公式 + 参数含义 + 计算所需数据。三指标并用是为了避免单一指标被质疑"选得刚好支持结论"。

`[推断]` 若只用一个指标，需在方法段说明为何该指标足以代表卸压效果。

### 第 2 段 · 室内验证要隔离变量

E23 的做法值得照抄：

- 用煤相似材料（W/C = 0.4）而非真煤，理由要写明（可重复性、缺陷可控）
- 两组 Case：`Case 1 - Different numbers of drilling holes`、`Case 2 - Same number of holes but different arrangements`
- **孔数**与**布置**分两节讨论，不混在一节

直接含义：卸压参数优化类稿件，变量必须一个一个隔离。同时改孔径和间距再报"效果最好"，审稿人无法判断是哪个参数起作用。

### 第 3 段 · 参数优化要给可执行区间

E24 的现场试验给了四组设计参数，这是工程刊最认的形态：

| 参数 | E24 的处理 |
|---|---|
| 预裂角度与高度 | 单独小节 `3.2.1 Roof presplitting angle and height` |
| 装药量与孔距 | 单独小节 `3.2.2 Blasting charge and hole distance` |
| 临时支护 | 单独小节 `3.2.3 Temporary support` |

每个参数给数值、给选取依据、给现场约束（设备能力、地质条件）。

### 第 4 段 · 现场效果必须有对照

三种可接受的对照设计：
- 处理段 vs 未处理段（同巷道不同区段）
- 处理前 vs 处理后（同区段时间序列）
- 试验巷道 vs 相邻巷道

E24 同时监测三处：`retained roadway`、`trial roadway`、`active working face` —— 三点对照，比单点前后对比强得多。

监测指标与时间窗必须给：监测什么（位移、微震事件率、能量）、监测多久、取样频率。

---

## 一之一、五个 Nature Portfolio 卸压/岩爆样本的实测参照（N05–N09）

五篇都是 *Scientific Reports*，都在你的方向上。它们不在旗舰层那一套（见 `evidence-matrix.md` 6.3），写法与 IJRMMS 基本同构，可直接当**同类稿**参照。

| ID | 主题 | 图 | 表 | 证据构成 | 摘要结构 |
|---|---|---|---|---|---|
| N05 | 卸压巷道防冲机理与综合防治（长壁工作面） | **22** | 4 | 理论 + 数值 + 现场应用 | `As a novel method… has been proposed` → 工程背景 → `Firstly… Then…` → **五个百分比**的结果堆叠 |
| N06 | 采动加载下三重钻孔卸压响应与极限 | **16** | 6 | 理论 + 试验 + PFC3D + FLAC3D | **一套证据一句话**，四段并列 |
| N07 | 平行长距大直径钻孔（LDBP）布置参数研究 | 12 | 1 | 理论 + 数值 | `To address the challenge of coordinating…, this study proposes…` → 机理 → 参数 → 现场识别判据 |
| N08 | 断层影响下动静载特征与冲击地压诱发机理 | 12 | 1 | **纯数值**（FLAC3D 动力模块，全流程：断层形成→采动诱发滑移→采场动力响应） | `The fault slip type rockburst has the characteristics of…` → 工程背景 → `Research shows that:` → 量化机理 |
| N09 | 采动巷道围岩能量驱动破坏机理与分类控制 | **24** | 3 | FLAC3D + 现场验证（两矿） | `The energy evolution … has a crucial impact` → 能量分布 → 双判据分类 → 分类对应技术 → 现场验证 |

### 可直接照抄的五点

**1. N06 的摘要结构 —— 混合型论文的最佳范本**

```
Theoretical results show … (扩容与塑性区、卸压能力衰减)
Laboratory tests reveal a 30.9% increase in peak strength when loading rates
  rise from 0.1 to 1.5 mm/min …
PFC simulations demonstrate tensile-dominated crack development …
FLAC3D simulations further confirm reduced plastic zone extent …
This work provides theoretical and engineering foundations for …
```

每套证据一句话、每句带一个量化结论、最后一句落到设计基础。这比 `mixed.md` 里 M1/M2/M3 的分类更省事——**分类是给你判断用的，这个骨架是给你写摘要用的**，两者不冲突。

**2. N05 的摘要密度 —— 工程刊/SciRep 层允许百分比堆叠**

`daily energy release is reduced by 80.8%`、`large energy events are reduced by 90%`、`stopping wall deformation reduced by 25%`、`roof subsidence by 90.3%`、`floor heave by 77.9%`、`remaining 75% area is no impact danger area`。

六个数字塞进摘要后三分之一。**旗舰层不能这么写**（N01–N03 摘要各只有一个主数字），但投工程刊或 SciRep 这样写反而显得证据扎实。

**3. N07 的落点 —— 参数研究要给"现场可识别的判据"**

不是笼统的"给出优化参数"，而是：`The optimal location for LDBP is the interface between the plastic and elastic zones, which in practice in situ can be identified reliably using the drilling-cuttings method`。

一个几何位置 + 一个现场识别方法（钻屑法）。**建议把这条作为标准写法**：优化结论必须配一个现场能测/能判的指标。

**4. N08 的路径 —— 纯数值论文的摘要怎么写得像有证据**

`put forward the "fault formation - mining induced fault slip - dynamic response of stope" whole process numerical simulation method`，然后 `Research shows that:` 起头报三条量化结论（应力集中系数 1.33、影响范围约 140 m、地震矩 M0 指数增长）。

启示：**纯数值论文不报试验也能立住，条件是给出阶段化方法名 + 三条量化结果**。写成"本文用 FLAC3D 模拟了某矿"是站不住的。

**5. N09 的落点 —— 判据 + 分类 + 分类对应技术，三段式**

`K ≥ 1 and V ≥ 1 → impact instability`；`V < 1 → large deformation failure`，然后每类给一套控制技术（`Multi-Level pressure yielding` / `Relief-Support`），最后两个矿现场验证。

这比本文档第二节写的"防治要落到可执行原则"更具体：**分类判据 → 每类一种技术 → 多矿验证**。

### 三条与本文档其他部分的呼应

- N05–N09 全部 **0 张 Extended Data、12–24 张主图**，与 IJRMMS 的图表习惯一致 → 投 SciRep 不要按旗舰层砍图
- N05 用 `novel` 4 次、N07 用 1 次 → **SciRep 层允许 `novel`**，旗舰三篇 0 次
- N06 的 `limitation` 出现 4 次，接近工程刊做法 → 投 SciRep 保留 Limitations 段落是安全的，不必删
- N08、N09 都不报网格无关性、不报阻尼 → 见 `numerical.md` 的同名说明

---

## 二、岩爆/冲击地压类论文的证据链

### 第 1 步 · 分类先行

E19（综述）把 rockburst 分成多类，`strainburst`（应变型）出现 65 次、`fault-slip rockburst` 并列。**开篇必须明确本文讨论哪一类**，否则结论无法归属。

实测：E30 明确研究对象是 `steeply inclined and extremely thick coal seams (SIETCS)` 的压缩+撬曲耦合型；E36 明确是 `true-triaxial unloading` 条件下的应变型。

### 第 2 步 · 判据/指标给公式与分级

| 样本 | 指标 | 要求 |
|---|---|---|
| E27 | 峰值强度储能指数 | 给公式、给分级阈值、说明与既有指数的关系 |
| E28 | 储能与释放潜力（ESE/DSE/ISE 等） | 给线性关系式 + CoV |
| E19 | LERR 等能量指标 | 给定义并讨论其局限 |

规则：**指标必须能算**。给名称不给公式是该主题最常见的退稿理由。

### 第 3 步 · 前兆要给参数、阈值、命中情况

微震与 AE 前兆的三种写法：

| 写法 | 参数 | 样本 |
|---|---|---|
| 多参数统计描述 | 七参数：事件数 MN、能量 ME、视体积 MV、事件率 MNR、能量率 MER、视体积率 MVR、发展天数 DD | E32（附 Mean/Std/Min/Max 表） |
| 三前兆量 + 数值对照 | 视应力、视体积、主频；分前震/主震/余震三段预测 | E21 |
| 时空演化规律 | 微震与 AE 的空间迁移与时间加速 | E29 |

要求：
- 每个预警参数给**阈值**与**阈值确定方法**（统计分位、历史事件回溯、机器学习分类）
- 给**命中率与误报率**（E32 用分类器，必须报性能指标）
- 区分**前震 / 主震 / 余震**三阶段的判据（E21 的做法）

### 第 4 步 · 防治要落到可执行原则

E30 的落点是 `principles for its prevention` —— 防治原则，不是"建议加强支护"。

合格落点示例（据样本归纳）：
- 卸压方式选择（钻孔 / 预裂 / 爆破）与适用条件
- 参数区间（孔径、间距、角度、高度、装药量）
- 支护形式与让压量（E33 的锚注加固给出界面强度提升的理论式 + 现场对比）
- 预警阈值与响应流程

---

## 三、这个主题最容易犯的四个越界

| 越界 | 表现 | 修法 | 依据 |
|---|---|---|---|
| **相似材料 → 真煤** | 用 W/C=0.4 的相似材料结论直接说"煤体卸压效果" | 明确相似材料与原煤的对应关系与偏差 | E23 明确写相似材料配比与理由 |
| **实验室尺度 → 现场** | Φ50 试样含孔结论 → 现场孔径设计 | 中间必须有现场试验或数值尺度过渡 | E24 是现场试验，E25 是数值尺寸效应 |
| **判据 → 预测** | 提出储能指数就说"可用于岩爆预测" | 预测需给命中率/误报率与阈值 | E32 用分类器并报性能；E21 给三阶段判据 |
| **单一指标 → 结论** | 只用一个指数就断言卸压有效 | 至少两个独立指标，或论证唯一指标的充分性 | E23 用三指标 |

---

## 四、术语与符号（主题专用）

| 项 | 建议 | 注意 |
|---|---|---|
| rockburst / rock burst | 全文择一 | 2021 后 IJRMMS/RMRE 偏 `rockburst`；TUST 与 2010s 偏 `rock burst` |
| strainburst | 分类术语，非 rockburst 简写 | E19 用 65 次，须与 fault-slip 并列使用 |
| pressure relief | 必须限定为 mechanical | 与 drainage relief 区分（E26 陷阱） |
| destressing | 与 pressure relief 同义，择一 | 不要与 de-stress 混写 |
| 卸压孔 | `pressure relief borehole` / `large-diameter borehole` | E23 用 drilling；孔径须给数值 |
| σcd | 体积应变反转点 | 卸压效果的核心判据，必须给体积应变 |
| 能量指标 | ESE / DSE / ISE / LERR | 首次出现给全称，E28 有完整符号表可参考 |

---

## 五、结构模板

### 卸压类（对应 paper_type: experimental 或 numerical）

```
1. Introduction（工程背景：冲击地压危害 → 卸压是主流手段 → 现有参数选取靠经验）
2. 卸压效果评价指标（公式 + 依据）
3. 室内试验 / 数值模型（相似材料或含孔试样；变量隔离）
4. 参数影响（孔数 → 布置 → 孔径 → 间距，逐项）
5. 现场应用（设计参数 + 三处对照监测 + 时间窗）
6. Discussion（与既有研究对照；适用条件）
7. Conclusions（可执行参数区间 + 边界）
```

### 岩爆类（对应 paper_type: experimental 或 mixed）

```
1. Introduction（灾害背景 → 分类归属 → 判据/前兆的缺口）
2. 试验或监测方法（真三轴卸荷 / 微震系统 / AE 系统，参数齐全）
3. 力学与能量响应（含体积应变与特征点）
4. 判据或指标（公式 + 分级）
5. 前兆与预警（参数 + 阈值 + 命中率）
6. 防治原则（可执行）
7. Limitations（尺度、维度、数据）
```

---

## 六、交稿前自检

1. `pressure relief` 是否明确是应力卸压而非排水降压？
2. rockburst 拼写是否全文统一？strainburst 是否只在分类语境使用？
3. 卸压效果是否 ≥2 个独立指标？每个指标是否给公式？
4. 室内试验的变量是否逐个隔离（孔数、布置、孔径、间距分开）？
5. 相似材料与原煤的偏差是否声明？
6. 现场部分是否有对照设计（处理/未处理、前/后、试验/相邻）？
7. 监测指标、时间窗、取样频率是否给全？
8. 判据是否给公式、阈值、分级？
9. 预警参数是否给阈值确定方法与命中率/误报率？
10. 防治结论是否给到可执行参数或原则，而非"加强支护"？
11. 结论的外推边界是否与 Limitations 一致？
