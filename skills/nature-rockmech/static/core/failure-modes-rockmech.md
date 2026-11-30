# 岩石力学论文失败模式（领域覆盖层）

> 用途：在审稿人开口之前把问题拦住。每条模式给：症状 → 审稿人会怎么问 → 修法 → 证据编号 → 自检问句。
> 编号对应 `references/evidence-matrix.md`。`[推断]` = 无范文支撑的通用惯例。
> 本文件替代 `nature-polishing` 的通用 `failure-modes.md`，但保留其结构约定：先定位症状，再改文本，不直接重写。

---

## 模式 1 · 条件不可复现

**症状**：方法段只写"试样在 RMT-150C 上以位移控制加载至破坏"，没有直径、高径比、端部处理、含水状态、控制速率数值。

**审稿人会问**：
- What is the height-to-diameter ratio and how were the end surfaces prepared?
- Was the loading displacement-controlled or stress-controlled, and at what rate?
- What was the moisture condition, and how was saturation achieved?

**修法**：按 `terminology-baseline.md` 第三节的 8 问逐项补。位移控制必须给 mm/min，率相关研究同时给换算后的 s⁻¹。

**证据**：E02 给到"0.1 MPa/s 加围压、0.05 mm/min 加轴压"并给设备量程；E10 同时给 `0.3 mm/min (5.0×10⁻⁵ s⁻¹)`；E28 按 ISRM 给标准尺寸与等效加载速率。反例是只写"位移控制"而不给速率的稿件。

**自检**：把方法段交给一个没做过这个实验的人，他能不能照着复现？不能就是这条。

---

## 模式 2 · 重复数不足却报显著

**症状**：n=3 但正文只写"强度提高 23%"，没有离散度；或 n=1 却用"显著"。

**审稿人会问**：
- How many specimens per condition?
- What is the standard deviation or coefficient of variation?
- Is the reported difference larger than the specimen-to-specimen scatter?

**修法**：n=3 是岩石力学常态，可以接受，但必须给出以下任一：
- 逐个列个体值 + 均值（E06：0.78/0.85/1.26 → 均值 0.96 MPa）
- 均值 ± 标准差（E28：标准差 17.25% / 12.07%）
- 均值 + 变异系数（E28 报 CoV 最大 <1.51%）
- 统计描述表（E32：Mean / Std / Min / Max 七参数表）

**证据**：E06、E28、E32。E04 的做法更前一步——把"避免离散性"写进试验设计（同一应变率 94–105 s⁻¹ 下测三件），这是最强的处理。

**自检**：报出的差值是否大于该组的标准差？不大于就不能用"提高/降低"这种因果措辞。

---

## 模式 3 · 曲线不报定义

**症状**：只有一条应力-应变曲线，没标特征点；峰值强度取法不明；不透给体积应变。

**审稿人会问**：
- How was peak strength determined — maximum stress or a specified strain level?
- Was the compaction stage included in the strain calculation?
- Do you report volumetric strain? Where is the dilation onset?

**修法**：
- 峰值强度：说明取最大值还是指定应变处（E28 给定义再给值）
- 压密段：明确是否包含、从哪一点起算
- 体积应变：常规三轴给 εv = ε1 + 2ε3（E02 直接写出公式）
- 特征点：标出裂纹闭合点、σci、σcd（E02 标 A 点为闭合、C 点为体积应变过零；E03 定义 σcd 为体积应变反转点）

**为什么这条重要**：卸压类、岩爆类研究的核心证据就是**扩容起点**，即体积应变反弯点。不给体积应变，结论没有支点。E03、E08、E17 三篇都直接用 σcd 作为判据或模型阈值。

**证据**：E02、E03、E08、E27。

**自检**：把曲线图遮住，只看正文，能不能重建这条曲线的关键点？不能就是这条。

---

## 模式 4 · 声发射数据无筛选标准

**症状**：写"AE 活动随应力增加而增强"，但不给门槛值、探头布置、去噪方法、RA-AF 分界依据。

**审稿人会问**：
- What was the detection threshold and preamplifier gain?
- How many sensors, and where were they mounted?
- How were tensile and shear events separated — what is the RA/AF boundary?
- What were PDT/HDT/HLT settings?

**修法**：按 `terminology-baseline.md` 第四节补齐。实测通行的默认值是前置放大 40 dB、门槛 45 dB（E05、E07、E36 三篇一致）；采样率 E05 用 40 Msps（SHPB）与 10 Msps（常规）；E05 给出 PDT 200 μs / HDT 800 μs / HLT。

RA–AF 分界必须给依据：E05 用 k-means 对 RA、AF、幅值、主频四参数聚类，属可复现写法。只写"低 RA 高 AF 为张拉型"而无分界线数值或聚类方法，不合格。

**证据**：E05、E07、E09、E36。

**自检**：审稿人能否用你给的方法段重新跑一遍 AE 分类？不能就是这条。

---

## 模式 5 · 数值模拟循环论证

**症状**：用同一组试验数据标定本构参数，再用同一组数据"验证"模型；不报网格、边界、阻尼。

**审稿人会问**：
- Which dataset was used for calibration and which for validation?
- Is the model result independent of mesh size?
- What boundary conditions and damping were applied?
- How were the micro-parameters determined?

**修法**（三件必做）：
1. **标定集与验证集分开**。E20 用单轴与常规三轴标定 KCC 参数，用巴西劈裂与动态试验验证；E26 做三重验证（数值软件 / 已有解析解 / 参数研究）。
2. **网格无关性显式验证**。E13 用两种网格尺寸对比并声明"almost insensitive to mesh size"，是唯一显式表述；E20 做网格敏感性研究并给特征单元长度 1.25 mm。
3. **边界与阻尼必报**。E20 给"两块刚性墙、下墙固定、上墙位移加载"；E13 给"底面竖向位移约束、顶面施加位移增量"；E12 给局部阻尼系数 0.1 并给临界时间步公式；E22 给"大模型算出的应力分量作为子模型应力边界"。

**注意**：现有 35 篇里**没有一篇给出 Rayleigh 阻尼的具体参数**，只有 E12 给局部阻尼 0.1。所以规则只能要求"声明阻尼类型与系数"，不能要求"必须用 Rayleigh 阻尼"——那是 `[推断]`。

**证据**：E12、E13、E20、E22、E26。反例：E16 自陈"多节理角度下细观参数不一致"，说明标定一致性本身是可被攻击点。

**自检**：标定用的图与验证用的图是不是同一张？是就是这条。

---

## 模式 6 · 结论越界

**症状**：Φ50×100 mm 试样的单轴结论，直接写成"可用于现场支护参数设计"。

**审稿人会问**：
- Is the conclusion valid at field scale?
- Does the monotonic loading result apply to dynamic disturbance?
- Is the uniaxial result transferable to true-triaxial or unloading paths?

**修法**：每条结论后面能回答"这个边界在哪"。三段式：
- 本文证据覆盖到哪（试样尺度、加载路径、率范围）
- 外推需要什么条件（现场应力状态、尺度效应、动力扰动）
- 明确不外推的部分（写成 limitation，不写成 future work）

**证据**：E10 的 `4.4 Limitations and future work` 是结构范本；E32 的 `6 Discussion and Limitations`；E15 的 `5.4 Limitations and extending to 3D`；E26 用编号式列出三条适用边界；E25 承认设备限制导致机理不可研究；E17 承认 3D 建模成本导致边界条件受限。

**自检**：把结论句里的主语从"试样"换成"岩体"，句子还成立吗？不成立就必须加限定。

---

## 模式 7 · 术语与符号漂移

**症状**：正文 rockburst，图题 rock burst；σc 一会儿是 UCS 一会儿是围压；同一表里 MPa 与 GPa 混排。

**审稿人会问**：审稿人通常不逐条指出，但会在决定信里写 "the manuscript requires careful language editing"，这比技术质疑更难缠。

**修法**：按 `terminology-baseline.md` 建账，先锁术语、再锁符号、再锁单位。

**这条最容易踩的实证**：
- E27 同一篇内 `rockburst` 25 次、`rock burst` 49 次并存 —— 是真实反例，不是假设。
- σc 在四篇里分别指 UCS（E10）、峰值强度（E28）、围压（E13）、岩爆临界应力（E30）。
- `lateral pressure` 在 E30 出现 12 次，其余篇一律 `confining pressure`。

**证据**：E19、E21、E27、E28、E29、E30、E32、E36。

**自检**：全文搜索每个术语的变体，计数必须为 0。

---

## 模式 8 · 数字三处不一致（表 ↔ 正文 ↔ 摘要）

**症状**：三种表现，都是核对能消灭、却最容易漏的：

1. 摘要与讨论给出**不同的函数形式**（摘要说线性，讨论说指数）
2. 正文的百分比提升值**在表格里反算不出来**，甚至符号相反
3. 表格某工况的数值方向与文字描述**相反**（表是降，文字说升）

**审稿人会问**：
- 表 2 的 D8 与 D8-C 哪个数对？
- 摘要说线性、第 3 节说指数，到底哪个？
- 这个 20.25% 是怎么算出来的？

一旦被问到其中任一条，全文数据的可信度都要重新建立——这比技术质疑更伤。

**修法**：交付前做一遍**三处对表**。

```
第 1 遍（表格 → 正文）
  正文出现的每个绝对数值，能否在表格里找到同一单元格？
第 2 遍（正文 → 表格）
  正文出现的每个百分比 / 差值 / 倍数，能否用表格两数反算得到（差值÷基数）？符号方向一致吗？
第 3 遍（摘要 → 正文 + 讨论）
  摘要里的每个数字与每个函数形式，能否在正文或讨论里找到同一表述？
  摘要不得出现正文没做的拟合、没给的判据。
```

三个检查必须由同一人、对同一版本、一次做完。分开做会漏。

**常见根因**（按出现频率）：
- 数据表在改图过程中被更新，正文没跟着改
- 百分比用了不同的基数（相对完整试样 / 相对钻孔试样 / 相对上一档），文中未说明
- 函数形式在讨论节定稿后，摘要仍是早期版本

**基数必须声明**：所有提升值统一写成「相对 XX 提升 X%」，并在表注或首次出现处固定基数。

**证据**：`[推断]` 本条来自一次真实稿件复核的泛化，无范文编号（45 篇样本是已发表论文，这类内部不一致在发表稿里已被清理，无法从语料反推）。
正面参照：E28 报 CoV 与 SD 时同一基数贯穿全文；E32 用统计表（Mean/Std/Min/Max）承载全部数值，正文只引用不重算——这是最不容易出错的做法。

**自检**：把表遮住，只用正文数字重算一遍；再把正文遮住，只用表里的数重算出摘要。两次都能对上才算过。

---

## 附 · 三条高压线（工程刊特有）

以下三条不在八个模式内，但工程刊（IJRMMS / RMRE / TUST）审稿人会直接据此判断"这是不是我们能发的文章"：

| 高压线 | 表现 | 修法 | 证据 |
|---|---|---|---|
| 无工程含义 | Discussion 落在"揭示了机理"就结束 | 必须给可用结论：支护参数区间、卸压孔布置建议、预警阈值 | E23、E24、E30、E33 |
| 综述体例混入研究论文 | Introduction 变成长篇文献罗列 | Introduction 只保留"缺口在哪"，文献综述交给 Discussion 对照 | E19（综述体例，不可照搬到研究论文） |
| 指标无定义 | 用"冲击倾向性指数"却不给公式与分级 | 每个指数给公式、参数含义、分级阈值与文献来源 | E27、E28 |
