# paper_type: research（理论 / 解析解类岩石力学论文）

> 适用：以解析解、理论推导、力学模型为主证据的稿件 —— 圆形/矩形硐室应力场解析、渗流场解析、能量判据推导、稳定性理论判据、极限平衡分析。
> 证据编号对应 `references/evidence-matrix.md`。`[推断]` = 无范文支撑。

---

## 一、这类论文的可信度压在哪

理论类没有试验数据兜底，可信度全压在三件事上：

1. **假设说清** —— 每一条简化假设都要写出它排除了什么物理过程
2. **验证独立** —— 解析解必须与独立来源对比（数值软件、已有解、试验）
3. **适用范围** —— 明确写出解在什么条件下失效

三件缺一件，理论稿就变成"数学练习"。

---

## 二、结构与写法

### 假设段必须逐条编号

```
The following assumptions are made:
(1) The surrounding rock is homogeneous, isotropic, and linearly elastic.
(2) The fluid is incompressible and flow obeys Darcy's law.
(3) The liner is impermeable and the drainage holes are treated as
    constant-head boundaries.
```

每条假设后面紧跟一句「这条排除了什么」。E26 的做法是把假设集中成 `Model assumptions` 独立小节，再在 Limitations 里逐条对应说明哪条假设限制了适用范围。

实测 E26 的局限段直接回指假设：
`(1) This analytical solution applies mainly to tunnels in high-pressure water-rich areas. (2) The grounds are only considered isotropic and complex ground conditions...`

**假设 ↔ 局限必须一一对应**，这是理论类稿件的基本功。

### 推导要可跟

- 符号在首次出现处定义，超过 12 个符号加 nomenclature（E28 有完整符号表）
- 关键中间步骤不能跳；跳过的地方写「substituting Eq. (x) into Eq. (y) yields」
- 边界条件与初始条件在推导前给全（E26 用 `3.1 Conformal mapping` 起手，把几何与边界先固定）

### 验证必须三重独立

E26 的做法可直接照抄结构：

```
4. Verification of the analytical solutions
4.1 Model selection
4.2 Validation against numerical software calculations
4.3 Verification against existing solutions
5. Parametric study
```

三种独立验证：数值软件、已有解析解、参数研究。**只有一种验证不够**，因为数值软件与解析解可能共享同一套错误假设。

`[推断]` 若目标刊篇幅紧，至少保留「数值软件 + 已有解」两重。

### 参数研究是主体内容，不是附录

理论类稿件的价值往往在参数研究里，因为它能给出试验做不到的连续规律。E26 的 `5 Parametric study` 是全篇最长的部分，逐方案对比排水孔布置（Option 1–4）。

写法：
- 先给基准工况，再逐参数扰动
- 每个参数给变化区间与对应的物理量响应
- 最后给工程可用的参数区间

---

## 三、常见失败

| 失败 | 表现 | 修法 |
|---|---|---|
| 假设不说 | 直接给控制方程 | 逐条列假设 + 每条排除什么 |
| 验证单一 | 只用数值软件对比 | 补已有解或试验 |
| 无量纲化缺失 | 参数研究维度爆炸 | 做无量纲化，减少独立变量 |
| 结论越界 | 弹性解用于深部非线性岩体 | 在 Limitations 写适用范围 |
| 无工程落点 | 只有公式没有参数区间 | 参数研究给可用区间 |

---

## 四、自检清单

1. 假设是否逐条编号，每条是否说明排除了什么？
2. 假设与 Limitations 是否一一对应？
3. 符号是否全定义？是否超过 12 个？
4. 验证是否有两个以上独立来源？
5. 参数研究是否给基准工况与变化区间？
6. 是否做了无量纲化？
7. 结论是否给了工程可用的参数区间？
8. 是否引用 ISRM 建议方法或经典解作为对照？
