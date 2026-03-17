# ============================================================
# preprocess_mcm_c.py
# ------------------------------------------------------------
# 自动读取原始表：
#   /mnt/data/2026_MCM_Problem_C_Data.csv
#   或 脚本同目录 ./2026_MCM_Problem_C_Data.csv
#
# 自动输出：
#   脚本同目录 ./mcm_problem_c_long_all_seasons.csv
#
# 无需在终端传任何路径参数
# ============================================================

import os
import re
import numpy as np
import pandas as pd


# -----------------------------
# 1. 自动解析输入 / 输出路径
# -----------------------------
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

INPUT_CANDIDATES = [
    "/mnt/data/2026_MCM_Problem_C_Data.csv",
    os.path.join(SCRIPT_DIR, "2026_MCM_Problem_C_Data.csv"),
]

OUTPUT_PATH = os.path.join(SCRIPT_DIR, "mcm_problem_c_long_all_seasons.csv")


def resolve_input_path():
    for p in INPUT_CANDIDATES:
        if os.path.exists(p):
            return p
    raise FileNotFoundError(
        "❌ 未找到原始数据文件 2026_MCM_Problem_C_Data.csv。\n"
        "请确认文件存在于以下任一路径：\n"
        + "\n".join(INPUT_CANDIDATES)
    )


# -----------------------------
# 2. results 字段解析工具
# -----------------------------
def parse_elim_week(results):
    if isinstance(results, str):
        m = re.match(r"Eliminated\s+Week\s+(\d+)", results.strip(), re.IGNORECASE)
        if m:
            return int(m.group(1))
    return None


def is_finalist(results):
    if not isinstance(results, str):
        return False
    return bool(re.match(r"^\d+(st|nd|rd|th)\s+Place$", results.strip(), re.IGNORECASE))


def is_withdrew(results):
    return isinstance(results, str) and results.strip().lower() == "withdrew"


# -----------------------------
# 3. 主预处理流程
# -----------------------------
def main():
    in_path = resolve_input_path()
    print(f"📥 Reading raw data from: {in_path}")

    df = pd.read_csv(in_path)

    # --------- 必需列 ---------
    required_cols = [
        "season",
        "celebrity_name",
        "celebrity_age_during_season",
        "results",
    ]
    for c in required_cols:
        if c not in df.columns:
            raise ValueError(f"❌ 原始表缺少必需列：{c}")

    has_placement = "placement" in df.columns

    # --------- 找 weekX_judgeY_score ---------
    pattern = re.compile(r"week(\d+)_judge(\d+)_score", re.IGNORECASE)
    week_judge_cols = {}

    for c in df.columns:
        m = pattern.fullmatch(c)
        if m:
            w = int(m.group(1))
            week_judge_cols.setdefault(w, []).append(c)

    if not week_judge_cols:
        raise ValueError("❌ 未找到任何 weekX_judgeY_score 列")

    weeks_sorted = sorted(week_judge_cols.keys())

    def avg_week_score(row, w):
        vals = pd.to_numeric(row[week_judge_cols[w]], errors="coerce")
        vals = vals.dropna()
        return float(vals.mean()) if len(vals) else np.nan

    rows = []

    # --------- 行级展开 ---------
    for _, r in df.iterrows():
        season = int(r["season"])
        name = str(r["celebrity_name"])
        age = float(r["celebrity_age_during_season"]) if pd.notna(r["celebrity_age_during_season"]) else np.nan
        results = r["results"]
        placement = r["placement"] if has_placement else np.nan

        elim_week = parse_elim_week(results)
        withdrew = is_withdrew(results)
        finalist = is_finalist(results)

        week_scores = {}
        for w in weeks_sorted:
            sc = avg_week_score(r, w)
            if np.isfinite(sc):
                week_scores[w] = sc

        if not week_scores:
            continue

        last_week = max(week_scores.keys())
        if withdrew and elim_week is None:
            elim_week = last_week

        for w, sc in week_scores.items():
            elim = int(elim_week == w) if elim_week is not None else 0
            if finalist:
                elim = 0

            rows.append({
                "season": season,
                "celebrity_name": name,
                "week": w - 1,   # 0-based
                "score": sc,
                "age": age,
                "elim": elim,
                "results": results,
                "placement": placement,
            })

    long = pd.DataFrame(rows)

    # --------- contestant_in_season ---------
    long["contestant_in_season"] = (
        long.groupby("season")["celebrity_name"]
            .transform(lambda s: pd.factorize(s)[0])
            .astype(int)
    )

    # --------- rank：按当周 score 降序 ---------
    long["rank"] = np.nan
    for (season, week), g in long.groupby(["season", "week"]):
        order = np.argsort(-g["score"].to_numpy())
        ranks = np.empty_like(order)
        ranks[order] = np.arange(1, len(order) + 1)
        long.loc[g.index, "rank"] = ranks

    long["rank"] = long["rank"].astype(int)

    # --------- 输出 ---------
    out_cols = [
        "season",
        "contestant_in_season",
        "week",
        "score",
        "rank",
        "elim",
        "age",
        "celebrity_name",
        "results",
        "placement",
    ]

    long = (
        long[out_cols]
        .sort_values(["season", "week", "rank", "celebrity_name"])
        .reset_index(drop=True)
    )

    long.to_csv(OUTPUT_PATH, index=False, encoding="utf-8-sig")

    print("✅ Preprocess finished.")
    print(f"📤 Output saved to: {OUTPUT_PATH}")
    print(f"Shape: {long.shape}")
    print("\nPreview:")
    print(long.head(10))


if __name__ == "__main__":
    main()
