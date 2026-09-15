# LIBERO 核查记录 · 2026-09-14

本次新增 DreamWAM、Xiaomi-Robotics-0、DiT4DiT、Cosmos Policy、Spatial Forcing、ImageWAM、VLA-JEPA，删除 Octo。原始版本 PDF 的分数表均经过文字提取与页面视觉核对，SHA-256 保存于 papers.json；所有显示记录的详情保存在 libero_details.json。

不把“代码公开”“基础模型权重公开”“LIBERO 后训练权重公开”“发布权重对应论文成绩”混为一个状态。未确认的字段显示为未核实，部分开放明确注明范围。官方源的当前训练配方与论文主实验配置分别描述。

## 待用户确认：JEPA-WAM

确切论文为 [JEPA-WAM: Learning Vision-Language-Action Policies with Joint-Embedding World Modeling, 2608.09381v1](https://arxiv.org/pdf/2608.09381v1#page=5)，不是另一个同名 stage-level 工作。

| 代表配置 | Spatial | Object | Goal | Long | Avg |
|---|---:|---:|---:|---:|---:|
| JEPA-WAM 0.5B，Table 1 | 95.6 | 99.4 | 97.2 | 94.6 | 96.7 |

论文 Appendix A.3 / B.1 描述四套联合训练 60K steps、global batch 128；使用冻结的 V-JEPA 2.1 encoder、Qwen2.5-0.5B predictor 和 DiT action expert。原论文分数本身已核实。

[官方 README](https://github.com/SpriteWithoutIce/JEPA_WAM/blob/537830bee0d84d10266a14cad7f038b653b717d8/README.md) 的发布配方为 40K steps、global batch 256。[官方 LIBERO 权重](https://huggingface.co/CokeAnd1ce/JEPA_WAM/tree/main/checkpoints/libero) 的文件名为 step-040000-epoch-37-loss=0.0262.pt。已经核查实际文件存在，但无法据此确认此 40K 权重对应论文 60K 设置下的 96.7 分数。

已向用户询问：按论文分数录入，同时明确记录两种配置差异；或暂缓收录。回答前不把这条记录放入正式榜单。建议第一种，不声称配置相同或复现成绩。

## 其它已明确标注的边界

- LingBot-VA：官方只列出 LIBERO-Long 后训练权重，不标成四套全部发布。
- Motus：原论文只报告 Long，四套比较论文的补充结果不冒充原论文完整实验。
- π0：LaWAM 与 OpenVLA-OFT 四项成绩不同，保持独立记录。
- GR00T-N1.6：NVIDIA 官方博客的通用后训练范围不能确定对应 LaWAM 引用的成绩。
- OA-WAM：附录 Stage II 报告 global batch 128，但单卡 batch × 累积 × GPU 数与其不一致；明确呈现该问题，不推算替代参数。
- Streaming-WAM：官方仓库其它配方的 20K / 50K / 100K checkpoint 不对应网页当前主行，因此不混填。
