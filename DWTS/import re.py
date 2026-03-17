import re
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from scipy.stats import spearmanr
from pathlib import Path
import os

# =============================
# 0) Output directory
# =============================
BASE_DIR = Path(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = BASE_DIR / "season_spearman_results"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# =============================
# 1) Load data
# =============================
data_path = BASE_DIR / "2026_MCM_Problem_C_Data.csv"
df = pd.read_csv(data_path)

def rank_1_best(series, ascending=False):
    """Rank with 1 = best."""
    return series.rank(method="average", ascending=ascending)

# =============================
# 2) LOOP over all seasons
# =============================
for season in sorted(df["season"].unique()):

    # -------- season-specific fan vote file --------
    vote_path = BASE_DIR / f"season_{int(season):02d}_posterior_vote_summary_20260131_162501.xlsx"
    if not vote_path.exists():
        print(f"Season {season}: fan vote file not found, skipped.")
        continue

    df_vote = pd.read_excel(vote_path)

    # -------- season-specific data --------
    df1 = df[df["season"] == season].reset_index(drop=True).copy()
    df1["contestant_id"] = df1.index  # align with posterior file IDs

    # Identify judge score columns
    week_cols = [c for c in df1.columns if re.match(r"week\d+_judge\d+_score", c)]

    # Identify valid weeks
    weeks = sorted({int(re.findall(r"week(\d+)_", c)[0]) for c in week_cols})
    active_weeks = []
    for w in weeks:
        cols_w = [c for c in week_cols if c.startswith(f"week{w}_")]
        if df1[cols_w].notna().any().any():
            active_weeks.append(w)

    # =============================
    # 3) Per-week correlations (UNCHANGED)
    # =============================
    rows = []

    for w in active_weeks:
        cols_w = [c for c in week_cols if c.startswith(f"week{w}_")]

        alive_mask = df1[cols_w].notna().any(axis=1)
        alive = df1.loc[alive_mask, ["contestant_id", "celebrity_name"] + cols_w].copy()
        if alive.empty:
            continue

        alive["judge_total"] = alive[cols_w].sum(axis=1, skipna=True)

        vote_w = df_vote[df_vote["Round"] == w][["Contestant", "Posterior Mean"]].copy()
        vote_w = vote_w.rename(columns={
            "Contestant": "contestant_id",
            "Posterior Mean": "fan_vote"
        })

        alive = alive.merge(vote_w, on="contestant_id", how="left")
        alive = alive.dropna(subset=["fan_vote"]).copy()

        N = len(alive)
        if N < 3:
            continue

        alive["judge_rank"] = rank_1_best(alive["judge_total"], ascending=False)
        alive["fan_rank"] = rank_1_best(alive["fan_vote"], ascending=False)

        alive["judge_pct"] = alive["judge_total"] / alive["judge_total"].sum()
        alive["fan_pct"] = alive["fan_vote"] / alive["fan_vote"].sum()
        alive["score_combined"] = alive["judge_pct"] + alive["fan_pct"]
        alive["score_rank"] = rank_1_best(alive["score_combined"], ascending=False)

        alive["rank_combined"] = alive["judge_rank"] + alive["fan_rank"]
        alive["rank_method_rank"] = rank_1_best(alive["rank_combined"], ascending=True)

        rho_J_score, _ = spearmanr(alive["judge_rank"], alive["score_rank"])
        rho_F_score, _ = spearmanr(alive["fan_rank"], alive["score_rank"])
        rho_J_rank, _ = spearmanr(alive["judge_rank"], alive["rank_method_rank"])
        rho_F_rank, _ = spearmanr(alive["fan_rank"], alive["rank_method_rank"])

        rows.append({
            "week": w,
            "N_alive": N,
            "rho(judge_rank, score_rank)": rho_J_score,
            "rho(fan_rank, score_rank)": rho_F_score,
            "rho(judge_rank, rank_method_rank)": rho_J_rank,
            "rho(fan_rank, rank_method_rank)": rho_F_rank,
        })

    if not rows:
        continue

    corr_df = pd.DataFrame(rows).sort_values("week").reset_index(drop=True)

    # =============================
    # 4) Save outputs (per season)
    # =============================
    season_dir = OUT_DIR / f"season_{int(season):02d}"
    season_dir.mkdir(parents=True, exist_ok=True)

    csv_path = season_dir / f"season_{int(season):02d}_weekly_spearman_correlations.csv"
    png_path = season_dir / f"season_{int(season):02d}_spearman_correlations.png"

    corr_df.to_csv(csv_path, index=False)

    plt.figure(figsize=(10, 5))
    plt.plot(corr_df["week"], corr_df["rho(judge_rank, score_rank)"], marker="o",
             label="Judge vs Score(Percent)")
    plt.plot(corr_df["week"], corr_df["rho(fan_rank, score_rank)"], marker="o",
             label="Fan vs Score(Percent)")
    plt.plot(corr_df["week"], corr_df["rho(judge_rank, rank_method_rank)"], marker="o",
             label="Judge vs Rank method")
    plt.plot(corr_df["week"], corr_df["rho(fan_rank, rank_method_rank)"], marker="o",
             label="Fan vs Rank method")

    plt.axhline(0, linewidth=1)
    plt.xticks(corr_df["week"])
    plt.ylim(-1.05, 1.05)
    plt.xlabel("Week (Round)")
    plt.ylabel("Spearman correlation (ρ)")
    plt.title(f"Season {int(season)}: Weekly Spearman Correlations")
    plt.legend()
    plt.tight_layout()
    plt.savefig(png_path, dpi=200)
    plt.close()

    print(f"Season {season} results saved.")

print("All seasons processed.")
