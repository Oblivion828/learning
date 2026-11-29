"""Export the new PulseLab film's recording script and captions from its edit."""
from pathlib import Path
import json

root = Path(__file__).resolve().parent
out = root / "out"
prefix = "MOSFET_六只晶体管怎样打拍子"
duration = 218
chapters = [
    (0, "一条直线，两种猜法"),
    (27, "拆开 N 型管"),
    (91, "两只 MOSFET 怎样翻转一个电平"),
    (149, "把三级反相器连成环"),
    (196, "真正的晶圆测试里要数几级"),
]

def stamp(t, srt=False):
    ms = round(t * 1000)
    seconds, ms = divmod(ms, 1000)
    minutes, seconds = divmod(seconds, 60)
    if srt:
        return f"00:{minutes:02}:{seconds:02},{ms:03}"
    return f"{minutes:02}:{seconds:02}.{ms//10:02}"

def export():
    cues = json.loads((root / "src/pulse-cues.json").read_text(encoding="utf-8"))
    out.mkdir(exist_ok=True)
    subtitles = []
    script = [
        "# 六只晶体管怎样自己打拍子？",
        "",
        "中文配音稿 · 03:38 · 配 30 帧版剪辑。每行时间对应成片字幕。MOSFET 可读作“莫斯管”，A、N、P 可直接读英文字母。",
        "",
    ]
    current = -1
    last = 0
    for i, (a, b, line) in enumerate(cues, 1):
        assert last <= a < b <= duration and line.endswith(("。","？","！")), (a, b, line)
        last = b
        chapter = max(j for j, (t, _) in enumerate(chapters) if a >= t)
        if current != chapter:
            current = chapter
            script.extend([f"## {stamp(chapters[chapter][0])}　{chapters[chapter][1]}", ""])
        subtitles.extend([str(i), f"{stamp(a,True)} --> {stamp(b,True)}", line, ""])
        script.extend([f"{stamp(a)}–{stamp(b)}　{line}", ""])
    script.extend([
        "## 创作参考",
        "",
        "- 3Blue1Brown 用两块相撞的方块，让观众在看到规律之后自己追问原因。片头借用这个提问顺序，先给恒定电源，让观众猜输出，再请观众追踪导致输出翻转的那一次变化。[The most unexpected answer to a counting puzzle](https://www.3blue1brown.com/lessons/clacks/)",
        "- Sebastian Lague 让简单逻辑门在模拟器里实际工作，再用它们拼出更大的电路。本片先看一对管子给电容充放电，再把这对器件收进反相器符号，并接成环。[Exploring How Computers Work](https://www.youtube.com/watch?v=QZwneRb-zqA)",
        "",
        "## 物理依据与画面约定",
        "",
        "- 器件剖面采用平面增强型 MOSFET。NMOS 镜头中源极与体端接地，漏极保持小正偏压。电子箭头表示净漂移，单粒子轨迹省略了热运动和散射。阈值附近电流连续变化，关断状态可有微弱电流。[MIT 6.004，MOS 晶体管与 CMOS](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c3/c3s1/)",
        "- 互补反相器的稳态电平接近两条电源轨。输出端的等效电容包含连线和后级负载。沿输入、输出边沿各自的半幅位置比较传播延迟。[MIT 6.004，器件与电路](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c3/)",
        "- 三级环采用近似相同的反相器，以级延迟为单位慢放。在具备适当反馈相位、足够环路增益、正常电源与负载时，微小扰动可以起振。近似周期等于两倍级数乘以平均单级传播延迟，上升与下降传播延迟取平均。屏幕示波线为教学动画，时间尺度与芯片实测不同。[佐治亚理工学院环振测试讲义](https://sums.gatech.edu/articles/TestRing)",
        "- 末段根据 ECE4452 教学晶圆测试电路自行绘制。五个反相器在反馈路径中，第六个用作输出缓冲，探测负载通过缓冲级接入。比较不同测试结构时，级数、供电、负载和温度均需考虑。[佐治亚理工学院测试结构](https://sums.gatech.edu/articles/TestRing) · [IBM Research 工艺监测研究](https://research.ibm.com/publications/ring-oscillators-for-cmos-process-tuning-and-variability-control)",
        "",
        "画面、器件符号组合、晶圆示意、波形和动画均为本片重新绘制。",
    ])
    for name, lines, encoding in [("字幕.srt", subtitles, "utf-8-sig"), ("口播稿与参考.md", script, "utf-8")]:
        path = out / f"{prefix}_{name}"
        with path.open("w", encoding=encoding, newline="\r\n") as fp:
            fp.write("\n".join(lines)+"\n")
        print(path)
    print(f"{len(cues)} cues")

if __name__ == "__main__":
    export()
