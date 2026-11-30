# journal: ijrmms（International Journal of Rock Mechanics and Mining Sciences）

> Elsevier。本次样本 **22 篇研究论文**（另有 1 篇 RMRE、1 篇综述不计）：E01、E04、E05、E07、E08、E10–E15、E17、E18、E20、E21、E23–E25、E27、E28、E35、E36。
> 定位：偏机理与方法，接受试样尺度到现场尺度，要求证据链完整。
> 父层立场见 `elsevier-rockmech.md`，此处只写该刊特有项。

---

## 一、结构硬项（实测）

| 项 | 实测 | 说明 |
|---|---|---|
| 章节编号 | `1.` / `1.1` / `1.1.1` 三级 | 22 篇全部一致 |
| 一级节数量 | **5–7 节** | 5 节最常见（E01、E05、E07、E10、E11、E17、E24、E36） |
| 篇幅 | **9–22 页**，中位 13 页 | 超过 20 页只有 E15（22）、E17、E13、E12 |
| 图 | **11–25 张**，均值 16 | 低于 11 张的只有 E08（11） |
| 表 | **0–7 张**，均值 2.1 | 表多的三篇：E15（7，微参数标定）、E27（6，多岩性）、E07（5，分形） |
| 关键词 | 首页 `Keywords:`，4–6 个 | — |
| 声明节 | `Declaration of competing interest` / `CRediT authorship contribution statement` | E20 有前者，E30 有后者 |
| 摘要 | 单段，无小标题 | 22 篇无一例外 |

---

## 二、四种章节骨架（都是从 H1 链条里抄出来的）

### 骨架 A · 经典五节（占多数）

```
1. Introduction
2. <方法/设备/材料>      （Test system / Experimental setup / Materials and methods / Test methodology）
3. <结果>                （Test results / Experimental results / Results and analysis）
4. Discussion
5. Conclusions
```

实例：E05（`1.Introduction / 2.Experimental setup / 3.Results and discussion / 4.Conclusions`，四节）、E07（`Materials and methods / Experimental results / Discussion / Conclusions`）、E10（`Test methodology / Results and analysis / Discussion / Conclusions`）、E14（`Materials and methodology / Experimental results and interpretations / Discussion / Conclusion`）。

### 骨架 B · Results 与 Discussion 合并

```
1. Introduction
2. 方法
3. Results and discussion
4. Conclusions
```

实例：E01、E05、E11（`Summary and conclusions`）。合并与否看证据量：单线叙事（一个变量一条曲线）合并，多套证据（力学+能量+AE）分开。

### 骨架 C · 数值类多段式

```
1. Introduction
2. Governing equations / Numerical methodology
3. Numerical solutions / 实现
4. <应用：具体工况>
5. Discussion
6. Conclusions
```

实例：E12（`Governing equations / Numerical solutions / Numerical study of the strata movement…/ Conclusion`）、E13（`Summary of phase-field method / Coupling of THM and damage / Numerical implementation / Behavior of COx claystone / THM analysis / Conclusion`）、E15（`Numerical methodology / Typical hydro-mechanical responses / Effect of in-situ stresses / Discussion / Conclusions`）。

**数值类特征：方法自身占 2–3 节，应用占 1–2 节，Discussion 必设。** 这与 `numerical.md` 的七步链一致。

### 骨架 D · 综合防治/工艺类

```
1. Introduction
2. 评价准则 / 机理判定
3. 实验室或数值验证
4. 优化 / 参数分析
5. Conclusions
```

实例：E23（`Evaluation criteria of pressure relief drilling / Laboratory experimental study / FRACOD Validation / Optimization simulation / Conclusions`）、E27（`Brief descriptions of Wet / Single cyclic loading-unloading test / Test results / New criterion / Discussion / Conclusions`）。

**这类稿件本刊接受度好，前提是评价准则先立、再验证、再优化**，顺序不能倒。

---

## 三、摘要开头四型（真实首句）

| 型 | 实例 | 结构 |
|---|---|---|
| **意义/危害先行** | E04：`Porosity significantly affects the dynamic response of water-saturated coal and the safety of coal mine engineering in water-rich areas.`<br>E23：`Rock bursts are an extreme behaviour in coal mine strata that can cause fatalities and severe economic losses.`<br>E24：`Roadway failure control in modern longwall mining has been universally difficult and needs to be resolved.` | 一句陈述重要性或危害 → 因此本文做什么 |
| **目的先行** | E05：`To explore the variation in rock acoustic emission (AE) characteristics with strain rate, uniaxial compression tests… were conducted…`<br>E07：`To study the influence of hydraulic slotting inclination on the mechanical behaviors of coal seam…, uniaxial compression experiments… were conducted…`<br>E28：`To estimate the energy storage and release performances of rock pillars…, several series of single-cyclic loading-unloading tests… were conducted` | `To + 动词` 起手，主句被动 |
| **缺口先行** | E12：`Numerical simulation is an effective way to study roof strata movement… However, establishing an effective and plausible numerical model is still of great difficulty…`<br>E15：`The grain-scale heterogeneity of rock has been found to greatly affect the cracking behaviour in mechanical tests. However, the heterogeneity has been insufficiently considered in hydraulic fracturing.`<br>E18：`Predicting areas of increased propensity for roof deformation is crucial… Current practices rely largely on assessing rock mass strength… in isolation.` | 已有什么 → However/Current practices 缺什么 → 本文补 |
| **方法/成果先行** | E20：`The paper presents a methodology for the calibration of a Karagozian-Case Concrete (KCC) constitutive model…`<br>E27：`Judgement of rock burst proneness… is one of the basic problems in the field of rock burst research. In this study, a peak-strength strain energy storage index is proposed…` | 中性动词（presents / is proposed），不用 we |

四型都不含 `we`、不含 `for the first time`。**本刊 22 篇摘要里 `here we` 出现 0 次。**

---

## 四、Discussion 是否独立成节

统计：**22 篇中 10 篇设独立 Discussion 或 Discussions**（E07、E08、E10、E14、E15、E17、E21、E27、E28、E04 的 `Discussion on efficient methods…`），另有 E24 用 `Conclusions and discussion` 合并。

判定：
- **数值类必须独立**（E12、E13、E15、E17 全有）
- **试验类看是否有跨文献对照**：只报自己数据的可合并，要与 3 篇以上他人结果比对的必须单设
- 独立的 Discussion 内容不是复述结果，而是：与文献对照 → 机理归因 → 适用边界

---

## 五、本刊的隐形门槛（四条）

### 1. 机理主张必须有独立证据

E08 用应力-应变 + 应变能 + **AE 震源定位**三套；E07 用力学行为 + AE 响应 + 分形维数（算法在 3.3.1–3.3.3 完整给出）。只有一套数据加大段机理叙述，会被要求补实验。

### 2. 指标必须给公式与分级

E27 储能指数给公式、给分级阈值；E28 给能量参数线性关系式与 CoV；E23 给三种卸压评价指标（能量耗散指数、强度折减指数、局部起裂程度）。只给名称不给公式是最常见的退修理由。

### 3. 数值部分要报模型细节

E20 给 KCC 四步标定（失效面 / EOS / DIF / 损伤参数）、特征单元长度 1.25 mm、两块刚性墙边界；E13 给两种网格对比并声明 `almost insensitive to mesh size`；E12 给局部阻尼 0.1 与临界时间步公式。

参照 `numerical.md`：网格无关性在 22 篇里只有 2 篇显式做（E13、E20），属加分项不是通行规范。

### 4. 现场部分要给可执行参数

E23、E24 的现场段落给到孔数、孔距、角度、高度、装药量级别。抽象成"取得了良好效果"会被要求补。

---

## 六、图表配置建议

投 IJRMMS 时的默认配置（据 22 篇区间取中位）：

- 图 **14–18 张**，表 **1–3 张**
- 一级节 5–6 个，二级节 3–7 个
- 篇幅 12–16 页（含参考文献）
- 独立 Discussion 视证据类型（见第四节）
- 摘要用四型之一，首句不含 `we`
- 结论段落点给工程参数

---

## 七、禁忌清单

| 禁忌 | 依据 |
|---|---|
| `for the first time` | 22 篇零使用（35 篇工程刊 + 10 篇 Nature 系合计 45 篇也零使用） |
| `here we` / `we show` | 22 篇零使用 |
| 摘要写成「我们做了 A、B、C」的实验清单 | 四型首句均非清单式 |
| 结论只写「机理得到揭示」 | 本刊要求工程落点 |
| 术语同篇混用 rockburst / rock burst | E27 是实际反例（25:49 并存），不可效仿 |
| 建议砍图做 Extended Data | 本刊体系无 Extended Data，见 `references/nature-tier-contrast.md` |
