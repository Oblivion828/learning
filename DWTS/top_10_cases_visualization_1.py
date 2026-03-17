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
# Load data
# =============================
df = pd.read_csv(DATA_PATH)

# 排序：名次变化大的放在上面
diff_col = "rank_difference (percent - rank)"
df = df.sort_values(diff_col, ascending=False).reset_index(drop=True)

# y 轴标签
labels = df.apply(
    lambda r: f"S{int(r['season'])} {r['celebrity_name']}", axis=1
)

# 颜色：是否翻车
colors = df["outcome_flip"].map({1: "red", 0: "steelblue"})

# =============================
# Plot
# =============================
plt.figure(figsize=(11, 6))
plt.barh(labels, df[diff_col], color=colors)

plt.axvline(0, linewidth=1)
plt.xlabel("Rank Difference = (Percent-method rank) − (Rank-method rank)\n(> 0 means Rank method gives a better rank)")
plt.title("Counterfactual Impact of Voting Rule on Controversial Contestants")
plt.gca().invert_yaxis()

# 图例（手动）
from matplotlib.patches import Patch
legend_elements = [
    Patch(facecolor="red", label="Outcome flipped (bottom-two status changed)"),
    Patch(facecolor="steelblue", label="No outcome flip")
]
plt.legend(handles=legend_elements)

plt.tight_layout()

# Save
out_path = OUT_DIR / "fig1_rank_difference_outcome_flip.png"
plt.savefig(out_path, dpi=200)
plt.close()

print("Saved:", out_path)
