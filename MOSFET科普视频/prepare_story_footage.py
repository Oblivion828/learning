import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
FFMPEG = ROOT / "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
# Frame ranges at the story composition's 30 fps.
EXCERPTS = {
    "chip.mp4": (36, 253),
    "phone.mp4": (54, 197),
    "fan-cooler.mp4": (39, 205),
    "fan.mp4": (45, 116),
    "ev-road.mp4": (11, 96),
    "ev.mp4": (690, 130),
}


def extract(entry):
    name, (start, count) = entry
    folder = PUBLIC / "story-frames" / name
    folder.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            str(FFMPEG), "-v", "error", "-y", "-ss", f"{start / 30:.9f}",
            "-i", str(PUBLIC / "life-footage" / name), "-map", "0:v:0",
            "-an", "-threads", "2", "-r", "30", "-fps_mode", "cfr",
            "-frames:v", str(count), "-q:v", "3", "-start_number", str(start),
            str(folder / "%04d.jpg"),
        ],
        check=True,
    )
    assert all((folder / f"{frame:04d}.jpg").is_file() for frame in range(start, start + count))
    print(name, count)


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(extract, EXCERPTS.items()))
