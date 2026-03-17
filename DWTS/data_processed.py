import os
import re
import numpy as np
import pandas as pd


# =========================
# 配置：输入文件名（放脚本同目录最省事）
# =========================
INPUT_CSV = "2026_MCM_Problem_C_Data.csv"
INPUT_XLSX = "2026_MCM_Problem_C_Data.xlsx"

# 输出文件名（会放在脚本同目录）
OUTPUT_LONG_CSV = "mcm_problem_c_long_all_seasons.csv"


def script_dir() -> str:
    """返回脚本所在目录（避免因工作目录不同导致找不到文件/输出到奇怪位置）。"""
    return os.path.dirname(os.path.abspath(__file__))


def load_raw_table() -> tuple[pd.DataFrame, str]:
    """优先读 CSV，其次 XLSX；都在脚本目录下找。"""
    base = script_dir()
    candidates = [
        os.path.join(base, INPUT_CSV),
        os.path.join(base, INPUT_XLSX),
    ]
    path = next((p for p in candidates if os.path.exists(p)), None)
    if path is None:
        raise FileNotFoundError(
            "找不到输入文件。请把下列任意一个文件放到脚本同目录：\n"
            f"- {INPUT_CSV}\n- {INPUT_XLSX}\n"
            f"脚本目录：{base}\n当前工作目录：{os.getcwd()}"
        )

    if path.lower().endswith(".csv"):
        df = pd.read_csv(path)
    else:
        df = pd.read_excel(path)

    return df, path


def parse_elim_week(results_str: str) -> int | None:
    """
    从 results 字段解析淘汰周（1-based）。
    'Eliminated Week 7' -> 7
    其它名次/获胜 -> None（视为打到最后）
    """
    if not isinstance(results_str, str):
        return None
    m = re.search(r"Eliminated\s+Week\s+(\d+)", results_str, flags=re.IGNORECASE)
    if m:
        return int(m.group(1))
    return None


def find_score_columns(df: pd.DataFrame) -> tuple[list[str], int]:
    """找出所有 weekX_judgeY_score 列并返回（列名列表, 最大周数）。"""
    pat = re.compile(r"^week(\d+)_judge(\d+)_score$", flags=re.IGNORECASE)
    score_cols = [c for c in df.columns if pat.match(c)]
    if not score_cols:
        raise ValueError("没有找到形如 'week1_judge1_score' 的评分列。请检查表头。")
    weeks = sorted({int(pat.match(c).group(1)) for c in score_cols})
    return score_cols, max(weeks)


def build_long_for_one_season(
    df_season: pd.DataFrame, score_cols: list[str], max_week: int
) -> pd.DataFrame:
    """
    将某一季（df_season：每行=选手）展开成长表（每行=选手-周）。
    分数 = 该周所有评委的“平均分”（忽略 NaN）。
    """
    df_season = df_season.copy().reset_index(drop=True)
    df_season["contestant_in_season"], _ = pd.factorize(df_season["celebrity_name"])

    rows = []

    for _, r in df_season.iterrows():
        season = int(r["season"])
        name = r["celebrity_name"]
        cid = int(r["contestant_in_season"])

        results = r.get("results", None)
        withdrew = isinstance(results, str) and results.strip().lower() == "withdrew"

        elim_week = parse_elim_week(results)  # 1-based or None

        week_scores = {}
        last_week_with_score = None

        for w in range(1, max_week + 1):
            week_judge_cols = [
                c for c in score_cols if c.lower().startswith(f"week{w}_")
            ]

            # 转成 float，非法值变 NaN
            vals = pd.to_numeric(
                r[week_judge_cols], errors="coerce"
            ).to_numpy(dtype=float)

            # 如果该周所有评委都缺失，跳过
            if np.all(np.isnan(vals)):
                continue

            # ✅ 用“平均分”而不是“总分”
            mean_score = float(np.nanmean(vals))

            week_scores[w] = mean_score
            last_week_with_score = w

        if last_week_with_score is None:
            continue

        # Withdrew：若没写 Eliminated Week，则用最后有分数的周
        if withdrew and elim_week is None:
            elim_week = last_week_with_score

        for w in sorted(week_scores.keys()):
            score = week_scores[w]
            elim = 1 if (elim_week is not None and w == elim_week) else 0

            rows.append(
                {
                    "season": season,
                    "celebrity_name": name,
                    "contestant_in_season": cid,
                    "week": w - 1,          # 0-based
                    "score": score,         # ← 已是平均分
                    "elim": elim,
                    "results": results,
                    "withdrew": withdrew,
                }
            )

            if elim == 1:
                break

    return pd.DataFrame(rows)



def main():
    df_raw, path = load_raw_table()
    print(f"已读取原始数据：{path}")
    print("原始数据 shape:", df_raw.shape)

    # 基本字段检查
    for c in ["season", "celebrity_name"]:
        if c not in df_raw.columns:
            raise ValueError(f"原表缺少必需列：{c}")

    # 找评分列（全表通用）
    score_cols, max_week = find_score_columns(df_raw)
    print(f"检测到评分列数量: {len(score_cols)}，最大周数: {max_week}")

    # 按 season 分组处理
    seasons = sorted(df_raw["season"].dropna().unique().astype(int).tolist())
    print("检测到 seasons:", seasons)

    long_parts = []
    for s in seasons:
        df_s = df_raw[df_raw["season"] == s]
        df_long_s = build_long_for_one_season(df_s, score_cols, max_week)
        df_long_s["season"] = s
        long_parts.append(df_long_s)
        print(f"season {s}: 宽表行数={len(df_s)} -> 长表行数={len(df_long_s)}")

    df_long_all = pd.concat(long_parts, ignore_index=True)

    # 构造全局唯一 contestant id（season + contestant_in_season）
    # 这样跨 season 不会把不同季的同名/同编号混在一起
    df_long_all["contestant_global"] = (
        df_long_all["season"].astype(str) + "_" + df_long_all["contestant_in_season"].astype(str)
    )
    df_long_all["contestant_global_id"], global_map = pd.factorize(df_long_all["contestant_global"])

    # 统一列顺序（方便直接读）
    ordered_cols = [
        "season",
        "contestant_global_id",
        "contestant_in_season",
        "celebrity_name",
        "week",
        "score",
        "elim",
        "withdrew",
        "results",
    ]
    df_long_all = df_long_all[ordered_cols].sort_values(
        ["season", "contestant_in_season", "week"]
    ).reset_index(drop=True)

    # 输出到脚本目录
    out_path = os.path.join(script_dir(), OUTPUT_LONG_CSV)
    df_long_all.to_csv(out_path, index=False, encoding="utf-8-sig")
    print("\n✅ 已生成可直接读取的长表：")
    print(out_path)
    print("长表 shape:", df_long_all.shape)

    # 额外：输出全局ID映射表（可选）
    map_path = os.path.join(script_dir(), "contestant_global_id_map.csv")
    pd.DataFrame(
        {
            "contestant_global_id": np.arange(len(global_map)),
            "contestant_global_key": global_map,
        }
    ).to_csv(map_path, index=False, encoding="utf-8-sig")
    print("✅ 已生成全局ID映射表：")
    print(map_path)

    # 小预览
    print("\n长表预览：")
    print(df_long_all.head(10))


if __name__ == "__main__":
    main()
