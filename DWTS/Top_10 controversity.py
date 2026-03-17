import re
import glob
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path
import os

# ============================================================
# CONFIG
# ============================================================
BASE_DIR = Path(os.path.dirname(os.path.abspath(__file__)))  # 当前脚本目录
DATA_PATH = BASE_DIR / "2026_MCM_Problem_C_Data.csv"

# fan vote posterior 文件匹配：season_XX_posterior_vote_summary*.xlsx
VOTE_GLOB = str(BASE_DIR / "season_*_posterior_vote_summary*.xlsx")

OUT_DIR = BASE_DIR / "controversy_analysis"
OUT_DIR.mkdir(parents=True, exist_ok=True)

TOP_N = 10          # 输出 Top-10
TOP_K_WEEKS = 3     # 每个选手-赛季取争议指数最高的 K 周做平均（稳健）

MIN_ALIVE = 4       # 某周存活人数太少时不计算（避免排名不稳定）

# ============================================================
# HELPERS
# ============================================================
def rank_1_best(series, ascending=False):
    """返回 1 = 最好 的名次。ascending=False 表示分数越大名次越靠前。"""
    return series.rank(method="average", ascending=ascending)

def parse_season_from_vote_filename(path: str) -> int:
    """
    从 season_XX_posterior_vote_summary*.xlsx 中提取 XX
    """
    m = re.search(r"season_(\d+)_posterior_vote_summary", Path(path).name)
    if not m:
        raise ValueError(f"Cannot parse season from vote filename: {path}")
    return int(m.group(1))

# ============================================================
# 1) Load main data
# ============================================================
df = pd.read_csv(DATA_PATH)

if "season" not in df.columns:
    raise RuntimeError("Your main CSV must contain a 'season' column.")

# ============================================================
# 2) Build season -> vote file mapping (robust to name suffixes)
# ============================================================
vote_files = sorted(glob.glob(VOTE_GLOB))
season_to_vote = {}
for vf in vote_files:
    try:
        s = parse_season_from_vote_filename(vf)
        # 若同一 season 匹配到多个文件，取第一个；你也可以改成取最新/特定后缀
        season_to_vote.setdefault(s, vf)
    except Exception:
        pass

# ============================================================
# 3) Compute weekly controversy index records across seasons
# ============================================================
records = []

seasons_in_data = sorted(pd.unique(df["season"]))

for season in seasons_in_data:
    season_int = int(season)
    if season_int not in season_to_vote:
        # 没有该季粉丝后验文件则跳过
        continue

    df_s = df[df["season"] == season].reset_index(drop=True).copy()
    if df_s.empty:
        continue

    # 与你之前的流程一致：本季 contestant_id 用行号对齐 posterior 文件
    df_s["contestant_id"] = df_s.index

    # 读取该季粉丝票后验
    vote_path = Path(season_to_vote[season_int])
    df_vote = pd.read_excel(vote_path)

    # judge score 列
    week_cols = [c for c in df_s.columns if re.match(r"week\d+_judge\d+_score", str(c))]
    if not week_cols:
        continue

    weeks = sorted({int(re.findall(r"week(\d+)_", c)[0]) for c in week_cols})

    for w in weeks:
        cols_w = [c for c in week_cols if c.startswith(f"week{w}_")]
        if not cols_w:
            continue
        if not df_s[cols_w].notna().any().any():
            continue

        # 当周仍在赛（有任意评委分数）
        alive_mask = df_s[cols_w].notna().any(axis=1)
        alive = df_s.loc[alive_mask, ["contestant_id", "celebrity_name"] + cols_w].copy()
        if len(alive) < MIN_ALIVE:
            continue

        # 评委总分（该周）
        alive["judge_total"] = alive[cols_w].sum(axis=1, skipna=True)

        # 粉丝票（该周后验均值）
        # 期望列名：Round, Contestant, Posterior Mean
        if not set(["Round", "Contestant", "Posterior Mean"]).issubset(df_vote.columns):
            raise RuntimeError(
                f"Vote file {vote_path.name} is missing required columns: "
                f"Round, Contestant, Posterior Mean"
            )

        vote_w = df_vote[df_vote["Round"] == w][["Contestant", "Posterior Mean"]].copy()
        vote_w.columns = ["contestant_id", "fan_vote"]

        alive = alive.merge(vote_w, on="contestant_id", how="left")
        alive = alive.dropna(subset=["fan_vote"])
        if len(alive) < MIN_ALIVE:
            continue

        # 名次：1=最好
        alive["judge_rank"] = rank_1_best(alive["judge_total"], ascending=False)
        alive["fan_rank"]   = rank_1_best(alive["fan_vote"],   ascending=False)

        # 争议指数：JudgeRank - FanRank（越大越“评委不喜欢但粉丝喜欢”）
        alive["controversy_index"] = alive["judge_rank"] - alive["fan_rank"]

        for r in alive.itertuples(index=False):
            records.append({
                "season": season_int,
                "week": int(w),
                "contestant_id": int(r.contestant_id),
                "celebrity_name": r.celebrity_name,
                "judge_rank": float(r.judge_rank),
                "fan_rank": float(r.fan_rank),
                "controversy_index": float(r.controversy_index),
            })

df_weekly = pd.DataFrame.from_records(records)

if df_weekly.empty:
    raise RuntimeError(
        "No records generated. Most likely missing vote posterior files for seasons "
        "or column mismatch. Ensure season_XX_posterior_vote_summary*.xlsx exists."
    )

# ============================================================
# 4) Aggregate to contestant-season controversy score (Top-K weeks mean)
# ============================================================
# 取每个(season, celebrity)争议指数最高的 TOP_K_WEEKS 周，然后取均值
df_topk = (
    df_weekly.sort_values("controversy_index", ascending=False)
             .groupby(["season", "celebrity_name"], as_index=False)
             .head(TOP_K_WEEKS)
)

df_agg = (
    df_topk.groupby(["season", "celebrity_name"], as_index=False)
           .agg(
               controversy_score=("controversy_index", "mean"),
               max_weekly_controversy=("controversy_index", "max"),
               weeks_used=("week", "nunique")
           )
)

# Top-N（全 34 季综合排序）
topN = df_agg.sort_values("controversy_score", ascending=False).head(TOP_N).reset_index(drop=True)

# ============================================================
# 5) Save outputs (table + figure + optional detail)
# ============================================================
csv_path = OUT_DIR / f"top{TOP_N}_controversial_cases_all_seasons.csv"
topN.to_csv(csv_path, index=False)

# 也保存这些 Top-N 的周级明细，便于你写第二小问反事实分析时定位“关键周”
detail = df_weekly.merge(topN[["season", "celebrity_name"]], on=["season", "celebrity_name"], how="inner")
detail_path = OUT_DIR / f"top{TOP_N}_controversial_cases_weekly_details.csv"
detail.to_csv(detail_path, index=False)

# 图：水平条形图
plt.figure(figsize=(11, 6))
labels = [f"S{int(r.season):02d}: {r.celebrity_name}" for r in topN.itertuples()]
plt.barh(labels, topN["controversy_score"])
plt.xlabel(f"Controversy Score = mean(top {TOP_K_WEEKS} weekly (JudgeRank − FanRank))")
plt.title(f"Top {TOP_N} Most Controversial Contestant-Seasons (All Seasons Combined)")
plt.gca().invert_yaxis()
plt.tight_layout()

fig_path = OUT_DIR / f"top{TOP_N}_controversial_cases_all_seasons.png"
plt.savefig(fig_path, dpi=200)
plt.close()

print("DONE.")
print("Saved:")
print("  -", csv_path)
print("  -", fig_path)
print("  -", detail_path)
print("\nTop cases:")
print(topN)
