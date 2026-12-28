# 01　液压清扫与接触控制

[返回总览](../README.md) · **[打开清扫交互页 ↗](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/)** · [下一项研究](../composite/README.md)

离线打开 `cleaning/index.html`。默认从基础仿真开始。切换软质、标称、硬质墙面与 A/B 两种控制配置，拖动机械臂旋转视角，选择 J1–J3 检查销轴和液压缸。

**分析入口**　[线性参数化](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#model) · [自由空间辨识](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#free) · [接触冲击](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#impact) · [液压内环](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#hydraulics) · [位置跟踪](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#tracking) · [残差分解](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#residuals)

**影片**　[43 秒完整影片](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#film) · [短片与曲线](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/clips.html)

**滚刷能否沿变化的壁面保持接触？保持接触又能否保证清除效果？** 三个独立算例分别观察加载、路径转折和颗粒脱落。

[![上方竖直壁面、下方斜面和连续过渡段](preview.jpg)](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/)

| 算例 | 建议观察 | 从完整记录得到的结果 |
| --- | --- | --- |
| [直墙接触](wall.mp4) · [交互](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#stroke) | 比较三个墙面预设的加载过程 | 最后 0.5 s 保持力均值为软质 **524.41 N**、标称 **909.98 N**、硬质 **1359.75 N**。预设同时改变刚度和初始间隙。 |
| [竖墙接斜坡](path.mp4) · [交互](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#long) | 在 8.25 s 进入过渡，12.25 s 转入下部斜坡 | 路径由三个 400 mm 区段组成，末段相对竖直方向倾斜 20°。3.5–17 s 的切向误差 RMS 为 **20.88 mm**。 |
| [黏附颗粒](particles.mp4) · [交互](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#removal) | 比较断裂阈值，区分脱落与实际越过计数面 | 标称直墙上，2.4 N 组清除 **108/120** 颗，5.2 N 组清除 **96/120** 颗。 |

### 如何读图

长路径过渡段的法向载荷为 **907.63–912.07 N**，下坡段的切向误差 RMS 为 **25.31 mm**。法向载荷变化很小时，切向跟踪仍有改善空间。颗粒试验另用直墙，画面对应 2.4 N 组，计数只包含越过指定平面的颗粒。

数据来自仿真。材料模型和计数规则限制了这些结果的适用范围，不能直接推算实际清仓产量。

[申请此模块的模型、代码或完整记录](https://github.com/Boboboom-pyu/AGX-Simulation-Demo/issues/new?template=access.yml)
