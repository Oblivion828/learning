import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

# =============================
# Paths
# =============================
BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "controversy_analysis" / "top10_counterfactual_rank_vs_percent.csv"
OUT_DIR = BASE_DIR / "controversy_analysis"
OUT_DIR.mkdir(exist_ok=True)

# =============================
# Load
# =============================
df = pd.read_csv(DATA_PATH)

x = df["rank_method_rank"]
y = df["percent_method_rank"]

# =============================
# Plot
# =============================
plt.figure(figsize=(7, 7))

# 普通点
mask_no_flip = df["outcome_flip"] == 0
plt.scatter(
    x[mask_no_flip],
    y[mask_no_flip],
    label="No outcome flip",
)

# 翻车点
mask_flip = df["outcome_flip"] == 1
plt.scatter(
    x[mask_flip],
    y[mask_flip],
    label="Outcome flipped",
    marker="x",
    s=80
)

# y = x 参考线
min_v = min(x.min(), y.min())
max_v = max(x.max(), y.max())
plt.plot([min_v, max_v], [min_v, max_v], linewidth=1)

# 标注翻车案例
for _, r in df[mask_flip].iterrows():
    plt.text(
        r["rank_method_rank"],
        r["percent_method_rank"],
        f"S{int(r['season'])}",
        fontsize=9
    )

plt.xlabel("Final Rank under Rank-based Method (1 = best)")
plt.ylabel("Final Rank under Percent-based Method (1 = best)")
plt.title("Rank-based vs Percent-based Outcomes\n(Critical Week for Controversial Contestants)")

plt.gca().invert_xaxis()
plt.gca().invert_yaxis()
plt.legend()
plt.tight_layout()

# Save
out_path = OUT_DIR / "fig2_rank_vs_percent_scatter.png"
plt.savefig(out_path, dpi=200)
plt.close()

print("Saved:", out_path)
