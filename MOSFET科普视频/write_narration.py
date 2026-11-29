import json
from pathlib import Path

root = Path(__file__).parent
timeline = json.loads((root / 'src' / 'timing.json').read_text(encoding='utf-8'))
lines = ['# MOSFET 口播稿与画面时间参考', '', '时间按示范节奏安排；请依照自己的实际配音调整。', '']
for item in timeline['items']:
    seconds = item['startFrame'] // timeline['fps']
    lines.extend([f"{seconds // 60:02}:{seconds % 60:02}  {item['text']}", ''])
(root / '口播稿_时间轴.md').write_bytes(('\r\n'.join(lines) + '\r\n').encode('utf-8'))
