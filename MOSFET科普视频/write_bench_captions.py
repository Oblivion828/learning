"""Export the spoken script and the subtitle track used by BenchFilm."""
from pathlib import Path
import json
import argparse

from write_pulse_captions import stamp

PROJECT = Path(__file__).resolve().parent
TITLE = "探头下的六只MOSFET"
# Each break leaves the recording script at a change of action or point of view.
PARAGRAPH_ENDS = {
    "opening": [3, 5, 7],
    "field": [3, 5, 8, 10, 13],
    "pair": [2, 5, 8, 9],
    "loop": [2, 4, 6, 8],
    "ending": [1, 4, 5],
}


def write(path, text, encoding):
    with path.open("w", encoding=encoding, newline="\r\n") as file:
        file.write(text.strip() + "\n")


def export(life=False, discovery=False, coda=False):
    scenes = json.loads((PROJECT / "src/bench-plan.json").read_text(encoding="utf-8"))
    paragraphs = dict(PARAGRAPH_ENDS)
    title = TITLE
    display_title = "《探头下的六只 MOSFET》"
    discovery = discovery or coda
    if life or discovery:
        edit = json.loads((PROJECT / "src/bench-life-cues.json").read_text(encoding="utf-8"))
        last = scenes[-1]
        last["duration"] = edit["benchDuration"] - sum(scene["duration"] for scene in scenes[:-1])
        last["cues"] = [cue for cue in last["cues"] if cue[1] <= last["duration"]]
        if discovery:
            opening = json.loads((PROJECT / "src/bench-discovery.json").read_text(encoding="utf-8"))
            scenes = opening + scenes[1:]
            paragraphs.update(chiphead=[], observe=[2,4], paths=[3,5],
                              reveal=[2, len(opening[-1]["cues"])])
            edition = "器件收尾版" if coda else "探头追踪版"
            title = f"硅上心跳_{edition}"
            display_title = f"《硅上心跳》{edition}"
        else:
            scenes.insert(0, dict(scene="head", **edit["head"]))
            paragraphs.update(head=[2])
            title += "_生活实拍版"
            display_title += "生活实拍版"
        tail = json.loads((PROJECT / "src/mosfet-coda.json").read_text(encoding="utf-8")) if coda else edit["tail"]
        scenes.extend([dict(scene="life", **edit["life"]), dict(scene="tail", **tail)])
        paragraphs.update(ending=[1,4], life=[1,3,5,8], tail=[len(tail["cues"])])
    minutes, seconds = divmod(sum(scene["duration"] for scene in scenes), 60)
    out = PROJECT / "out"
    out.mkdir(exist_ok=True)
    notes = [
        f"# {display_title}口播稿", "",
        f"全长 {minutes} 分 {seconds} 秒。下面按镜头分段，可以连着读。逐句入点在同名 SRT 内。MOSFET 可以念“莫斯管”，A、B、C 读英文字母。", "",
    ]
    cues = []
    offset = 0
    for scene in scenes:
        notes += [f"## {stamp(offset)[:5]}　{scene['title']}", ""]
        if not scene["cues"]:
            notes += [f"（片头留白 {scene['duration']} 秒。）", ""]
        previous_end = 0
        lines = []
        for start, end, line in scene["cues"]:
            assert previous_end <= start < end <= scene["duration"], (scene, line)
            assert line.endswith(("。", "？", "！"))
            previous_end = end
            cues.append(f"{len(cues) + 1}\n{stamp(offset+start, True)} --> {stamp(offset+end, True)}\n{line}")
            lines.append(line)
        first = 0
        for stop in paragraphs[scene["scene"]]:
            assert first < stop <= len(lines)
            notes += ["".join(lines[first:stop]), ""]
            first = stop
        assert first == len(lines)
        offset += scene["duration"]
    notes += [
        "## 画面和知识出处", "",
        "片中示波器和电路板为动画，波形按讲解动作放慢。N 管剖面采用平面增强型器件，源极和衬底接地，漏极加小正电压。图中的电子移动表示净漂移。环振起振时，“合拍，又能放大”指在相应频率，起始微扰沿环路返回时相位吻合、小信号环路增益大于一。摆幅最终受电源电压等因素限制。一拍取同一节点相邻两道上升沿之间的时间。", "",
        "- 栅极剖面、耗尽及反型依据课程原图重绘，可对照第 9–11、15、18–21 页。表面电子浓度刚超过表面空穴浓度就已发生反型。栅压继续升高，表面电子浓度达到衬底体内多数载流子浓度的量级，进入强反型，沟道导电能力进一步增加。[《微电子学概论》原课件](<PROJECT_PATH>)", "",
        "- [MIT 6.004 · MOSFET 与 CMOS 反相器](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c3/c3s1/)", "",
        "- [MIT 6.776 · 振荡条件与三级环的周期，讲义第 5–6 页](https://ocw.mit.edu/courses/6-776-high-speed-communication-circuits-spring-2005/09efd8ee8026e7e72a53d1fb5117a2d3_lec14.pdf)", "",
        "- 片尾的五级环根据佐治亚理工学院 ECE4452 晶圆实验重绘。第六个反相器位于环外，缓冲仪器负载。对于环内五级，用测得的周期除以十可估算单级平均传播延迟。[实验原文及仪器照片](https://sums.gatech.edu/articles/TestRing)", "",
        "- 同镜头左侧为一张通用硅晶圆照片，摄影者 Inductiveload 已将其置于公有领域。[原始照片](https://commons.wikimedia.org/wiki/File:Silicon_wafer.jpg)",
    ]
    if discovery:
        notes += ["", "片头沿用早期《硅上心跳》的镜头，其中的芯片微距图由 AI 生成，用来呈现芯片外观。"]
    if life or discovery:
        notes = [line.replace("片尾的五级环", "晶圆实验中的五级环") for line in notes]
        notes += [
            "", "## 生活段的原理与实拍素材", "",
            "充电器一段以反激式电源为例。主开关导通时，能量储存在耦合绕组的磁场中。主开关关断时，次级向输出端传递能量。风扇一段用六步换相展示驱动器怎样改变绕组电流。车内外实拍交代行驶场景，三相电流图按理想平衡基波画出。可查到的碳化硅实例包括现代 E-GMP 平台的牵引逆变器。", "",
            "- [意法半导体 45 W USB-C 反激适配器设计](https://www.st.com/en/evaluation-tools/steval-usbpd45c.html)", "",
            "- [德州仪器三相无刷散热风扇参考设计](https://www.ti.com/tool/TIDA-00525) · [集成功率 MOSFET 的 DRV10975 驱动器](https://www.ti.com/product/DRV10975)", "",
            "- 风扇实拍旁的线圈图采用六步换相举例。TI 的风扇参考设计采用正弦驱动。[意法半导体六步换相原理及示意图](https://wiki.st.com/stm32mcu/wiki/STM32MotorControl%3A6-step_Firmware_Algorithm)", "",
            "- [E-GMP 平台采用碳化硅 MOSFET 的牵引逆变器](https://newsroom.st.com/media-center/press-item.html/t4502.html) · [TI 三相牵引逆变器设计](https://www.ti.com/lit/ug/tiduf23a/tiduf23a.pdf)", "",
            "以下实拍镜头选自此前保存的素材，按本版分镜裁切、取段。", "",
            "- 手机接线，Aghyad Najjar。[原视频](https://www.pexels.com/video/close-up-view-of-person-plugging-a-cable-charger-into-a-smartphone-4820379/) · [Pexels License](https://www.pexels.com/license/)", "",
            "- 电脑风扇，Atakan Ozkan。[风扇正面](https://www.pexels.com/video/close-up-view-of-rgb-computer-fans-5467612/) · [风扇近景](https://www.pexels.com/video/close-up-of-led-pc-cooling-fan-5467009/) · [Pexels License](https://www.pexels.com/license/)", "",
            "- 电动车行驶，Aidar Gabdrakhman 和 mygiguser 各拍摄外景与车内镜头。[道路外景](https://www.pexels.com/video/tesla-19147672/) · [车内视角](https://www.pexels.com/video/driving-an-electric-tesla-through-urban-streets-32024438/) · [Pexels License](https://www.pexels.com/license/)", "",
            "- IRFZ44N 独立器件实物，Suyash Dwivedi。片中该照片的裁切、运镜版本沿用原许可。[原照片](https://commons.wikimedia.org/wiki/File:IRFZ44N_N-Channel_power_MOSFET_transistor_(1).jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)", "",
            "- Apple 5W USB 适配器外观，Gregory Varnum。片中该照片的裁切、运镜版本沿用原许可。[原照片](https://commons.wikimedia.org/wiki/File:Apple_5W_USB_Power_Adapter_(4935).jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)",
        ]
    srt = out / f"{title}_字幕.srt"
    write(srt, "\n\n".join(cues), "utf-8-sig")
    write(out / f"{title}_口播稿.md", "\n".join(notes), "utf-8")
    assert srt.read_text(encoding="utf-8-sig").strip().split("\n\n") == cues
    print(f"{len(cues)} cues, {offset} seconds.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    editions = parser.add_mutually_exclusive_group()
    editions.add_argument("--life", action="store_true")
    editions.add_argument("--discovery", action="store_true")
    editions.add_argument("--coda", action="store_true")
    args = parser.parse_args()
    export(life=args.life, discovery=args.discovery, coda=args.coda)
