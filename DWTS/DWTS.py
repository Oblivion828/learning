# ============================================================
# DWTS 数据清洗 + 可视化 + 长表生成（完整可运行）
# 适用：2026_MCM_Problem_C_Data.csv（DWTS 裁判打分宽表）
# ============================================================

import os
import re
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

# ==============================
# ✅【必须替换：本地路径提示】
# ==============================
# 【原始数据路径】把下面改成你电脑里的 CSV 路径，例如 r"D:\MCM\2026_MCM_Problem_C_Data.csv"
RAW_DATA_PATH = r"D:\Downloads\2026_MCM_Problem_C_Data.csv"

# 【输出文件夹】把下面改成你想保存处理结果的文件夹，例如 r"D:\MCM\outputs"
OUTPUT_DIR = r"D:\Downloads\DWTS_outputs"
os.makedirs(OUTPUT_DIR, exist_ok=True)

# ==============================
# ✅【输出文件路径（可改名）】
# ==============================
OUT_WIDE_CSV = os.path.join(OUTPUT_DIR, "DWTS_scores_wide_clean.csv")
OUT_LONG_CSV = os.path.join(OUTPUT_DIR, "DWTS_scores_long_weekly_clean.csv")

# 图片输出路径
FIG1_PATH = os.path.join(OUTPUT_DIR, "01_missing_heatmap_before.png")
FIG2_PATH = os.path.join(OUTPUT_DIR, "02_score_distribution_before_after.png")
FIG3_PATH = os.path.join(OUTPUT_DIR, "03_outlier_boxplot_after.png")

# ==============================
# 1) 读取原始数据
# ==============================
df_raw = pd.read_csv(RAW_DATA_PATH)
print("✅ 原始数据维度：", df_raw.shape)
print(df_raw.head(3))

# ==============================
# 2) 字段规范化：重命名特殊字符列（/）
# ==============================
df = df_raw.copy()
if "celebrity_homecountry/region" in df.columns:
    df.rename(columns={"celebrity_homecountry/region": "celebrity_homecountry_region"}, inplace=True)

# ==============================
# 3) 提取所有裁判打分字段 weekX_judgeY_score
# ==============================
score_cols = [c for c in df.columns if re.match(r"week\d+_judge\d+_score", c)]
weeks = sorted({int(re.findall(r"week(\d+)_", c)[0]) for c in score_cols})
judges = sorted({int(re.findall(r"_judge(\d+)_", c)[0]) for c in score_cols})

print(f"✅ 检测到周数范围：{weeks[0]}~{weeks[-1]}，裁判编号：{judges}，打分字段数：{len(score_cols)}")

# ==============================
# 4) 可视化（清洗前）：缺失热力图
# ==============================
# 只画打分字段是否缺失（缺失=1）
miss_matrix = df[score_cols].isna().astype(int)

plt.figure(figsize=(14, 6))
plt.imshow(miss_matrix, aspect="auto")
plt.title("Missing Heatmap BEFORE Cleaning (1=missing)")
plt.xlabel("Score Columns")
plt.ylabel("Rows (couples)")
plt.tight_layout()
plt.savefig(FIG1_PATH, dpi=300)
plt.close()

# ==============================
# 5) 数据清洗：把 0 分当作无效周编码 → NaN
# ==============================
zero_count_before = (df[score_cols] == 0).sum().sum()
print("⚠️ 清洗前 0 值数量：", int(zero_count_before))

df[score_cols] = df[score_cols].replace(0, np.nan)

zero_count_after = (df[score_cols] == 0).sum().sum()
print("✅ 清洗后 0 值数量：", int(zero_count_after))

# ==============================
# 6) 缺失值处理：非打分字段
# ==============================
# 分类型缺失 → Unknown（保留样本）
cat_cols = ["celebrity_industry", "celebrity_homestate", "celebrity_homecountry_region"]
for col in cat_cols:
    if col in df.columns:
        df[col] = df[col].fillna("Unknown")

# 年龄缺失 → 中位数填充（避免删样本）
if "celebrity_age_during_season" in df.columns:
    df["celebrity_age_during_season"] = df["celebrity_age_during_season"].fillna(
        df["celebrity_age_during_season"].median()
    )

# ==============================
# 7) 保存清洗后的宽表
# ==============================
df.to_csv(OUT_WIDE_CSV, index=False, encoding="utf-8-sig")
print("✅ 已保存清洗后的宽表：", OUT_WIDE_CSV)

# ==============================
# 8) 宽表 → 长表（season-week-couple）
# ==============================
def parse_elim_week(results):
    """解析 'Eliminated Week X' -> X；否则 None"""
    if pd.isna(results):
        return None
    m = re.search(r"Eliminated Week\s+(\d+)", str(results))
    return int(m.group(1)) if m else None

df["elim_week"] = df["results"].apply(parse_elim_week)

long_rows = []
for w in weeks:
    wcols = [c for c in score_cols if c.startswith(f"week{w}_")]

    tmp = df[[
        "season", "celebrity_name", "ballroom_partner",
        "celebrity_industry", "celebrity_homestate",
        "celebrity_homecountry_region", "celebrity_age_during_season",
        "placement", "results", "elim_week"
    ] + wcols].copy()

    tmp["week"] = w
    tmp["judge_total"] = tmp[wcols].sum(axis=1, skipna=True)
    tmp["num_judges"] = tmp[wcols].notna().sum(axis=1)
    tmp["judge_avg"] = tmp["judge_total"] / tmp["num_judges"].replace(0, np.nan)

    # alive: 该周至少有一个裁判分非缺失
    tmp["alive"] = tmp[wcols].notna().any(axis=1)

    # eliminated_this_week: 是否在该周被淘汰
    tmp["eliminated_this_week"] = tmp["elim_week"].fillna(-1).astype(int).eq(w)

    # 删除非参赛周（没有任何裁判分）
    tmp = tmp[tmp["alive"]].drop(columns=wcols)

    long_rows.append(tmp)

df_long = pd.concat(long_rows, ignore_index=True)
df_long = df_long.sort_values(["season", "week", "celebrity_name"]).reset_index(drop=True)

# 当周裁判分占比（跨赛季可比性更强）
df_long["judge_pct"] = df_long["judge_total"] / df_long.groupby(["season", "week"])["judge_total"].transform("sum")

# ==============================
# 9) 可视化：清洗前后分数分布对比（直方图）
# ==============================
raw_scores = df_raw[score_cols].values.flatten()
clean_scores = df[score_cols].values.flatten()

raw_scores = raw_scores[~np.isnan(raw_scores)]
clean_scores = clean_scores[~np.isnan(clean_scores)]

plt.figure(figsize=(10, 5))
plt.hist(raw_scores, bins=50, alpha=0.5, label="Before Cleaning")
plt.hist(clean_scores, bins=50, alpha=0.5, label="After Cleaning")
plt.title("Score Distribution BEFORE vs AFTER Cleaning")
plt.xlabel("Score")
plt.ylabel("Frequency")
plt.legend()
plt.tight_layout()
plt.savefig(FIG2_PATH, dpi=300)
plt.close()

# ==============================
# 10) 异常值检测：IQR（按 season-week 分组更合理）
# ==============================
def iqr_outlier_flags(x):
    q1, q3 = np.nanpercentile(x, [25, 75])
    iqr = q3 - q1
    lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    return (x < lower) | (x > upper)

df_long["outlier_flag"] = False
for (s, w), group in df_long.groupby(["season", "week"]):
    flags = iqr_outlier_flags(group["judge_total"].values)
    df_long.loc[group.index, "outlier_flag"] = flags

print("✅ IQR 检测 judge_total 异常数量：", int(df_long["outlier_flag"].sum()))

# 清洗后箱线图（用于论文展示异常值存在，但不一定删除）
plt.figure(figsize=(12, 5))
plt.boxplot(df_long["judge_total"].dropna().values, vert=False)
plt.title("Boxplot of Judge Total AFTER Cleaning")
plt.xlabel("Judge Total")
plt.tight_layout()
plt.savefig(FIG3_PATH, dpi=300)
plt.close()

# ==============================
# 11) 保存清洗后的长表
# ==============================
df_long.to_csv(OUT_LONG_CSV, index=False, encoding="utf-8-sig")
print("✅ 已保存清洗后的长表：", OUT_LONG_CSV)

# ==============================
# 12) 输出数据预览（前10行、后5行）
# ==============================
print("\n========== ✅ 清洗后长表前10行 ==========")
print(df_long.head(10))

print("\n========== ✅ 清洗后长表后5行 ==========")
print(df_long.tail(5))

# ==============================
# 13) 完整性验证：judge_pct 每个 (season, week) 应求和≈1
# ==============================
"""
check = df_long.groupby(["season", "week"])["judge_pct"].sum().reset_index()
max_dev = (check["judge_pct"] - 1).abs().max()
print("\n✅ 完整性校验：每个 (season, week) judge_pct 求和应≈1")
print("最大偏差：", max_dev)

print("\n✅ 所有输出文件：")
print("1) 清洗后宽表：", OUT_WIDE_CSV)
print("2) 清洗后长表：", OUT_LONG_CSV)
print("3) 缺失热力图(前)：", FIG1_PATH)
print("4) 分布对比图：", FIG2_PATH)
print("5) 箱线图(后)：", FIG3_PATH)
print("\n🎉 数据清洗与转换完成！")
"""