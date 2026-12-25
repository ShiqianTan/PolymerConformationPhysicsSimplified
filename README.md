# PolymerConformationPhysicsSimplified

[![一条链有多大？从随机步行到相分离](src/cover.svg)](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/)

**[在线阅读](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/)**　·　[下载 PDF](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/book.pdf)　·　[下载离线 HTML](https://github.com/ShiqianTan/PolymerConformationPhysicsSimplified/raw/refs/heads/main/docs/index.html)　·　[反馈与勘误](https://github.com/ShiqianTan/PolymerConformationPhysicsSimplified/issues)

一条有 100 节的自由连接链，每节长 1 纳米。把它拉直有 100 纳米。松手后，为什么两端的典型距离只有 10 纳米？

《一条链有多大？》是一本面向大学生的中文高分子物理电子书。全书有 17 讲、57 个逐步推导专题、12 节数学小课、30 条图解速查和 20 个进阶专题。另有 10 节 Lecture 4 课堂专题。全书配有 125 个不同的滑块实验（其中 29 个支持三维交互）、6 张补充曲线图和 59 道自测。入门部分需要向量、概率和一元微积分。第一次读可以先看第 1–4 讲，再读第 7、8 讲。

## 按链模型选读

| 模型 | 每一步受什么约束 | 可以检验的问题 |
| --- | --- | --- |
| [01 自由连接链 FJC](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch1) | 键长固定，方向独立 | [为什么均方末端距正比于步数？](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch1-1) |
| [02 自由旋转链 FRC](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#frc) | 键长和键角固定，方位角自由 | [改变键角怎样影响尺寸？](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s65) · [特征比的有限链修正](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#frc-1) |
| [03 高斯链](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch3) | 独立高斯步，键长可变 | [为什么一段链像弹簧？](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch3-5) · [怎样合并相关的键？](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch4-4) |
| [04 蠕虫链 WLC](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch4) | 轮廓不可伸长，弯曲有能量代价 | [怎样用持续长度描述双链 DNA？](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch4-3) |

## [Lecture 4 · 从排除体积到聚电解质](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#lecture4)

把缝宽减半，链沿板面伸展多少？给链带上电荷，再加盐，哪一段还会伸展？沿着同一个问题读完 10 节，每节都配有滑块实验、推导、自测和延伸阅读。Lecture 4 沿用课堂编号，书中第 4 讲仍为蠕虫链。

| 课堂问题 | 交互实验 | PDF 页码 |
| --- | --- | --- |
| 怎样从外力和散射测出同一个尺寸指数？ | [狭缝与圆管](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-slit) · [Pincus 拉伸](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-tension) · [真实链结构因子](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-scattering) | 153–155 |
| 为什么等浓度的氯化钙与氯化钠屏蔽能力不同？ | [链电荷与小离子](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-ions) · [Bjerrum 长度与 Debye 长度](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-debye) | 156–157 |
| 哪个尺度先改变链的构象？ | [高斯静电团块](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-blob) · [排除体积的影响](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-solvent) · [加盐与屏蔽](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-salt) | 158–160 |
| 链上的裸电荷与远处感受到的电荷有什么区别？ | [Manning 反离子凝聚](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-manning) · [弱聚酸的电荷调节](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#l4-regulation) | 161–162 |

## 第 9 讲拓展实验　Flory 理论在各维度有多准？

三维中，为什么简单估算给出 0.6，模拟却接近 0.588？从[独立中文讲义](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/flory-saw/)了解排除体积、四维对数修正和枢轴算法，再打开[自回避行走实验](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/flory-saw/lab.html)。选「逐次尝试」查看二维链的一次碰撞，或切换四维的六种投影，比较投影重合与真实自交。

[讲义源码与五维、六维短链检验](experiments/flory-saw/README.md)　[模拟数据与复现](experiments/flory-saw/SAW/trajectory_10min/README.md)　[构象图谱](docs/flory-saw/SAW_atlas.png)　[46 秒视频](docs/flory-saw/SAW_1D-4D.mp4)

## Lecture 2 · 从单个键到整条链的力

| 课堂问题 | 阅读入口 | PDF 页码 |
| --- | --- | --- |
| 单步服从高斯分布和链端近似高斯有什么区别？ | [等效高斯链与弹簧常数](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch3-5) · [比较单步投影](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s63) | 13 |
| 如何把方向相关计入有效步长？ | [超级键、Flory 特征比与 Kuhn 长度](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch4-4) · [改变分组大小](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s64) | 14 |
| 双链 DNA 走过一个持续长度后还记得方向吗？ | [切向相关](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch4) · [弯曲能](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch4-2) · [100 nm 算例](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch4-3) | 18–21 |
| 拉伸时，维持伸长需要多大的力？ | [定伸长自由能与回复力](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch6) · [恒力下的平均伸长和功](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch6-1) | 33–34 |
| 板间距减半，为什么推力增至约八倍？ | [狭缝限域](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch7) · [从路径比例求构象力](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch7-3) | 38–40 |

## [构象与物理图谱](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#space)

17 讲正文、57 个详细推导和 20 个进阶专题都可就地做实验。图谱汇集了其中 29 个三维场景和 37 张交互图表。同一实验在不同章节出现时只计一次。

| 先猜一猜 | 动手验证 |
| --- | --- |
| 多走一步还能回到原点吗？ | 在[一维终点分布](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s45)中把 6 步改为 7 步，再用[共享步数](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s46)比较两点的位置相关和均方距离。 |
| 两端在屏幕上重合，链就闭合了吗？ | 在[末端向量](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s01)中点「沿 R 看」，对照投影和真实距离。再看[高斯环](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s19)如何满足闭合条件。 |
| 质心一定落在链上吗？ | 在[质心与节点](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s02)中逐点量距离，再把[三条主轴](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s03)的半长平方相加。 |
| 改变链的连接方式会怎样？ | 保持总步数不变，改变[星形链](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s04)的臂数。旋转[两个环](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s20)，分辨投影交叉和真实套连。 |
| 空间约束改变了哪些自由度？ | 对比[狭缝](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s13)和[圆管](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s14)，再看[两个接触约束](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s23)如何关联不同链段。 |
| 为什么相同均值不代表相同构象？ | 比较[两条等长链](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s44)，再调整[概率分布](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#s40)两侧的权重，观察方差。 |

用鼠标或手指拖动三维图。键盘聚焦图像后，用方向键旋转，加减键缩放，Home 恢复视角。旋转时构象不变。各图会自动缩放，跨图比较长度请看标尺。珠子和连杆的粗细只用于辨识。请区分模型抽样、几何示意和统计平均，图下注明了各自的假设。

离线 HTML 保留全部交互。PDF 第 120–152 页收录默认视角和读数，可从相关页脚的图号跳转，再通过图旁的章节链接返回。

## 从推导到算例

[第 2–17 讲的 19 个补充专题与交互实验](原文对照.md#补充推导与算例)列出了每个问题的推导入口、图号和 PDF 页码。可以沿以下问题阅读。

- **测量与构象**　[端点加重怎样影响回转半径](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch2-5) → [从小角斜率估计尺寸](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch5-2) → [从回转半径换算球内密度](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch9-4)
- **拉伸与限域**　[两段链串联怎样分配伸长](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch6-4) → [板间距怎样决定构象力](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch7-3) → [从拉伸曲线判断指数](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch10-2)
- **平衡与动力学**　[两相各占多少](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch14-4) → [团簇链数必须取整数时的势垒](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch15-2) → [平衡比例相同的两态弛豫](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch16-2)

## [数学工具箱 · Mathematical Toolbox](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#toolbox)

从一个具体问题开始。先猜图上哪个量会变，再调滑块，最后用推导和自测检查直觉。网页版可交互，PDF 第 80–92 页保留默认参数、示意图和解答。

| 数学方法 | 第一个实验 | 第二个实验 |
| --- | --- | --- |
| 高斯积分 | [圆环与归一化](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math1) | [恒力下峰的位置和宽度](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math1-2) |
| 傅里叶变换 | [正负面积与相位抵消](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math2) | [40 个散射点如何形成一条曲线](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math2-2) |
| Dirac δ 函数 | [从珠子到密度](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math3) | [两段链相接时的条件概率](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math3-2) |
| 变分法 | [扰动平均路径](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math4) | [硬板间的最低模式](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math4-2) |
| 路径积分 | [六步链的 64 条路线](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math5) | [两端固定的链能否避开硬墙](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math5-2) |
| 本征函数展开 | [由三个数据点求投影系数](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math6) | [比较硬板间的单模式和多模式](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#math6-2) |

本征函数展开（eigenfunction expansion）见 PDF 第 91–92 页。两个实验都可下载 CSV，分别包含教学采样值、拟合与残差，以及双板间的权重密度与保留比例。

## [公式和概念速查](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#quick)

按中文、英文和符号筛选，例如输入「回转半径」、<code>Rg</code> 或 <code>Flory</code>。每条配图，并附适用条件和推导链接。在前两张图上点击「两图同步换构象」，对照同一条 12 步链的轮廓长、末端距和回转半径。图中选取了三个平面例子，不能据此推断三维构象的统计规律。PDF 第 93–98 页每组一页。

[尺寸与形状](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ref1) · [分布与散射](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ref2) · [拉伸与限域](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ref3) · [溶剂与浓度](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ref4) · [环、混合与相变](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ref5) · [数学与统计](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ref6)

## [进阶专题 · 20 个交互推导](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#advanced)

PDF 第 99 页为索引，100–119 页为专题。点击每节末尾的数学工具链接可回看相关方法。网页版支持按原文式号查找，例如输入 <code>6.34</code>。

| 想弄懂的问题 | 推荐阅读顺序 |
| --- | --- |
| 为什么测量同一条链，每次的回转半径不同？ | [独立模式](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv1) → [完整分布与数值反演](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv2) |
| 高分子怎样响应外部环境？ | [密度梯度](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv3) → [弱外场](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv4) → [自洽场](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv5) |
| 如何从排斥作用算尺寸指数？ | [一阶接触积分](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv6) → [尺度流](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv7) → [二阶指数](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv8) |
| 为什么理想链近似仍有偏差？ | [Θ 点](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv9) → [重叠区间](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv10) → [末端距](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv11) → [内部距离](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv12) |
| 为什么浓度起伏增大，单链只略微收缩？ | [共混物有效相互作用](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv13) → [单链修正](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv14) |
| 环链如何交叉到致密标度？ | [有限尺寸下的局部指数](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv15) |
| 球形线团怎样开始聚集？ | [溶解度](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv16) → [拟失稳](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv17) → [液滴间势](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv18) |
| 排斥微扰的 −2.075 从哪来？ | [两个接触约束](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv19) → [二维积分实验](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#adv20) |

## 逐步推导版

[57 个推导专题](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#outline) · [对照原文查看本次补充与尚未展开的内容](原文对照.md)

每讲先读概览和自测，再按需进入推导。162 页 PDF 的第 2–3 页是可点击索引。网页也可以按原文公式号检索，例如输入 `4.19` 直接找屏蔽长度。

- [随机游走入门](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch1-2)（PDF 第 6–7 页）。从一维路径计数、回到原点和漂移，推到[多维均方位移与扩散方程](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch1-3)。
- 学习回转半径，可以从[为什么回转半径里有 1/6](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch2-1)读起。PDF 第 23–24 页从质心定义出发，用四步链核对点对计数，再由连续积分求出长链极限。
- [从中心极限定理推导链端分布](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch3-1)（PDF 第 11–12 页）。从单步投影算到三维高斯密度，再用球壳面积解释距离直方图的峰位。
- 学过微积分，可以跟着算[固定一端后的链段密度](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch3-3)或[拉伸涨落与响应](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch6-2)。
- 对相变感兴趣，可以用[共存线与局部失稳线的数值例子](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch14-2)理解亚稳区。

## 从一个实验开始

打开[随机步行](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch1)，把步数从 100 调到 400。先猜末端距会变几倍，再比较一次随机步行、2,000 条模拟链的均方根和理论预测。点击「换个构象」，看看哪一个读数发生了变化。

## 全书目录

| 篇 | 章节 |
| --- | --- |
| Ⅰ　理想链模型 | [01 自由连接链 FJC](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch1) · [02 自由旋转链 FRC](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#frc) · [03 高斯链](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch3) · [04 蠕虫链 WLC](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch4) |
| Ⅱ　尺寸、散射与外力 | [05 回转半径](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch2) · [06 单链散射](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch5) · [07 拉伸与熵弹性](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch6) · [08 限域与构象力](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch7) |
| Ⅲ　溶剂与非理想链 | [09 Flory 估算](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch8) · [10 Θ 条件与塌缩](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch9) · [11 拉伸团块](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch10) |
| Ⅳ　浓度与拓扑 | [12 半稀溶液](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch11) · [13 熔体修正](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch12) · [14 环与拓扑](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch13) |
| Ⅴ　混合与相变 | [15 混合与临界点](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch14) · [16 液滴与形核](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch15) · [17 分子个性](https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/#ch16) |

左右方向键翻页，按 `/` 检索中文、英文关键词和原文公式号。使用 `Aa` 切换字号。浏览器在本地记住上次打开的章节。复制地址栏里的章节链接即可分享。离线阅读请把 HTML 文件保存后用浏览器打开，所有图形、公式和字体都已内嵌。

## 书稿与原文

本书选读 Zhen-Gang Wang 的 [50th Anniversary Perspective: Polymer Conformation—A Pedagogical Review](https://doi.org/10.1021/acs.macromol.7b01518)（Macromolecules，2017），用独立推导和原创示意图讲解关键结果。各讲列出原文节号、公式号和所用 PDF 的顺序页码。不同排版版本请优先按公式号查找。第 17 讲中的两态模型为教学延伸。仓库不含原论文。

## 编辑与构建

安装 Node.js 22 或更新版本，在仓库根目录运行以下命令。

```sh
npm ci --ignore-scripts
npm run build
npm test
```

- [Markdown 书稿](src/讲义.md) 保存中文讲解与 LaTeX 公式。每段或每个独立公式占一行，保留各讲标题、插图标记和自测格式。
- [详细推导](src/推导.md) 每节首行依次写讲号、标题、原文位置。专题默认占一页，较长的推导可用单独一行 `<!-- 续页 | 续页标题 -->` 分成两页。讲号按书稿顺序排列，旧版分享链接及图号保持不变。调整次序时同步维护 [讲号与链接映射](src/outline.cjs)，图号由各讲插图标记指定。补充曲线图见 [plots.cjs](src/plots.cjs)。
- [数学工具箱](src/数学工具箱.md) 每组配两个实验。滑块参数、数值计算和图形见 [labs.js](src/labs.js)。[速查条目](src/公式速查.md) 的标题行依次写名称、关联锚点和检索关键词。两份附录由 [appendix.cjs](src/appendix.cjs) 排版。
- [进阶讲义](src/进阶专题.md) 的标题行给出问题、短标题、原文式号、数学工具和正文锚点。各图的控制项与物理计算见 [advanced.js](src/advanced.js)。[concepts.cjs](src/concepts.cjs) 生成速查示意图。新增条目时注意检查索引、图的顺序与打印页码。
- [Lecture 4 课堂专题](src/课堂专题.md) 依次给出链接标识、短标题、问题、英文关键词和关联推导。每节用 `@ ` 标记实验图注、`? ` 标记自测、`! ` 标记参考资料。[计算与绘图](src/lecture4.js) 按书稿顺序对应 10 个实验。
- [图谱书稿](src/图谱.md) 列出模型、参数、适用范围和嵌入位置。新增条目请追加到末尾，以保留原图号。[三维坐标与测量](src/spatial.js)、[视角与遮挡](src/camera.js)、[定量图表](src/visual-math.js) 在构建时与浏览器中共用。[图谱检查](src/check-views.cjs) 核对嵌入位置、几何约束与抽样统计。
- [图形代码](src/figures.js) 负责 SVG 和模拟数据。[阅读器模板](src/reader.html) 配合 [脚本](src/ui.js)、[正文与打印样式](src/style.css) 及 [屏幕样式](src/reader.css) 工作。
- [构建脚本](src/build.cjs) 生成根目录的本地预览及 `docs/index.html`。阅读器借鉴 [mdBook 的分章阅读设计](https://rust-lang.github.io/mdBook/guide/reading.html)，采用独立 HTML 模板和原生 JavaScript。
- 书稿改动后，从首页用 Chrome 打印为 A4 PDF，选择无边距、100% 缩放、背景图形，关闭浏览器页眉页脚。核对公式与分页，更新 `docs/book.pdf`。打印时答案会自动展开。
- GitHub Pages 的发布源为 `main` 分支的 `/docs`。修改源码后请一并提交对应生成文件。欢迎通过 Issue 或 Pull Request 补充勘误、算例和教学图，请注明章节和推导依据。

## 许可

正文和原创插图采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，代码采用 [MIT](LICENSE.md)。署名、改编及第三方素材范围见[许可说明](LICENSE.md)。数学排版使用 [KaTeX](src/KaTeX-LICENSE.txt)。
