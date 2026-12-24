# 重建 Flory 独立讲义和交互实验

这个专题独立于电子书的构建流程。讲义源文件是本目录的 [README.md](README.md)，网页模板是 [lecture.html.in](lecture.html.in)。网页采用 MathML 显示公式。实验页内嵌坐标，另存单个 HTML 文件即可离线使用。

在本目录安装好 Python 3、NumPy 和 Pandoc 3 后执行以下命令。第一条检查轨迹并复算尺寸指数，生成讲义和实验页。第二条使用 clang++ 重新做五维、六维四步链检验。

~~~sh
python3 publish.py
python3 SAW/verify_high_d.py
~~~

结果写入仓库的 [docs/flory-saw](../../docs/flory-saw/)。重新采样和制作媒体的步骤见[模拟说明](SAW/trajectory_10min/README.md)。如需更新配图或视频，在该模拟目录中生成文件，再将 SAW_atlas.png、growth.png、SAW_preview.gif 及视频（命名为 SAW_1D-4D.mp4）复制到发布目录。重新采样后应核对讲义中引用的具体构象、统计结果和运行时长。

[早期基准](SAW/README.md)保留了较短链长的两轮结果。它们用于对照耗时和有限链长效应，没有合并到本专题的主拟合。
