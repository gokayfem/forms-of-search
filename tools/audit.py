from pathlib import Path
import numpy as np, cv2, subprocess as sp, sys


def test(i, directory):
    Path("review").mkdir(exist_ok=True)
    path = Path(directory)
    f = (
        next(path.glob(f"{i}.*"))
        if directory == "frames"
        else next(path.glob(f"{int(i):02}*.mp4"))
    )
    assert f
    data = sp.check_output(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-i",
            str(f),
            "-map",
            "0:v:0",
            "-vf",
            "scale=208:117:flags=fast_bilinear",
            "-pix_fmt",
            "bgr24",
            "-threads",
            "4",
            "-f",
            "rawvideo",
            "-",
        ]
    )
    x = np.frombuffer(data, dtype="uint8").reshape(-1, 117, 208, 3)
    assert len(x) == 2880, (str(f), len(x))
    d = np.asarray(
        [cv2.mean(cv2.absdiff(x[j], x[j - 1]))[:3] for j in range(1, len(x))]
    ).mean(axis=1)
    means = x.mean(axis=(1, 2, 3))
    var = x.std(axis=(1, 2, 3))
    print(
        f.stem,
        "lum",
        np.round(np.percentile(means, [0, 50, 100])).astype(int),
        "min contrast",
        round(var.min(), 2),
        "at",
        round(var.argmin() / 48, 2),
        "still",
        sum(d < 0.01),
        "big jumps",
        np.round((d.argsort()[-10:] + 1) / 48, 2),
        "peak change",
        round(d.max()),
        flush=True,
    )
    a = (
        x[24::96]
        .reshape(5, 6, 117, 208, 3)
        .transpose(0, 2, 1, 3, 4)
        .reshape(585, 1248, 3)
    )
    cv2.imwrite("review/qa" + str(i) + ".jpg", a, [1, 94])


if __name__ == "__main__":
    for i in range(1, 11):
        test(i, sys.argv[1] if len(sys.argv) > 1 else "frames")
