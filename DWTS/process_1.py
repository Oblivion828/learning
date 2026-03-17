# -*- coding: utf-8 -*-
"""
Build season_XX_week_point_estimate_percent.csv for each season.

Inputs (same folder as this script):
- season_XX_cleaned.xlsx  (Sheets: Features, Judges, Alive)
- season_XX_posterior_vote_summary_*.xlsx  (latest one is used)

Output:
- season_XX_week_point_estimate_percent.csv

Columns required:
Season, Week, Contestant, Fan Vote (%), Judge Score (%), Point Estimate (%)
"""

import os
import re
import pandas as pd


def extract_season(filename: str):
    """Extract season number from 'season_XX_...' -> 'XX'"""
    m = re.search(r"season_(\d{2})", filename, flags=re.IGNORECASE)
    return m.group(1) if m else None


def latest_posterior_file(folder: str, season_xx: str):
    """Pick the latest modified posterior file for that season."""
    candidates = []
    prefix = f"season_{season_xx}_posterior_vote_summary"
    for fn in os.listdir(folder):
        if fn.startswith(prefix) and fn.lower().endswith(".xlsx"):
            path = os.path.join(folder, fn)
            candidates.append((path, os.path.getmtime(path)))
    if not candidates:
        return None
    candidates.sort(key=lambda x: x[1], reverse=True)
    return candidates[0][0]


def melt_wide_round_c(df_wide: pd.DataFrame, round_col="round", value_name="value") -> pd.DataFrame:
    """
    Convert wide table:
      round, c0, c1, ...
    to long table:
      round, contestant_id, value
    """
    df = df_wide.copy()
    df.columns = [str(c).strip().lower() for c in df.columns]

    if round_col not in df.columns:
        raise ValueError(f"Expected column '{round_col}' in sheet, got {list(df.columns)}")

    c_cols = [c for c in df.columns if re.fullmatch(r"c\d+", c)]
    if not c_cols:
        raise ValueError(f"No columns like c0,c1,... found. Got {list(df.columns)}")

    out = df.melt(
        id_vars=[round_col],
        value_vars=c_cols,
        var_name="contestant_id",
        value_name=value_name,
    )
    out["contestant_id"] = out["contestant_id"].str.replace("c", "", regex=False)
    out["contestant_id"] = pd.to_numeric(out["contestant_id"], errors="coerce").astype("Int64")
    out[round_col] = pd.to_numeric(out[round_col], errors="coerce").astype("Int64")
    out = out.dropna(subset=[round_col, "contestant_id"])
    out["contestant_id"] = out["contestant_id"].astype(int)
    out[round_col] = out[round_col].astype(int)
    return out


def choose_fan_vote_column(features: pd.DataFrame):
    """
    Prefer columns that look like fan vote.
    Fallback to 'feature_1' (common in your season_03_cleaned.xlsx).
    """
    cols = [c for c in features.columns]
    lower = {c: c.lower().strip() for c in cols}

    # 1) exact match candidates
    preferred = []
    for c in cols:
        lc = lower[c]
        if "fan" in lc and "vote" in lc:
            preferred.append(c)
        elif "vote" in lc:
            preferred.append(c)

    if preferred:
        return preferred[0]

    # 2) common fallback
    for c in cols:
        if lower[c] == "feature_1":
            return c

    raise ValueError(f"Cannot find fan vote column in Features. Columns: {cols}")


def build_one_season(folder: str, season_xx: str):
    cleaned_path = os.path.join(folder, f"season_{season_xx}_cleaned.xlsx")
    posterior_path = latest_posterior_file(folder, season_xx)

    if not os.path.exists(cleaned_path):
        raise FileNotFoundError(cleaned_path)
    if posterior_path is None or (not os.path.exists(posterior_path)):
        raise FileNotFoundError(f"No posterior file found for season {season_xx}")

    # --- read cleaned ---
    features = pd.read_excel(cleaned_path, sheet_name="Features")
    judges = pd.read_excel(cleaned_path, sheet_name="Judges")
    alive = pd.read_excel(cleaned_path, sheet_name="Alive")

    # --- read posterior ---
    post = pd.read_excel(posterior_path)

    # standardize posterior columns
    required_cols = ["Round", "Contestant", "Posterior Mean"]
    for c in required_cols:
        if c not in post.columns:
            raise ValueError(f"Posterior file missing '{c}'. Got columns: {list(post.columns)}")

    post = post.rename(columns={
        "Round": "Week",
        "Contestant": "contestant_id",
        "Posterior Mean": "Point Estimate (%)"
    }).copy()

    post["Week"] = pd.to_numeric(post["Week"], errors="coerce").astype("Int64")
    post["contestant_id"] = pd.to_numeric(post["contestant_id"], errors="coerce").astype("Int64")
    post["Point Estimate (%)"] = pd.to_numeric(post["Point Estimate (%)"], errors="coerce")

    post = post.dropna(subset=["Week", "contestant_id", "Point Estimate (%)"])
    post["Week"] = post["Week"].astype(int)
    post["contestant_id"] = post["contestant_id"].astype(int)
    post["Point Estimate (%)"] = post["Point Estimate (%)"] * 100.0

    # --- Features -> fan vote, contestant label ---
    features = features.copy()
    features.columns = [str(c).strip() for c in features.columns]
    if "contestant_id" not in [c.lower() for c in features.columns]:
        # try tolerant match
        # if original has Contestant column, map it
        pass

    # normalize feature columns for matching
    features_lc = {c: c.lower().strip() for c in features.columns}
    # find contestant_id column name
    cid_col = None
    for c in features.columns:
        if features_lc[c] == "contestant_id":
            cid_col = c
            break
    if cid_col is None:
        raise ValueError(f"Features sheet must contain contestant_id. Got columns: {list(features.columns)}")

    features[cid_col] = pd.to_numeric(features[cid_col], errors="coerce").astype("Int64")
    features = features.dropna(subset=[cid_col])
    features[cid_col] = features[cid_col].astype(int)

    fan_col = choose_fan_vote_column(features)
    features[fan_col] = pd.to_numeric(features[fan_col], errors="coerce")

    # try to find a contestant name column (optional)
    name_col = None
    for c in features.columns:
        lc = features_lc[c]
        if lc in ("name", "contestant", "contestant_name", "player", "player_name"):
            name_col = c
            break

    # build fan vote table (per contestant)
    fan_tbl = features[[cid_col, fan_col]].rename(columns={
        cid_col: "contestant_id",
        fan_col: "Fan Vote (%)"
    }).copy()
    fan_tbl["Fan Vote (%)"] = fan_tbl["Fan Vote (%)"] * 100.0

    # contestant label table
    if name_col is not None:
        label_tbl = features[[cid_col, name_col]].rename(columns={cid_col: "contestant_id", name_col: "Contestant"}).copy()
    else:
        label_tbl = features[[cid_col]].rename(columns={cid_col: "contestant_id"}).copy()
        label_tbl["Contestant"] = label_tbl["contestant_id"]  # fallback: use id

    # --- Judges -> judge score percent by week ---
    judges_long = melt_wide_round_c(judges, round_col="round", value_name="judge_raw").rename(columns={"round": "Week"})
    judges_long["judge_raw"] = pd.to_numeric(judges_long["judge_raw"], errors="coerce")

    # sum per week for percent (avoid division by 0)
    week_sum = judges_long.groupby("Week", as_index=False)["judge_raw"].sum().rename(columns={"judge_raw": "week_total"})
    judges_long = judges_long.merge(week_sum, on="Week", how="left")
    judges_long["Judge Score (%)"] = (judges_long["judge_raw"] / judges_long["week_total"]) * 100.0

    # --- Alive -> if eliminated then blank out judge score (optional but usually desired) ---
    alive_long = melt_wide_round_c(alive, round_col="round", value_name="alive").rename(columns={"round": "Week"})
    alive_long["alive"] = pd.to_numeric(alive_long["alive"], errors="coerce")

    # --- Merge everything ---
    out = post.merge(judges_long[["Week", "contestant_id", "Judge Score (%)"]], on=["Week", "contestant_id"], how="left")
    out = out.merge(alive_long[["Week", "contestant_id", "alive"]], on=["Week", "contestant_id"], how="left")
    out = out.merge(fan_tbl, on="contestant_id", how="left")
    out = out.merge(label_tbl, on="contestant_id", how="left")

    # if not alive, you can set judge score to NaN (comment out if you don't want this)
    out.loc[out["alive"].fillna(1) == 0, "Judge Score (%)"] = pd.NA

    # Season number like "03" -> 3
    out["Season"] = int(season_xx)

    # Keep only required columns (and ensure order)
    out = out[["Season", "Week", "Contestant", "Fan Vote (%)", "Judge Score (%)", "Point Estimate (%)"]]
    out = out.sort_values(["Week", "Contestant"]).reset_index(drop=True)

    # save
    out_path = os.path.join(folder, f"season_{season_xx}_week_point_estimate_percent.csv")
    out.to_csv(out_path, index=False, encoding="utf-8-sig")
    return out_path


def main():
    folder = os.path.dirname(os.path.abspath(__file__))

    # detect seasons from cleaned files (no glob, only os.listdir)
    seasons = set()
    for fn in os.listdir(folder):
        if fn.lower().endswith("_cleaned.xlsx") and fn.lower().startswith("season_"):
            s = extract_season(fn)
            if s:
                seasons.add(s)

    if not seasons:
        raise RuntimeError("No season_XX_cleaned.xlsx found in current folder.")

    for s in sorted(seasons):
        out_path = build_one_season(folder, s)
        print(f"[OK] season {int(s)} -> {os.path.basename(out_path)}")


if __name__ == "__main__":
    main()
