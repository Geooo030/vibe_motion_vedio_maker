#!/usr/bin/env python3
"""口播稿 -> 语音 voice.mp3 + 字幕 voice.srt + 时间轴 src/cues.json

用法: py scripts/tts.py [--script script.txt] [--voice zh-CN-XiaoxiaoNeural]
"""
import argparse
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile


def find_bin(name: str) -> str:
    found = shutil.which(name)
    if found:
        return found
    candidates = [
        r"C:\Users\Administrator\AppData\Local\Microsoft\WinGet\Links",
        r"C:\ffmpeg\bin",
    ]
    for d in candidates:
        p = os.path.join(d, name + ".exe")
        if os.path.exists(p):
            return p
    return name


FFMPEG = find_bin("ffmpeg")
FFPROBE = find_bin("ffprobe")


def split_sentences(text: str) -> list:
    parts = re.split(r"([。！？!?；;\n]+)", text)
    sentences = []
    buf = ""
    for part in parts:
        if re.fullmatch(r"[。！？!?；;\n]+", part):
            if buf.strip():
                sentences.append(buf.strip() + part.strip())
                buf = ""
        else:
            buf += part
    if buf.strip():
        sentences.append(buf.strip())
    return sentences


async def synthesize(voice: str, rate: str, sentences: list, tmpdir: str) -> list:
    import edge_tts

    audios = []
    for i, sentence in enumerate(sentences):
        out = os.path.join(tmpdir, f"seg_{i:03d}.mp3")
        communicate = edge_tts.Communicate(sentence, voice, rate=rate)
        await communicate.save(out)
        audios.append(out)
    return audios


def probe_duration(path: str) -> float:
    result = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(result.stdout.strip())


def concat_mp3(audios: list, out: str) -> None:
    list_file = os.path.join(os.path.dirname(out), "concat.txt")
    with open(list_file, "w", encoding="utf-8") as fh:
        for a in audios:
            fh.write(f"file '{os.path.abspath(a).replace(os.sep, '/')}'\n")
    subprocess.run(
        [FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", list_file, "-c:a", "libmp3lame", "-q:a", "2", out],
        check=True,
    )


def to_srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main() -> int:
    parser = argparse.ArgumentParser(description="口播稿 -> 语音 + 字幕 + 时间轴")
    parser.add_argument("--script", default="script.txt")
    parser.add_argument("--voice", default="zh-CN-XiaoxiaoNeural")
    parser.add_argument("--rate", default="+0%")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--width", type=int, default=1080)
    parser.add_argument("--height", type=int, default=1920)
    parser.add_argument("--gap", type=float, default=0.0)
    args = parser.parse_args()

    with open(args.script, encoding="utf-8") as fh:
        text = fh.read()

    sentences = split_sentences(text)
    if not sentences:
        print("script.txt 没有可合成的文本", file=sys.stderr)
        return 1

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    public_dir = os.path.join(root, "public")
    os.makedirs(public_dir, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmpdir:
        audios = asyncio.run(synthesize(args.voice, args.rate, sentences, tmpdir))
        durations = [probe_duration(a) for a in audios]
        out_mp3 = os.path.join(public_dir, "voice.mp3")
        concat_mp3(audios, out_mp3)
        total = sum(durations) + args.gap * max(0, len(durations) - 1)

    cues = []
    srt_lines = []
    cursor = 0.0
    for i, (sentence, dur) in enumerate(zip(sentences, durations)):
        start = cursor
        end = cursor + dur
        cues.append({"index": i, "start": round(start, 3), "end": round(end, 3), "text": sentence})
        srt_lines.append(f"{i + 1}\n{to_srt_time(start)} --> {to_srt_time(end)}\n{sentence}\n")
        cursor = end + args.gap

    srt_path = os.path.join(root, "voice.srt")
    with open(srt_path, "w", encoding="utf-8") as fh:
        fh.write("\n".join(srt_lines))

    cues_path = os.path.join(root, "src", "cues.json")
    payload = {
        "fps": args.fps,
        "width": args.width,
        "height": args.height,
        "duration": round(cursor, 3),
        "cues": cues,
    }
    with open(cues_path, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, indent=2)

    print(f"语音: {out_mp3}")
    print(f"字幕: {srt_path}")
    print(f"时间轴: {cues_path}")
    print(f"总时长: {payload['duration']:.2f}s, 句子数: {len(sentences)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())