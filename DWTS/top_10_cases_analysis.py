import re
import glob
import numpy as np
import pandas as pd
from pathlib import Path

# =============================
# Paths
# =============================
BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "2026_MCM_Problem_C_Data.csv"
TOP10_PATH = BASE_DIR / "controversy_analysis" / "top10_controversial_cases_all_seasons.csv"
OUT_DIR = BASE_DIR / "controversy_analysis"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# =============================
# Load data
# =============================
df = pd.read_csv(DATA_PATH)
top10 = pd.read_csv(TOP10_PATH)

def rank_1_best(series, ascending=False):
    """Rank with 1 = best."""
    return series.rank(method="average", ascending=ascending)

def find_vote_file(season: int) -> Path | None:
    # 不写死时间戳，匹配任意 posterior 文件
    pattern = str(BASE_DIR / f"season_{season:02d}_posterior_vote_summary*.xlsx")
    files = sorted(glob.glob(pattern))
    return Path(files[0]) if files else None

def normalize_vote_ids(df_vote: pd.DataFrame) -> pd.DataFrame:
    # 标准化列并强制类型一致
    need = {"Round", "Contestant", "Posterior Mean"}
    if not need.issubset(df_vote.columns):
        raise RuntimeError(f"Vote file missing columns: {need - set(df_vote.columns)}")

    out = df_vote[["Round", "Contestant", "Posterior Mean"]].copy()
    out["Round"] = pd.to_numeric(out["Round"], errors="coerce").astype("Int64")

    # Contestant 常见是 str / float / 带空格，统一转 int
    out["Contestant"] = out["Contestant"].astype(str).str.strip()
    out["Contestant"] = pd.to_numeric(out["Contestant"], errors="coerce").astype("Int64")

    out = out.dropna(subset=["Round", "Contestant", "Posterior Mean"]).copy()
    out["Round"] = out["Round"].astype(int)
    out["Contestant"] = out["Contestant"].astype(int)
    out = out.rename(columns={"Posterior Mean": "fan_vote", "Contestant": "contestant_key"})
    return out

def infer_id_base(df_s: pd.DataFrame, vote_norm: pd.DataFrame) -> int:
    """
    自动判断 vote 文件的 contestant_key 是 0-based 还是 1-based。
    返回 offset：0 表示用 df_s.index；1 表示用 df_s.index+1 去对齐 vote。
    """
    n = len(df_s)
    keys = set(vote_norm["contestant_key"].unique().tolist())
    keys0 = set(range(0, n))
    keys1 = set(range(1, n + 1))

    # 直接匹配（优先）
    if len(keys & keys0) >= len(keys & keys1):
        return 0
    else:
        return 1

rows = []

# =============================
# Loop over top-10 cases
# =============================
for _, case in top10.iterrows():
    season = int(case["season"])
    name = str(case["celebrity_name"])

    df_s = df[df["season"] == season].reset_index(drop=True).copy()
    if df_s.empty:
        print(f"[SKIP] Season {season}, {name}: season data empty.")
        continue

    vote_file = find_vote_file(season)
    if vote_file is None:
        print(f"[SKIP] Season {season}, {name}: vote file not found.")
        continue

    df_vote_raw = pd.read_excel(vote_file)
    vote_norm = normalize_vote_ids(df_vote_raw)

    # 自动判断 0-based / 1-based 对齐
    offset = infer_id_base(df_s, vote_norm)

    # 建 contestant_key（用于与 vote 文件合并）
    df_s["contestant_id"] = df_s.index
    df_s["contestant_key"] = df_s.index + offset

    # 定位该选手在 df_s 中的行（可能有重复名，取第一条；如你要更严格可再加唯一性检查）
    if (df_s["celebrity_name"] == name).sum() == 0:
        print(f"[SKIP] Season {season}, {name}: name not found in season data.")
        continue

    cid = int(df_s.loc[df_s["celebrity_name"] == name, "contestant_id"].iloc[0])

    # judge score columns
    week_cols = [c for c in df_s.columns if re.match(r"week\d+_judge\d+_score", str(c))]
    if not week_cols:
        print(f"[SKIP] Season {season}, {name}: no judge score columns.")
        continue

    max_week = None
    max_gap = -np.inf
    alive_best = None

    # 遍历该季所有周，找该选手“分歧最大的一周”
    weeks = sorted({int(re.findall(r"week(\d+)_", c)[0]) for c in week_cols})

    for w in weeks:
        cols_w = [x for x in week_cols if x.startswith(f"week{w}_")]
        if not cols_w:
            continue

        # 该周是否有任何人有分数
        if not df_s[cols_w].notna().any().any():
            continue

        # 当周存活（有任意评委分数）
        alive = df_s[df_s[cols_w].notna().any(axis=1)].copy()
        if alive.empty:
            continue

        alive["judge_total"] = alive[cols_w].sum(axis=1, skipna=True)

        # 合并该周 fan vote
        vote_w = vote_norm[vote_norm["Round"] == w][["contestant_key", "fan_vote"]].copy()
        alive = alive.merge(vote_w, on="contestant_key", how="left")
        alive = alive.dropna(subset=["fan_vote"])

        # 该选手若在合并后消失，则该周不可用
        if cid not in alive["contestant_id"].values:
            continue

        alive["judge_rank"] = rank_1_best(alive["judge_total"], ascending=False)
        alive["fan_rank"] = rank_1_best(alive["fan_vote"], ascending=False)
        gap = float(
            alive.loc[alive["contestant_id"] == cid, "judge_rank"].iloc[0]
            - alive.loc[alive["contestant_id"] == cid, "fan_rank"].iloc[0]
        )

        if gap > max_gap:
            max_gap = gap
            max_week = w
            alive_best = alive.copy()

    if alive_best is None:
        print(f"[SKIP] Season {season}, {name}: cannot find a valid critical week (no merged vote/score data).")
        continue

    # =============================
    # Apply two combination methods on the critical week
    # =============================
    N = len(alive_best)

    # Rank method: rank(judge_rank + fan_rank), smaller is better
    alive_best["rank_sum"] = alive_best["judge_rank"] + alive_best["fan_rank"]
    alive_best["final_rank_rank"] = rank_1_best(alive_best["rank_sum"], ascending=True)

    # Percent method: rank(judge_pct + fan_pct), larger is better
    alive_best["judge_pct"] = alive_best["judge_total"] / alive_best["judge_total"].sum()
    alive_best["fan_pct"] = alive_best["fan_vote"] / alive_best["fan_vote"].sum()
    alive_best["pct_sum"] = alive_best["judge_pct"] + alive_best["fan_pct"]
    alive_best["final_rank_pct"] = rank_1_best(alive_best["pct_sum"], ascending=False)

    r_rank = float(alive_best.loc[alive_best["contestant_id"] == cid, "final_rank_rank"].iloc[0])
    r_pct  = float(alive_best.loc[alive_best["contestant_id"] == cid, "final_rank_pct"].iloc[0])

    rows.append({
        "season": season,
        "celebrity_name": name,
        "critical_week": int(max_week),
        "id_offset_used": int(offset),  # ✅ 记录本季 vote 的对齐方式（0 或 1）
        "rank_method_rank": r_rank,
        "percent_method_rank": r_pct,
        "rank_difference (percent - rank)": r_pct - r_rank,
        "bottom2_rank_method": int(r_rank >= N - 1),
        "bottom2_percent_method": int(r_pct >= N - 1),
        "outcome_flip": int((r_rank >= N - 1) != (r_pct >= N - 1)),
        "max_gap (judge_rank - fan_rank)": float(max_gap),
        "N_alive_in_critical_week": int(N)
    })

# =============================
# Save results
# =============================
result_df = pd.DataFrame(rows)
out_path = OUT_DIR / "top10_counterfactual_rank_vs_percent.csv"
result_df.to_csv(out_path, index=False)

print("\n===== RESULT =====")
print(result_df)
print("\nSaved to:", out_path)
