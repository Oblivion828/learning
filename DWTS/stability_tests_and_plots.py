# -*- coding: utf-8 -*-
"""
Deterministic stability tests + visualizations for:
- α-robustness (threshold perturbation)
- Flip Margin (minimum symmetric perturbation to flip top1/top2)
- Bootstrap stability (reproducible via fixed seed)

Input files (same folder as this script):
- season_XX_week_point_estimate_percent.csv

Required columns in each CSV:
Season, Week, Contestant, Fan Vote (%), Judge Score (%), Point Estimate (%)

Outputs per season:
- season_XX_stability_summary.csv
- season_XX_alpha_robustness_detail.csv
- season_XX_plot_alpha_radius.png
- season_XX_plot_flip_margin.png
- season_XX_plot_bootstrap_stability.png
"""

import os
import re
import math
import argparse
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt


REQ_COLS = [
    "Season",
    "Week",
    "Contestant",
    "Fan Vote (%)",
    "Judge Score (%)",
    "Point Estimate (%)",
]


def extract_season_xx(filename: str):
    m = re.search(r"season_(\d{2})_week_point_estimate_percent\.csv$", filename, flags=re.IGNORECASE)
    return m.group(1) if m else None


def read_input_csv(path: str) -> pd.DataFrame:
    df = pd.read_csv(path)
    missing = [c for c in REQ_COLS if c not in df.columns]
    if missing:
        raise ValueError(f"Missing columns {missing} in {os.path.basename(path)}. Got {list(df.columns)}")

    df["Week"] = pd.to_numeric(df["Week"], errors="coerce")
    for c in ["Fan Vote (%)", "Judge Score (%)", "Point Estimate (%)"]:
        df[c] = pd.to_numeric(df[c], errors="coerce")

    df = df.dropna(subset=["Week", "Contestant", "Point Estimate (%)"])
    df["Week"] = df["Week"].astype(int)

    # Season could be 3 or "03"; normalize to int
    df["Season"] = pd.to_numeric(df["Season"], errors="coerce").astype("Int64")
    if df["Season"].isna().any():
        # fallback: infer from filename later, but prefer provided Season column
        pass
    return df


def fit_linear_proxy(df: pd.DataFrame):
    """
    Proxy: PE ≈ b + w*Fan + (1-w)*Judge
    Re-write:
      (PE - Judge) ≈ b + w*(Fan - Judge)

    OLS fit for y = b + w*x, where:
      x = Fan - Judge
      y = PE - Judge

    Then clip w to [0,1].
    """
    x = (df["Fan Vote (%)"] - df["Judge Score (%)"]).astype(float)
    y = (df["Point Estimate (%)"] - df["Judge Score (%)"]).astype(float)

    if x.abs().sum() == 0:
        return 0.5, 0.0

    x_mean = x.mean()
    y_mean = y.mean()
    denom = ((x - x_mean) ** 2).sum()
    if denom == 0:
        w = 0.5
    else:
        w = (((x - x_mean) * (y - y_mean)).sum()) / denom
    b = y_mean - w * x_mean

    w = float(max(0.0, min(1.0, w)))
    b = float(b)
    return w, b


def alpha_robustness(df: pd.DataFrame, threshold_T: float, alphas):
    """
    For each week:
      winner = argmax Point Estimate (%)
      check winner passes threshold: PE_winner >= T

    Under threshold perturbation T' in [T-α, T+α],
    the pass/fail decision is stable iff:
      PE_winner >= T+α   (always passes)
      OR PE_winner <  T-α (always fails)

    Outputs:
      - detail table per (week, alpha)
      - per-week summary: robustness radius |PE_winner - T|
    """
    detail_rows = []
    weekly_rows = []

    for week, g in df.groupby("Week"):
        g2 = g.sort_values("Point Estimate (%)", ascending=False).reset_index(drop=True)
        top1 = g2.iloc[0]
        pe = float(top1["Point Estimate (%)"])
        winner = top1["Contestant"]
        base_pass = (pe >= threshold_T)
        radius = abs(pe - threshold_T)

        weekly_rows.append({
            "Season": int(g2["Season"].dropna().iloc[0]) if g2["Season"].dropna().size else None,
            "Week": int(week),
            "Winner": winner,
            "Winner Point Estimate (%)": pe,
            "Threshold T": float(threshold_T),
            "Alpha Robustness Radius |PE-T|": float(radius),
            "Winner Passes At T": bool(base_pass),
        })

        for a in alphas:
            low = threshold_T - a
            high = threshold_T + a
            robust = (pe >= high) or (pe < low)
            detail_rows.append({
                "Season": int(g2["Season"].dropna().iloc[0]) if g2["Season"].dropna().size else None,
                "Week": int(week),
                "Winner": winner,
                "Winner Point Estimate (%)": pe,
                "Base Threshold T": float(threshold_T),
                "Alpha": float(a),
                "Interval Low": float(low),
                "Interval High": float(high),
                "Winner Passes At T": bool(base_pass),
                "Alpha-Robust": bool(robust),
            })

    detail_df = pd.DataFrame(detail_rows)
    weekly_df = pd.DataFrame(weekly_rows)
    return weekly_df, detail_df


def flip_margin(df: pd.DataFrame):
    """
    For each week:
      gap = PE_top1 - PE_top2
      flip margin epsilon = gap / 2  (symmetric L∞ perturbation)
    """
    rows = []
    for week, g in df.groupby("Week"):
        g2 = g.sort_values("Point Estimate (%)", ascending=False).reset_index(drop=True)
        if len(g2) < 2:
            continue
        top1 = g2.iloc[0]
        top2 = g2.iloc[1]

        pe1 = float(top1["Point Estimate (%)"])
        pe2 = float(top2["Point Estimate (%)"])
        gap = pe1 - pe2
        eps = gap / 2.0

        rows.append({
            "Season": int(g2["Season"].dropna().iloc[0]) if g2["Season"].dropna().size else None,
            "Week": int(week),
            "Winner": top1["Contestant"],
            "Runner-up": top2["Contestant"],
            "Winner Point Estimate (%)": pe1,
            "Runner-up Point Estimate (%)": pe2,
            "Gap (PE1-PE2)": float(gap),
            "Flip Margin ε (gap/2)": float(eps),
        })
    return pd.DataFrame(rows)


def bootstrap_stability(df: pd.DataFrame, n_boot: int, noise_sd: float, seed: int):
    """
    Reproducible bootstrap:
      - Fit proxy PE_hat = b + w*Fan + (1-w)*Judge on the season
      - For each week, draw n_boot perturbations:
          Fan' = Fan + N(0, sd)
          Judge' = Judge + N(0, sd)
        compute PE_hat' and winner'
      - Stability = P(winner' == original_winner_by_PE)

    Returns:
      per-week bootstrap stability + fitted (w,b)
    """
    rng = np.random.default_rng(seed)

    # fit proxy on whole season
    w, b = fit_linear_proxy(df)

    rows = []
    for week, g in df.groupby("Week"):
        g = g.copy().reset_index(drop=True)

        # original winner by true PE (from file)
        g_sorted = g.sort_values("Point Estimate (%)", ascending=False).reset_index(drop=True)
        orig_winner = g_sorted.iloc[0]["Contestant"]

        fan = g["Fan Vote (%)"].astype(float).to_numpy()
        judge = g["Judge Score (%)"].astype(float).to_numpy()

        # handle NaNs by filling with column means (conservative; avoids crash)
        if np.isnan(fan).any():
            fan = np.where(np.isnan(fan), np.nanmean(fan), fan)
        if np.isnan(judge).any():
            judge = np.where(np.isnan(judge), np.nanmean(judge), judge)

        # bootstrap winner counts
        same_count = 0

        for _ in range(n_boot):
            fan_p = fan + rng.normal(0.0, noise_sd, size=fan.shape[0])
            judge_p = judge + rng.normal(0.0, noise_sd, size=judge.shape[0])

            pe_hat = b + w * fan_p + (1.0 - w) * judge_p
            win_idx = int(np.argmax(pe_hat))
            win_name = g.loc[win_idx, "Contestant"]

            if win_name == orig_winner:
                same_count += 1

        stability = same_count / float(n_boot)

        rows.append({
            "Season": int(g["Season"].dropna().iloc[0]) if g["Season"].dropna().size else None,
            "Week": int(week),
            "Original Winner (by Point Estimate)": orig_winner,
            "Bootstrap Winner Stability": float(stability),
            "Bootstrap n": int(n_boot),
            "Noise sd (percentage points)": float(noise_sd),
            "Proxy w (Fan weight)": float(w),
            "Proxy b (intercept)": float(b),
        })

    return pd.DataFrame(rows)


def plot_series(x, y, title, xlabel, ylabel, out_path):
    plt.figure()
    plt.plot(x, y, marker="o")
    plt.title(title)
    plt.xlabel(xlabel)
    plt.ylabel(ylabel)
    plt.grid(True)
    plt.tight_layout()
    plt.savefig(out_path, dpi=160)
    plt.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--threshold", type=float, default=50.0, help="Threshold T for α-robustness (default 50).")
    parser.add_argument("--alphas", type=str, default="0,1,2,5,10",
                        help="Comma-separated α list (default 0,1,2,5,10).")
    parser.add_argument("--n_boot", type=int, default=1000, help="Bootstrap iterations per week (default 1000).")
    parser.add_argument("--noise_sd", type=float, default=1.0,
                        help="Bootstrap noise SD in percentage points for Fan/Judge (default 1.0).")
    parser.add_argument("--seed", type=int, default=20260131, help="Random seed for reproducible bootstrap.")
    args = parser.parse_args()

    folder = os.path.dirname(os.path.abspath(__file__))
    alphas = [float(s.strip()) for s in args.alphas.split(",") if s.strip() != ""]

    # find all season input csvs (no glob)
    season_files = []
    for fn in os.listdir(folder):
        season_xx = extract_season_xx(fn)
        if season_xx is not None:
            season_files.append((season_xx, os.path.join(folder, fn)))

    if not season_files:
        raise RuntimeError("No season_XX_week_point_estimate_percent.csv found in this folder.")

    for season_xx, path in sorted(season_files, key=lambda x: x[0]):
        df = read_input_csv(path)

        # If Season col missing, infer from filename
        if df["Season"].isna().all():
            df["Season"] = int(season_xx)

        season_num = int(season_xx)

        # --- α-robustness ---
        alpha_weekly, alpha_detail = alpha_robustness(df, threshold_T=args.threshold, alphas=alphas)

        # --- Flip Margin ---
        flip_df = flip_margin(df)

        # --- Bootstrap stability (reproducible) ---
        boot_df = bootstrap_stability(df, n_boot=args.n_boot, noise_sd=args.noise_sd, seed=args.seed)

        # --- Merge into one summary per week ---
        summary = alpha_weekly.merge(
            flip_df[["Week", "Runner-up", "Gap (PE1-PE2)", "Flip Margin ε (gap/2)"]],
            on="Week",
            how="left",
        ).merge(
            boot_df[["Week", "Bootstrap Winner Stability", "Bootstrap n", "Noise sd (percentage points)",
                     "Proxy w (Fan weight)", "Proxy b (intercept)"]],
            on="Week",
            how="left",
        )

        summary = summary.sort_values("Week").reset_index(drop=True)

        # --- Save CSVs ---
        summary_out = os.path.join(folder, f"season_{season_xx}_stability_summary.csv")
        alpha_detail_out = os.path.join(folder, f"season_{season_xx}_alpha_robustness_detail.csv")
        summary.to_csv(summary_out, index=False, encoding="utf-8-sig")
        alpha_detail.to_csv(alpha_detail_out, index=False, encoding="utf-8-sig")

        # --- Plots ---
        # 1) α-robustness radius vs week
        plot_alpha_radius = os.path.join(folder, f"season_{season_xx}_plot_alpha_radius.png")
        plot_series(
            x=summary["Week"],
            y=summary["Alpha Robustness Radius |PE-T|"],
            title=f"Season {season_num} α-Robustness Radius vs Week (T={args.threshold})",
            xlabel="Week",
            ylabel="|Winner PE - T| (percentage points)",
            out_path=plot_alpha_radius,
        )

        # 2) Flip Margin vs week
        plot_flip = os.path.join(folder, f"season_{season_xx}_plot_flip_margin.png")
        plot_series(
            x=summary["Week"],
            y=summary["Flip Margin ε (gap/2)"],
            title=f"Season {season_num} Flip Margin vs Week",
            xlabel="Week",
            ylabel="Flip Margin ε (percentage points)",
            out_path=plot_flip,
        )

        # 3) Bootstrap winner stability vs week
        plot_boot = os.path.join(folder, f"season_{season_xx}_plot_bootstrap_stability.png")
        plot_series(
            x=summary["Week"],
            y=summary["Bootstrap Winner Stability"],
            title=f"Season {season_num} Bootstrap Winner Stability vs Week (n={args.n_boot}, sd={args.noise_sd})",
            xlabel="Week",
            ylabel="P(bootstrap winner == original winner)",
            out_path=plot_boot,
        )

        print(f"[OK] Season {season_num}")
        print(f"  - {os.path.basename(summary_out)}")
        print(f"  - {os.path.basename(alpha_detail_out)}")
        print(f"  - {os.path.basename(plot_alpha_radius)}")
        print(f"  - {os.path.basename(plot_flip)}")
        print(f"  - {os.path.basename(plot_boot)}")


if __name__ == "__main__":
    main()
