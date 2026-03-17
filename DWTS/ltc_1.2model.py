from pathlib import Path
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

# ===============================
# 0. 参数区（清晰可调，MCM喜欢）
# ===============================
LAMBDA_DEFAULT = 0.30
LAMBDA_GRID = np.linspace(0, 0.8, 17)  # 敏感性分析
EPS = 1e-12

# 脚本目录与输入输出路径（关键：修复 FileNotFound）
BASE_DIR = Path(__file__).resolve().parent
INPUT_CSV = BASE_DIR / "extracted_all_seasons.csv"

OUT_DIR = BASE_DIR / "output"
OUT_DIR.mkdir(exist_ok=True)

OUT_PREFIX = "mcm_ccqre"

# ===============================
# 1. 读数据 + 清洗
# ===============================
if not INPUT_CSV.exists():
    raise FileNotFoundError(
        f"找不到数据文件：{INPUT_CSV}\n"
        f"请把 extracted_all_seasons.csv 放到脚本同目录：\n{BASE_DIR}\n"
        f"或者把 INPUT_CSV 改成你的真实路径。"
    )

df = pd.read_csv(INPUT_CSV, encoding="utf-8-sig")

# 必需列检查
required_cols = ["judge_score", "audience_vote"]
for c in required_cols:
    if c not in df.columns:
        raise ValueError(f"CSV 缺少必要列：{c}。当前列：{list(df.columns)}")

# 强制数值化，删除不可用行
for c in ["judge_score", "audience_vote"]:
    df[c] = pd.to_numeric(df[c], errors="coerce")

before_n = len(df)
df = df.dropna(subset=["judge_score", "audience_vote"]).reset_index(drop=True)
after_n = len(df)

print(f"[DATA] rows before clean={before_n}, after clean={after_n}, dropped={before_n-after_n}")

# ===============================
# 2. 自动识别“每场/每集”分组列
# ===============================
def pick_group_cols(df_):
    candidates = [
        ["season", "episode"],
        ["season", "round"],
        ["season", "week"],
        ["match_id"],
        ["battle_id"],
        ["round_id"],
        ["episode"],
    ]
    for cols in candidates:
        if all(c in df_.columns for c in cols):
            return cols
    return None

group_cols = pick_group_cols(df)
if group_cols is None:
    print("[WARN] 未找到分组列（如 season/episode/match_id）。将退化为全局仅淘汰1人（不推荐用于MCM）。")
else:
    print(f"[OK] 使用分组列进行每场淘汰：{group_cols}")

# ===============================
# 3. 分位数标准化
# ===============================
df["q_judge"] = df["judge_score"].rank(pct=True)
df["q_audience"] = df["audience_vote"].rank(pct=True)

# baseline scores
df["rank_sum"] = df["q_judge"] + df["q_audience"]                  # 0~2
df["percent_sum"] = 0.5 * df["q_judge"] + 0.5 * df["q_audience"]    # 0~1

# ===============================
# 4. CCQRE：逆方差加权 + 分歧惩罚
# ===============================
var_j = df["q_judge"].var(ddof=0)
var_a = df["q_audience"].var(ddof=0)

inv_j = 1.0 / (var_j + EPS)
inv_a = 1.0 / (var_a + EPS)

w_j = inv_j / (inv_j + inv_a)
w_a = 1.0 - w_j

df["disagreement"] = np.abs(df["q_judge"] - df["q_audience"])

def ccqre_score(df_, lambda_):
    return (w_j * df_["q_judge"] + w_a * df_["q_audience"] - lambda_ * df_["disagreement"])

df["ccqre_score"] = ccqre_score(df, LAMBDA_DEFAULT)

print(f"[WEIGHT] var_j={var_j:.6g}, var_a={var_a:.6g}, w_j={w_j:.3f}, w_a={w_a:.3f}, lambda={LAMBDA_DEFAULT}")

# ===============================
# 5. 每场淘汰一位（或全局淘汰）
# ===============================
def eliminate_one_global(df_, score_col):
    mask = pd.Series(False, index=df_.index)
    if df_[score_col].notna().any():
        idx = df_[score_col].idxmin()
        mask.loc[idx] = True
    return mask

def eliminate_one_per_group(df_, group_cols_, score_col):
    mask = pd.Series(False, index=df_.index)
    for _, g in df_.groupby(group_cols_, dropna=False):
        if g[score_col].notna().any():
            idx = g[score_col].idxmin()
            mask.loc[idx] = True
    return mask

def compute_elims(df_):
    if group_cols is None:
        df_["elim_rank"] = eliminate_one_global(df_, "rank_sum")
        df_["elim_percent"] = eliminate_one_global(df_, "percent_sum")
        df_["elim_ccqre"] = eliminate_one_global(df_, "ccqre_score")
    else:
        df_["elim_rank"] = eliminate_one_per_group(df_, group_cols, "rank_sum")
        df_["elim_percent"] = eliminate_one_per_group(df_, group_cols, "percent_sum")
        df_["elim_ccqre"] = eliminate_one_per_group(df_, group_cols, "ccqre_score")
    return df_

df = compute_elims(df)

print("[ELIM COUNTS] rank, percent, ccqre =",
      int(df["elim_rank"].sum()),
      int(df["elim_percent"].sum()),
      int(df["elim_ccqre"].sum()))

# ===============================
# 6. 公平性指标（MCM可解释）
# ===============================
def unfair_rate(df_, elim_mask):
    eliminated = df_.loc[elim_mask]
    if eliminated.empty:
        return np.nan
    unfair = eliminated[(eliminated["q_judge"] > 0.5) | (eliminated["q_audience"] > 0.5)]
    return len(unfair) / len(eliminated)

def mean_disagreement_of_elims(df_, elim_mask):
    eliminated = df_.loc[elim_mask]
    if eliminated.empty:
        return np.nan
    return eliminated["disagreement"].mean()

rates = np.array([
    unfair_rate(df, df["elim_rank"]),
    unfair_rate(df, df["elim_percent"]),
    unfair_rate(df, df["elim_ccqre"]),
], dtype=float)

avg_disagree = np.array([
    mean_disagreement_of_elims(df, df["elim_rank"]),
    mean_disagreement_of_elims(df, df["elim_percent"]),
    mean_disagreement_of_elims(df, df["elim_ccqre"]),
], dtype=float)

print("[FAIRNESS] unfair rates (rank, percent, ccqre) =", rates)
print("[FAIRNESS] avg disagreement among eliminated =", avg_disagree)

# ===============================
# 7. 输出MCM喜欢的证据表
# ===============================
# 真·Top/Bottom（不是head）
top10 = df.sort_values("ccqre_score", ascending=False).head(10)
bottom10 = df.sort_values("ccqre_score", ascending=True).head(10)

def controversy_cases(df_, elim_col, k=10):
    e = df_.loc[df_[elim_col]].copy()
    if e.empty:
        return e
    e["max_support"] = np.maximum(e["q_judge"], e["q_audience"])
    return e.sort_values(["max_support", "disagreement"], ascending=False).head(k)

cont_rank = controversy_cases(df, "elim_rank", 10)
cont_percent = controversy_cases(df, "elim_percent", 10)
cont_ccqre = controversy_cases(df, "elim_ccqre", 10)

# 每集/每场淘汰日志（可直接放论文）
if group_cols is None:
    elim_log = df.loc[df["elim_ccqre"]].copy()
else:
    keep_cols = group_cols + [
        "judge_score", "audience_vote", "q_judge", "q_audience", "disagreement",
        "rank_sum", "percent_sum", "ccqre_score", "elim_rank", "elim_percent", "elim_ccqre"
    ]
    elim_log = df.loc[df["elim_ccqre"], keep_cols].copy()

# 保存表格
top10.to_csv(OUT_DIR / f"{OUT_PREFIX}_top10_ccqre.csv", index=False)
bottom10.to_csv(OUT_DIR / f"{OUT_PREFIX}_bottom10_ccqre.csv", index=False)
cont_rank.to_csv(OUT_DIR / f"{OUT_PREFIX}_controversy_rank.csv", index=False)
cont_percent.to_csv(OUT_DIR / f"{OUT_PREFIX}_controversy_percent.csv", index=False)
cont_ccqre.to_csv(OUT_DIR / f"{OUT_PREFIX}_controversy_ccqre.csv", index=False)
elim_log.to_csv(OUT_DIR / f"{OUT_PREFIX}_elim_log_ccqre.csv", index=False)

# 总表也保存（含淘汰标记、分数等）
df.to_csv(OUT_DIR / f"{OUT_PREFIX}_final_results.csv", index=False)

print("[SAVE] CSV tables saved to:", OUT_DIR)

# ===============================
# 8. 图1：经验分布（更稳健）
# ===============================
plt.figure(figsize=(7, 4))
for col, label in [("rank_sum", "Rank Sum"), ("percent_sum", "Percent Sum"), ("ccqre_score", "CCQRE")]:
    s = np.sort(df[col].dropna().values)
    x = np.linspace(0, 1, len(s)) if len(s) > 0 else np.array([0, 1])
    plt.plot(x, s, label=label)

plt.xlabel("Quantile")
plt.ylabel("Score")
plt.title("Empirical Score Distributions (Quantile-Normalized)")
plt.legend()
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig(OUT_DIR / f"{OUT_PREFIX}_dist_scores.png", dpi=300)
plt.close()

# ===============================
# 9. 图2：公平性柱状图（避免空白）
# ===============================
labels = ["Rank Sum", "Percent Sum", "CCQRE"]
rates_plot = np.nan_to_num(rates, nan=0.0)

plt.figure(figsize=(6, 4))
plt.bar(labels, rates_plot)
plt.ylabel("Unfair Elimination Rate")
plt.title("Fairness Comparison Across Rules")

ymax = float(np.max(rates_plot)) if len(rates_plot) else 0.0
plt.ylim(0, 0.05 if ymax <= 0 else min(1.0, ymax * 1.2))
plt.grid(axis="y", alpha=0.3)

for i, v in enumerate(rates_plot):
    plt.text(i, v + (0.01 if ymax > 0 else 0.002), f"{v:.3f}", ha="center", va="bottom")

plt.tight_layout()
plt.savefig(OUT_DIR / f"{OUT_PREFIX}_fairness.png", dpi=300)
plt.close()

# ===============================
# 10. 图3：λ敏感性分析（MCM加分）
# ===============================
def compute_unfair_for_lambda(lambda_):
    tmp = df.copy()
    tmp["ccqre_score"] = ccqre_score(tmp, lambda_)
    tmp = compute_elims(tmp)
    return unfair_rate(tmp, tmp["elim_ccqre"]), mean_disagreement_of_elims(tmp, tmp["elim_ccqre"])

unfair_list = []
for lam in LAMBDA_GRID:
    u, _ = compute_unfair_for_lambda(lam)
    unfair_list.append(u)

unfair_arr = np.array(unfair_list, dtype=float)

plt.figure(figsize=(6, 4))
plt.plot(LAMBDA_GRID, unfair_arr, marker="o")
plt.xlabel("Lambda (disagreement penalty)")
plt.ylabel("Unfair Elimination Rate (CCQRE)")
plt.title("Sensitivity of Fairness to Lambda")
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig(OUT_DIR / f"{OUT_PREFIX}_lambda_sensitivity.png", dpi=300)
plt.close()

# ===============================
# 11. 汇总表（论文可直接引用）
# ===============================
summary = pd.DataFrame({
    "Rule": ["Rank Sum", "Percent Sum", "CCQRE"],
    "Eliminations": [int(df["elim_rank"].sum()), int(df["elim_percent"].sum()), int(df["elim_ccqre"].sum())],
    "UnfairRate": rates,
    "AvgDisagreementAmongElims": avg_disagree
})
summary.to_csv(OUT_DIR / f"{OUT_PREFIX}_summary.csv", index=False)

print("✔ MCM-ready pipeline executed successfully.")
print(summary)

# ===============================
# 12. 生成 LaTeX 表格（真正Top10示例）
# ===============================
latex_table = top10[[
    "judge_score", "audience_vote", "q_judge", "q_audience",
    "rank_sum", "percent_sum", "ccqre_score"
]].to_latex(
    index=False,
    float_format="%.3f",
    caption="Top 10 Competitors by CCQRE Score (Quantile-Normalized)",
    label="tab:top10_ccqre"
)

with open(OUT_DIR / f"{OUT_PREFIX}_top10_table.tex", "w", encoding="utf-8") as f:
    f.write(latex_table)

print("[SAVE] LaTeX table saved:", OUT_DIR / f"{OUT_PREFIX}_top10_table.tex")