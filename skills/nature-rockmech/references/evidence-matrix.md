# 证据矩阵 · 36 槽范文反推表

## Contents

- [一、总表](#一总表)
- [二、槽位偏差记录（实际内容 ≠ 指派槽位）](#二槽位偏差记录实际内容--指派槽位)
- [三、12 维支撑强度（据实际内容复核后）](#三12-维支撑强度据实际内容复核后)
- [四、缺口清单（影响片段强度）](#四缺口清单影响片段强度)
- [五、引用规范](#五引用规范)
- [六、Nature Portfolio 对照样本（N01–N07）](#六nature-portfolio-对照样本n01n07)

> 用途：`nature-rockmech` 里每一条写作规则都必须在本文找到出处编号，否则不得写入片段。
> 编号 = 文件名前两位（E01–E36）。本表由 PDF 全文抽取后人工核读，非书名/摘要猜测。
> 抽取文本存于 `_work/txt/E?*.txt`，原文页码可通过 `===== PAGE n =====` 回溯。

---

## 一、总表

| ID | 刊 / 年 | 类型 | 图 | 表 | 服务维度 | 关键证据（可直接引用的事实） |
|---|---|---|---|---|---|---|
| E01 | IJRMMS 2019 | 试验·动力 | 15 | 2 | 2 | 试样 Φ50×50 mm，L/D=1:1；圆度/端面按 ISRM 动态试验建议处理；用半正弦整形器消除波形振荡 |
| E02 | RMRE 2022 | 试验·三轴 | 4 | 6 | 2,3,4 | Φ50×100 mm；围压 0.1 MPa/s 施加，轴压 0.05 mm/min 位移控制；明确 εv=ε1+2ε3，标出裂纹闭合点 A 与体积应变过零点 C；每个条件多件重复 |
| E03 | IJMST 2023 | 试验·峰后循环 | 24 | 1 | 4 | σcd 定义为"体积应变反转点、扩容起点"（reversal point of volumetric strain at the onset of dilation）；50 mm 直径、102 mm 长；0.005 mm/s |
| E04 | IJRMMS 2023 | 试验·动力 | 14 | 1 | 1,3 | "To avoid discreteness… three specimens were tested under approximately the same strain rate (94–105 s⁻¹)" ——把离散性写进试验设计而非结果 |
| E05 | IJRMMS 2020 | 试验·AE | 15 | 2 | 5,11 | PICO 传感器 550 kHz；前置放大 40 dB；门槛 45 dB；采样 40 Msps / 10 Msps；PDT 200 μs、HDT 800 μs、HLT；用 RA–AF + k-means 分类断裂模式 |
| E06 | IJMST 2020 | 试验·动静组合 | 15 | 2 | 3,4 | 三个试样抗拉强度逐个列出 0.78/0.85/1.26 MPa，再给均值 0.96 MPa —— 个体值+均值写法范本 |
| E07 | IJRMMS 2019 | 试验·AE+缺陷 | 12 | 5 | 5,11 | 8 个 AE 探头；前置放大 40 dB、门槛 45 dB；0.200 mm/min；AE 分形维数用于表征损伤 |
| E08 | IJRMMS 2019 | 试验·真三轴 | 11 | 1 | 4 | 先 0.5 MPa/s 应力控制加载，接近 σcd 后切换 0.015 mm/min 位移控制 —— 峰值段控制方式切换的标准做法 |
| E09 | RMRE 2018 | 方法短文 | 1 | 0 | 11 | 只讨论 AE hit 序列的 F(τ) 表征方式；**6 页 1 图，弱样本，仅用于 hit 定义与表征概念** |
| E10 | IJRMMS 2023 | 试验·三维裂纹 | 18 | 2 | 3,10 | 0.3 mm/min 同时给出 5.0×10⁻⁵ s⁻¹；独立小节 "4.4. Limitations and future work" —— 局限声明结构范本 |
| E11 | IJRMMS 2018 | 试验·界面剪切 | 15 | 1 | 2,4 | 充填体-岩界面剪切 0.5 mm/min；养护温度作为唯一变量；含微观分析（XRD/SEM）与吸力监测 |
| E12 | IJRMMS 2023 | 数值·MPM | 21 | 2 | 8,10 | 局部阻尼系数 0.1；临界时间步由背景网格尺寸与膨胀波速决定；**明确边界条件与物理相似模型完全一致** |
| E13 | IJRMMS 2021 | 数值·相场 THM | 18 | 1 | 8 | 用两种网格尺寸对比，结论"almost insensitive to mesh size" —— 网格无关性验证的唯一显式表述 |
| E14 | IJRMMS 2024 | 试验·剪切蠕变 | 15 | 1 | 6,10 | 蠕变-冲击耦合加载路径；给出 time-to-failure 判据 |
| E15 | IJRMMS 2021 | 数值·DEM 标定 | 20 | 7 | 6,7 | 矿物晶粒尺寸按正态分布赋值（Table 1 给均值与标准差）；微参数标定表（Table 2 逐参数给值）；含 "5.4 Limitations and extending to 3D" |
| E16 | RMRE 2024 | 数值·PFC 标定 | 7 | 4 | 6,7,10 | 平节理+光滑节理双模型参数标定；**自陈局限：多节理角度下细观参数不一致** |
| E17 | IJRMMS 2021 | 数值·GBM 柱剥落 | 25 | 2 | 10 | 柱体长期强度与时效剥落；自陈"3D 建模运行时间极长"与边界条件适用范围 |
| E18 | IJRMMS 2024 | 数值·机器学习 | 21 | 4 | 9 | ANN 输入参数按相关性筛选；特征选择过程表格化 |
| E19 | JRMGE 2023 | **综述** | 36 | 3 | 11 | rockburst 出现 675 次 / rock burst 30 次；术语与分类章节独立成节（2 Definition and classification） |
| E20 | IJRMMS 2020 | 数值·本构标定 | 15 | 4 | 6,7,8 | KCC 模型分四步标定（失效面/EOS/DIF/损伤参数）；网格敏感性研究，特征单元长度 1.25 mm；UC 用两块刚性墙，下墙固定上墙位移加载 |
| E21 | IJRMMS 2021 | 数值·微震预测 | 13 | 0 | 6,12 | 微震视应力/视体积/主频三个前兆量 + 数值模拟对比现场破坏 |
| E22 | IJMST 2019 | 现场+数值 | 13 | 0 | 7 | **大模型算出的应力分量作为子模型（entry-scale）的应力边界条件** —— 多尺度边界传递写法范本 |
| E23 | IJRMMS 2019 | 试验·卸压钻孔 | 15 | 2 | 1,12 | 三种卸压评价指标（能量耗散指数/强度折减指数/局部起裂程度）；煤相似材料 W/C=0.4；孔数与布置两组对照 |
| E24 | IJRMMS 2020 | 现场·顶板预裂 | 17 | 0 | 1,12 | 现场试验：预裂角度与高度、装药量与孔距、临时支护四项设计参数分别交代 |
| E25 | IJMST 2020 | 数值·孔壁崩落 | 11 | 1 | 6,9 | PFC 标定表（法向/剪切强度、刚度比、E、ν）；孔壁崩落尺寸效应 |
| E26 | TUST 2023 | 解析·排水卸压 | 14 | 2 | 7,9 | **"pressure relief" 在此文指排水降压，非应力卸压，语义不同，禁止用于卸压主题片段**；解析解三重验证（数值软件/已有解/参数研究） |
| E27 | IJRMMS 2019 | 试验·能量指标 | 12 | 6 | 4 | 峰值强度储能指数；**同一篇内 rockburst 25 次 / rock burst 49 次，术语混用** |
| E28 | IJRMMS 2023 | 试验·能量 | 15 | 2 | 3,11 | 按 ISRM 加工 Φ50×100 圆柱与 50×50×100 棱柱；等效加载速率 1.0 MPa/s；报 CoV 最大 <1.51%，标准差 17.25%/12.07% |
| E29 | RMRE 2019 | 现场·前兆 | 5 | 0 | 11 | 微震与 AE 时空演化前兆；**rock burst 202 次 / rockburst 7 次** |
| E30 | TUST 2020 | 现场·机理 | 25 | 1 | 11,12 | 压缩+撬曲耦合型冲击地压机理与防治原则；**lateral pressure 出现 12 次，与 confining pressure 混用** |
| E31 | IJRMMS 2022 | — | — | — | — | **缺 PDF，仅 DOI 10.1016/j.ijrmms.2022.105271** |
| E32 | RMRE 2025 | 数值·分类器 | 10 | 5 | 3,10 | 微震七参数统计描述表（Mean/Std/Min/Max）；独立 "6 Discussion and Limitations" 节 |
| E33 | TUST 2019 | 现场·支护 | 12 | 0 | 12 | 锚注加固；独立小节 "3.4 Engineering advice" |
| E34 | EQREA 2021 | **综述·非 Nature** | 6 | 0 | 10 | **刊不对：Earthquake Research Advances，不是 Nature 系，Nature 对照槽仍空缺** |
| E35 | IJRMMS 2013 | 经典·脆性 | 15 | 0 | 11 | 脆性指标统一判据；试样尺寸与应变测量、峰后稳定性控制单独成节 |
| E36 | IJRMMS 2010 | 经典·真三轴卸荷 | 13 | 0 | 2,11 | 前置放大 40 dB、增益 10、总放大 1000、采样 1 MHz；三向应力路径逐试样给出 |

---

## 二、槽位偏差记录（实际内容 ≠ 指派槽位）

必须记录，否则后续会拿错样本去支撑规则。

| 文件 | 指派槽 | 实际内容 | 处理 |
|---|---|---|---|
| E01 | A1 基础力学 | SHPB 动力三轴 | 改用于「动静组合」维度；A1 由 E02/E03/E28 顶上 |
| E05 | A5 冲击倾向 | 应变率对 AE 的影响 | 改用于 AE 维度（5/11）+ 动力 |
| E12 | B1 FLAC3D 标定 | MPM 应变软化 | 非 FLAC3D；仅用于维度 8（阻尼/时间步）与 10 |
| E13 | B2 FLAC3D 现场 | 相场 THM | 非 FLAC3D；用于维度 8（唯一的网格无关性显式表述） |
| E17 | B6 网格敏感性 | GBM 柱体时效剥落 | 非网格敏感性；用于维度 10（局限声明） |
| E19 | B8 局限声明 | 综述 | 双重身份：综述体例 + 术语统计最大样本 |
| E21 | C2 数值→试验 | 微震预测 + 数值 | 实为 C3（监测+反演） |
| E23 | D1 卸压实验室 | 实验室卸压钻孔 | **完美命中** |
| E24 | D2 卸压机理数值 | 现场顶板定向预裂 | 实为现场类，归 D4 组 |
| E26 | D4 卸压现场 | 排水卸压（渗流） | **语义不同，禁止用于卸压主题片段** |
| E27 | D5 岩爆机理 | 峰值强度储能指数 | 实为判据类，归 D6 |
| E34 | E4 Nature 对照 | EQREA 综述 | **刊不对，Nature 对照仍空缺** |

---

## 三、12 维支撑强度（据实际内容复核后）

| 维 | 强支撑（可引原文） | 弱支撑 | 结论 |
|---|---|---|---|
| 1 Results 组织顺序 | E23（按孔数→按布置两组递进）、E24（按设计参数分节）、E06（按变量梯度） | E10 | 够 |
| 2 试样与条件充分集 | E01,E02,E03,E07,E08,E28,E36 | E10 | 强 |
| 3 离散性表达 | E06（个体值+均值）、E28（CoV+SD%）、E32（Mean/Std 表）、E04（设计层面控制离散） | E02 | 强 |
| 4 曲线与特征点 | E02（εv=ε1+2ε3、闭合点/过零点）、E03（σcd=体积应变反转点）、E08（σcd 处切控制）、E27 | E11 | 强 |
| 5 图表配比 | E23（15 图 2 表）、E24（17 图 0 表）、E30（25 图 1 表）、E07（12 图 5 表） | E09 | 够 |
| 6 模型陈述顺序 | E20（四步标定）、E15（微参数表）、E25（标定表）、E14（加载路径） | E21 | 够 |
| 7 标定/验证分离 | E20（标定用 UC/TXC，验证用 BT/动态）、E22（子模型边界传递）、E15,E25,E26（三重验证） | — | 强 |
| 8 网格/边界/阻尼 | E13（网格无关性唯一显式）、E12（局部阻尼 0.1 + 临界时间步）、E20（刚性墙 + 特征单元长度） | E17 | **偏弱：无一篇给 Rayleigh 阻尼参数** |
| 9 参数敏感性 | E26（排水孔布置方案对比）、E18（特征筛选）、E25（尺寸效应） | E23 | 够 |
| 10 局限声明 | E10（4.4 独立小节）、E32（6 Discussion and Limitations）、E15（5.4）、E16、E26（编号式）、E17、E20 | E25 | 强 |
| 11 术语一致性 | E19（675:30）、E21（149:0）、E32（181:3）、E27（25:49 混用）、E29（7:202）、E30（20:172 + lateral pressure）、E36（13:31） | E09 | 强（可做定量结论） |
| 12 工程含义落点 | E33（3.4 Engineering advice）、E23（卸压指标→现场应用）、E24、E30（防治原则） | E21 | 够 |

---

## 四、缺口清单（影响片段强度）

1. **E31 缺 PDF**（IJRMMS 2022 煤不同采深力学与能量）。影响维度 11 的样本量，不影响结论方向。
2. **E34 刊不对**（EQREA 综述，非 Nature 系）。该缺口已于 2026-11-30 用 N01–N04 四篇 Nature 系样本部分关闭，见第六节；但「数值主导」与「卸压主题」两类 Nature 系样本仍缺。
3. **维度 8 无 Rayleigh 阻尼样本**。E12 只给局部阻尼 0.1。规则只能写"必须声明阻尼类型与系数"，不能写"应当用 Rayleigh 阻尼"。
4. **E26 语义冲突**。TUST 的 pressure relief = 排水降压。若误当应力卸压样本，会把渗流解析解的论证结构错当成卸压论文规范。
5. **E09 为 6 页方法短文**，图表配比与 Results 组织不可用，只保留 hit 表征概念。

---

## 五、引用规范
片段内引用写法：`[E23]`。多条并列：`[E07,E08,E36]`。

不允许出现无编号断言。若某条规则只有我的经验而无样本支撑，写成：

```
[推断] 此处无范文支撑，属通用工程写作惯例。
```

`[推断]` 标记的条目在验收清单里单独列出，由使用者决定保留或删除。

---

## 六、Nature Portfolio 对照样本（N01–N10）

2026-11-30 分三批补入 10 篇 Nature Portfolio 论文。编号按入库批次固定，**新增只追加、不重排**（映射见 `_work/nature_txt/_nature_map.json`）。

**最重要的结论：Nature Portfolio 不是一个写作体例，是四层。** 用「Nature 系」一把尺子量十篇会直接量错。

### 6.1 样本

| ID | 批 | 刊 / 年 | 主题 | 主图 | Extended Data | 表 | 章节体例 |
|---|---|---|---|---|---|---|---|
| N01 | 1 | Nature Geoscience 2023 | 断层地形学控制断层强度与破裂过程 | 6 | 8 | 2 | 连续叙述，只有 Methods / Data availability |
| N02 | 1 | Nature 2025 | 摩擦破裂与地震如何成核与演化 | 5 | 7 | 0 | 连续叙述 |
| N03 | 1 | Nature 2025 | 看似静止的摩擦界面在滑动与愈合 | 5 | 8 | 4 | 连续叙述 |
| N04 | 1 | Communications Engineering 2026 | 岩爆启发的高频颗粒冲击控向破岩 | 7 | 0 | 1 | 有 Results / Discussion / Conclusion / Methods |
| N05 | 2 | Scientific Reports 2025 | 卸压巷道防治冲击地压的机理与应用 | 22 | 0 | 4 | 无编号主题式 |
| N06 | 2 | Scientific Reports 2025 | 采动加载下三重钻孔卸压响应与极限（理论+试验+PFC3D+FLAC3D） | 16 | 0 | 6 | 无编号主题式 |
| N07 | 2 | Scientific Reports 2026 | 平行长距大直径钻孔 LDBP 参数研究 | 12 | 0 | 1 | 无编号主题式 |
| **N08** | **3** | **Scientific Reports 2025** | **断层影响下动静载特征与冲击地压诱发机理（FLAC3D 动力模块，全流程数值）** | **12** | **0** | **1** | **无编号主题式** |
| **N09** | **3** | **Scientific Reports 2025** | **采动巷道围岩能量驱动破坏机理与分类控制（FLAC3D + 现场验证）** | **24** | **0** | **3** | **无编号主题式** |
| **N10** | **3** | **Nature Communications 2025** | **剪切局部化控制地震动力学（亚毫米—公里双尺度数值耦合）** | **6** | **0** | **1** | **连续叙述 + Methods + Code availability** |

第三批关闭的缺口：
- **旗舰层数值样本** → N10（纯数值，双尺度耦合，*Nature Communications*）
- **岩爆数值类** → N08（断层滑移型，FLAC3D 动力模块）
- **能量驱动 + 分类控制** → N09（FLAC3D + 现场验证，与 N06 互补）

### 6.2 量化对比（同一脚本、同一统计口径）

| 指标 | N01 | N02 | N03 | N04 | N05 | N06 | N07 | **N08** | **N09** | **N10** | 工程刊 35 篇 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 词数 | 11347 | 11939 | 10334 | 8463 | 5772 | 7205 | 8266 | 5424 | 8173 | 9805 | 5.1k–14.6k |
| `we`/`our`（每千词） | 7.1 | 7.5 | 7.1 | 2.2 | 0.2 | 0.3 | 0.1 | **0.0** | **0.0** | **4.4** | 0.0–0.9 |
| `here we` | 4 | 2 | 3 | 1 | 0 | 0 | 0 | **0** | **0** | **3** | 0（全 35 篇） |
| `for the first time` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `novel` | 0 | 0 | 0 | 6 | 4 | 0 | 1 | 0 | 0 | 0 | 0–3（E19 综述 9） |
| `limitation` | 1 | 0 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 多数设独立节 |
| 主图 | 6 | 5 | 5 | 7 | 22 | 16 | 12 | **12** | **24** | **6** | 11–25 |
| Extended Data | 8 | 7 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 无此概念 |
| 表 | 2 | 0 | 4 | 1 | 4 | 6 | 1 | 1 | 3 | 1 | 0–7 |
| Supplementary | 16 | 0 | 12 | 10 | — | — | — | 0 | 0 | **4** | 无此概念 |
| Code availability | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **2** | 无此概念 |

**读法**：N05–N09 五个 SciRep 样本在全部语言指标上都落在工程刊区间；N10 的散文特征（`we`/千词 4.4、`here we` 3）落在旗舰档，但图表配置（6 图、0 ED）落在中间档。

### 6.3 四层分档表（本文档最重要的一张表）

| 层 | 样本 | 章节 | 主图 | Extended Data | 补充材料 | `we`/千词 | `here we` | 摘要骨架 |
|---|---|---|---|---|---|---|---|---|
| **旗舰 / Nature Geoscience** | N01–N03 | 无编号连续叙述，只有 Methods + Data availability | **5–6** | **7–8** | Supplementary | **7.1–7.5** | 有 | 现象 → 缺口 → `Here we` → 结果 → 有界收尾 |
| **Nature Communications** | N10 | 连续叙述 + Methods + **Code availability** | 6 | **0** | Supplementary | **4.4** | 有（3 次） | 同上 |
| **Communications 系列** | N04 | 有 Results / Discussion / Conclusion / Methods | 7 | 0 | Supplementary | 2.2 | 1 | 同上，`Here, we demonstrate` 后立刻给量化 |
| **Scientific Reports** | N05–N09 | 无编号**主题式**（Theoretical analysis / Numerical simulation / Discussion / Conclusions），无 Introduction 与 Methods 标题 | **12–24** | **0** | 无独立补充材料惯例 | **0.0–0.3** | **0/5** | 工程刊式：`This study investigates…` / `This article adopts the method of numerical simulation…` / `To address the challenge…, this study proposes…` |
| **工程刊** | E01–E36 | 编号 `1.` / `1.1` | 11–25 | 无此概念 | Supplementary | 0.0–0.9 | 0/35 | 工程问题先行 或 缺口先行 |

**三条推论：**

1. **Extended Data 的有无不取决于「是不是 Nature 系」**，只取决于刊。旗舰三篇 7–8 张 ED；NatComms、Comms、SciRep 全是 0，改走 Supplementary。所以「投 Nature 系要砍图做 ED」这句话只对旗舰成立。
2. **散文语气的分水岭在 `here we`**：旗舰与 NatComms 都有（3–4 次），Comms 系列 1 次，SciRep 0/5，工程刊 0/35。
3. **SciRep 与工程刊几乎同构**，唯一可见差别是 SciRep 允许 `novel`（N05 用 4 次、N07 1 次，工程刊多为 0）。

判断口诀：
- 图 12 张以上、无 ED、摘要写 `This study investigates` → **SciRep 层，按工程刊写**
- 图 6–7 张、无 ED、摘要第二句是缺口、有 `Here we` → **NatComms 或 Communications 层**
- 图 6 张以内、**有 Extended Data** → **旗舰层**

### 6.4 四条规则及其适用边界

**规则 N-1 · 摘要骨架四段式 —— 适用旗舰、NatComms、Communications 三层**

| 位置 | N01 | N02 | N03 | N04 | N10 |
|---|---|---|---|---|---|
| ① 现象 | Faults are rarely completely smooth… | Frictional motion is mediated by… | Frictional interfaces are found in… | Harnessing rockburst… is a promising strategy… | Earthquakes are produced by the propagation of rapid slip… |
| ② **缺口** | has been **limited** due to a lack of in situ observations | the nucleation process … is **not understood** | **despite** many studies suggesting that this concept is outdated | **However** … remains a **formidable challenge** | Energy dissipation is dictated by… which is itself the result of feedbacks…（把机理不确定性作为缺口） |
| ③ **Here we** | Here we **use** … to **show** | Here we **fully describe** | Here we **show** that | Here, we **demonstrate** a method | Here, we **numerically simulate** … and **show** that |
| ④ 结果 | larger stress drop | well-defined stress threshold | rates down to 10⁻¹² m s⁻¹ | **161.7%** increase at 80 MPa | fracture energy substantially smaller than predicted; a unique scaling law |
| ⑤ 收尾 | has important implications for… | The theory **may provide** a new framework | hence their hazard | **thus demonstrates** a strategy to… | Our results **indicate** that earthquakes are likely to be… |

**不适用**：N05–N09（SciRep）五篇全无 `Here we`。首句实例：`As a novel method of preventing rock burst, pressure relief roadway has been proposed…`（N05）、`This study investigates the response characteristics…`（N06）、`To address the challenge of coordinating…, this study proposes…`（N07）、`The fault slip type rockburst has the characteristics of…`（N08）、`The energy evolution of surrounding rock under mining influence has a crucial impact…`（N09）。

**规则 N-2 · 图表架构 —— 按 6.3 分档执行**

**规则 N-3 · 局限处理：不设节、句内设界 —— 仅适用旗舰层**

旗舰三篇 `limitation` 合计 1 次、无 Limitations 小节，靠 `may`（4–13 次）与 `cannot`/`remains` 设界。
**不适用**：N06（SciRep）`limitation` 出现 4 次，接近工程刊；N05、N07–N10 为 0 次但也没有设界句，属**没写**，不能当范本。

**规则 N-4 · 数值类投 Nature Communications 需 Code availability（新增）**

N10 有 `Code availability` 2 处、`Data availability` 1 处、`Peer review` 3 处（同行评审文件随文发布）。十篇里只有 N10 有 Code availability。

写作指令：投 Nature Communications / Nature Machine Intelligence 且含数值代码，必须备 Code availability 声明（仓库地址 + 版本 + 许可证）；旗舰三篇与 SciRep 五篇均无此要求。

### 6.5 必须纠正的一条旧说法

上一版 `elsevier-rockmech.md` 与交接单第 5.3 节都写着「Nature 系 novelty 表述 = `for the first time we reveal`」。

**实测：10 篇 Nature Portfolio 中 `for the first time` 出现 0 次；35 篇工程刊同样 0 次。这句话没有样本支撑，已删除。**

真正区分刊层的是：第一人称密度（7.1–7.5 / 4.4 / 2.2 / 0.0–0.3 / 工程刊 0.0–0.9）、`here we` 的有无、主图与 Extended Data 的配比。

### 6.6 缺口现状

已关闭：

| 原缺口 | 关闭依据 |
|---|---|
| Nature 系无对照样本 | N01–N04 |
| Nature 系无卸压主题样本 | N05、N07 |
| Nature 系无数值主导样本 | N06（理论+试验+PFC3D+FLAC3D）、N10（纯数值双尺度） |
| 旗舰/高门槛层无数值样本 | N10（Nature Communications） |
| 岩爆数值类无样本 | N08（断层滑移型，FLAC3D 动力模块） |

仍未关闭：

1. **SciRep 层 5 篇全来自同一刊**。npj 系列、Communications Earth & Environment 仍未测，那两格仍 `[待范文]`。
2. **旗舰（Nature / Nat Geosci）本身仍无卸压题材**。N10 是 NatComms 的断层力学，不是旗舰刊、也不是卸压。若真冲 Nature 正刊写卸压，仍无范本。
3. **`for the first time` 的替代解释**：45 篇全 0 次，可能是本领域习惯。不写这条规则反而安全。

### 6.7 网格无关性：整个领域都不报

统计 `grid independen|mesh independen|mesh sensitiv|mesh convergence|insensitive to mesh|element size`：

- 工程刊 35 篇：**3 篇**（E12、E13、E20）
- Nature Portfolio 10 篇：**0 篇**

N08 只给模型尺寸与网格数（1100 m×270 m×150 m，322,400 个单元、340,896 个节点），不做敏感性；N10 只描述网格间距 Δyj，不做收敛研究。

所以 `numerical.md` 里「网格无关性必须显式验证」强于整个领域做法，已降级为建议。同上，阻尼：N08/N09 完全不提阻尼；只有 N06 给局部阻尼 αi。

### 6.8 五个 SciRep 卸压/岩爆样本的横向对照（供主题片段使用）

| ID | 证据构成 | 摘要首句类型 | 落点写法 | 可迁移之处 |
|---|---|---|---|---|
| N05 | 理论 + 数值 + 现场 | `As a novel method… has been proposed` | 综合防治技术方案 + 六个百分比 | 摘要可堆叠多个百分比 |
| N06 | 理论 + 试验 + PFC3D + FLAC3D | `This study investigates…` | 钻孔设计依据 | **混合型摘要：一套证据一句话** |
| N07 | 理论 + 数值 | `To address the challenge of coordinating…` | 最优位置 + 现场识别方法（钻屑法） | **优化结论要配现场可判指标** |
| N08 | **纯数值**（FLAC3D 动力模块） | `The fault slip type rockburst has the characteristics of…` | 风险评估与安全开采设计参考 | 纯数值论文的摘要可只报机理与量化结果，不报试验 |
| N09 | FLAC3D + 现场验证 | `The energy evolution … has a crucial impact` | 分类控制技术（K、V 双判据）+ 两矿现场验证 | **判据 + 分类 + 分类对应技术** 的三段式落点 |
