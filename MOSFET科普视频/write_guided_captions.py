"""Export both voiceover files from the same scene-local cues as the video."""
import codecs
import json
import re
from pathlib import Path

from write_pulse_captions import out, root, stamp

bookend = 6
prefix = "MOSFET_硅上心跳_因果叙事版"


def exact_time(seconds):
    """Retain milliseconds in the script if a cue falls between hundredths."""
    formatted = stamp(seconds)
    return formatted if round(seconds * 1000) % 10 == 0 else stamp(seconds, True)[3:].replace(",", ".")


def write_lines(target: Path, lines, encoding):
    with target.open("w", encoding=encoding, newline="\r\n") as file:
        file.write("\n".join(lines) + "\n")


def export():
    scenes = json.loads((root / "src/guided-plan.json").read_text(encoding="utf-8"))
    subtitles, script, expected, pace = [], [], [], []
    body_end = bookend
    for scene in scenes:
        duration = scene["duration"]
        assert duration > 0 and scene["cues"], scene["scene"]
        scene_start = body_end
        body_end += duration
        script.extend([f"## {exact_time(scene_start)}–{exact_time(body_end)}　{scene['title']}", ""])
        last = 0
        for start, end, line in scene["cues"]:
            assert last <= start < end <= duration, (scene["scene"], start, end, line)
            assert line.strip() == line and line.endswith(("。", "？", "！")) and "\n" not in line, line
            last = end
            a, b = scene_start + start, scene_start + end
            number = len(expected) + 1
            expected.append((number, a, b, line))
            subtitles.extend([str(number), f"{stamp(a, True)} --> {stamp(b, True)}", line, ""])
            script.extend([f"{exact_time(a)}–{exact_time(b)}　{line}", ""])
            spoken = line.replace("MOSFET", "莫斯管")
            units = sum(c.isalnum() for c in spoken)
            pace.append((units / (end - start), number, a, b, line))

    end_total = body_end + bookend
    first_voice, last_voice = expected[0][1], expected[-1][2]
    front = [
        "# 《硅上心跳》配音稿", "",
        f"因果叙事版全长 {exact_time(end_total)}，每秒 30 帧。全片共 {len(expected)} 句中文字幕，每句前的时间码已经包含片头。",
        "",
        f"片头 00:00.00–{exact_time(bookend)} 留白。第一句在 {exact_time(first_voice)} 开始，最后一句在 {exact_time(last_voice)} 结束。",
        f"片尾 {exact_time(body_end)}–{exact_time(end_total)} 留白。",
        "",
        "本版重新安排了中段的讲解与停顿。请按行录制，给观众留出顺着引线看图、先猜答案的时间。MOSFET 可读作“莫斯管”，N、P、A、B、C 读英文字母。", "",
    ]
    script += [
        "## 知识依据与画面说明", "",
        "- 剖面采用平面增强型 MOSFET，N 管演示中源极和衬底接地，漏极保持小正电压。载流子符号表现栅极下方的分布，电子箭头表示净漂移方向。[MIT 6.004 器件与 CMOS 讲义](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c3/c3s1/)", "",
        "- 反相器的传播延迟通过比较输入、输出边沿各自经过电压摆幅中点的时刻来读。三级环里，A 点从高变低、再变回高，翻转一共经过六级。在各级相近的模型下，一个周期约等于六倍平均单级延迟。[MIT 6.004 CMOS 课程](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c3/) · [佐治亚理工学院晶圆环振测试讲义](https://sums.gatech.edu/articles/TestRing)", "",
        "- 佐治亚理工学院教学晶圆的反馈环内有五个反相器，第六级为环外的输出缓冲。按实验电路重绘的画面保留了这两条路径。[ECE4452 晶圆环振实验](https://sums.gatech.edu/articles/TestRing)", "",
        "- 片头片尾的芯片微距图与测试段的晶圆材质图均由 AI 生成，用于示意外观。示波器曲线按讲解节奏慢放，交付成片留作自行配音。",
    ]
    out.mkdir(exist_ok=True)
    srt_path, script_path = out / (prefix + "_字幕.srt"), out / (prefix + "_配音稿.md")
    write_lines(srt_path, subtitles, "utf-8-sig")
    write_lines(script_path, front + script, "utf-8")

    assert srt_path.read_bytes().startswith(codecs.BOM_UTF8)
    for target in (srt_path, script_path):
        assert b"\n" not in target.read_bytes().replace(b"\r\n", b"")
    blocks = srt_path.read_text(encoding="utf-8-sig").strip().split("\n\n")
    voice_lines = re.findall(r"^\d{2}:\d{2}\.\d{2,3}–\d{2}:\d{2}\.\d{2,3}　(.+)$",script_path.read_text(encoding="utf-8"),re.M)
    assert voice_lines == [line for _, _, _, line in expected] and len(blocks) == len(expected)
    for block, (i, a, b, line) in zip(blocks, expected):
        assert block.splitlines() == [str(i), f"{stamp(a, True)} --> {stamp(b, True)}", line]
    print(f"{len(expected)} cues | {exact_time(first_voice)}–{exact_time(last_voice)} | duration {exact_time(end_total)}")
    for speed, i, a, b, line in sorted(pace, reverse=True)[:6]:
        print(f"{i:02}  {exact_time(a)}–{exact_time(b)}  {speed:.2f} units/s  {line}")


if __name__ == "__main__":
    export()
