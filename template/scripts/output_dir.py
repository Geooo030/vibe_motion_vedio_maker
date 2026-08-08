"""成片输出目录配置工具（vibe-video-maker）

用法:
  py scripts/output_dir.py get             # 读取已保存的输出目录（未保存则输出空行）
  py scripts/output_dir.py set <目录>       # 保存输出目录（不存在则自动创建，保存绝对路径）
  py scripts/output_dir.py clear           # 清除已保存的输出目录

配置保存在用户主目录 ~/.vibe-video-maker/config.json，
与 skill 目录、工作目录无关：更新 skill、换工作目录都不会丢失。
"""
import json
import sys
from pathlib import Path

CONFIG_DIR = Path.home() / ".vibe-video-maker"
CONFIG_FILE = CONFIG_DIR / "config.json"
KEY = "output_dir"


def load() -> dict:
    try:
        return json.loads(CONFIG_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def save(data: dict) -> None:
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    CONFIG_FILE.write_text(
        json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
    )


def main() -> int:
    args = sys.argv[1:]
    if not args:
        print("用法: py scripts/output_dir.py [get|set <目录>|clear]", file=sys.stderr)
        return 1
    cmd = args[0]
    data = load()
    if cmd == "get":
        print(data.get(KEY, ""))
        return 0
    if cmd == "set":
        if len(args) < 2:
            print("用法: py scripts/output_dir.py set <目录>", file=sys.stderr)
            return 1
        path = Path(args[1]).expanduser().resolve()
        path.mkdir(parents=True, exist_ok=True)
        data[KEY] = str(path)
        save(data)
        print(str(path))
        return 0
    if cmd == "clear":
        data.pop(KEY, None)
        save(data)
        return 0
    print(f"未知命令: {cmd}", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
