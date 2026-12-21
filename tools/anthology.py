"""Concatenate the original H.264 samples and author ten chapter markers."""

import subprocess as sp, json
from pathlib import Path
from captions import captions, sub, opt_in

titles = json.load(open("titles.json"))
ids = range(1, 11)
Path("cache").mkdir(exist_ok=True)
meta = Path("cache/chapters.ffmeta")
with meta.open("w") as fp:
    print(";FFMETADATA1", "title=Forms of Search", sep="\n", file=fp)
    for j, (name, method, key, _) in enumerate(titles):
        print(
            "[CHAPTER]",
            "TIMEBASE=1/1000",
            f"START={j * 60000}",
            f"END={(j + 1) * 60000}",
            f"title={j + 1:02}   {name}  /  {key.replace('MOEA-D', 'MOEA/D')}",
            sep="\n",
            file=fp,
        )
ff = ["ffmpeg", "-y", "-nostdin", "-hide_banner", "-loglevel", "error"]
inputs = sum([["-i", f"audio/{i}.m4a"] for i in ids], [])
sound = "cache/suite.m4a"
graph = (
    "".join(
        f"[{i - 1}:a]atrim=end_sample=2880000,asetpts=PTS-STARTPTS[a{i}];" for i in ids
    )
    + "".join(f"[a{i}]" for i in ids)
    + "concat=n=10:v=0:a=1[mix]"
)
sp.run(
    [
        *ff,
        *inputs,
        "-filter_complex",
        graph,
        "-map",
        "[mix]",
        "-ar",
        "48000",
        "-b:a",
        "288k",
        sound,
    ],
    check=True,
)
out = Path("dist/Forms of Search.mp4")
video = "concat:" + "|".join(f"frames/{i}.h264" for i in ids)
sp.run(
    [
        *ff,
        "-r",
        "48",
        "-f",
        "h264",
        "-i",
        video,
        "-i",
        sound,
        "-i",
        captions(ids),
        "-f",
        "ffmetadata",
        "-i",
        meta,
        *sub,
        "-map_metadata",
        "3",
        "-map_chapters",
        "3",
        "-c:v",
        "copy",
        "-c:a",
        "copy",
        "-bsf:v",
        "h264_metadata=tick_rate=96",
        "-video_track_timescale",
        "48000",
        "-movflags",
        "+faststart",
        out,
    ],
    check=True,
)
opt_in(out)
probe = json.loads(
    sp.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_chapters",
            "-show_streams",
            "-of",
            "json",
            out,
        ]
    )
)
streams = probe["streams"]
assert streams[0]["nb_frames"] == "28800"
assert all(abs(float(k["duration"]) - 600) < 0.002 for k in streams[:2])
assert len(probe["chapters"]) == 10 and streams[2]["disposition"]["default"] == 0
print(out, [(k["codec_name"], k.get("duration"), k.get("nb_frames")) for k in streams])
