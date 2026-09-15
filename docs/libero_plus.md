# LIBERO-Plus 数据与页面

本榜单与原版 LIBERO 共用 `website/` 页面顶部的 benchmark switcher；旧入口
`website/libero-plus/` 仍可跳转。事实源为 `data/libero_plus_results.jsonl`，详情与公开资源索引为
`data/libero_plus_details.json`，由 `scripts/validate_libero_plus.py` 单独校验。

## 首版范围：2026-09-14

收录官方榜单九个主模型：OpenVLA、OpenVLA-OFT、NORA、WorldVLA、UniVLA、π0、π0-Fast、RIPT-VLA、OpenVLA-OFT+。
按维护者偏好不展示 OpenVLA-OFT_w、OpenVLA-OFT_m 消融配置。
OpenVLA-OFT+ 是使用 LIBERO-Plus 数据 mix-SFT 的方法，单独标注训练设置，不并入普通 OpenVLA-OFT。

来源：[官方 README 固定版本](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard)。
记录保留提交 SHA、源文件 SHA-256、表名、核验日期和中文备注。
这是 benchmark 作者的报告，不能描述为每个模型自身论文的结果或本项目统一复现。

## 指标

Camera、Robot、Language、Light、Background、Noise、Layout 为七种扰动维度。
`total` 为官方表中 Total，原样保留，不自行取七项平均。未报告项使用 JSON null。
官方说明有 10,030 个任务、每任务 1 次试验；此信息描述基准，不自动推断其他论文的实验次数。

搜索与排序仅帮助阅读；训练协议不同的记录不构成统一复现排名。
原版 LIBERO 的 Spatial/Object/Goal/Long/average 不进入此数据文件。

## 后续录入

官方仓库还列出 AVA-VLA、MergeVLA、SRPO 等后续工作。首版尚未录入这些论文，
需要核实其原始表格、训练设置、评测范围和具体版本，不能直接把摘要中的均值套入此表。
尤其 MergeVLA 不同实验设置可能使用不同结果，应先明确完整任务与 mixed-task 评估口径。

新增记录必须保存八个 score 字段（允许 null）、训练设置、来源与核验日期。
不同来源中相同模型的重复结果可在展示中合并来源备注；有分数或协议差异时保留独立记录。

## 实验详情与公开资源

每条记录的详情面板统一展示实验设置、八个指标、训练分组、来源版本与核验限制。
代码和权重状态使用 `released`、`partial` 或 `unknown`；只有确认的公开资源才提供可点击链接，
未确认的资源保留“待核验”，不把论文或榜单页面冒充模型权重。
