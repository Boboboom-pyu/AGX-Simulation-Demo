# AGX Simulation Demo

**液压机械臂的接触控制与复合学习** · [English](README.en.md) · [申请研究资料](#申请研究资料)

两项研究使用同一台三关节液压机械臂。第一项跟随滚刷，考察**墙面转折时能否保持接触，以及黏附强度如何影响颗粒清除量**。第二项从自由空间停驻开始，考察**参考运动停止后，历史数据能否继续改善动力学预测**，再比较钻孔与刷坡对法向刚度的不同需求。

**两篇研究各有独立交互网页。** 点击预览图进入三维交互回放。页面内的“短片与曲线”可切换到视频同步读数。

| 01 · 液压清扫与接触控制 | 02 · 机电液复合学习 |
| :--- | :--- |
| [![滚刷沿竖墙向下清扫，两个标记指示过渡区的起止点](cleaning/preview.jpg)](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/) | [![自由空间停驻期间的机械臂姿态及参数更新曲线](composite/preview.jpg)](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/) |
| **看作业效果**　竖墙、连续转坡、黏附颗粒 | **看控制机制**　无载学习、停驻、接触、刚度对比 |
| 1.2 m 清扫路径上，扫掠段的法向载荷为 **905.49–912.52 N**。 | 1.6 s 停驻期间，独立验证集力矩预测误差 RMS 从 **0.1353 降至 0.00759 N·m**。 |
| **[进入清扫交互页 ↗](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/)** · [实验说明与短片](cleaning/README.md) | **[进入复合学习交互页 ↗](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/)** · [实验说明与短片](composite/README.md) |

## 建议从这两个时刻开始

- **清扫 · 10.25 s**　打开[长路径](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/#long)，将时间轴移到转坡中点，比较法向载荷与切向误差。载荷维持在窄区间时，滚刷沿路径的位置仍可能落后于参考。
- **复合学习 · 2.4–4.0 s**　点击“停驻特写”，在“学习过程”和“更新项”之间切换。对照组关闭历史学习项，独立验证误差几乎不变。复合学习组仍在下降，随后进入接触。

两组使用不同的控制设定和实验条件。请在同一算例内比较对照组。上述数字来自完整仿真记录，网页曲线只用于观察趋势。

## 如何观看

**在线**　可分别分享上面的清扫页和复合学习页。每页只加载本研究的算例与数据。[研究总览](https://boboboom-pyu.github.io/AGX-Simulation-Demo/) 仅用于选择研究。

**离线**　选择 **Code → Download ZIP** 并完整解压，按需双击下列文件。请保留同级的公共资源目录 `assets/`。无需安装 AGX 或 Python。

| 打开文件 | 展示内容 |
| --- | --- |
| `cleaning/index.html` | 清扫研究的 3 个算例，默认进入基础仿真，可选墙面、控制配置和关节特写 |
| `composite/index.html` | 复合学习研究的 4 个算例，默认进入自由空间学习 |
| `index.html` | 两项研究的导航页 |

三维回放中可拖动时间轴、切换视角并查看同步曲线。另有[清扫短片与曲线](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/clips.html)和[复合学习短片与曲线](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/clips.html)，部分镜头经过变速处理。

## 申请研究资料

| 公开内容 | 需单独申请的内容 |
| --- | --- |
| 三维显示网格、抽样曲线、参数表展示值、矢量图、7 段短片、2 部合集和网页代码 | AGX 求解工程、控制器源码、原始模型、完整时序和复现实验配置 |

[提交访问申请 ↗](https://github.com/Boboboom-pyu/AGX-Simulation-Demo/issues/new?template=access.yml)　请选择研究模块、所需资料和研究用途。申请由维护者按项目审核，不会自动授予权限。

**GitHub Issue 公开可见。** 请使用 GitHub 账号提交，不要填写手机号、私人邮箱、凭证或未公开的研究资料。未启用 Issues 时，请通过已有的科研合作渠道联系维护者。

本仓库提供已完成仿真的交互回放。公开页面加载的资源均可下载。清扫页对抽样值插值显示，CSV 仅含展示值。论文正文、AGX 安装程序及许可证均不随演示提供。
