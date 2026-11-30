# journal: rmre（Rock Mechanics and Rock Engineering）

> Springer。本次样本 5 篇（E02、E09、E16、E29、E32）。
> 定位：试验与工程并重，正文更紧，允许 Technical Note 体裁。
> 父层立场见 `elsevier-rockmech.md`，此处只写该刊特有项。

---

## 一、结构硬项（实测）

| 项 | 实测 | 说明 |
|---|---|---|
| 摘要 | 单段，**无结构小标题**（无 Background/Methods/Results/Conclusions） | E02、E16、E29、E32 均如此 |
| 声明节 | `Acknowledgements` + `Data Availability` | E16、E32 均有 Data Availability |
| 图 | 4–10 张 | 明显少于 IJRMMS |
| 表 | 0–6 张 | 相对占比高，E02 为 4 图 6 表 |
| 章节 | `1.` / `1.1` / `1.1.1` | 与 Elsevier 一致 |
| Technical Note | 接受，6 页量级 | E09 即 Technical Note（1 图 0 表） |

---

## 二、RMRE 的隐形门槛

### 1. 正文紧，表格承担数据密度

RMRE 的典型配置是「少量关键图 + 表格承载工况矩阵」。E02 用 4 张图 + 6 张表完成含水率-围压-力学行为的完整叙述，图只留：
- 试验系统示意
- 代表性应力-体积应变曲线（含 A/C 点标注）
- 强度随含水率变化
- 破坏模式

其余（含水率矩阵、各组参数、离散度）全部进表。

**直接含义**：投 RMRE 时，把 IJRMMS 版稿件里的次要曲线压成表格，能显著提高可读性。

### 2. 表格必须自带信息

E32 的统计表给 Mean / Std / Min / Max 四行；E02 的工况表给含水率、围压、峰值、弹模逐列。表格不能是"数据的堆放"，每列要有量纲与样本数。

### 3. 局限要写透

E32 设 `6 Discussion and Limitations` 独立节，并逐条编号列局限。RMRE 审稿人对"未讨论适用范围"的容忍度低。

### 4. Technical Note 是一条真实路径

E09 只有 6 页、1 图、0 表，内容是 AE 数据表征方式的改进。**方法类小改进可以走 Technical Note，不必撑成 full paper。** 这是与其他刊的实质差异。

---

## 三、写作配置建议

投 RMRE 时的默认配置：

- 图 4–8 张，表 2–6 张
- 关键曲线图承担论证，其余数据表化
- 摘要单段，开头用「问题先行」型
- 独立 Limitations 节
- 数据可得性声明
- 若为方法小改进，考虑 Technical Note 而非 full paper

---

## 四、禁忌

| 禁忌 | 依据 |
|---|---|
| 图堆到 15 张以上 | 该刊实测上限 10 张 |
| 摘要加 Methods/Results 小标题 | 5 篇样本零使用 |
| 表格无单位、无样本数 | 该刊表格密度高，缺失即被挑 |
| 局限只写一句 future work | E32 的独立节是范本 |
