import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src"
TIMING = json.loads((SOURCE / "timing.json").read_text(encoding="utf-8"))
INSERT_MS = 4000 + round(TIMING["items"][24]["startFrame"] * 1000 / TIMING["fps"])
EXTENSION_MS = 42000
SEGMENTS = [
    ("充电器", [
        (560, 3270, "给手机充电时，有些充电器"),
        (3270, 6430, "用 MOSFET 快速通断，控制能量传递。"),
        (6430, 10300, "输出电路再提供手机需要的稳定直流。"),
    ]),
    ("直流风扇", [
        (10780, 14150, "有些直流风扇也靠快速开关调速。"),
        (14150, 17900, "每个周期内，导通占的时间越长，"),
        (17900, 20700, "在同样的负载下，风扇通常就转得越快。"),
    ]),
    ("电动车", [
        (21260, 24050, "电动车的动力电池输出直流电。"),
        (24050, 27180, "牵引逆变器把直流变成交流，驱动电机。"),
        (27180, 31220, "有些车型在这里采用碳化硅 MOSFET。"),
    ]),
    ("先进逻辑芯片", [
        (31760, 34650, "逻辑芯片里的晶体管也在换结构。"),
        (34650, 38500, "从鳍式到全环绕栅，栅极对沟道的控制更强。"),
        (38500, 41690, "台积电 N2 已在 2025 年第四季度量产。"),
    ]),
]


def timecode(ms):
    seconds, millis = divmod(ms, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d},{millis:03d}"


def shorttime(seconds):
    minutes, seconds = divmod(seconds, 60)
    return f"{minutes:02d}:{seconds:02d}"


def write_windows(path, text, encoding="utf-8"):
    with path.open("w", encoding=encoding, newline="\r\n") as file:
        file.write(text)


def main():
    base = json.loads((SOURCE / "captions-with-opening.json").read_text(encoding="utf-8-sig"))
    assert all(c["endMs"] <= INSERT_MS or c["startMs"] >= INSERT_MS for c in base)
    front = [c for c in base if c["startMs"] < INSERT_MS]
    tail = [
        {**c, "startMs": c["startMs"] + EXTENSION_MS, "endMs": c["endMs"] + EXTENSION_MS}
        for c in base if c["startMs"] >= INSERT_MS
    ]
    # Let the lamp come into view before the first line of the recap.
    tail[0]["startMs"] += 333
    new = [
        {"startMs": INSERT_MS + start, "endMs": INSERT_MS + end, "text": line}
        for _, part in SEGMENTS for start, end, line in part
    ]
    cues = front + new + tail
    assert all(c["startMs"] < c["endMs"] for c in cues)
    assert all(a["endMs"] <= b["startMs"] for a, b in zip(cues, cues[1:]))
    (SOURCE / "captions-with-applications.json").write_text(
        json.dumps(cues, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    srt = "\n".join(
        f"{i}\n{timecode(c['startMs'])} --> {timecode(c['endMs'])}\n{c['text']}\n"
        for i, c in enumerate(cues, 1)
    )
    write_windows(ROOT / "MOSFET_生活应用版_字幕.srt", srt, encoding="utf-8-sig")

    voice = (ROOT / "MOSFET_加片头版_口播稿.md").read_text(encoding="utf-8-sig")
    voice = voice.replace("MOSFET 加片头版口播稿", "MOSFET 生活应用版口播稿", 1)
    voice = voice.replace(
        "时间点供录音和剪映对齐。",
        "时间点供录音和剪映对齐。生活应用段从 03:45.267 至 04:27.267，结尾回顾随后开始。",
        1,
    )
    marker = "**03:45 · 回到小灯**"
    before, after = voice.split(marker, 1)
    tail_voice = re.sub(
        r"(?<=\*\*)(\d\d):(\d\d)",
        lambda m: shorttime(int(m[1]) * 60 + int(m[2]) + EXTENSION_MS // 1000),
        marker + after,
    )
    additions = []
    for title, part in SEGMENTS:
        start = shorttime((INSERT_MS + part[0][0]) // 1000)
        additions.append(f"**{start} · {title}**\n\n" + "".join(line for _, _, line in part))
    write_windows(ROOT / "MOSFET_生活应用版_口播稿.md", before + "\n\n".join(additions) + "\n\n" + tail_voice)
    print(f"Insert at {timecode(INSERT_MS)}; end at {timecode(INSERT_MS + EXTENSION_MS)}; {len(cues)} cues")


if __name__ == "__main__":
    main()
