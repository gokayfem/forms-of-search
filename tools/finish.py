import subprocess as sp, sys, json
from pathlib import Path
from captions import captions, sub, opt_in

titles = json.load(open("titles.json"))


def do(*a):
    sp.run(["ffmpeg", "-loglevel", "error", "-nostdin", "-y", *a], check=True)


for j in map(int, sys.argv[1:]) if len(sys.argv) > 1 else range(1, 11):
    name, method, key, thumb = titles[j - 1]
    path = Path("dist/films")
    path.mkdir(parents=True, exist_ok=True)
    out = path / f"{j:02}-{key}.mp4"
    args = ["-r", "48", "-i", f"frames/{j}.h264", "-i", f"audio/{j}.m4a"]
    do(
        *args,
        "-i",
        captions([j]),
        *sub,
        "-c:v",
        "copy",
        "-c:a",
        "copy",
        "-bsf:v",
        "h264_metadata=tick_rate=96",
        "-metadata",
        "title=" + name,
        "-metadata",
        "comment=" + method,
        "-metadata",
        "album=Forms of Search",
        "-metadata",
        "track=" + str(j),
        "-movflags",
        "+faststart",
        "-video_track_timescale",
        "48000",
        out,
    )
    opt_in(out)
    probe = json.loads(
        sp.check_output(["ffprobe", "-v", "error", "-show_streams", "-of", "json", out])
    )["streams"]
    print(
        out,
        [(s["codec_name"], s["duration"], s["nb_frames"]) for s in probe],
        flush=True,
    )
    assert probe[0]["nb_frames"] == "2880"
    assert all(abs(float(k["duration"]) - 60) < 0.0011 for k in probe[:2])
    assert probe[2]["disposition"]["default"] == 0
    Path("dist/covers").mkdir(exist_ok=True)
    if j == 1:
        do(
            "-ss",
            "10.77",
            "-i",
            out,
            "-frames:v",
            "1",
            "-q:v",
            "2",
            "dist/covers/title.jpg",
        )
    do(
        "-ss",
        str(thumb),
        "-i",
        out,
        "-frames:v",
        "1",
        "-q:v",
        "2",
        f"dist/covers/{j}.jpg",
    )
