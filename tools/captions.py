from pathlib import Path
import json, textwrap


def stamp(seconds):
    msec = round(seconds * 1000)
    return f"{msec // 3600000:02}:{msec // 60000 % 60:02}:{msec // 1000 % 60:02},{msec % 1000:03}"


def captions(ids):
    lessons = json.load(open("lessons.json"))
    Path("cache").mkdir(exist_ok=True)
    path = Path("cache") / ("captions-" + ("-".join(str(i) for i in ids)) + ".srt")
    n = 0
    with open(path, "w") as fp:
        for chapter, i in enumerate(ids):
            for start, stop, line in lessons[i - 1]:
                n += 1
                t = chapter * 60
                assert 0 <= start < stop <= 60
                print(n, file=fp)
                print(stamp(start + t), "-->", stamp(stop + t), file=fp)
                print(textwrap.fill(line, 40), file=fp)
                print(file=fp)
    return path


sub = [
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-map",
    "2:s:0",
    "-c:s",
    "mov_text",
    "-disposition:s:0",
    "0",
    "-metadata:s:s:0",
    "language=eng",
    "-metadata:s:s:0",
    "handler_name=Algorithm notes",
]


def opt_in(filename):
    """A lone subtitle can inherit the enabled bit from the MP4 muxer.
    Clear it only on the opt-in text track. Keep all media and offsets intact."""

    def boxes(fp, begin, end, kind):
        at = begin
        while at + 8 <= end:
            fp.seek(at)
            size = int.from_bytes(fp.read(4), "big")
            name = fp.read(4)
            if size == 0:
                size = end - at
            if size < 8 or at + size > end:
                raise ValueError((at, size, name))
            if name == kind:
                yield at + 8, at + size
            at += size

    with open(filename, "rb+") as fp:
        moov = next(boxes(fp, 0, Path(filename).stat().st_size, b"moov"))
        for trak in boxes(fp, *moov, b"trak"):
            mdia = next(boxes(fp, *trak, b"mdia"))
            stbl = next(boxes(fp, *next(boxes(fp, *mdia, b"minf")), b"stbl"))
            stsd = next(boxes(fp, *stbl, b"stsd"))
            fp.seek(stsd[0] + 12)
            if fp.read(4) != b"tx3g":
                continue
            pos = next(boxes(fp, *trak, b"tkhd"))[0] + 3
            fp.seek(pos)
            b = fp.read(1)[0]
            fp.seek(pos)
            fp.write(bytes([b & 254]))
            return
    raise ValueError("Missing text track")
