import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

# =============================
# Paths
# =============================
BASE_DIR = Path(__file__).resolve().parent
IN_PATH = BASE_DIR / "controversy_analysis" / "top10_counterfactual_rank_vs_percent.csv"
OUT_DIR = BASE_DIR / "controversy_analysis"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# =============================
# Load
# =============================
df = pd.read_csv(IN_PATH)

if df.empty:
    raise RuntimeError("Input table is empty. Please run the counterfactual analysis first.")

# 统一一个标签，方便画图
df["label"] = df.apply(lambda r: f"S{int(r['season']):02d} {r['celebrity_name']}", axis=1)

# 若没有该列名（你脚本版本不同），可按需改成你的列名
DIFF_COL = "rank_difference (percent - rank)"   # >0 表示 Rank 法名次更好（更靠前）
RANK_COL = "rank_method_rank"
PCT_COL  = "percent_method_rank"
FLIP_COL = "outcome_flip"

# 按差异从大到小排序（最能体现“规则影响”的排在上面）
df_sorted = df.sort_values(DIFF_COL, ascending=False).reset_index(drop=True)

# =============================
# 1) 图1：名次差异（Percent - Rank）
# =============================
plt.figure(figsize=(12, 6))
plt.barh(df_sorted["label"], df_sorted[DIFF_COL])
plt.axvline(0, linewidth=1)
plt.xlabel("Rank Difference = (Percent-method rank) − (Rank-method rank)\n(> 0 means Rank method gives a better rank)")
plt.title("Top-10 Controversial Cases: Rank vs Percent Counterfactual Rank Difference")
plt.gca().invert_yaxis()
plt.tight_layout()

fig1 = OUT_DIR / "fig_counterfactual_rank_difference.png"
plt.savefig(fig1, dpi=200)
plt.close()

# =============================
# 2) 图2：Bottom-two 风险对比（是否进入 bottom-2）
# =============================
# 画一个“点图”：每个案例两列点（Rank法、Percent法），点在 0/1 位置
# 0=not in bottom2; 1=in bottom2
plt.figure(figsize=(12, 6))
y = range(len(df_sorted))

plt.scatter(df_sorted["bottom2_rank_method"], y, marker="o", label="Rank method (Bottom-2 indicator)")
plt.scatter(df_sorted["bottom2_percent_method"], y, marker="x", label="Percent method (Bottom-2 indicator)")

plt.yticks(list(y), df_sorted["label"])
plt.xticks([0, 1], ["Not in Bottom-2", "In Bottom-2"])
plt.xlabel("Elimination Risk Category")
plt.title("Bottom-2 Risk Under Two Aggregation Methods (Critical Week)")
plt.gca().invert_yaxis()
plt.legend()
plt.tight_layout()

fig2 = OUT_DIR / "fig_counterfactual_bottom2_risk.png"
plt.savefig(fig2, dpi=200)
plt.close()

# =============================
# 3) 图3：散点图（Rank法名次 vs Percent法名次）
# =============================
# 45度线：两种方法一致；点在上方/下方表示哪种方法更“宽容”
plt.figure(figsize=(7, 7))
plt.scatter(df[RANK_COL], df[PCT_COL])

# 画 y=x 参考线
min_v = min(df[RANK_COL].min(), df[PCT_COL].min())
max_v = max(df[RANK_COL].max(), df[PCT_COL].max())
plt.plot([min_v, max_v], [min_v, max_v], linewidth=1)

# 标注 flip 的点（可选：只标注翻转案例，避免太乱）
for _, r in df.iterrows():
    if int(r[FLIP_COL]) == 1:
        plt.text(r[RANK_COL], r[PCT_COL], f"S{int(r['season']):02d}", fontsize=8)

plt.xlabel("Rank-method final rank (1 = best)")
plt.ylabel("Percent-method final rank (1 = best)")
plt.title("Rank vs Percent Final Rank (Critical Week)\nPoints above y=x: Percent gives worse rank (Rank favors contestant)")
plt.gca().invert_xaxis()  # 可选：让“更好名次(小)”靠右/靠上更直观；不喜欢可删
plt.gca().invert_yaxis()
plt.tight_layout()

fig3 = OUT_DIR / "fig_counterfactual_scatter_rank_vs_percent.png"
plt.savefig(fig3, dpi=200)
plt.close()

print("Saved figures:")
print(" -", fig1)
print(" -", fig2)
print(" -", fig3)
