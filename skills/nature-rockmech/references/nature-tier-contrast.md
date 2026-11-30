# Nature Portfolio 对照参考（默认不加载）

> **本 skill 的目标刊是煤矿与岩石力学工程刊**（IJRMMS、RMRE、TUST、IJMST、JRMGE），不是 Nature 系。
> 本文件只在两种情况下读：
> 1. 用户明确问「投 Nature 系该怎么改」；
> 2. 有人建议「砍主图做 Extended Data」「加 Here we show」这类 Nature 系动作，需要用本文件驳回。
>
> 数据来源：10 篇 Nature Portfolio 全文（N01–N10），统计口径见 `evidence-matrix.md` 第六节。

---

### 一之一、先确认投的是哪一层：Nature Portfolio 不是一个体例

10 篇样本测下来，Nature Portfolio 至少四层，写法互不相同。**搞错层比搞错句子严重得多。**

| 层 | 章节 | 主图 | Extended Data | `we`/千词 | `here we` | 摘要开头 |
|---|---|---|---|---|---|---|
| 旗舰 / Nature Geoscience | 无编号连续叙述 | **5–6** | **7–8** | **7.1–7.5** | 有 | 现象→缺口→`Here we` |
| Nature Communications | 连续叙述 + Methods + **Code availability** | 6 | **0** | **4.4** | 有（3 次） | 同上 |
| Communications 系列 | 有 Results/Discussion/Conclusion | 7 | 0 | 2.2 | 有（1 次） | 同上 + 立刻给量化 |
| **Scientific Reports** | 无编号主题式，无 Introduction/Methods 标题 | **12–24** | **0** | **0.0–0.3** | **0/5 篇** | **工程刊式：This study investigates…** |
| IJRMMS / RMRE / TUST | 编号 `1./1.1` | 11–25 | 无此概念 | 0.0–0.9 | 0 | 工程问题先行 |

判断口诀：
- 图 12 张以上、无 ED、摘要写 `This study investigates` → **SciRep 层，按工程刊写**
- 图 6–7 张、无 ED、摘要第二句是缺口、有 `Here we` → **NatComms 或 Communications 层**
- 图 6 张以内、**有 Extended Data** → **旗舰层**

**Extended Data 的有无不取决于「是不是 Nature 系」，只取决于刊。** 旗舰三篇 7–8 张 ED；NatComms、Comms、SciRep 全是 0，改走 Supplementary。所以「投 Nature 系要砍图做 ED」只对旗舰成立。

对使用者的直接含义：
- 投 **Scientific Reports**（N05–N09 五篇卸压/岩爆论文的刊）→ 用工程刊写法，**不要**加 `Here we`，**不要**做 Extended Data，摘要首句用 `This study investigates…` 或 `As a novel method… has been proposed`
- 投 **Communications Engineering / Communications Earth & Environment** → 中间态，`Here, we demonstrate` 可用，章节编号，Extended Data 不要
- 投 **Nature Communications** → 散文按旗舰写、图表按中间档，且**必须备 Code availability**（N10 是十篇里唯一有这个声明的）
- 投 **Nature / Nature Geoscience** → 必须整套改：5–6 主图 + 7–8 ED、`Here we` 上摘要、**删掉 Limitations 节**

---

## 一之二、三个可双向转化的动作

这三条是从 N01–N04 与 E01–E36 的对照里出来的，改投时按此调整，比改句子收益大得多。

### 动作 1 · 摘要骨架

Nature 系四段式，逐句可对位（N01–N04 全部符合）：

```
① 现象（1 句，具体，不带 we）
② 缺口（第 2–3 句，必须是否定或受限表述：has been limited / is not understood
   / despite many studies / remains a formidable challenge）
③ Here we + 动词（show / demonstrate / use ... to show / fully describe）
④ 结果（含量化）+ 收尾（may provide / thus demonstrates / implications for）
```

投工程刊时把 ② 弱化（可与 ① 合并成「问题先行」），把 ③ 改成被动或 `This study proposes`。

实例（N04 摘要，工程味最重的一篇，可直接当过渡范本）：

> `Harnessing rockburst… is a promising strategy… **However**, safely controlling this spontaneous process remains a **formidable challenge**. **Here, we demonstrate** a method that uses an ultrasonic vibration field… Quantitatively… our findings indicate a **161.7%** increase… Our work **thus demonstrates** a strategy to…`

### 动作 2 · 图表架构

同一份工作三种投法：

| 目标 | 主图 | Extended Data | 表 |
|---|---|---|---|
| Nature / Nat Geosci | 5–6 | 7–8 | 0–4 |
| Communications 系列 | 7 | 0（走 Supplementary） | 1 |
| IJRMMS / TUST / RMRE | 11–25 | 无 | 0–7 |

操作：砍主图不是删内容，是把「参数扫描 / 重复验证 / 补充工况」整体移入 Extended Data。反向改投时不能凭空丢，要提到正文或压成表格。

### 动作 3 · 局限处理

- 投工程刊：把句内散落的限定**收拢成独立小节**，四问（维度 / 本构 / 尺度 / 数据）逐一交代
- 投 Nature 系：**删掉 Limitations 节**，把每条边界改写回对应结论句内的 `may` / `cannot` / `remains`，不留 future work 清单

这是全套片段里唯一一条「必须删节」的指令，容易漏。

---
