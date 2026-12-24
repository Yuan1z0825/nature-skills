# `nature-gds-figure` 技能

[English](README_EN.md)

将 GDSII 版图和工艺记录转成可编辑的 Blender 模型，用同一套几何结构绘制工艺流程图、释放前后对照图和分层爆炸图。

## 适合用它做什么

- 从版图核对单元、图层、孔洞和尺寸，再为 MEMS、集成光子学或芯片封装制作三维示意图。
- 逐步检查零件的去留。例如，去掉牺牲层后，悬臂梁上的通孔和固定端应保持原位。

## 典型请求

> 用 $nature-gds-figure 打开自带的悬臂梁示例。对照释放前后的结构，核对梁上的 20 个通孔，另做一张释放前的爆炸图，保留可编辑的 Blender 工程。

> 用 $nature-gds-figure 检查 device.gds。先列出各个图层及 datatype、孔数和尺寸，再告诉我建模还需要哪些资料。

## 示例预览

![五层悬臂梁版图生成的四步工艺图与释放前的爆炸图](assets/cantilever.png)

对照第 3、4 幅，橙色牺牲层被移除，锚点与金属走线留下。最右侧拆开显示第 3 步的结构。示例使用[合成版图](examples/cantilever/cantilever.gds)和[工艺记录](examples/cantilever/process_plan.json)，层厚经过示意性放大。

[约 22 秒双语操作教程](assets/tutorial.webp) · [25 秒器件演示](https://github.com/czechiuu/gds-process-3d/blob/main/examples/gallery/demo.md)

## 你需要提供

| 目标 | 输入 |
| --- | --- |
| 几何检查 | GDSII 文件。若有多个顶层单元，指定目标单元 |
| 三维结构图 | 再提供各层保留区域、材料、底面高度与厚度，注明哪些尺寸仅用于示意 |
| 工艺图或爆炸图 | 再提供各步新增与移除的零件、依据，以及希望拆解的步骤 |

## 产出

- `audit.json` 记录单元、图层与几何信息。`process_plan.json` 和 `process_states.json` 记录工艺输入及每一步保留的零件。
- Blender 工程中的各步场景共用零件网格。每步另存透明 PNG，可选导出爆炸图。
- `overview.svg` 的文字可编辑。与同目录的 PNG 一起移动，图片链接才能保持有效。

## 运行和依赖

需要 Python 3.10 及以上版本和 KLayout 的 Python 包（`python -m pip install klayout`）。生成模型还需 Blender，可用 `BLENDER_BIN` 指定程序路径。已用 KLayout 0.30.12 和 Blender 4.3.2 测试。

在本技能目录下任选一条命令。第一条自动生成夹具及装配记录，第二条复现上面的悬臂梁。每次使用新的输出目录。

```sh
python scripts/gds_figure.py demo --output demo-output
python scripts/gds_figure.py build examples/cantilever/cantilever.gds --plan examples/cantilever/process_plan.json --explode-step 03 --output beam-output
```

打开输出目录中的 `overview.svg` 查看流程，打开 `fixture.blend` 或 `model.blend` 修改零件。使用自己的版图时，参见[文件格式与检查方法](references/contracts.md)。

## 边界

每个含几何图形的 layer/datatype 对应一个保留实体。反相掩模和局部刻蚀需要先确定实际保留区域。仅有版图时先做几何检查。释放图中的梁保持平直，未计算应力或变形。默认 PNG 用于预览，投稿前请按目标尺寸重新渲染。

脚本在本地运行。审查文件包含可还原版图的坐标，请和源文件一样妥善保管。

## 相关技能

可将核对过的图件交给 `nature-figure` 组图并检查排版。

## 上游与许可

本技能改编自 [GDS Process 3D](https://github.com/czechiuu/gds-process-3d)，保留[原项目 MIT 许可](UPSTREAM-LICENSE.txt)。[更多可复现的器件示例](https://github.com/czechiuu/gds-process-3d/tree/main/examples/gallery)。
