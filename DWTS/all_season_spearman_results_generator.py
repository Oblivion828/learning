import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path
import os

# =============================
# 0) Paths
# =============================
BASE_DIR = Path(os.path.dirname(os.path.abspath(__file__)))
RESULT_DIR = BASE_DIR / "season_spearman_results"
OUT_DIR = RESULT_DIR / "summary_plots"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# =============================
# 1) Collect all seasons
# =============================
rows = []

for season_dir in sorted(RESULT_DIR.glob("season_*")):
    csv_files = list(season_dir.glob("*_weekly_spearman_correlations.csv"))
    if not csv_files:
        continue

    season = int(season_dir.name.split("_")[1])
    df = pd.read_csv(csv_files[0])

    rows.append({
        "season": season,
        "mean_rho_judge_score": df["rho(judge_rank, score_rank)"].mean(),
        "mean_rho_fan_score": df["rho(fan_rank, score_rank)"].mean(),
        "mean_rho_judge_rank": df["rho(judge_rank, rank_method_rank)"].mean(),
        "mean_rho_fan_rank": df["rho(fan_rank, rank_method_rank)"].mean(),
    })

summary_df = pd.DataFrame(rows).sort_values("season")

# Save summary table
summary_csv = OUT_DIR / "all_seasons_spearman_summary.csv"
summary_df.to_csv(summary_csv, index=False)

# =============================
# 2) Plot 1: Mean correlations across seasons
# =============================
plt.figure(figsize=(11, 5))

plt.plot(summary_df["season"], summary_df["mean_rho_judge_score"],
         marker="o", label="Judge vs Score")
plt.plot(summary_df["season"], summary_df["mean_rho_fan_score"],
         marker="o", label="Fan vs Score")
plt.plot(summary_df["season"], summary_df["mean_rho_judge_rank"],
         marker="o", label="Judge vs Rank")
plt.plot(summary_df["season"], summary_df["mean_rho_fan_rank"],
         marker="o", label="Fan vs Rank")

plt.axhline(0, linewidth=1)
plt.xlabel("Season")
plt.ylabel("Average Spearman ρ")
plt.title("Average Ranking Correlations Across Seasons")
plt.legend()
plt.tight_layout()

plot1_path = OUT_DIR / "average_spearman_correlations_across_seasons.png"
plt.savefig(plot1_path, dpi=200)
plt.close()

# =============================
# 3) Plot 2: Fan Bias Index
# =============================
summary_df["fan_bias_score"] = (
    summary_df["mean_rho_fan_score"] - summary_df["mean_rho_judge_score"]
)
summary_df["fan_bias_rank"] = (
    summary_df["mean_rho_fan_rank"] - summary_df["mean_rho_judge_rank"]
)

plt.figure(figsize=(11, 5))
plt.plot(summary_df["season"], summary_df["fan_bias_score"],
         marker="o", label="Fan Bias (Score method)")
plt.plot(summary_df["season"], summary_df["fan_bias_rank"],
         marker="o", label="Fan Bias (Rank method)")

plt.axhline(0, linestyle="--")
plt.xlabel("Season")
plt.ylabel("Fan Bias Index (ρ_fan − ρ_judge)")
plt.title("Fan Bias Index Across Seasons")
plt.legend()
plt.tight_layout()

plot2_path = OUT_DIR / "fan_bias_index_across_seasons.png"
plt.savefig(plot2_path, dpi=200)
plt.close()

print("Summary analysis completed.")
print("Saved files:")
print(summary_csv)
print(plot1_path)
print(plot2_path)
