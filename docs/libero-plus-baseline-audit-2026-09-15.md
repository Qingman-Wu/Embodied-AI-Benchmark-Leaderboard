# LIBERO-Plus baseline 来源核验 · 2026-09-15

本次核验的是公开报告的数值转录，不是实验复现。Allen AI 汇总仅作为发现线索，数据来源为原始论文、模型作者资料或实际开展评测的研究论文。保留原有 9 条基准记录，新增 17 条来源/版本独立记录，共 26 条。ours 在界面动态添加，所有分数为空。

## 重要差异

- Qwen-RobotManip-Context 是独立模型，ABot-M0.5 表 6 引用它；不是 ABot-M0.5 的另一个名称。
- 用户给出的 2604.11757 对应 StarVLA-α；Generalist 和 Specialist 分别记录。不能替换成 Qwen 表中的 StarVLA 74.1。
- ImageWAM 采用主表 FLUX.2 4B，未把 9B 消融结果混入。
- DreamWAM 75.47 / uncond 63.44 是七维非加权平均。官方基准 Total 与此不同。例如相同的 UniVLA 七维在 DreamWAM 中平均为 45.81，而官方固定版本 Total 为 43.9；部分其他论文引用成 42.9。本站保留官方源的 43.9，不用引用值覆盖。
- ABot-M0 原论文 Total 为 80.5；JEPA-WAM 对照表的 81.6 不替代它。
- π0.5、Cosmos-Policy 采用 Robustness Study 的实际独立评测，分别为 85.7、82.2。不同论文其他值不合并。FastWAM 使用 Robust-WAM 独立记录 49.7，不与 51.5 或 DreamWAM 对照实验 51.36 拼接。
- LDA-1B 45.5 是 Robust-WAM 表 1 的基线报告；没有七维数据。
- GR00T N1.5 66.3 是 RLDX-1 表 1(a) 的基线报告；缺少七维数据，训练口径标为未充分确认。用户给出的 2503.14734 是 N1 论文，不作为 N1.5 的该分数来源。
- MolmoAct 85.24 是 E-TTS 官方项目表 3 报告的四套件平均（88.80 / 90.40 / 84.30 / 77.46），不是七扰动维度总分。七维留空，聚合口径单列。未把 LIBERO 标准成绩误当 Plus。
- JEPA-WAM 79.2 来自公开论文 2608.09381v1 表 2，独立于网站 ours 占位符。

## 逐条来源清单

总分均按来源保留，不自行补算。`reported_unspecified` 表示尚不能从所核验位置证明聚合公式完全相同；它不是统一评测协议。界面排序便于浏览，不构成跨协议正式排名。

| 模型 / 版本 | 报告总分 | 来源位置 | 聚合口径 | 报告主体 |
| --- | ---: | --- | --- | --- |
| OpenVLA | 15.6 | [LIBERO-Plus 官方基准 · LIBERO-Plus Benchmark Leaderboard](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard) | 官方基准 Total | benchmark_authors |
| OpenVLA-OFT | 69.6 | [LIBERO-Plus 官方基准 · LIBERO-Plus Benchmark Leaderboard](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard) | 官方基准 Total | benchmark_authors |
| NORA | 39.0 | [LIBERO-Plus 官方基准 · LIBERO-Plus Benchmark Leaderboard](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard) | 官方基准 Total | benchmark_authors |
| WorldVLA | 25.0 | [LIBERO-Plus 官方基准 · LIBERO-Plus Benchmark Leaderboard](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard) | 官方基准 Total | benchmark_authors |
| UniVLA | 43.9 | [LIBERO-Plus 官方基准 · LIBERO-Plus Benchmark Leaderboard](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard) | 官方基准 Total | benchmark_authors |
| π0 | 53.6 | [LIBERO-Plus 官方基准 · LIBERO-Plus Benchmark Leaderboard](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard) | 官方基准 Total | benchmark_authors |
| π0-Fast | 61.6 | [LIBERO-Plus 官方基准 · LIBERO-Plus Benchmark Leaderboard](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard) | 官方基准 Total | benchmark_authors |
| RIPT-VLA | 68.4 | [LIBERO-Plus 官方基准 · LIBERO-Plus Benchmark Leaderboard](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard) | 官方基准 Total | benchmark_authors |
| OpenVLA-OFT+ | 79.6 | [LIBERO-Plus 官方基准 · LIBERO-Plus Benchmark Leaderboard](https://github.com/sylvestf/LIBERO-plus/blob/4976dc30028e805ff8094b55501d532c48fec182/README.md#-libero-plus-benchmark-leaderboard) | 官方基准 Total | benchmark_authors |
| Qwen-RobotManip-Context | 91.4 | [Qwen-RobotManip · 2026-06-15 · LIBERO-Plus](https://qwen.ai/blog?id=qwen-robotmanip) | 来源报告值（未统一聚合口径） | model_authors |
| π0.5 | 85.7 | [2603.22078v1 · Table 4](https://arxiv.org/html/2603.22078v1) | 来源报告值（未统一聚合口径） | independent_evaluation |
| InternVLA-A1.5 | 84.8 | [InternVLA-A1.5 · 模型卡 · Demonstrations / LIBERO-Plus](https://huggingface.co/InternRobotics/InternVLA-A1.5-Libero/blob/1057b2e9ea431d6d18ea3ed68b9ce2b0a447d4c9/README.md) | 来源报告值（未统一聚合口径） | model_authors |
| ImageWAM (FLUX.2 4B) | 83.1 | [2606.19531v1 · Table 3](https://arxiv.org/html/2606.19531v1) | 来源报告值（未统一聚合口径） | model_authors |
| Cosmos-Policy | 82.2 | [2603.22078v1 · Table 4](https://arxiv.org/html/2603.22078v1) | 来源报告值（未统一聚合口径） | independent_evaluation |
| ABot-M0 | 80.5 | [2602.11236v1 · Table 4](https://arxiv.org/html/2602.11236v1) | 来源报告值（未统一聚合口径） | model_authors |
| VLA-JEPA | 79.5 | [2602.10098v2 · Table 3](https://arxiv.org/html/2602.10098v2) | 来源报告值（未统一聚合口径） | model_authors |
| StarVLA-α (Generalist) | 79.7 | [2604.11757v1 · Table 17](https://arxiv.org/html/2604.11757v1) | 来源报告值（未统一聚合口径） | model_authors |
| StarVLA-α (Specialist) | 77.8 | [2604.11757v1 · Table 17](https://arxiv.org/html/2604.11757v1) | 来源报告值（未统一聚合口径） | model_authors |
| DreamWAM | 75.47 | [2608.04996v1 · Table 2](https://arxiv.org/html/2608.04996v1) | 七维非加权平均 | model_authors |
| DreamWAM-uncond | 63.44 | [2608.04996v1 · Table 2](https://arxiv.org/html/2608.04996v1) | 七维非加权平均 | model_authors |
| Faster-WAM | 75.0 | [2608.02365v1 · Table 2](https://arxiv.org/html/2608.02365v1) | 来源报告值（未统一聚合口径） | model_authors |
| FastWAM | 49.7 | [2608.05903v2 · Tables 1–2](https://arxiv.org/html/2608.05903v2) | 来源报告值（未统一聚合口径） | independent_evaluation |
| LDA-1B | 45.5 | [2608.05903v2 · Table 1](https://arxiv.org/html/2608.05903v2) | 来源报告值（未统一聚合口径） | third_party_reported |
| GR00T N1.5 | 66.3 | [2605.03269v1 · Table 1(a)](https://arxiv.org/html/2605.03269v1) | 来源报告值（未统一聚合口径） | third_party_reported |
| MolmoAct | 85.24 | [E-TTS · 官方项目页 · Table 3](https://27yw.github.io/E-TTS-Web/) | 四任务套件平均 | third_party_reported |
| JEPA-WAM | 79.2 | [2608.09381v1 · Table 2](https://arxiv.org/html/2608.09381v1) | 来源报告值（未统一聚合口径） | model_authors |

详细七维、独立 ID、核验日期、版本及限制说明见 `data/libero_plus_results.jsonl`。PDF SHA-256 对应固定版本 PDF 字节；网页来源以固定提交（可用时）或访问日期标识。缺失指标统一使用 null，不表示 0。
