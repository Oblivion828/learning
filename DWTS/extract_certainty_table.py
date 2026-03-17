# -*- coding: utf-8 -*-
"""
Extract a unified table for each season/week/contestant by merging:
1) season_XX_week_point_estimate_percent.csv   (Judge Score (%) etc.)
2) season_XX_posterior_vote_summary*.xlsx      (Posterior Mean)
3) 2026_MCM_Problem_C_Data.csv                 (celebrity info + placement)

Outputs:
- extracted_all_seasons.csv
- extracted_season_XX.csv  (one per season found)

Assumption:
Contestant ids (0..n-1) map 1-to-1 to the season's contestants in the master table,
in the same row order as they appear in 2026_MCM_Problem_C_Data.csv for that season.
"""

import os
import re
import pandas as pd


MASTER_FILE = "2026_MCM_Problem_C_Data.csv"

# file patterns
PERCENT_PATTERN = re.compile(r"^season_(\d{2})_week_point_estimate_percent\.csv$", re.IGNORECASE)
POST_PATTERN = re.compile(r"^season_(\d{2})_posterior_vote_summary.*\.xlsx$", re.IGNORECASE)


def find_files_in_folder(folder: str):
    """Return dict: season_xx -> {'percent': path, 'posterior': path} for seasons found."""
    season_map = {}

    for fn in os.listdir(folder):
        m1 = PERCENT_PATTERN.match(fn)
        if m1:
            sxx = m1.group(1)
            season_map.setdefault(sxx, {})["percent"] = os.path.join(folder, fn)
            continue

        m2 = POST_PATTERN.match(fn)
        if m2:
            sxx = m2.group(1)
            # if multiple posterior files exist, keep the first one found; you can modify if needed
            season_map.setdefault(sxx, {}).setdefault("posterior", os.path.join(folder, fn))

    return season_map


def build_contestant_mapping(master_df: pd.DataFrame, season_num: int) -> pd.DataFrame:
    """
    Build mapping: contestant_id -> celebrity info from master table.
    Contestant ids assigned by the row order in master_df filtered by season.
    """
    s = master_df[master_df["season"] == season_num].copy()

    if s.empty:
        raise ValueError(f"No rows found in {MASTER_FILE} for season={season_num}")

    # Keep the original row order as it appears in the file
    s = s.reset_index(drop=True)
    s["contestant_id"] = s.index.astype(int)

    keep_cols = [
        "contestant_id",
        "celebrity_name",
        "celebrity_age_during_season",
        "ballroom_partner",
        "celebrity_industry",
        "placement",
    ]
    return s[keep_cols]


def read_percent_csv(path: str) -> pd.DataFrame:
    df = pd.read_csv(path)
    required = ["Season", "Week", "Contestant", "Judge Score (%)"]
    miss = [c for c in required if c not in df.columns]
    if miss:
        raise ValueError(f"Missing columns {miss} in {os.path.basename(path)}")

    df = df.rename(columns={
        "Season": "season",
        "Week": "week",
        "Contestant": "contestant_id",
        "Judge Score (%)": "judge_score",
    })

    df["season"] = pd.to_numeric(df["season"], errors="coerce").astype("Int64")
    df["week"] = pd.to_numeric(df["week"], errors="coerce").astype("Int64")
    df["contestant_id"] = pd.to_numeric(df["contestant_id"], errors="coerce").astype("Int64")
    df["judge_score"] = pd.to_numeric(df["judge_score"], errors="coerce")

    df = df.dropna(subset=["season", "week", "contestant_id"])
    df["season"] = df["season"].astype(int)
    df["week"] = df["week"].astype(int)
    df["contestant_id"] = df["contestant_id"].astype(int)

    return df[["season", "week", "contestant_id", "judge_score"]]


def read_posterior_xlsx(path: str, season_num: int) -> pd.DataFrame:
    """
    Expected columns (based on your provided file):
    Round, Contestant, Posterior Mean, CI Lower (2.5%), CI Upper (97.5%)
    """
    df = pd.read_excel(path, sheet_name=0)

    # flexible column detection
    # Round->week, Contestant->contestant_id, Posterior Mean->audience_vote
    col_round = None
    col_cont = None
    col_pm = None

    for c in df.columns:
        c_low = str(c).strip().lower()
        if c_low in ["round", "week"]:
            col_round = c
        if c_low == "contestant":
            col_cont = c
        if "posterior mean" in c_low:
            col_pm = c

    if col_round is None or col_cont is None or col_pm is None:
        raise ValueError(
            f"Posterior file {os.path.basename(path)} missing needed columns. "
            f"Found columns: {list(df.columns)}"
        )

    out = df[[col_round, col_cont, col_pm]].copy()
    out = out.rename(columns={
        col_round: "week",
        col_cont: "contestant_id",
        col_pm: "audience_vote",
    })

    out["season"] = season_num
    out["week"] = pd.to_numeric(out["week"], errors="coerce").astype("Int64")
    out["contestant_id"] = pd.to_numeric(out["contestant_id"], errors="coerce").astype("Int64")
    out["audience_vote"] = pd.to_numeric(out["audience_vote"], errors="coerce")

    out = out.dropna(subset=["week", "contestant_id"])
    out["week"] = out["week"].astype(int)
    out["contestant_id"] = out["contestant_id"].astype(int)

    # Helpful extra: convert to percent scale
    out["audience_vote_percent"] = out["audience_vote"] * 100.0

    return out[["season", "week", "contestant_id", "audience_vote", "audience_vote_percent"]]


def main():
    folder = os.path.dirname(os.path.abspath(__file__))

    # load master
    master_path = os.path.join(folder, MASTER_FILE)
    if not os.path.exists(master_path):
        raise FileNotFoundError(f"Cannot find master file in folder: {master_path}")

    master = pd.read_csv(master_path)

    # scan season files
    season_files = find_files_in_folder(folder)
    if not season_files:
        raise RuntimeError("No season_XX_week_point_estimate_percent.csv or posterior files found in this folder.")

    all_rows = []

    for sxx, paths in sorted(season_files.items()):
        if "percent" not in paths or "posterior" not in paths:
            # skip incomplete seasons
            print(f"[SKIP] Season {sxx}: missing percent or posterior file.")
            continue

        season_num = int(sxx)

        percent_df = read_percent_csv(paths["percent"])
        post_df = read_posterior_xlsx(paths["posterior"], season_num=season_num)

        # contestant mapping from master
        mapping = build_contestant_mapping(master, season_num)

        # merge: (season, week, contestant_id)
        merged = percent_df.merge(post_df, on=["season", "week", "contestant_id"], how="inner")
        merged = merged.merge(mapping, on="contestant_id", how="left")

        # final columns requested (+ keys)
        final = merged[[
            "season", "week", "contestant_id", "celebrity_name",
            "celebrity_age_during_season",
            "ballroom_partner",
            "celebrity_industry",
            "judge_score",
            "audience_vote",            # Posterior Mean (0-1)
            "audience_vote_percent",    # Posterior Mean (%)
            "placement",
        ]].copy()

        # save per-season
        out_season = os.path.join(folder, f"extracted_season_{sxx}.csv")
        final.to_csv(out_season, index=False, encoding="utf-8-sig")
        print(f"[OK] Wrote {os.path.basename(out_season)}  (rows={len(final)})")

        all_rows.append(final)

    if not all_rows:
        raise RuntimeError("No complete seasons processed. Please check file names/presence.")

    all_df = pd.concat(all_rows, ignore_index=True)
    out_all = os.path.join(folder, "extracted_all_seasons.csv")
    all_df.to_csv(out_all, index=False, encoding="utf-8-sig")
    print(f"[OK] Wrote {os.path.basename(out_all)}  (rows={len(all_df)})")


if __name__ == "__main__":
    main()
