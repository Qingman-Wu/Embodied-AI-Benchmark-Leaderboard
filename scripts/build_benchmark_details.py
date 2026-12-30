#!/usr/bin/env python3
"""Build stable, human-readable detail records for the benchmark pages."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

CODE = {
    'AirDive': 'https://github.com/modaxiansheng/AirDive/tree/93a88a60a223427cefc5856d16dcbde6f47718af/controllers/libero_plus',
    'OpenVLA': 'https://github.com/openvla/openvla',
    'OpenVLA-OFT': 'https://github.com/openvla-oft/openvla-oft',
    'NORA': 'https://github.com/declare-lab/nora',
    'WorldVLA': 'https://github.com/alibaba-damo-academy/WorldVLA',
    'UniVLA': 'https://github.com/OpenDriveLab/UniVLA',
    'π0': 'https://github.com/Physical-Intelligence/openpi',
    'π0-Fast': 'https://github.com/Physical-Intelligence/openpi',
    'π0.5': 'https://github.com/Physical-Intelligence/openpi',
    'RIPT-VLA': 'https://github.com/Ariostgx/ript-vla',
    'InternVLA-A1.5': 'https://github.com/InternRobotics/InternVLA-A-series',
    'ImageWAM (FLUX.2 4B)': 'https://github.com/yuyangalin/ImageWAM',
    'Cosmos-Policy': 'https://github.com/NVlabs/cosmos-policy',
    'ABot-M0': 'https://github.com/amap-cvlab/ABot-Manipulation',
    'Abot-M0': 'https://github.com/amap-cvlab/ABot-Manipulation',
    'VLA-JEPA': 'https://github.com/ginwind/VLA-JEPA',
    'StarVLA-α (Generalist)': 'https://github.com/starVLA/starVLA-alpha',
    'StarVLA-α (Specialist)': 'https://github.com/starVLA/starVLA-alpha',
    'starVLA': 'https://github.com/starVLA/starVLA',
    'DreamWAM': 'https://github.com/hustvl/DreamWAM',
    'DreamWAM-uncond': 'https://github.com/hustvl/DreamWAM',
    'FastWAM': 'https://github.com/yuantianyuan01/FastWAM',
    'Faster-WAM': 'https://github.com/hustvl/FasterWAM',
    'AHA-WAM': 'https://github.com/serene-sivy/aha-wam',
    'LDA-1B': 'https://github.com/jiangranlv/LDA-1B',
    'GR00T N1.5': 'https://github.com/NVIDIA/Isaac-GR00T',
    'MolmoAct': 'https://github.com/allenai/molmo-act',
    'JEPA-WAM': 'https://github.com/SpriteWithoutIce/JEPA_WAM',
}

WEIGHTS = {
    'OpenVLA': 'https://huggingface.co/openvla/openvla-7b-finetuned-libero-spatial',
    'OpenVLA-OFT': 'https://huggingface.co/moojink/openvla-7b-oft-finetuned-libero-spatial',
    'InternVLA-A1.5': 'https://huggingface.co/InternRobotics/InternVLA-A1.5-Libero',
    'ImageWAM (FLUX.2 4B)': 'https://huggingface.co/yuyangalin/ImageWAM-FLUX.2-4B-LIBERO',
    'Cosmos-Policy': 'https://huggingface.co/nvidia/Cosmos-Policy-LIBERO-Predict2-2B',
    'ABot-M0': 'https://huggingface.co/acvlab/ABot-M0-LIBERO',
    'DreamWAM': 'https://huggingface.co/hustvl/DreamWAM/tree/70e0e2ac0a92d5375fd6dc3ebb0a1c71c71cfebd',
    'DreamWAM-uncond': 'https://huggingface.co/hustvl/DreamWAM/tree/70e0e2ac0a92d5375fd6dc3ebb0a1c71c71cfebd',
    'FastWAM': 'https://huggingface.co/yuanty/fastwam',
    'Faster-WAM': 'https://huggingface.co/hustvl/FasterWAM',
    'VLA-JEPA': 'https://huggingface.co/ginwind/VLA-JEPA',
    'JEPA-WAM': 'https://huggingface.co/CokeAnd1ce/JEPA_WAM',
}

PARTIAL_WEIGHTS = {'OpenVLA', 'OpenVLA-OFT'}


def rows(filename):
    return [json.loads(line) for line in (ROOT / filename).read_text().splitlines() if line.strip()]


def asset(url, label, note, status='released'):
    return {'status': status, 'label': label, 'url': url, 'note': note}


def unknown(kind, model):
    return {'status': 'unknown', 'label': '待核验', 'url': None,
            'note': f'截至本次核验，未确认 {model} 的公开{kind}链接；没有把论文或榜单链接当作资源。'}


def detail(row, benchmark):
    model = row['model']
    code_url = CODE.get(model)
    weight_url = WEIGHTS.get(model)
    if model == 'Abot-M0' and benchmark != 'libero-plus':
        weight_url = 'https://huggingface.co/acvlab/ABot-M0-RoboTwin2'
    if benchmark == 'libero-plus':
        metric_lines = '；'.join(f'{key}: {row[key] if row[key] is not None else "—"}'
                                 for key in ('camera', 'robot', 'language', 'light', 'background', 'noise', 'layout', 'total'))
        protocol = row.get('protocol_note', 'LIBERO-Plus 七类扰动零样本评测；训练设置以该记录的来源说明为准。')
        result = f'来源表：{row.get("source_table", "—")}。{metric_lines}。'
        setting = row.get('setting', '—')
        source = f'{row.get("source_url", "—")}；版本 {row.get("source_version", "—")}；核验日期 {row.get("verified_at", "—")}。'
    else:
        protocol = 'RoboTwin 2.0 Clean-only 训练；每任务 50 条 demo_clean，共 50 个任务，在 demo_clean 与 demo_randomized 各评测 100 次。'
        result = f'来源表：{row.get("source_table", "—")}。C2C: {row["c2c"]}；C2R: {row["c2r"]}；Avg: {row["average"]}。'
        setting = row.get('setting', '—')
        source = f'{row.get("source_url", "—")}；版本 {row.get("source_version", "—")}；核验日期 {row.get("verified_at", "—")}。'
    code = asset(code_url, '已公开', '链接指向模型或评测代码仓库；本站仅核验链接存在，不代表复现成绩。') if code_url else unknown('训练/评测代码', model)
    if row.get('checkpoint_status') == 'not_applicable':
        weights = {'status': 'unknown', 'label': '无需专用权重', 'url': None,
                   'note': '该评测设置无需专门的任务策略权重。'}
    elif model in PARTIAL_WEIGHTS:
        weights = asset(weight_url, '部分公开',
                        '当前链接仅指向 LIBERO-Spatial 检查点；完整四套件评测需要各套件对应权重，因此不标为完整发布。',
                        status='partial')
    else:
        weights = asset(weight_url, '已公开', '链接指向公开检查点或模型仓库；公开文件不等于本项目已复现该成绩。') if weight_url else unknown('模型权重', model)
    return {
        'verified_at': row.get('verified_at', '2026-09-15'),
        'sections': [
            {'title': '实验设置', 'items': [
                {'label': 'Benchmark', 'value': benchmark.replace('-', ' ')},
                {'label': '训练与评测', 'value': setting},
                {'label': '协议说明', 'value': protocol},
            ], 'sources': [{'url': row.get('source_url'), 'label': '查看来源'}]},
            {'title': '报告成绩', 'items': [
                {'label': '结果表', 'value': result},
                {'label': '训练分组', 'value': row.get('training_group', '—')},
                {'label': '来源主体', 'value': row.get('report_origin', row.get('contributor', '—'))},
            ], 'sources': [{'url': row.get('source_url'), 'label': row.get('source_table', '来源表')}]},
            {'title': '可追溯性', 'items': [
                {'label': '来源版本', 'value': source},
                {'label': '统计口径', 'value': row.get('aggregation_label', '—')},
                {'label': '核验限制', 'value': '公开来源转录；本站未重新运行模型。缺失指标用 — 表示，不表示 0。'},
            ], 'sources': [{'url': row.get('source_url'), 'label': '原始出处'}]},
        ],
        'training_code': code,
        'libero_weights': weights,
    }


def build(input_file, output_file, benchmark):
    output = {row['id']: detail(row, benchmark) for row in rows(input_file)}
    (ROOT / output_file).write_text(json.dumps(output, ensure_ascii=False, indent=2) + '\n')
    print(f'Wrote {len(output)} details to {output_file}')


if __name__ == '__main__':
    build('data/libero_plus_results.jsonl', 'data/libero_plus_details.json', 'libero-plus')
    build('data/robotwin_clean_results.jsonl', 'data/robotwin_clean_details.json', 'RoboTwin 2.0')
