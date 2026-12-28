# 02　机电液复合学习

[返回总览](../README.md) · **[打开复合学习交互页 ↗](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/)** · [上一项研究](../cleaning/README.md)

离线打开 `composite/index.html`。本页仅展示复合学习研究的 4 个算例，默认从自由空间学习开始。选择“无载采集”查看积分窗口，切回复合学习并点击“停驻特写”。在“参数学习”中选择第 17 个分量。接触工况可在机械臂、工具和整车视角之间切换。

拖动三维画面旋转视角，滚轮缩放，双击复位。按空格键播放或暂停。选择“关节角”可同步检查 J1–J3 的角度和姿态。图表中的浅色曲线预示后续变化，亮色曲线表示已经播放的记录。单击下方状态读数可切换到对应分析，拖动曲线可定位。

钻孔页选择“冲击特写”后，时间轴定位到当前刚度下的再接触峰值。选择“破层”并播放，可用 0.04 倍速观察卸载和再接触。右侧图例为当前时刻的读数，文中的 RMS 与保持力按相应统计窗口计算。

**影片**　[52 秒完整影片](media/Composite_learning.mp4) · [短片与曲线](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/clips.html)

**当参考停止、跟踪误差已经很小时，历史记录还能否改善动力学预测？** 先在无外载的停驻段隔离历史学习项，再检查进入接触后的力平衡和不同法向刚度下的响应。

[![停驻期间的状态、更新项和验证误差](preview.jpg)](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/)

### 先看停驻，再看接触

[自由空间短片](learning.mp4) · [停驻交互对比](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/#learning)

影片采用 1600 × 900、32 fps，英文标注。自由空间短片前 4 秒展示独立的 12 s 无载采集。之后闭环时钟从 0 开始，2.4–4.0 s 保持参考位置不动，4.942 s 首次接触。两组使用相同初始估计，关闭历史项的对照仍保留瞬时更新。验证记录独立于学习记录。

| 停驻始末 | 关闭历史项 | 复合学习 |
| --- | ---: | ---: |
| 缩放参数相对误差 | 7.5985% → 7.5985% | **0.2003% → 0.0736%** |
| 独立验证集力矩预测 RMS | 10.192 → 10.192 N·m | **0.1353 → 0.00759 N·m** |

组间差距在停驻前已经形成。停驻期间复合学习组继续下降，是观察历史项作用的关键。预测改善不能直接推出每个物理惯性参数都已准确恢复。

### 接触后的三个独立算例

| 算例 | 对照 | 结果 |
| --- | --- | --- |
| [墙面接触](balance.mp4) · [交互](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/#balance) | 关闭历史项与复合学习 | 8–9 s 力平衡残差 RMS 从 **5.428 N** 降至 **0.221 N**。 |
| [水平地面钻孔](drill.mp4) · [交互](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/#drill) | 法向刚度从 3.2 提至 5.2 kN/m | 破层时刻从 **4.343 s** 提前到 **3.786 s**。冲击峰值对时间步敏感。 |
| [梯形土堆刷坡](slope.mp4) · [交互](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/#slope) | 法向刚度从 5.2 降至 3.2 kN/m | 保持力从 **471.5 N** 降至 **328.3 N**，两组切向误差 RMS 均小于 0.02 mm。 |

各任务独立初始化。钻孔用阈值退让模拟破层，刷坡使用等效法向负载。结果用于比较控制响应，不能作为实际材料破坏预测。

[申请此模块的控制器、模型或完整记录](https://github.com/Boboboom-pyu/AGX-Simulation-Demo/issues/new?template=access.yml)
