"""Export the voiceover timeline for the six-second cinema bookends."""
import json

from write_pulse_captions import chapters, duration, out, root, stamp


bookend = 6
prefix = "MOSFET_硅上心跳_片头片尾版"


def export():
    cues = json.loads((root / "src/pulse-cues.json").read_text(encoding="utf-8"))
    body_end = duration + bookend
    first_voice = stamp(bookend + cues[0][0])
    last_voice = stamp(bookend + cues[-1][1])
    script = [
        "# 《硅上心跳》配音时间轴", "",
        f"片长 {stamp(body_end+bookend)}，30 帧/秒。交付视频为无声版。全文共 {len(cues)} 句，每行给出该句字幕的起止时间。",
        "",
        f"片头 00:00.00–{stamp(bookend)} 留白。{first_voice} 读第一句，{last_voice} 结束最后一句。片尾 {stamp(body_end)}–{stamp(body_end+bookend)} 留白。",
        "",
        "已有上一版对齐后的整条配音时，把音轨整体向后移 6 秒即可。重新录音时，MOSFET 可以读作“莫斯管”，A、N、P 读英文字母。",
        "",
    ]
    subtitles = []
    last_chapter = None
    for n, (start, end, line) in enumerate(cues, 1):
        chapter = next(item for item in reversed(chapters) if item[0] <= start)
        if chapter != last_chapter:
            script.extend([f"## {stamp(chapter[0]+bookend)}　{chapter[1]}", ""])
            last_chapter = chapter
        a, b = start + bookend, end + bookend
        subtitles.extend([str(n), f"{stamp(a,True)} --> {stamp(b,True)}", line, ""])
        script.extend([f"{stamp(a)}–{stamp(b)}　{line}", ""])
    script.extend([
        "## 知识参考与画面说明", "",
        "- 栅压改变近表面载流子分布。影片以平面增强型器件演示反型沟道，再用互补晶体管演示输出电容的充放电。[MIT 6.004 课程讲义](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c3/c3s1/)",
        "- 对三级近似相同的反相器，一次翻转绕行两圈经历六次单级传播延迟。佐治亚理工学院的教学实例采用五级环，第六级负责驱动测量端。[晶圆环振测试讲义](https://sums.gatech.edu/articles/TestRing)",
        "- 片头、片尾的芯片图为 AI 生成的材质示意。方波经过慢放，用于观察各级的翻转顺序。",
    ])
    out.mkdir(exist_ok=True)
    for suffix, lines, encoding in [
        ("字幕.srt", subtitles, "utf-8-sig"),
        ("配音时间轴.md", script, "utf-8"),
    ]:
        with (out / f"{prefix}_{suffix}").open("w", encoding=encoding, newline="\r\n") as file:
            file.write("\n".join(lines) + "\n")


if __name__ == "__main__":
    export()
