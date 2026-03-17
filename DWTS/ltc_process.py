import os
import re
import numpy as np
import pandas as pd

# =====================================================
# 0. 路径设置（只需改这里）
# =====================================================

import os

# 当前脚本所在目录
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# 数据文件路径（与代码同目录）
DATA_PATH_XLSX = os.path.join(BASE_DIR, "data.xlsx")
DATA_PATH_CSV  = os.path.join(BASE_DIR, "2026_MCM_Problem_C_Data.csv")

# =====================================================
# 1. 读取原始数据
# =====================================================

df = pd.read_csv(DATA_PATH_CSV)

# 所有赛季
seasons = sorted(df["season"].dropna().unique().astype(int))

# =====================================================
# 2. 识别 week-judge 列
# =====================================================

week_score_cols = [c for c in df.columns if c.startswith("week")]
week_ids = sorted(
    {int(re.match(r"week(\d+)_", c).group(1)) for c in week_score_cols}
)

def get_week_judge_cols(w):
    return [
        c for c in df.columns
        if c.startswith(f"week{w}_judge") and c.endswith("_score")
    ]

# =====================================================
# 3. 构建单赛季 Excel（仿第一季格式）
# =====================================================

def build_season_excel(season, feature_mode="minimal"):
    """
    feature_mode:
      - 'minimal': 仅使用 age_norm → feature_1（最稳，与你第一季一致）
      - 'rich'   : age_norm + industry one-hot（信息更多）
    """

    sdf = df[df["season"] == season].copy()
    if sdf.empty:
        return None

    # ---- 固定选手顺序（保证稳定）----
    sdf = sdf.sort_values(["placement", "celebrity_name"]).reset_index(drop=True)
    N = sdf.shape[0]
    contestant_ids = list(range(N))
    ccols = [f"c{i}" for i in contestant_ids]

    # ---- Judges：计算每周总分 ----
    week_totals = []
    for w in week_ids:
        cols = get_week_judge_cols(w)
        total = sdf[cols].sum(axis=1, skipna=True)
        week_totals.append(total.to_numpy(dtype=float))

    week_totals = np.vstack(week_totals).T   # N × W
    week_totals = week_totals.T              # W × N

    # ---- 判定该赛季真实周数 T ----
    week_exists = [np.any(week_totals[t] > 0) for t in range(week_totals.shape[0])]
    if not any(week_exists):
        return None
    T = max(i for i, ok in enumerate(week_exists) if ok) + 1

    judges_mat = week_totals[:T, :]           # T × N

    # ---- Alive（round-start / in-round）----
    alive_mat = (judges_mat > 0).astype(int)

    # ---- Features ----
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

    # ---- Judges / Alive DataFrame ----
    judges_df = pd.DataFrame(judges_mat, columns=ccols)
    judges_df.insert(0, "round", np.arange(1, T + 1))

    alive_df = pd.DataFrame(alive_mat, columns=ccols)
    alive_df.insert(0, "round", np.arange(1, T + 1))

    # ---- 输出 Excel（与 CSV 同目录）----
    out_path = os.path.join(BASE_DIR, f"season_{season:02d}.xlsx")
    with pd.ExcelWriter(out_path, engine="openpyxl") as writer:
        feat_df.to_excel(writer, sheet_name="Features", index=False)
        judges_df.to_excel(writer, sheet_name="Judges", index=False)
        alive_df.to_excel(writer, sheet_name="Alive", index=False)

    # ---- 选手映射（用于论文解释）----
    mapping = pd.DataFrame({
        "season": season,
        "contestant_id": contestant_ids,
        "column": ccols,
        "celebrity_name": sdf["celebrity_name"].values,
        "placement": sdf["placement"].values,
        "results": sdf["results"].values
    })

    return out_path, mapping

# =====================================================
# 4. 批量生成所有赛季
# =====================================================

all_maps = []

for s in seasons:
    res = build_season_excel(s, feature_mode="minimal")  # 可改为 "rich"
    if res is None:
        continue
    out_path, mapping = res
    print(f"✔ Season {s} exported to {out_path}")
    all_maps.append(mapping)

# ---- 输出总映射表（同目录）----
if all_maps:
    map_df = pd.concat(all_maps, ignore_index=True)
    map_path = os.path.join(BASE_DIR, "contestant_mapping_all_seasons.csv")
    map_df.to_csv(map_path, index=False)
    print(f"✔ Contestant mapping saved to {map_path}")

print("✅ All seasons processed.")
