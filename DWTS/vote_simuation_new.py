# ============================================================
# vote_simulation.py  (PyMC)
# ------------------------------------------------------------
# ✅ 你最新要求：输出“直接影响观众投票数(份额)”的变量权重分布
#
# 关键点：
# - 我们最终预测的是每周观众投票“份额” vote_share（若要票数，可再乘每周总票数 V_w）
# - vote_share = softmax(z) 是非线性、相对竞争（同一周所有选手份额和为1）
# - 因此“直接影响投票数/份额的变量权重”更合理的定义是：
#
#   【直接投票影响权重】(posterior distribution)
#   对每个后验样本 s：
#     1) 用完整 z_full 计算 vote_share_full
#     2) 对每个“直接进入 z 的组成项” component_k：
#        令 z_minus = z_full - component_k
#        计算 vote_share_minus
#        用 Δ_k = mean_{alive,i,w} |vote_full - vote_minus| 衡量该项对投票份额的“直接影响强度”
#     3) 权重 weight_k = Δ_k / Σ_j Δ_j
#
# 这样输出的权重分布是真正作用在 vote_share（投票份额）上的，而不是仅在 z 空间的方差占比。
#
# ------------------------------------------------------------
# 哪些是“直接影响投票份额”的变量？
# 在本模型里，投票倾向 z_{i,w} 的结构为：
#   z_{i,w} = b_i + theta_age * age_i + theta_rank * rank_effect_{i,w} + eps_{i,w}
#
# 所以我们输出的“直接变量权重分布”包含：
#   1) b (baseline fanbase / popularity baseline)    -> w_b
#   2) age 的直接项 theta_age*age                    -> w_age_direct
#   3) 上周排名动态项 theta_rank*rank_effect          -> w_rank_dynamic
#   4) 每周随机波动 eps                               -> w_eps_week
#
# 注意：
# - b_i 的来源包含你“推断出的初始人气 pop0_latent”，但在投票层面 b_i 是直接进入 z 的“基线”
# - 如果你希望把 b 再拆开成“初始人气的可解释部分 vs 不可解释部分”，那属于“间接路径拆解”，不是本次“直接变量权重”
#
# ------------------------------------------------------------
# 数据要求（长表 CSV，默认同目录）：
# 必需列：
#   season, contestant_in_season, week, score, rank, elim, age
# 可选列：
#   pop0（若存在，会作为 noisy observation 校准 pop0_latent；没有也能跑）
#
# 运行示例：
#   python vote_simulation.py --season 1 --draws 1000 --tune 1000 --out vote_share_s1.csv --wout direct_weights_s1.csv
# ============================================================

import os
import argparse
import numpy as np
import pandas as pd

import pymc as pm
import pytensor.tensor as at
import matplotlib.pyplot as plt


DEFAULT_CSV = "mcm_problem_c_long_all_seasons.csv"


# -----------------------------
# 1) 自动识别列名
# -----------------------------
def pick_col(df: pd.DataFrame, candidates: list[str], required: bool = True) -> str:
    cols_lower = {c.lower(): c for c in df.columns}
    for cand in candidates:
        if cand.lower() in cols_lower:
            return cols_lower[cand.lower()]
    if required:
        raise ValueError(f"找不到列：候选 {candidates}；现有列：{df.columns.tolist()}")
    return ""


# -----------------------------
# 2) Plackett–Luce 排名 logp
# -----------------------------
def plackett_luce_logp(utility_vec: at.TensorVariable, order_idx: np.ndarray) -> at.TensorVariable:
    K = int(order_idx.shape[0])
    remaining = at.ones((K,), dtype="int8")
    logp = at.as_tensor_variable(0.0)

    for t in range(K):
        sel = int(order_idx[t])
        u_masked = at.switch(remaining, utility_vec, -1e30)
        denom = at.logsumexp(u_masked)
        logp = logp + utility_vec[sel] - denom
        remaining = at.set_subtensor(remaining[sel], 0)

    return logp


# -----------------------------
# 3) 初始特征：前两周分数/排名
# -----------------------------
def build_initial_features(df: pd.DataFrame, week_col: str, score_col: str, rank_col: str, n_contestants: int):
    init_score = np.zeros(n_contestants, dtype=float)
    init_rank = np.zeros(n_contestants, dtype=float)

    for i in range(n_contestants):
        sub = df[(df["contestant"] == i) & (df[week_col].isin([0, 1]))]
        if len(sub) == 0:
            sub_all = df[df["contestant"] == i]
            init_score[i] = float(np.nanmean(sub_all[score_col].to_numpy(float)))
            init_rank[i] = float(np.nanmean(sub_all[rank_col].to_numpy(float)))
        else:
            init_score[i] = float(np.nanmean(sub[score_col].to_numpy(float)))
            init_rank[i] = float(np.nanmean(sub[rank_col].to_numpy(float)))

    # center + scale
    init_score = init_score - np.nanmean(init_score)
    s_sd = np.nanstd(init_score)
    if s_sd < 1e-8:
        s_sd = 1.0
    init_score = init_score / s_sd

    init_rank = init_rank - np.nanmean(init_rank)
    r_sd = np.nanstd(init_rank)
    if r_sd < 1e-8:
        r_sd = 1.0
    init_rank = init_rank / r_sd

    return init_score, init_rank


# -----------------------------
# 4) 读取与预处理（按赛季）
# -----------------------------
def load_and_prepare(csv_path: str, season: int):
    if not os.path.exists(csv_path):
        alt = os.path.join(os.path.dirname(os.path.abspath(__file__)), csv_path)
        if os.path.exists(alt):
            csv_path = alt
        else:
            raise FileNotFoundError(f"找不到数据文件：{csv_path}")

    df_all = pd.read_csv(csv_path)

    # 必需列
    c_season = pick_col(df_all, ["season"])
    c_cont = pick_col(df_all, ["contestant_in_season", "contestant", "id", "player_id"])
    c_week = pick_col(df_all, ["week"])
    c_score = pick_col(df_all, ["score", "judge_score", "avg_score"])
    c_rank = pick_col(df_all, ["rank", "ranking", "place", "position"])
    c_elim = pick_col(df_all, ["elim", "eliminated", "is_eliminated"])
    c_age = pick_col(df_all, ["age"])

    # 可选 pop0（用来校准 latent 初始人气）
    c_pop0 = pick_col(
        df_all,
        ["pop0", "initial_popularity", "init_pop", "popularity0", "popularity_init", "init_popularity"],
        required=False,
    )

    df = df_all[df_all[c_season] == season].copy().reset_index(drop=True)
    if df.empty:
        seasons = sorted(df_all[c_season].dropna().unique().tolist())
        raise ValueError(f"season={season} 不存在。可用 seasons={seasons}")

    # 类型清洗
    df[c_week] = pd.to_numeric(df[c_week], errors="coerce").astype(int)
    df[c_score] = pd.to_numeric(df[c_score], errors="coerce").astype(float)
    df[c_rank] = pd.to_numeric(df[c_rank], errors="coerce").astype(int)
    df[c_elim] = pd.to_numeric(df[c_elim], errors="coerce").fillna(0).astype(int).clip(0, 1)
    df[c_age] = pd.to_numeric(df[c_age], errors="coerce").astype(float)
    if c_pop0 != "":
        df[c_pop0] = pd.to_numeric(df[c_pop0], errors="coerce").astype(float)

    df = df.dropna(subset=[c_cont, c_week, c_score, c_rank, c_elim, c_age]).reset_index(drop=True)

    # week 0-based
    min_w = int(df[c_week].min())
    if min_w != 0:
        df[c_week] = df[c_week] - min_w

    # contestant 0..N-1
    df["contestant"], _ = pd.factorize(df[c_cont])
    df["contestant"] = df["contestant"].astype(int)

    N = int(df["contestant"].nunique())
    W = int(df[c_week].max() + 1)

    # age per contestant: median, center+scale
    age_by_i = df.groupby("contestant")[c_age].median().reindex(range(N)).to_numpy(float)
    age_c = age_by_i - np.nanmean(age_by_i)
    a_sd = np.nanstd(age_c)
    if a_sd < 1e-8:
        a_sd = 1.0
    age_c = age_c / a_sd

    # init features (week 0/1)
    init_score, init_rank = build_initial_features(df, c_week, c_score, c_rank, N)

    # optional pop0_obs (center+scale)
    pop0_has = False
    pop0_obs = None
    if c_pop0 != "":
        sub = df.dropna(subset=[c_pop0]).copy()
        if len(sub) > 0:
            pop0_by_i = sub.groupby("contestant")[c_pop0].median().reindex(range(N)).to_numpy(float)
            pop0_by_i = pop0_by_i - np.nanmean(pop0_by_i)
            p_sd = np.nanstd(pop0_by_i)
            if p_sd < 1e-8:
                p_sd = 1.0
            pop0_obs = pop0_by_i / p_sd
            pop0_has = True

    # weekly standardized judge score Jz[i,w]
    score_week_z = np.zeros((N, W), dtype=float)
    for w in range(W):
        subw = df[df[c_week] == w]
        x = subw[c_score].to_numpy(float)
        mu = float(np.mean(x)) if len(x) else 0.0
        sd = float(np.std(x)) if len(x) else 1.0
        if sd < 1e-8:
            sd = 1.0
        for _, r in subw.iterrows():
            i = int(r["contestant"])
            score_week_z[i, w] = (float(r[c_score]) - mu) / sd

    # alive mask
    alive_mask = np.zeros((N, W), dtype=bool)
    for w in range(W):
        ids = df[df[c_week] == w]["contestant"].unique().astype(int)
        alive_mask[ids, w] = True
    for i in range(N):
        sub_i = df[df["contestant"] == i]
        elim_rows = sub_i[sub_i[c_elim] == 1]
        if len(elim_rows) > 0:
            ew = int(elim_rows[c_week].min())
            for ww in range(ew + 1, W):
                alive_mask[i, ww] = False

    # eliminated each week
    elim_by_week = np.full(W, -1, dtype=int)
    for w in range(W):
        subw = df[(df[c_week] == w) & (df[c_elim] == 1)]
        if len(subw) > 0:
            elim_by_week[w] = int(subw.iloc[0]["contestant"])

    # weekly rank orders
    rank_orders = []
    alive_ids_by_week = []
    for w in range(W):
        subw = df[df[c_week] == w].sort_values(c_rank, ascending=True)
        alive_ids = subw["contestant"].to_numpy(int)
        alive_ids_by_week.append(alive_ids)
        local_map = {cid: k for k, cid in enumerate(alive_ids)}
        order_idx = np.array([local_map[cid] for cid in alive_ids], dtype=int)
        rank_orders.append(order_idx)

    # rank_effect from previous week rank
    rank_effect = np.zeros((N, W), dtype=float)
    for w in range(1, W):
        prev = df[df[c_week] == (w - 1)]
        if prev.empty:
            continue
        mean_rank = float(np.mean(prev[c_rank].to_numpy(float)))
        if mean_rank <= 0:
            mean_rank = 1.0
        for _, r in prev.iterrows():
            i = int(r["contestant"])
            if alive_mask[i, w]:
                rank_effect[i, w] = (mean_rank - float(r[c_rank])) / mean_rank

    return {
        "df": df,
        "csv_path": csv_path,
        "season": season,
        "N": N,
        "W": W,
        "age_c": age_c,
        "init_score": init_score,
        "init_rank": init_rank,
        "pop0_has": pop0_has,
        "pop0_obs": pop0_obs,
        "score_week_z": score_week_z,
        "alive_mask": alive_mask,
        "rank_effect": rank_effect,
        "rank_orders": rank_orders,
        "alive_ids_by_week": alive_ids_by_week,
        "elim_by_week": elim_by_week,
        "colnames": {
            "season": c_season, "contestant_raw": c_cont, "week": c_week,
            "score": c_score, "rank": c_rank, "elim": c_elim, "age": c_age, "pop0": c_pop0
        }
    }


# -----------------------------
# 5) PyMC：先推 pop0_latent，再推 vote_share
# -----------------------------
def build_and_sample(info, draws: int, tune: int, chains: int, target_accept: float, seed: int):
    N, W = info["N"], info["W"]

    age = at.as_tensor_variable(info["age_c"])
    init_score = at.as_tensor_variable(info["init_score"])
    init_rank = at.as_tensor_variable(info["init_rank"])

    Jz = at.as_tensor_variable(info["score_week_z"])
    alive = at.as_tensor_variable(info["alive_mask"].astype("int8"))
    Rprev = at.as_tensor_variable(info["rank_effect"])

    rank_orders = info["rank_orders"]
    alive_ids_by_week = info["alive_ids_by_week"]
    elim_by_week = info["elim_by_week"]

    pop0_has = info["pop0_has"]
    pop0_obs = info["pop0_obs"]

    with pm.Model() as model:
        # --- A) latent initial popularity pop0_latent from known features ---
        mu_pop0 = pm.Normal("mu_pop0", 0.0, 1.0)
        w_age0 = pm.Normal("w_age0", 0.0, 1.0)
        w_score0 = pm.Normal("w_score0", 0.0, 1.0)
        w_rank0 = pm.Normal("w_rank0", 0.0, 1.0)
        sigma_pop0 = pm.HalfNormal("sigma_pop0", 1.0)

        pop0_mean = mu_pop0 + w_age0 * age + w_score0 * init_score + w_rank0 * init_rank
        pop0_latent = pm.Normal("pop0_latent", mu=pop0_mean, sigma=sigma_pop0, shape=N)

        if pop0_has:
            sigma_pop0_obs = pm.HalfNormal("sigma_pop0_obs", 1.0)
            pm.Normal("pop0_obs", mu=pop0_latent, sigma=sigma_pop0_obs, observed=pop0_obs)

        # --- B) baseline fanbase b_i centered at pop0_latent ---
        sigma_b = pm.HalfNormal("sigma_b", 1.0)
        b = pm.Normal("b", mu=pop0_latent, sigma=sigma_b, shape=N)

        # --- C) voting tendency z ---
        theta_age = pm.Normal("theta_age", 0.0, 1.0)
        theta_rank = pm.Normal("theta_rank", 0.0, 1.0)

        sigma_vote = pm.HalfNormal("sigma_vote", 1.0)
        eps = pm.Normal("eps", 0.0, sigma_vote, shape=(N, W))

        z = pm.Deterministic("z", b[:, None] + theta_age * age[:, None] + theta_rank * Rprev + eps)

        # --- D) vote share ---
        s_list = []
        for w in range(W):
            z_w = z[:, w]
            z_masked = at.switch(alive[:, w], z_w, -1e9)
            s_list.append(pm.math.softmax(z_masked))
        vote_share = pm.Deterministic("vote_share", at.stack(s_list, axis=1))  # (N,W)

        # --- E) combined performance score T for rank + elimination constraints ---
        lam_raw = pm.Normal("lam_raw", 0.0, 1.0)
        lam = pm.Deterministic("lambda", pm.math.sigmoid(lam_raw))
        T = pm.Deterministic("T", lam * Jz + (1.0 - lam) * z)

        # --- F) ranking likelihood ---
        kappa_rank = pm.HalfNormal("kappa_rank", 2.0)
        for w in range(W):
            alive_ids = alive_ids_by_week[w]
            if alive_ids.size <= 1:
                continue
            u = kappa_rank * T[alive_ids, w]
            pm.Potential(f"rank_like_w{w}", plackett_luce_logp(u, rank_orders[w]))

        # --- G) elimination likelihood ---
        rho = pm.HalfNormal("rho", 2.0)
        for w in range(W):
            e = int(elim_by_week[w])
            if e < 0:
                continue
            alive_ids = alive_ids_by_week[w]
            if alive_ids.size == 0:
                continue
            danger = pm.math.softmax(-rho * T[alive_ids, w])
            loc = np.where(alive_ids == e)[0]
            if loc.size == 0:
                continue
            pm.Potential(f"elim_like_w{w}", at.log(danger[int(loc[0])] + 1e-12))

        trace = pm.sample(
    draws=draws,
    tune=tune,
    chains=chains,        # 你可以先设 1
    cores=1,              # ✅ 关键：禁用多进程
    target_accept=target_accept,
    random_seed=seed,
    init="jitter+adapt_diag",
)


    return model, trace


# -----------------------------
# 6) 导出 vote_share 后验摘要
# -----------------------------
def export_vote_share(info, trace, out_csv: str):
    N, W = info["N"], info["W"]
    df = info["df"]
    raw_col = info["colnames"]["contestant_raw"]

    S = trace.posterior["vote_share"]  # (chain, draw, N, W)
    S_stack = S.stack(sample=("chain", "draw")).transpose("sample", "vote_share_dim_0", "vote_share_dim_1").values
    # (SAMPLES, N, W)

    map_back = df.groupby("contestant")[raw_col].first().to_dict()

    rows = []
    for i in range(N):
        for w in range(W):
            samples = S_stack[:, i, w]
            lo = float(np.quantile(samples, 0.025))
            hi = float(np.quantile(samples, 0.975))
            rows.append({
                "contestant": i,
                "contestant_raw": map_back.get(i, np.nan),
                "week": w,
                "vote_share_mean": float(np.mean(samples)),
                "vote_share_sd": float(np.std(samples)),
                "vote_share_ci95_lo": lo,
                "vote_share_ci95_hi": hi,
                "vote_share_ci95_width": hi - lo,
            })

    pd.DataFrame(rows).to_csv(out_csv, index=False, encoding="utf-8-sig")
    print(f"✅ vote share posterior saved to: {out_csv}")


# -----------------------------
# 7) 直接影响 vote_share 的“权重分布”(posterior)
# -----------------------------
def _softmax_masked(z_w: np.ndarray, alive_w: np.ndarray) -> np.ndarray:
    """
    numpy softmax with alive mask:
      - dead entries become ~0
      - stable subtract max on alive entries
    """
    z = z_w.copy()
    z[~alive_w] = -1e9
    m = np.max(z)  # includes -1e9 but ok
    ex = np.exp(z - m)
    ex[~alive_w] = 0.0
    denom = np.sum(ex) + 1e-12
    return ex / denom


def compute_direct_vote_weight_posteriors(info, trace, restrict_to_alive: bool = True, max_samples: int = 800):
    """
    输出“直接作用在 vote_share 上”的权重后验分布。

    components in z:
      - b_baseline   = b_i
      - age_direct   = theta_age * age_i
      - rank_dynamic = theta_rank * rank_effect_{i,w}
      - eps_week     = eps_{i,w}

    For each posterior sample s:
      vote_full  = softmax(z_full)
      vote_minus = softmax(z_full - component_k)
      Δ_k = mean |vote_full - vote_minus| over alive (i,w)
      weight_k = Δ_k / Σ Δ_k
    """
    N, W = info["N"], info["W"]
    age = info["age_c"].astype(float)               # (N,)
    rank_eff = info["rank_effect"].astype(float)    # (N,W)
    alive_mask = info["alive_mask"].astype(bool)    # (N,W)

    post = trace.posterior
    # stack samples
    def stack(name):
        return post[name].stack(sample=("chain", "draw")).values

    theta_age = stack("theta_age")         # (S,)
    theta_rank = stack("theta_rank")       # (S,)
    b = stack("b")                         # (S,N)
    eps = stack("eps")                     # (S,N,W)

    S = theta_age.shape[0]
    if max_samples is not None and S > max_samples:
        # subsample evenly to speed up
        idx = np.linspace(0, S - 1, max_samples).astype(int)
        theta_age = theta_age[idx]
        theta_rank = theta_rank[idx]
        b = b[idx]
        eps = eps[idx]
        S = max_samples

    weights = {
        "w_b": np.zeros(S),
        "w_age_direct": np.zeros(S),
        "w_rank_dynamic": np.zeros(S),
        "w_eps_week": np.zeros(S),
    }

    for s in range(S):
        # components (N,W)
        b_comp = b[s][:, None].repeat(W, axis=1)
        age_comp = (theta_age[s] * age)[:, None].repeat(W, axis=1)
        rank_comp = theta_rank[s] * rank_eff
        eps_comp = eps[s]

        z_full = b_comp + age_comp + rank_comp + eps_comp

        # compute Δ for each component
        deltas = {}

        # helper: compute mean abs diff in vote_share after removing one component
        def mean_abs_vote_diff(z_minus_comp: np.ndarray) -> float:
            diffs = []
            for w in range(W):
                alive_w = alive_mask[:, w]
                if not np.any(alive_w):
                    continue
                v_full = _softmax_masked(z_full[:, w], alive_w)
                v_minus = _softmax_masked(z_minus_comp[:, w], alive_w)
                if restrict_to_alive:
                    diffs.append(np.mean(np.abs(v_full[alive_w] - v_minus[alive_w])))
                else:
                    diffs.append(np.mean(np.abs(v_full - v_minus)))
            return float(np.mean(diffs)) if len(diffs) else 0.0

        deltas["w_b"] = mean_abs_vote_diff(z_full - b_comp)
        deltas["w_age_direct"] = mean_abs_vote_diff(z_full - age_comp)
        deltas["w_rank_dynamic"] = mean_abs_vote_diff(z_full - rank_comp)
        deltas["w_eps_week"] = mean_abs_vote_diff(z_full - eps_comp)

        denom = sum(deltas.values())
        if denom <= 1e-20:
            continue

        for k in weights:
            weights[k][s] = deltas[k] / denom

    weights_df = pd.DataFrame(weights)

    # 也输出关键系数（解释方向/强弱）
    coef_df = pd.DataFrame({
        "theta_age": theta_age,
        "theta_rank": theta_rank,
        "lambda": post["lambda"].stack(sample=("chain", "draw")).values[:S],
        "sigma_vote": stack("sigma_vote")[:S],
        "sigma_b": stack("sigma_b")[:S],
    })

    return weights_df, coef_df


# -----------------------------
# 8) 可视化：直接投票权重分布
# -----------------------------
def plot_direct_weight_distributions(weights_df: pd.DataFrame, coef_df: pd.DataFrame, season: int, alive_only: bool):
    suffix = "alive-only" if alive_only else "all"
    wnames = list(weights_df.columns)

    # 权重直方图
    plt.figure(figsize=(12, 6))
    for j, name in enumerate(wnames):
        ax = plt.subplot(2, 2, j + 1)
        ax.hist(weights_df[name].values, bins=40)
        ax.set_title(f"{name} (vote-share impact weight)")
        ax.set_xlim(0, 1)
        ax.set_xlabel("normalized impact weight")
        ax.set_ylabel("count")
    plt.suptitle(f"Season {season}: Direct vote-share impact weight posteriors ({suffix})")
    plt.tight_layout()
    plt.show()

    # 权重箱线图
    plt.figure(figsize=(10, 4))
    plt.boxplot([weights_df[n].values for n in wnames], labels=wnames, showfliers=False)
    plt.ylabel("normalized impact weight")
    plt.title(f"Season {season}: Direct weights (boxplot) ({suffix})")
    plt.tight_layout()
    plt.show()

    # 系数后验（方向/强弱）
    coef_names = ["theta_age", "theta_rank", "lambda"]
    plt.figure(figsize=(12, 3.8))
    for j, name in enumerate(coef_names):
        ax = plt.subplot(1, 3, j + 1)
        ax.hist(coef_df[name].values, bins=40)
        ax.set_title(f"{name} posterior")
        ax.set_xlabel(name)
        ax.set_ylabel("count")
    plt.suptitle(f"Season {season}: Key coefficient posteriors")
    plt.tight_layout()
    plt.show()


# -----------------------------
# 9) 保存权重/系数汇总
# -----------------------------
def save_summary(weights_df: pd.DataFrame, coef_df: pd.DataFrame, out_csv: str):
    def summarise(x: np.ndarray):
        return {
            "mean": float(np.mean(x)),
            "sd": float(np.std(x)),
            "ci95_lo": float(np.quantile(x, 0.025)),
            "ci95_hi": float(np.quantile(x, 0.975)),
            "ci95_width": float(np.quantile(x, 0.975) - np.quantile(x, 0.025)),
        }

    rows = []
    for col in weights_df.columns:
        s = summarise(weights_df[col].values)
        s.update({"type": "direct_weight", "name": col})
        rows.append(s)

    for col in coef_df.columns:
        s = summarise(coef_df[col].values)
        s.update({"type": "coef", "name": col})
        rows.append(s)

    pd.DataFrame(rows).to_csv(out_csv, index=False, encoding="utf-8-sig")
    print(f"✅ direct weight/coef summary saved to: {out_csv}")


# -----------------------------
# 10) 主程序
# -----------------------------
def main():
    parser = argparse.ArgumentParser(description="Infer votes and plot DIRECT vote-share impact weight posteriors.")
    parser.add_argument("--csv", type=str, default=DEFAULT_CSV)
    parser.add_argument("--season", type=int, default=None,
                        help="指定单个 season；若不指定，则跑所有 season")
    parser.add_argument("--draws", type=int, default=1000)
    parser.add_argument("--tune", type=int, default=1000)
    parser.add_argument("--chains", type=int, default=2)
    parser.add_argument("--target_accept", type=float, default=0.9)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--weights_alive_only", action="store_true")
    parser.add_argument("--max_weight_samples", type=int, default=800)
    args = parser.parse_args()

    # ---------- 读 CSV，找所有 season ----------
    csv_path = args.csv
    if not os.path.exists(csv_path):
        csv_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), csv_path)

    df_all = pd.read_csv(csv_path)
    season_col = pick_col(df_all, ["season"])
    all_seasons = sorted(df_all[season_col].dropna().unique().tolist())

    # ---------- 决定跑哪些 season ----------
    if args.season is None:
        seasons_to_run = all_seasons
        print(f"📊 未指定 season，将运行所有季：{seasons_to_run}")
    else:
        seasons_to_run = [args.season]
        print(f"📊 仅运行 season={args.season}")

    # ---------- 循环每一季 ----------
    for season in seasons_to_run:
        print("\n" + "=" * 60)
        print(f"🚀 Running season {season}")
        print("=" * 60)

        info = load_and_prepare(csv_path, season=season)

        _, trace = build_and_sample(
            info,
            draws=args.draws,
            tune=args.tune,
            chains=args.chains,
            target_accept=args.target_accept,
            seed=args.seed,
        )

        # ---------- 输出文件名自动带 season ----------
        base_dir = os.path.dirname(os.path.abspath(__file__))

        vote_out = os.path.join(
            base_dir, f"vote_share_season_{season}.csv"
        )
        weight_out = os.path.join(
            base_dir, f"direct_vote_weights_season_{season}.csv"
        )

        export_vote_share(info, trace, vote_out)

        weights_df, coef_df = compute_direct_vote_weight_posteriors(
            info,
            trace,
            restrict_to_alive=args.weights_alive_only,
            max_samples=args.max_weight_samples,
        )

        plot_direct_weight_distributions(
            weights_df,
            coef_df,
            season=season,
            alive_only=args.weights_alive_only,
        )

        save_summary(weights_df, coef_df, weight_out)

        print(f"✅ Season {season} finished.")
        print(f"   vote share  → {vote_out}")
        print(f"   weight dist → {weight_out}")

    print("\n🎉 All seasons completed.")


if __name__ == "__main__":
    main()
