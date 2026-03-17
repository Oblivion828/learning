import os
import glob
import re
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

# =====================================================
# 0) 路径设置：与检验脚本/输出在同一文件夹
# =====================================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

IN_DIR = os.path.join(BASE_DIR, "consistency_outputs_percent_3_27")
if not os.path.exists(IN_DIR):
    raise FileNotFoundError(f"找不到检验输出目录：{IN_DIR}")

OUT_DIR = os.path.join(BASE_DIR, "visualizations_percent_3_27")
os.makedirs(OUT_DIR, exist_ok=True)

# =====================================================
# 1) 工具：提取 season
# =====================================================
def parse_season(fp: str):
    name = os.path.basename(fp).lower()
    m = re.search(r"season_(\d+)_", name)
    if m:
        return int(m.group(1))
    return None

# =====================================================
# 2) 读取所有赛季周级一致性结果
#    文件名形如：season_03_mc_week_summary_percent.csv
# =====================================================
week_files = sorted(glob.glob(os.path.join(IN_DIR, "season_*_mc_week_summary_percent.csv")))
if not week_files:
    raise RuntimeError(f"在 {IN_DIR} 未找到 season_*_mc_week_summary_percent.csv")

week_dfs = []
for fp in week_files:
    s = parse_season(fp)
    if s is None:
        continue
    df = pd.read_csv(fp)
    df["Season"] = s
    week_dfs.append(df)

all_week = pd.concat(week_dfs, ignore_index=True)

# 清理：只保留可评估的周（P(Match) 非 NaN）
all_week_eval = all_week.dropna(subset=["P(Match True Elim)"]).copy()

# =====================================================
# 3) 图1：每个赛季的 “周 vs 一致性概率” 曲线（单季一张图）
# =====================================================
def plot_per_season_curves(all_week_eval: pd.DataFrame):
    seasons = sorted(all_week_eval["Season"].unique())
    for s in seasons:
        sdf = all_week_eval[all_week_eval["Season"] == s].sort_values("Week")
        if sdf.empty:
            continue

        plt.figure(figsize=(9, 5))
        plt.plot(sdf["Week"], sdf["P(Match True Elim)"], marker="o", linewidth=1.2)
        plt.ylim(-0.02, 1.02)
        plt.xlabel("Week")
        plt.ylabel("P(Match True Elimination)")
        plt.title(f"Season {s:02d} - Monte Carlo Consistency Over Weeks (Percent)")
        plt.grid(True, linestyle="--", alpha=0.4)
        plt.tight_layout()

        out = os.path.join(OUT_DIR, f"season_{s:02d}_consistency_curve.png")
        plt.savefig(out, dpi=200)
        plt.close()

plot_per_season_curves(all_week_eval)

# =====================================================
# 4) 图2：所有赛季叠加（为了不太乱，画“每季的移动平均”）
# =====================================================
def plot_all_seasons_overlay(all_week_eval: pd.DataFrame, window=3):
    seasons = sorted(all_week_eval["Season"].unique())

    plt.figure(figsize=(10, 6))
    for s in seasons:
        sdf = all_week_eval[all_week_eval["Season"] == s].sort_values("Week")
        if sdf.shape[0] < 2:
            continue
        y = sdf["P(Match True Elim)"].rolling(window=window, min_periods=1).mean()
        plt.plot(sdf["Week"], y, linewidth=1.0, label=f"S{s:02d}")

    plt.ylim(-0.02, 1.02)
    plt.xlabel("Week")
    plt.ylabel(f"P(Match) Rolling Mean (window={window})")
    plt.title("Seasons 3–27 - Consistency Curves Overlay (Percent)")
    plt.grid(True, linestyle="--", alpha=0.4)

    # 图例太多会挤爆，建议不显示或改为分块
    # plt.legend(ncol=5, fontsize=8)

    plt.tight_layout()
    out = os.path.join(OUT_DIR, f"all_seasons_overlay_rollingmean_w{window}.png")
    plt.savefig(out, dpi=200)
    plt.close()

plot_all_seasons_overlay(all_week_eval, window=3)

# =====================================================
# 5) 图3：赛季级分布（箱线图 / 小提琴图替代：箱线图更稳）
#    每个赛季的 P(Match) 分布差异
# =====================================================
def plot_season_boxplot(all_week_eval: pd.DataFrame):
    seasons = sorted(all_week_eval["Season"].unique())
    data = []
    labels = []
    for s in seasons:
        vals = all_week_eval.loc[all_week_eval["Season"] == s, "P(Match True Elim)"].values
        if len(vals) == 0:
            continue
        data.append(vals)
        labels.append(f"S{s:02d}")

    plt.figure(figsize=(14, 6))
    plt.boxplot(data, labels=labels, showfliers=False)
    plt.ylim(-0.02, 1.02)
    plt.xlabel("Season")
    plt.ylabel("P(Match True Elimination)")
    plt.title("Seasons 3–27 - Distribution of Consistency by Season (Boxplot)")
    plt.grid(True, linestyle="--", alpha=0.4)
    plt.xticks(rotation=90)
    plt.tight_layout()

    out = os.path.join(OUT_DIR, "season_boxplot_consistency.png")
    plt.savefig(out, dpi=200)
    plt.close()

plot_season_boxplot(all_week_eval)

# =====================================================
# 6) 图4：赛季级汇总条形图（平均一致性概率）
# =====================================================
def plot_season_mean_bar(all_week_eval: pd.DataFrame):
    g = all_week_eval.groupby("Season")["P(Match True Elim)"].mean().reset_index()
    g = g.sort_values("Season")

    plt.figure(figsize=(12, 5))
    plt.bar(g["Season"].astype(int).astype(str), g["P(Match True Elim)"])
    plt.ylim(-0.02, 1.02)
    plt.xlabel("Season")
    plt.ylabel("Mean P(Match)")
    plt.title("Seasons 3–27 - Mean Consistency Probability by Season (Percent)")
    plt.grid(True, linestyle="--", alpha=0.4)
    plt.tight_layout()

    out = os.path.join(OUT_DIR, "season_mean_consistency_bar.png")
    plt.savefig(out, dpi=200)
    plt.close()

plot_season_mean_bar(all_week_eval)

# =====================================================
# 7) 图5：热力图（Season × Week）显示 P(Match)
#    可视化哪些赛季/周更“摇摆”
# =====================================================
def plot_heatmap_season_week(all_week_eval: pd.DataFrame):
    pivot = all_week_eval.pivot_table(
        index="Season",
        columns="Week",
        values="P(Match True Elim)",
        aggfunc="mean"
    ).sort_index()

    plt.figure(figsize=(12, 6))
    plt.imshow(pivot.values, aspect="auto")
    plt.colorbar(label="P(Match)")
    plt.xlabel("Week")
    plt.ylabel("Season")
    plt.title("Heatmap: P(Match) across Seasons (rows) and Weeks (cols)")

    # 轴刻度
    plt.xticks(
        ticks=np.arange(pivot.shape[1]),
        labels=[str(int(c)) for c in pivot.columns],
        rotation=0
    )
    plt.yticks(
        ticks=np.arange(pivot.shape[0]),
        labels=[f"S{int(s):02d}" for s in pivot.index]
    )

    plt.tight_layout()
    out = os.path.join(OUT_DIR, "heatmap_season_week_pmatch.png")
    plt.savefig(out, dpi=200)
    plt.close()

plot_heatmap_season_week(all_week_eval)

# =====================================================
# 8) 图6（可选加分）：周级“摇摆性”指标可视化
#    - 候选淘汰人数 Elim_Candidate_Size(p>0.1)
#    - Margin_Median（越小越摇摆）
# =====================================================
def plot_instability_scatter(all_week_eval: pd.DataFrame):
    # 防止列缺失
    needed = ["Elim_Candidate_Size(p>0.1)", "Margin_Median", "P(Match True Elim)"]
    for c in needed:
        if c not in all_week_eval.columns:
            print(f"Skip instability scatter: missing column {c}")
            return

    plt.figure(figsize=(9, 6))
    plt.scatter(
        all_week_eval["Margin_Median"],
        all_week_eval["P(Match True Elim)"],
        s=20
    )
    plt.xlabel("Margin Median (larger = more stable)")
    plt.ylabel("P(Match True Elimination)")
    plt.title("Stability Relationship: Margin vs Consistency")
    plt.grid(True, linestyle="--", alpha=0.4)
    plt.tight_layout()

    out = os.path.join(OUT_DIR, "scatter_margin_vs_pmatch.png")
    plt.savefig(out, dpi=200)
    plt.close()

    plt.figure(figsize=(9, 6))
    plt.scatter(
        all_week_eval["Elim_Candidate_Size(p>0.1)"],
        all_week_eval["P(Match True Elim)"],
        s=20
    )
    plt.xlabel("Elimination Candidate Size (p>0.1)")
    plt.ylabel("P(Match True Elimination)")
    plt.title("Stability Relationship: Candidate Size vs Consistency")
    plt.grid(True, linestyle="--", alpha=0.4)
    plt.tight_layout()

    out = os.path.join(OUT_DIR, "scatter_candidatesize_vs_pmatch.png")
    plt.savefig(out, dpi=200)
    plt.close()

plot_instability_scatter(all_week_eval)

# =====================================================
# 9) 输出一个“可直接写论文的汇总表”
# =====================================================
season_summary = (
    all_week_eval.groupby("Season")["P(Match True Elim)"]
    .agg(["count", "mean", "min", "max", "std"])
    .reset_index()
    .rename(columns={
        "count": "Weeks_Evaluated",
        "mean": "Mean_P(Match)",
        "min": "Min_P(Match)",
        "max": "Max_P(Match)",
        "std": "Std_P(Match)"
    })
)
summary_path = os.path.join(OUT_DIR, "season_summary_stats.csv")
season_summary.to_csv(summary_path, index=False)

print("✅ 可视化完成")
print("输入目录:", IN_DIR)
print("输出目录:", OUT_DIR)
print("汇总表:", summary_path)
