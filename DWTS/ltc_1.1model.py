"""
import numpy as np
import pandas as pd
from scipy.stats import norm, multivariate_normal, gaussian_kde
from scipy.optimize import minimize
import matplotlib.pyplot as plt
from matplotlib import rcParams
from datetime import datetime
import os

# =====================================================
# 0. Plot settings
# =====================================================

rcParams["figure.figsize"] = (9, 5)
rcParams["axes.grid"] = True
rcParams["grid.linestyle"] = "--"
rcParams["grid.alpha"] = 0.4
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# =====================================================
# 1. Load data from Excel
# =====================================================

season = 1  # 修改为需要分析的赛季编号
DATA_PATH = os.path.join(BASE_DIR, f"season_{season:02d}.xlsx")
    # 下面保持你原代码不变：读 Features/Judges/Alive -> 训练 -> 导出


features_df = pd.read_excel(DATA_PATH, sheet_name="Features")
judges_df = pd.read_excel(DATA_PATH, sheet_name="Judges")
alive_df = pd.read_excel(DATA_PATH, sheet_name="Alive")

X = features_df.iloc[:, 1:].to_numpy()
judge_scores = judges_df.iloc[:, 1:].to_numpy()
alive_raw = alive_df.iloc[:, 1:].to_numpy()

N, d = X.shape
T = judge_scores.shape[0]

# ---- Alive interpreted as "round start" ----
alive = np.zeros_like(alive_raw)
alive[0] = np.ones(N)
alive[1:] = alive_raw[:-1]

# =====================================================
# 2. Model hyperparameters (FINAL)
# =====================================================

alpha = 0.4
beta = 0.8
sigma = 0.15

rho = 0.85
sigma_u = 0.5
sigma_w = 1.0
sigma_b = 0.8      # ★ 长期人气偏置先验

tau = 0.5          # ★ Softmax temperature

# =====================================================
# 3. Parameter unpacking
# =====================================================

def unpack(theta):
    w = theta[:d]
    b = theta[d:d + N]
    u = theta[d + N:].reshape(N, T)
    return w, b, u

# =====================================================
# 4. Softmax with temperature
# =====================================================

def softmax(z, mask):
    z_masked = z[mask == 1] / tau
    z_shift = z_masked - np.max(z_masked)
    expz = np.exp(z_shift)
    probs = expz / np.sum(expz)
    p = np.zeros_like(z)
    p[mask == 1] = probs
    return p

# =====================================================
# 5. Log-posterior
# =====================================================

def log_posterior(theta):
    w, b, u = unpack(theta)
    logp = 0.0

    # ---- Priors ----
    logp += np.sum(norm.logpdf(w, 0, sigma_w))
    logp += np.sum(norm.logpdf(b, 0, sigma_b))

    for i in range(N):
        logp += norm.logpdf(u[i, 0], 0, sigma_u)
        for t in range(1, T):
            logp += norm.logpdf(u[i, t], rho * u[i, t - 1], sigma_u)

    # ---- Likelihood ----
    for t in range(T):
        mask = alive[t]
        z = X @ w + b + u[:, t]
        p = softmax(z, mask)

        for i in range(N):
            for j in range(N):
                if mask[i] and mask[j]:
                    if judge_scores[t, i] > judge_scores[t, j]:
                        diff = alpha * (judge_scores[t, i] - judge_scores[t, j]) \
                               + beta * (p[i] - p[j])
                        logp += norm.logcdf(diff / sigma)

    return logp

def neg_log_posterior(theta):
    return -log_posterior(theta)

# =====================================================
# 6. MAP estimation
# =====================================================

theta0 = np.zeros(d + N + N * T)

res = minimize(
    neg_log_posterior,
    theta0,
    method="BFGS",
    options={"maxiter": 700, "disp": True}
)

theta_map = res.x
cov_map = res.hess_inv

# =====================================================
# 7. Posterior sampling (Laplace)
# =====================================================

samples = multivariate_normal.rvs(
    mean=theta_map,
    cov=cov_map,
    size=4000
)

# =====================================================
# 8. Recover vote proportions
# =====================================================

vote_props = np.zeros((samples.shape[0], T, N))

for s_idx, s in enumerate(samples):
    w_s, b_s, u_s = unpack(s)
    for t in range(T):
        vote_props[s_idx, t] = softmax(X @ w_s + b_s + u_s[:, t], alive[t])

# =====================================================
# 9. Export posterior summary table
# =====================================================

records = []

for t in range(T):
    for i in range(N):
        if alive[t, i]:
            samples_it = vote_props[:, t, i]
            records.append({
                "Round": t + 1,
                "Contestant": i,
                "Posterior Mean": np.mean(samples_it),
                "CI Lower (2.5%)": np.percentile(samples_it, 2.5),
                "CI Upper (97.5%)": np.percentile(samples_it, 97.5)
            })

summary_df = pd.DataFrame(records)

timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
OUTPUT_PATH = os.path.join(BASE_DIR, f"posterior_summary_season{season:02d}_{timestamp}.xlsx")
summary_df.to_excel(OUTPUT_PATH, index=False)

print(f"Posterior summary exported to {OUTPUT_PATH}")

# =====================================================
# 10. Visualization (final round)
# =====================================================

t_show = T - 1
x_grid = np.linspace(0, 1, 400)

plt.figure()
for i in range(N):
    if alive[t_show, i]:
        kde = gaussian_kde(vote_props[:, t_show, i])
        plt.plot(x_grid, kde(x_grid), label=f"Contestant {i}")

plt.title(f"Posterior Vote Share Distribution (Round {t_show + 1})")
plt.xlabel("Audience Vote Proportion")
plt.ylabel("Density")
plt.legend()
plt.tight_layout()
plt.show()
"""
import os
import re
import warnings
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from scipy.stats import norm, multivariate_normal, gaussian_kde
from scipy.optimize import minimize
from datetime import datetime

warnings.filterwarnings("ignore")

# =====================================================
# 0) 路径：代码与数据同文件夹（强烈推荐）
# =====================================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

CSV_NAME = "2026_MCM_Problem_C_Data.csv"
CSV_PATH = os.path.join(BASE_DIR, CSV_NAME)

# 输出目录：同文件夹下 outputs（你也可改成 BASE_DIR 直接同层输出）
OUT_DIR = os.path.join(BASE_DIR, "outputs")
os.makedirs(OUT_DIR, exist_ok=True)

# =====================================================
# 1) 读原始 CSV
# =====================================================
if not os.path.exists(CSV_PATH):
    raise FileNotFoundError(f"找不到原始数据文件：{CSV_PATH}")

df = pd.read_csv(CSV_PATH)

# =====================================================
# 2) 识别 weekX_judgeY_score 列
# =====================================================
week_cols = [c for c in df.columns if c.startswith("week") and c.endswith("_score")]
week_ids = sorted({int(re.match(r"week(\d+)_", c).group(1)) for c in week_cols})

def get_week_judge_cols(w):
    return [c for c in df.columns if c.startswith(f"week{w}_judge") and c.endswith("_score")]

# =====================================================
# 3) 构建单赛季（清洗后的 Excel：Features/Judges/Alive）
# =====================================================
def build_cleaned_season_tables(season: int, feature_mode: str = "minimal"):
    """
    feature_mode:
      - minimal: 只用 age_norm -> feature_1（最稳、最像你第一季 demo）
      - rich   : age_norm + industry one-hot（信息更多）
    返回：feat_df, judges_df, alive_df, mapping_df
    """
    sdf = df[df["season"] == season].copy()
    if sdf.empty:
        return None

    # 固定选手顺序：保证输出稳定（建议 placement + name）
    sdf = sdf.sort_values(["placement", "celebrity_name"]).reset_index(drop=True)
    N = sdf.shape[0]
    contestant_ids = list(range(N))
    ccols = [f"c{i}" for i in contestant_ids]

    # Judges: 每周总评委分（sum across judges）
    week_totals = []
    for w in week_ids:
        cols = get_week_judge_cols(w)
        total = sdf[cols].sum(axis=1, skipna=True)
        week_totals.append(total.to_numpy(dtype=float))

    week_totals = np.vstack(week_totals).T  # N×W
    week_totals = week_totals.T             # W×N

    # 判定赛季真实周数 T：至少有人该周得分>0
    week_exists = [np.any(week_totals[t, :] > 0) for t in range(week_totals.shape[0])]
    if not any(week_exists):
        return None
    T = max(i for i, ok in enumerate(week_exists) if ok) + 1

    judges_mat = week_totals[:T, :]             # T×N

    # Alive：round-start/in-round alive（与你第一季 Excel 一致）
    alive_mat = (judges_mat > 0).astype(int)

    # Features
    feat_df = pd.DataFrame({"contestant_id": contestant_ids})

    age = sdf["celebrity_age_during_season"].astype(float).to_numpy()
    age_norm = (age - np.nanmin(age)) / (np.nanmax(age) - np.nanmin(age) + 1e-9)

    if feature_mode == "minimal":
        feat_df["feature_1"] = age_norm
    elif feature_mode == "rich":
        feat_df["age_norm"] = age_norm
        ind = sdf["celebrity_industry"].fillna("Unknown").astype(str)
        ind_oh = pd.get_dummies(ind, prefix="ind")
        feat_df = pd.concat([feat_df, ind_oh.reset_index(drop=True)], axis=1)
    else:
        raise ValueError("feature_mode must be 'minimal' or 'rich'")

    judges_df = pd.DataFrame(judges_mat, columns=ccols)
    judges_df.insert(0, "round", np.arange(1, T + 1))

    alive_df = pd.DataFrame(alive_mat, columns=ccols)
    alive_df.insert(0, "round", np.arange(1, T + 1))

    mapping_df = pd.DataFrame({
        "season": season,
        "contestant_id": contestant_ids,
        "column": ccols,
        "celebrity_name": sdf["celebrity_name"].values,
        "placement": sdf["placement"].values,
        "results": sdf["results"].values
    })

    return feat_df, judges_df, alive_df, mapping_df

# =====================================================
# 4) 第一小问模型：MAP + Laplace 抽样 -> vote_props 后验样本
# =====================================================
def run_bayes_vote_model(feat_df, judges_df, alive_df,
                         alpha=0.4, beta=0.8, sigma=0.15,
                         rho=0.85, sigma_u=0.5, sigma_w=1.0, sigma_b=0.8,
                         tau=0.5,
                         n_samples=4000,
                         maxiter=700):
    """
    返回：
      summary_df: (week, contestant, mean, CI)
      vote_props: S×T×N 投票份额后验样本
      alive:      T×N round-start alive
    """
    # X: N×d
    X = feat_df.iloc[:, 1:].to_numpy(dtype=float)
    judge_scores = judges_df.iloc[:, 1:].to_numpy(dtype=float)  # T×N
    alive = alive_df.iloc[:, 1:].to_numpy(dtype=int)           # T×N (round-start)

    N, d = X.shape
    T = judge_scores.shape[0]

    # ----- unpack -----
    def unpack(theta):
        w = theta[:d]
        b = theta[d:d + N]
        u = theta[d + N:].reshape(N, T)
        return w, b, u

    # ----- softmax with temperature & mask -----
    def softmax(z, mask):
        idx = np.where(mask == 1)[0]
        z_masked = z[idx] / tau
        z_shift = z_masked - np.max(z_masked)
        expz = np.exp(z_shift)
        probs = expz / np.sum(expz)
        p = np.zeros_like(z, dtype=float)
        p[idx] = probs
        return p

    # ----- log posterior -----
    def log_posterior(theta):
        w, b, u = unpack(theta)
        logp = 0.0

        # Priors
        logp += np.sum(norm.logpdf(w, 0, sigma_w))
        logp += np.sum(norm.logpdf(b, 0, sigma_b))

        for i in range(N):
            logp += norm.logpdf(u[i, 0], 0, sigma_u)
            for t in range(1, T):
                logp += norm.logpdf(u[i, t], rho * u[i, t - 1], sigma_u)

        # Likelihood (pairwise probit)
        for t in range(T):
            mask = alive[t]
            z = X @ w + b + u[:, t]
            p = softmax(z, mask)

            idx = np.where(mask == 1)[0]
            # 只在存活者中做比较，减少复杂度
            for a_i in range(len(idx)):
                i = idx[a_i]
                for a_j in range(len(idx)):
                    j = idx[a_j]
                    if judge_scores[t, i] > judge_scores[t, j]:
                        diff = alpha * (judge_scores[t, i] - judge_scores[t, j]) + beta * (p[i] - p[j])
                        logp += norm.logcdf(diff / sigma)

        return logp

    def neg_log_posterior(theta):
        return -log_posterior(theta)

    # ----- MAP -----
    theta0 = np.zeros(d + N + N * T)
    res = minimize(neg_log_posterior, theta0, method="BFGS",
                   options={"maxiter": maxiter, "disp": False})
    theta_map = res.x
    cov_map = res.hess_inv  # Laplace approx covariance

    # ----- Posterior samples -----
    samples = multivariate_normal.rvs(mean=theta_map, cov=cov_map, size=n_samples)

    # ----- Recover vote proportions -----
    vote_props = np.zeros((n_samples, T, N), dtype=float)
    for s_idx, s in enumerate(samples):
        w_s, b_s, u_s = unpack(s)
        for t in range(T):
            vote_props[s_idx, t] = softmax(X @ w_s + b_s + u_s[:, t], alive[t])

    # ----- Summary table -----
    records = []
    for t in range(T):
        for i in range(N):
            if alive[t, i] == 1:
                x = vote_props[:, t, i]
                records.append({
                    "Round": t + 1,
                    "Contestant": i,
                    "Posterior Mean": float(np.mean(x)),
                    "CI Lower (2.5%)": float(np.percentile(x, 2.5)),
                    "CI Upper (97.5%)": float(np.percentile(x, 97.5))
                })

    summary_df = pd.DataFrame(records)
    return summary_df, vote_props, alive

# =====================================================
# 5) 可视化：最终回合 KDE（保存 PNG）
# =====================================================
def save_final_round_kde(vote_props, alive, season, out_dir):
    S, T, N = vote_props.shape
    t_show = T - 1

    x_grid = np.linspace(0, 1, 400)
    plt.figure(figsize=(9, 5))

    for i in range(N):
        if alive[t_show, i] == 1:
            kde = gaussian_kde(vote_props[:, t_show, i])
            plt.plot(x_grid, kde(x_grid), label=f"c{i}")

    plt.title(f"Season {season}: Posterior Vote Share Distribution (Round {t_show + 1})")
    plt.xlabel("Audience Vote Proportion")
    plt.ylabel("Density")
    plt.legend()
    plt.tight_layout()

    fig_path = os.path.join(out_dir, f"season_{season:02d}_final_round_kde.png")
    plt.savefig(fig_path, dpi=200)
    plt.close()
    return fig_path

# =====================================================
# 6) 主流程：对所有赛季清洗+建模+导出表格与图
# =====================================================
timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

all_maps = []
log_rows = []

for season in sorted(df["season"].dropna().unique().astype(int).tolist()):
    try:
        cleaned = build_cleaned_season_tables(season, feature_mode="minimal")  # 可改 "rich"
        if cleaned is None:
            log_rows.append([season, "SKIP", "No valid weeks"])
            continue

        feat_df, judges_df, alive_df, mapping_df = cleaned

        # 6.1 保存清洗后的 Excel（同输出目录）
        cleaned_xlsx = os.path.join(OUT_DIR, f"season_{season:02d}_cleaned.xlsx")
        with pd.ExcelWriter(cleaned_xlsx, engine="openpyxl") as writer:
            feat_df.to_excel(writer, sheet_name="Features", index=False)
            judges_df.to_excel(writer, sheet_name="Judges", index=False)
            alive_df.to_excel(writer, sheet_name="Alive", index=False)

        # 6.2 跑第一小问模型 -> 后验表
        summary_df, vote_props, alive = run_bayes_vote_model(feat_df, judges_df, alive_df)

        # 6.3 保存后验 summary 表
        summary_path = os.path.join(OUT_DIR, f"season_{season:02d}_posterior_vote_summary_{timestamp}.xlsx")
        summary_df.to_excel(summary_path, index=False)

        # 6.4 保存 KDE 图
        fig_path = save_final_round_kde(vote_props, alive, season, OUT_DIR)

        # 6.5 保存 mapping（跨赛季总表最后一起写）
        all_maps.append(mapping_df)

        log_rows.append([season, "OK", f"cleaned={os.path.basename(cleaned_xlsx)}; summary={os.path.basename(summary_path)}; fig={os.path.basename(fig_path)}"])

        print(f"✔ Season {season:02d} done. Outputs saved to {OUT_DIR}")

    except Exception as e:
        log_rows.append([season, "FAIL", str(e)])
        print(f"✘ Season {season:02d} failed: {e}")

# 6.6 导出全赛季映射表与日志
if all_maps:
    map_df = pd.concat(all_maps, ignore_index=True)
    map_path = os.path.join(OUT_DIR, f"contestant_mapping_all_seasons_{timestamp}.csv")
    map_df.to_csv(map_path, index=False)

log_df = pd.DataFrame(log_rows, columns=["season", "status", "message"])
log_path = os.path.join(OUT_DIR, f"run_log_{timestamp}.csv")
log_df.to_csv(log_path, index=False)

print("\n✅ All done.")
print("Output folder:", OUT_DIR)
