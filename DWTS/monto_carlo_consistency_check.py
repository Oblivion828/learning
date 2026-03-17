import os
import re
import glob
import numpy as np
import pandas as pd

# ==============================
# 0) 路径设置：脚本与数据同文件夹
# ==============================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE_DIR, "consistency_outputs_percent_3_27")
os.makedirs(OUT_DIR, exist_ok=True)

# ✅ 只扫描 cleaned 文件（避免抓到 summary 等其它 excel）
SEASON_XLSX_GLOB = os.path.join(BASE_DIR, "season_*_cleaned.xlsx")

# posterior summary 文件（用于近似采样）
SUMMARY_XLSX_GLOB = os.path.join(BASE_DIR, "season_*_posterior_vote_summary_*.xlsx")

# vote_props 样本（可选）
VOTE_PROPS_GLOBS = [
    os.path.join(BASE_DIR, "season_*_vote_props.npy"),
    os.path.join(BASE_DIR, "vote_props_season*.npy"),
    os.path.join(BASE_DIR, "vote_props_season*.npz"),
]

SEASON_MIN, SEASON_MAX = 3, 27
METHOD = "percent"

# ==============================
# 1) 从文件名提取 season
# ==============================
def parse_season_number(fp: str):
    name = os.path.basename(fp).lower()
    m = re.search(r"season_(\d+)", name)
    if m:
        return int(m.group(1))
    return None

# ==============================
# 2) percent 规则淘汰函数
# ==============================
def eliminate_one_week_percent(judge_scores_t, vote_share_t, alive_t):
    idx = np.where(alive_t == 1)[0]
    if len(idx) <= 1:
        return None, np.nan

    J = judge_scores_t[idx].astype(float)
    P = vote_share_t[idx].astype(float)

    judge_pct = J / (J.sum() + 1e-12)
    total = judge_pct + P

    order = np.argsort(total)
    elim_local = order[0]
    margin = total[order[1]] - total[order[0]] if len(order) >= 2 else np.nan

    return int(idx[elim_local]), float(margin)

# ==============================
# 3) 从 Alive 推断真实淘汰者
# ==============================
def infer_true_elims_from_alive(alive):
    T, N = alive.shape
    true_elims = [[] for _ in range(T)]
    for t in range(T - 1):
        eliminated = np.where((alive[t] == 1) & (alive[t + 1] == 0))[0].tolist()
        true_elims[t] = eliminated
    true_elims[T - 1] = []
    return true_elims

# ==============================
# 4) vote_props 获取：优先加载，否则从 summary 近似采样
# ==============================
def try_load_vote_props(season: int):
    candidates = []
    for g in VOTE_PROPS_GLOBS:
        candidates.extend(glob.glob(g))

    pat = f"season_{season:02d}"
    for fp in candidates:
        name = os.path.basename(fp).lower()
        if pat in name:
            try:
                if fp.endswith(".npy"):
                    return np.load(fp), fp
                if fp.endswith(".npz"):
                    z = np.load(fp)
                    if "vote_props" in z:
                        return z["vote_props"], fp
            except Exception:
                pass
    return None, None

def load_summary_df(season: int):
    files = glob.glob(SUMMARY_XLSX_GLOB)
    pat = f"season_{season:02d}_"
    season_files = [f for f in files if pat in os.path.basename(f).lower()]
    if not season_files:
        return None, None
    season_files.sort()
    fp = season_files[-1]
    return pd.read_excel(fp), fp

def sample_vote_props_from_summary(summary_df, alive, S=2000, seed=0):
    rng = np.random.default_rng(seed)
    T, N = alive.shape
    vote_props = np.zeros((S, T, N), dtype=float)

    mean_mat = np.zeros((T, N), dtype=float)
    sd_mat = np.zeros((T, N), dtype=float)

    for _, r in summary_df.iterrows():
        t = int(r["Round"]) - 1
        i = int(r["Contestant"])
        mu = float(r["Posterior Mean"])
        ci_l = float(r["CI Lower (2.5%)"])
        ci_u = float(r["CI Upper (97.5%)"])
        sd = max((ci_u - ci_l) / 3.92, 1e-6)  # 正态近似
        mean_mat[t, i] = mu
        sd_mat[t, i] = sd

    for s in range(S):
        for t in range(T):
            idx = np.where(alive[t] == 1)[0]
            if len(idx) == 0:
                continue
            x = rng.normal(mean_mat[t, idx], sd_mat[t, idx])
            x = np.maximum(x, 1e-12)
            x = x / np.sum(x)
            vote_props[s, t, idx] = x

    return vote_props

# ==============================
# 5) Monte Carlo 一致性检验
# ==============================
def monte_carlo_consistency_percent(vote_props, judge_scores, alive):
    S, T, N = vote_props.shape
    true_elims = infer_true_elims_from_alive(alive)

    elim_counts = np.zeros((T, N), dtype=int)
    margin_samples = [[] for _ in range(T)]

    for s in range(S):
        for t in range(T):
            e, mg = eliminate_one_week_percent(judge_scores[t], vote_props[s, t], alive[t])
            if e is None:
                continue
            elim_counts[t, e] += 1
            margin_samples[t].append(mg)

    elim_prob = elim_counts / max(S, 1)

    rows = []
    for t in range(T):
        if alive[t].sum() <= 1:
            continue

        true_list = true_elims[t]
        p_match = np.nan if len(true_list) == 0 else float(np.sum(elim_prob[t, true_list]))

        top_e = int(np.argmax(elim_prob[t]))
        top_p = float(np.max(elim_prob[t]))
        cand_size = int(np.sum(elim_prob[t] > 0.1))

        mg = np.array(margin_samples[t], dtype=float)
        mg_med = float(np.nanmedian(mg)) if mg.size else np.nan

        rows.append({
            "Week": t + 1,
            "Alive_Count": int(alive[t].sum()),
            "True_Elims": ",".join(map(str, true_list)) if len(true_list) else "",
            "P(Match True Elim)": p_match,
            "Top_Elim_Contestant": top_e,
            "Top_Elim_Prob": top_p,
            "Elim_Candidate_Size(p>0.1)": cand_size,
            "Margin_Median": mg_med,
        })

    return pd.DataFrame(rows), elim_prob

# ==============================
# 6) 批量运行：只跑 3–27
# ==============================
season_files = sorted(glob.glob(SEASON_XLSX_GLOB))
if not season_files:
    raise RuntimeError(f"未找到 {SEASON_XLSX_GLOB}，请确认文件名是否为 season_XX_cleaned.xlsx")

# ✅ 去重：同 season 只处理一次
seen_seasons = set()

all_week = []
season_summary = []
skipped = []

for fp in season_files:
    season = parse_season_number(fp)
    if season is None or not (SEASON_MIN <= season <= SEASON_MAX):
        continue
    if season in seen_seasons:
        continue
    seen_seasons.add(season)

    # ✅ sheet 容错：先读 sheet_names 检查是否含 Judges/Alive
    xls = pd.ExcelFile(fp)
    sheets = set(xls.sheet_names)
    if "Judges" not in sheets or "Alive" not in sheets:
        skipped.append([season, os.path.basename(fp), "Missing Judges/Alive sheets"])
        continue

    judges_df = pd.read_excel(fp, sheet_name="Judges")
    alive_df  = pd.read_excel(fp, sheet_name="Alive")

    judge_scores = judges_df.iloc[:, 1:].to_numpy(dtype=float)
    alive = alive_df.iloc[:, 1:].to_numpy(dtype=int)

    # vote_props：优先加载
    vote_props, vp_path = try_load_vote_props(season)
    source_note = ""

    if vote_props is not None:
        source_note = f"loaded:{os.path.basename(vp_path)}"
    else:
        summary_df, sum_path = load_summary_df(season)
        if summary_df is None:
            skipped.append([season, os.path.basename(fp), "Missing vote_props and posterior summary"])
            continue
        vote_props = sample_vote_props_from_summary(summary_df, alive, S=2000, seed=season)
        source_note = f"approx_from_summary:{os.path.basename(sum_path)}"

    week_df, elim_prob = monte_carlo_consistency_percent(vote_props, judge_scores, alive)
    if week_df.empty:
        skipped.append([season, os.path.basename(fp), "week_df empty"])
        continue

    week_df.insert(0, "Season", season)
    week_df.insert(1, "Method", METHOD)
    week_df["VoteProps_Source"] = source_note

    # 保存赛季输出
    week_out = os.path.join(OUT_DIR, f"season_{season:02d}_mc_week_summary_percent.csv")
    week_df.to_csv(week_out, index=False)

    elim_prob_df = pd.DataFrame(elim_prob, columns=[f"c{i}" for i in range(elim_prob.shape[1])])
    elim_prob_df.insert(0, "Week", np.arange(1, elim_prob.shape[0] + 1))
    prob_out = os.path.join(OUT_DIR, f"season_{season:02d}_mc_elimination_prob_percent.csv")
    elim_prob_df.to_csv(prob_out, index=False)

    # 赛季汇总
    pvals = week_df["P(Match True Elim)"].dropna().to_numpy(dtype=float)
    season_summary.append({
        "Season": season,
        "Weeks_Evaluated": int(pvals.size),
        "Avg_P(Match)": float(np.mean(pvals)) if pvals.size else np.nan,
        "Min_P(Match)": float(np.min(pvals)) if pvals.size else np.nan,
        "VoteProps_Source": source_note
    })

    all_week.append(week_df)
    print(f"✔ Season {season:02d} percent consistency done. Saved to {OUT_DIR}")

# 全部汇总输出
if all_week:
    pd.concat(all_week, ignore_index=True).to_csv(
        os.path.join(OUT_DIR, "ALL_seasons_3_27_mc_week_summary_percent.csv"),
        index=False
    )

if season_summary:
    pd.DataFrame(season_summary).sort_values("Season").to_csv(
        os.path.join(OUT_DIR, "ALL_seasons_3_27_mc_season_summary_percent.csv"),
        index=False
    )

if skipped:
    pd.DataFrame(skipped, columns=["Season", "File", "Reason"]).to_csv(
        os.path.join(OUT_DIR, "SKIPPED_files.csv"),
        index=False
    )

print("\n✅ 完成：Season 3–27 的 percent 规则 Monte Carlo 一致性检验")
print("输出目录：", OUT_DIR)
