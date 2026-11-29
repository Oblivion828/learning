import json
import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PLAN = ROOT / "src" / "story-plan.json"
OUTPUT = ROOT / "MOSFET_图解优化版"


def format_time(ms, srt=False):
    minutes, remainder = divmod(ms, 60_000)
    seconds, millis = divmod(remainder, 1000)
    if srt:
        return f"00:{minutes:02}:{seconds:02},{millis:03}"
    fraction = f".{millis:03}" if millis else ""
    return f"{minutes:02}:{seconds:02}{fraction}"


def write(prefix, name, content, encoding="utf-8"):
    with (prefix.parent / f"{prefix.name}_{name}").open(
        "w", encoding=encoding, newline="\r\n"
    ) as file:
        file.write(content)


def main(lamp_story=False):
    plan_path = ROOT / "src/lamp-story.json" if lamp_story else PLAN
    prefix = ROOT / "out/MOSFET_隔着绝缘层点亮小灯" if lamp_story else OUTPUT
    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    offset = 0
    cues = []
    narration = [
        "# MOSFET · 隔着绝缘层，灯怎么亮了？" if lamp_story else "# MOSFET 图解优化版口播稿",
        "时间点对应每组首条字幕的入点。",
    ]
    for scene in plan:
        duration = round(scene["duration"] * 1000)
        words = []
        for start, end, text in scene["cues"]:
            begin, finish = round(start * 1000), round(end * 1000)
            assert 0 <= begin < finish <= duration, (scene["id"], text)
            assert not cues or offset + begin >= cues[-1][1], text
            assert text.endswith(("。", "？", "！")), text
            cues.append((offset + begin, offset + finish, text))
            words.append(text)
        first = offset + round(scene["cues"][0][0] * 1000)
        narration.extend([f"**{format_time(first)} · {scene['name']}**", "".join(words)])
        offset += duration
    srt = [
        f"{i}\n{format_time(start, True)} --> {format_time(end, True)}\n{text}"
        for i, (start, end, text) in enumerate(cues, 1)
    ]
    narration[1] += f" 片长 {format_time(offset)}。"
    narration.extend([
        "## 资料与画面来源",
        "- 增强型 NMOS 的剖面和工作原理参考《微电子学概论0203》PDF 第 15、18–20 页。短沟道效应和新结构参考 PDF 第 38–42 页。视频使用自绘简图。",
        "- 1140 亿是 2022 年 Apple M1 Ultra 的晶体管总数。点阵和封装均为数量示意。[Apple 官方资料](https://www.apple.com/newsroom/2022/03/apple-unveils-m1-ultra-the-worlds-most-powerful-chip-for-a-personal-computer/)",
        "- 1.2 纳米约五个原子层是英特尔 65 纳米工艺的二氧化硅栅介质实例。英特尔在介绍后续 45 纳米工艺时给出该历史数据，并解释过薄栅介质的漏电问题。[英特尔官方资料](https://www.intel.com/pressroom/archive/releases/2007/20070128comp.htm)",
        "- 台积电 N2 采用纳米片晶体管，并于 2025 年第四季度进入量产。画面使用通用硅晶圆。[台积电 N2 技术资料](https://www.tsmc.com/english/dedicatedFoundry/technology/logic/l_2nm)",
    ])
    if lamp_story:
        narration.extend([
            "- 风扇实拍为通用应用镜头。NF-A12x25 PWM 的两档转速来自 [Noctua 四线 PWM 白皮书，第 7 页](https://cdn.noctua.at/media/Noctua_PWM_specifications_white_paper.pdf#page=7)。控制器与电机功率级的分工可对照 [TI 风扇驱动设计](https://www.ti.com/tool/TIDA-00112)。",
            "- 台积电 2 纳米技术的量产时间见 [台积电 2025 年报](https://investor.tsmc.com/static/annualReports/2025/english/index.html)。",
            "- 01:41–02:19 的实拍采用 Pexels 素材。[Atakan Ozkan 风扇近景](https://www.pexels.com/video/close-up-view-of-rgb-computer-fans-5467612/)、[散热风扇](https://www.pexels.com/video/close-up-of-led-pc-cooling-fan-5467009/)、[Aghyad Najjar 插充电线](https://www.pexels.com/video/close-up-view-of-person-plugging-a-cable-charger-into-a-smartphone-4820379/)、[Aidar Gabdrakhman 道路外景](https://www.pexels.com/video/tesla-19147672/)、[mygiguser 行驶内景](https://www.pexels.com/video/driving-an-electric-tesla-through-urban-streets-32024438/)。",
            "- 适配器、独立器件和逆变器照片作了裁切与推近，照片改编部分沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。[Gregory Varnum 充电器](https://commons.wikimedia.org/wiki/File:Apple_5W_USB_Power_Adapter_(4935).jpg)、[Suyash Dwivedi 的 IRFZ44N](https://commons.wikimedia.org/wiki/File:IRFZ44N_N-Channel_power_MOSFET_transistor_(1).jpg)、[KaiBorgeest 的第三代 Prius 逆变器](https://commons.wikimedia.org/wiki/File:Prius_3_Inv.jpg)。",
            "- 02:51–03:00 展示的通用硅晶圆照片由 Inductiveload 发布为公有领域。[晶圆原图](https://commons.wikimedia.org/wiki/File:Silicon_wafer.jpg)",
        ])
    else:
        narration.append("- 充电器、风扇、电动车和芯片的实拍素材、摄影署名与授权见《MOSFET_免费实拍版_素材来源.md》。")
    write(prefix, "字幕.srt", "\n\n".join(srt) + "\n", encoding="utf-8-sig")
    write(prefix, "口播稿.md", "\n\n".join(narration) + "\n")
    print(f"{len(cues)} cues, {offset / 1000:.3f}s")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--lamp-story", action="store_true")
    main(parser.parse_args().lamp_story)
