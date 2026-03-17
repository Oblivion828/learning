# ============================================================
# 贝叶斯层级“人气-实力”动态模型 + 生存/淘汰似然（PyMC 示例）
# ------------------------------------------------------------
# 结构：
# 1. 优先读取你生成的“长表”（mcm_problem_c_long_all_seasons.csv），否则回退到模拟数据
# 2. 用 PyMC 搭建层级动态模型
# 3. 做 MCMC 采样
# 4. 可视化：参数后验、人气轨迹、能力恢复等
# ============================================================

import os
import numpy as np
import pandas as pd
import pymc as pm
import arviz as az
import matplotlib.pyplot as plt
import pytensor.tensor as at  # PyMC 里的张量计算（用来实现随机游走）

def main():
    # 为了结果可复现，固定随机种子
    np.random.seed(42)

    # =========================
    # 1. 数据读取：优先读取你生成的长表（否则回退到模拟数据）
    # =========================

    LONG_CSV = "mcm_problem_c_long_all_seasons.csv"  # 你生成的长表文件名（放在本脚本同目录）
    SEASON_TO_USE = 1                                # 选择要分析的 season（先按季跑最稳）

    base_dir = os.path.dirname(os.path.abspath(__file__))
    long_csv_path = os.path.join(base_dir, LONG_CSV)

    if os.path.exists(long_csv_path):
        print(f"📥 读取长表数据：{long_csv_path}")
        df_all = pd.read_csv(long_csv_path)

        # 必需列检查
        required_cols = ["season", "contestant_in_season", "week", "score", "elim"]
        missing = [c for c in required_cols if c not in df_all.columns]
        if missing:
            raise ValueError(f"长表缺少必需列：{missing}，当前列：{df_all.columns.tolist()}")

        # 过滤某一季（推荐先按季跑；跨季混合需要更复杂的层级结构）
        df = df_all[df_all["season"] == SEASON_TO_USE].copy().reset_index(drop=True)
        if df.empty:
            seasons = sorted(df_all["season"].dropna().unique().tolist())
            raise ValueError(f"season={SEASON_TO_USE} 不存在。可用 seasons：{seasons}")

        # 类型清洗
        df["week"] = pd.to_numeric(df["week"], errors="coerce").astype(int)
        df["score"] = pd.to_numeric(df["score"], errors="coerce").astype(float)
        df["elim"] = pd.to_numeric(df["elim"], errors="coerce").fillna(0).astype(int).clip(0, 1)
        df["contestant_in_season"] = pd.to_numeric(df["contestant_in_season"], errors="coerce").astype(int)

        # week 确保从 0 开始（你生成时通常已是 0-based，这里做保险）
        min_week = int(df["week"].min())
        if min_week != 0:
            df["week"] = df["week"] - min_week

        # 构造连续 contestant 索引（0..N-1），用于 A[idx_i], P[idx_i, idx_w]
        df["contestant"], _ = pd.factorize(df["contestant_in_season"])
        df["contestant"] = df["contestant"].astype(int)

        # 丢掉关键字段缺失行
        df = df.dropna(subset=["contestant", "week", "score", "elim"]).reset_index(drop=True)

        # 自动确定 N_CONTESTANTS / N_WEEKS
        N_CONTESTANTS = int(df["contestant"].nunique())
        N_WEEKS = int(df["week"].max() + 1)

        # 为后面 3.4 示例准备 scores 矩阵（缺失周用 NaN）
        scores = (
            df.pivot_table(index="contestant", columns="week", values="score", aggfunc="mean")
              .reindex(index=range(N_CONTESTANTS), columns=range(N_WEEKS))
              .to_numpy(dtype=float)
        )

        # 真实数据没有真值（占位，避免后面变量未定义）
        true_A = np.full(N_CONTESTANTS, np.nan, dtype=float)
        true_P = np.full((N_CONTESTANTS, N_WEEKS), np.nan, dtype=float)
        alpha_true = np.nan
        beta_true = np.nan

        print("🔍 长表数据预览（前几行）：")
        print(df.head())

    else:
        # =========================
        # 回退：使用模拟数据（你原来的逻辑）
        # =========================
        print(f"⚠️ 未找到长表：{long_csv_path}，将使用模拟数据。")

        # ---------- 基本设置 ----------
        N_CONTESTANTS = 12   # 选手数量（示例：12人）
        N_WEEKS = 8          # 比赛周数（示例：8周）

        # ---------- 1.1 生成“真实”实力 A_true ----------
        true_A = np.random.normal(loc=0.0, scale=1.0, size=N_CONTESTANTS)

        # ---------- 1.2 生成“真实”人气轨迹 P_true ----------
        true_P = np.zeros((N_CONTESTANTS, N_WEEKS))
        true_P[:, 0] = np.random.normal(loc=0.0, scale=1.0, size=N_CONTESTANTS)

        sigma_P_true = 0.4
        for w in range(1, N_WEEKS):
            true_P[:, w] = (
                true_P[:, w - 1]
                + np.random.normal(loc=0.0, scale=sigma_P_true, size=N_CONTESTANTS)
            )

        # ---------- 1.3 生成 judges score ----------
        sigma_S_true = 0.5
        scores = np.zeros((N_CONTESTANTS, N_WEEKS))
        for i in range(N_CONTESTANTS):
            for w in range(N_WEEKS):
                scores[i, w] = true_A[i] + np.random.normal(0.0, sigma_S_true)

        # ---------- 1.4 生成淘汰（生存）数据 ----------
        alpha_true = 1.2
        beta_true = 1.0

        rows = []
        for i in range(N_CONTESTANTS):
            alive = True
            for w in range(N_WEEKS):
                if not alive:
                    break

                util = alpha_true * scores[i, w] + beta_true * true_P[i, w]
                p_elim = 1.0 / (1.0 + np.exp(util))
                elim = np.random.binomial(1, p_elim)

                rows.append(
                    {
                        "contestant": i,
                        "week": w,
                        "score": scores[i, w],
                        "pop_true": true_P[i, w],
                        "elim": elim,
                    }
                )
                if elim == 1:
                    alive = False

        df = pd.DataFrame(rows)
        print("🔍 模拟数据预览（前几行）：")
        print(df.head())

    # ===== 为 PyMC 准备索引数组（整型）=====
    idx_i = df["contestant"].to_numpy(dtype=int)   # 选手索引
    idx_w = df["week"].to_numpy(dtype=int)         # 周次索引
    score_obs = df["score"].to_numpy(dtype=float)  # 观测的评分
    elim_obs = df["elim"].to_numpy(dtype=int)      # 观测的淘汰标记（0/1）
    N_OBS = df.shape[0]                            # 总观察数

    # =========================
    # 2. 构建 PyMC 贝叶斯层级模型
    # =========================

    with pm.Model() as model:

        # --------- 2.1 实力 A_i 的层级先验 ---------
        mu_A = pm.Normal("mu_A", mu=0.0, sigma=1.0)
        sigma_A = pm.HalfNormal("sigma_A", sigma=1.0)
        A = pm.Normal("A", mu=mu_A, sigma=sigma_A, shape=N_CONTESTANTS)

        # --------- 2.2 人气动态：随机游走（Random Walk） ---------
        mu_P0 = pm.Normal("mu_P0", mu=0.0, sigma=1.0)
        sigma_P0 = pm.HalfNormal("sigma_P0", sigma=1.0)
        P0 = pm.Normal("P0", mu=mu_P0, sigma=sigma_P0, shape=N_CONTESTANTS)

        sigma_P = pm.HalfNormal("sigma_P", sigma=1.0)
        eps = pm.Normal(
            "eps",
            mu=0.0,
            sigma=sigma_P,
            shape=(N_CONTESTANTS, N_WEEKS - 1),
        )

        P_cumsum = at.cumsum(eps, axis=1)
        P_rest = P0[:, None] + P_cumsum
        P_all = at.concatenate([P0[:, None], P_rest], axis=1)
        P = pm.Deterministic("P", P_all)

        # --------- 2.3 评分观测模型 ---------
        sigma_S = pm.HalfNormal("sigma_S", sigma=1.0)
        score_mu = A[idx_i]

        pm.Normal(
            "Score_obs",
            mu=score_mu,
            sigma=sigma_S,
            observed=score_obs,
        )

        # --------- 2.4 淘汰生存模型（logistic hazard） ---------
        alpha = pm.Normal("alpha", mu=0.0, sigma=1.0)
        beta = pm.Normal("beta", mu=0.0, sigma=1.0)

        P_for_obs = P[idx_i, idx_w]
        utility = alpha * score_obs + beta * P_for_obs
        p_elim = pm.math.sigmoid(-utility)

        pm.Bernoulli(
            "Elim_obs",
            p=p_elim,
            observed=elim_obs,
        )

        # --------- 2.5 MCMC 采样 ---------
        trace = pm.sample(
            draws=1000,
            tune=1000,
            chains=2,
            target_accept=0.9,
            random_seed=42,
        )

    # =========================
    # 3. 后验结果与可视化
    # =========================

    # ---------- 3.1 alpha / beta 后验分布 ----------
    plt.figure(figsize=(8, 4))
    az.plot_posterior(
        trace,
        var_names=["alpha", "beta"],
        hdi_prob=0.95,
    )
    plt.tight_layout()
    plt.show()

    print("📌 真值 alpha, beta:", alpha_true, beta_true)

    # ---------- 3.2 实力 A_i：真值 vs 后验均值 ----------
    A_post_mean = trace.posterior["A"].mean(dim=("chain", "draw")).values

    # 若为真实数据，true_A 为 NaN，散点图没有意义；这里仍保留绘图（会空/无点）
    plt.figure(figsize=(6, 6))
    plt.scatter(true_A, A_post_mean)
    if np.isfinite(true_A).any():
        plt.plot(
            [np.nanmin(true_A) - 0.5, np.nanmax(true_A) + 0.5],
            [np.nanmin(true_A) - 0.5, np.nanmax(true_A) + 0.5],
            linestyle="--",
        )
    plt.xlabel("True Ability (A_true)")
    plt.ylabel("Posterior Mean of Ability (A)")
    plt.title("Ability Recovery Check")
    plt.tight_layout()
    plt.show()

    # ---------- 3.3 人气轨迹：某一位选手的真值 vs 推断 ----------
    contestant_to_plot = 0

    P_post_mean = trace.posterior["P"].mean(dim=("chain", "draw")).values

    plt.figure(figsize=(8, 4))
    plt.plot(
        range(N_WEEKS),
        true_P[contestant_to_plot],
        marker="o",
        label="True Popularity",
    )
    plt.plot(
        range(N_WEEKS),
        P_post_mean[contestant_to_plot],
        marker="x",
        linestyle="--",
        label="Inferred Popularity (Posterior Mean)",
    )
    plt.xlabel("Week")
    plt.ylabel("Popularity")
    plt.title(f"Popularity Dynamics (Contestant {contestant_to_plot})")
    plt.legend()
    plt.tight_layout()
    plt.show()

    # ---------- 3.4 淘汰概率 / 生存概率曲线示例 ----------
    alpha_hat = trace.posterior["alpha"].mean().item()
    beta_hat = trace.posterior["beta"].mean().item()

    # 真实数据里 scores 可能含 NaN：只画有效周（同时保证与 N_WEEKS 对齐）
    score_i = scores[contestant_to_plot]
    P_hat_i = P_post_mean[contestant_to_plot]

    valid = np.isfinite(score_i) & np.isfinite(P_hat_i)
    weeks = np.arange(N_WEEKS)[valid]

    utility_hat = alpha_hat * score_i[valid] + beta_hat * P_hat_i[valid]
    p_elim_hat = 1.0 / (1.0 + np.exp(utility_hat))
    p_survive_hat = 1.0 - p_elim_hat

    plt.figure(figsize=(8, 4))
    plt.plot(
        weeks,
        p_elim_hat,
        marker="o",
        label="Estimated Elimination Probability",
    )
    plt.plot(
        weeks,
        p_survive_hat,
        marker="x",
        linestyle="--",
        label="Estimated Survival Probability",
    )
    plt.xlabel("Week")
    plt.ylabel("Probability")
    plt.title(f"Elimination / Survival Probability (Contestant {contestant_to_plot})")
    plt.legend()
    plt.tight_layout()
    plt.show()

    print("✅ 模型运行完成：已完成采样与主要图表绘制。")


if __name__ == "__main__":
    main()
