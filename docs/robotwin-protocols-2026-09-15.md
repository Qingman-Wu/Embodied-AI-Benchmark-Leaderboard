# RoboTwin 2.0：按训练数据分榜

## 当前榜：Clean-only → C2C / C2R

来源：[官方榜单](https://robotwin-platform.github.io/leaderboard)，固定版本 `ccd0c5e841bc5a94c384e0a650b190071b7a85e2`，数据更新时间 2026-09-01，本站核验日期 2026-09-15。

- 每任务 50 条 demo_clean 演示，50 tasks，共 2,500 条。
- Aloha-AgileX；每任务分别在 demo_clean / demo_randomized 评测 100 次。
- C2C 对应原始 easy_mean，C2R 对应 hard_mean。
- Avg 按官方公式 `(easy_mean + hard_mean) / 2` 计算。原始 easy/hard 汇总值照录，不用逐任务数组重算覆盖。
- 15 条 Co-train（一个策略联合训练 50 tasks），5 条 Single / SFT（每任务一个检查点）。这是任务训练方式差异，不是 Clean/Random 数据混合。
- 原始 JSON 保留在 `data/sources/robotwin_official_ccd0c5e.json`；数据校验逐条比对原始指标、训练设置与来源哈希。
- 仅核验转录，未重新运行机器人实验。模型类别在当前榜以 Co-train / Single 显示，未额外推断模型架构。
- 网页详情见 `data/robotwin_clean_details.json`：逐条展示实验设置、C2C/C2R/Avg、来源版本，以及已核验的代码/权重链接；未确认的资源明确标记为“待核验”。

## 后续独立榜：Clean + Randomized 混训

[Motus 2512.13030v1 §5.2 / Table 2](https://arxiv.org/html/2512.13030v1#S5.SS2) 明确：多任务训练使用 2,500 条 Clean（50/task）加 25,000 条强随机化演示（500/task），微调 40k steps，分别评测 Clean 与 Randomized，每任务 100 次。

其 Table 2 Motus 为 Clean 88.66、Randomized 87.02。这是混训协议，不能放入本次 Clean-only 榜。后续单独建榜时应把评测列命名为 Mixed → Clean / Mixed → Random，不标为 C2C/C2R；不同训练数据量、任务覆盖、版本仍需各自注明。

本次仅发布 Clean-only 榜。`ours` 由界面添加，分数为空，不计入模型或来源数量。
