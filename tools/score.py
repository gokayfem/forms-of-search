"""A chamber score in ten movements. Deterministic synthesis, no sample packs."""

from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io.wavfile import write
import numpy as np, sys, json, subprocess as sp

sr = 48000
TAU = 2 * np.pi


def hz(k):
    return 440.0 * 2 ** ((k - 69) / 12)


def clock(length):
    return np.arange(int(length * sr), dtype="f") / sr


def ramp(a, b, x):
    f = np.clip((x - a) / (b - a), 0.0, 1.0)
    return f * f * (3.0 - 2.0 * f)


def filt(x, h):
    return sosfilt(
        butter(
            2, h, btype="band" if isinstance(h, list) else "low", output="sos", fs=sr
        ),
        x,
    ).astype("f")


def compose(index):
    Path("cache").mkdir(exist_ok=True)
    Path("audio").mkdir(exist_ok=True)
    rng = np.random.default_rng(index * 111)
    rnd = rng.uniform
    mix = np.zeros((sr * 60, 2), dtype="f")

    def put(t, audio, vol=1, pan=0):
        start = round(t * sr)
        take = min(len(audio), len(mix) - start)
        if take <= 0:
            return
        mono = audio[:take] * vol
        mix[start : start + take, 0] += mono * np.sqrt(0.5 * (1 - pan))
        mix[start : start + take, 1] += mono * np.sqrt(0.5 * (1 + pan))

    def noise(t, band):
        z = filt(rng.standard_normal(len(t), dtype="f"), band)
        return z / (np.std(z) + 0.0001)

    def tone(t0, key, amp=0.1, sec=3.1, voice=0, pan=0):
        t = clock(sec)
        f = hz(key)
        if voice == 0 or voice == 2:
            # felt upright / spring-steel tongue
            b = 0 if voice == 0 else 1
            a = np.zeros_like(t)
            for j, (ratio, weight) in enumerate(
                zip(
                    (
                        [1, 2.001, 2.999, 4.005, 5.011, 7.004],
                        [1, 2.008, 3.98, 5.416, 6.72, 8.6],
                    )[b],
                    [1, 0.4, 0.185, 0.093, 0.034, 0.006],
                )
            ):
                if f * ratio > 16000:
                    continue
                phase = TAU * ratio * f * t
                a += (
                    weight
                    * np.exp(-t * (1.37 + b * 0.63 + j * 0.71))
                    * (np.sin(phase) + 0.36 * np.sin(phase * (1 + 0.00113)))
                )
            a += noise(t, [900, 5200]) * np.exp(-t * 98) * 0.12
            a *= ramp(0, 0.009 - 0.006 * b, t)
        if voice == 1:
            # detuned, bowed harmonics
            shimmer = np.sin(TAU * rnd(0.11, 0.26) * t + rnd(0, TAU))
            ph = TAU * f * t + 0.055 * np.sin(TAU * 4.3 * t) + 0.49 * shimmer
            a = np.zeros_like(t)
            for j, weight in enumerate([1, 0.57, 0.29, 0.139, 0.072, 0.041], 1):
                a += weight * (
                    np.sin(ph * j)
                    + 0.54 * np.sin(ph * (j + 0.0023))
                    + 0.47 * np.sin(ph * (j - 0.0035))
                    + 0.24 * np.sin(ph * j * 0.996)
                )
            a *= (
                ramp(0, sec * 0.32, t)
                * ramp(sec, sec * 0.52, t)
                * (0.58 + 0.12 * shimmer)
            )
        if voice == 3:
            ph = f * TAU * t + 0.039 * np.sin(28 * t)
            a = (
                (
                    np.sin(ph)
                    + 0.234 * np.sin(ph * 2 + 0.5)
                    + 0.069 * np.sin(ph * 3)
                    + 0.027 * noise(t, [900, 2300])
                )
                * ramp(0, 0.34, t)
                * ramp(sec, 0.44 * sec, t)
            )
        put(t0, a * ramp(sec, sec - 0.23, t), amp, pan)

    roots = [50, 38, 39, 48, 45, 52, 40, 43, 50, 46]
    key = roots[index - 1]
    chords = [
        [
            [0, 7, 16, 21],
            [-3, 4, 12, 16],
            [-5, 2, 9, 14],
            [-7, 0, 7, 16],
            [2, 9, 17, 21],
            [-3, 4, 12, 19],
            [-5, 2, 9, 16],
            [0, 7, 14, 16],
        ],
        [
            [0, 7, 12, 15],
            [-4, 3, 12, 15],
            [-7, 0, 8, 12],
            [-2, 5, 12, 14],
            [3, 10, 15, 19],
            [-7, 0, 12, 14],
            [-4, 3, 12, 15],
            [0, 7, 12, 14],
        ],
        [
            [0, 7, 14, 19],
            [2, 9, 14, 17],
            [-2, 5, 12, 17],
            [0, 7, 15, 19],
            [-4, 3, 10, 15],
            [3, 10, 14, 19],
            [-2, 5, 12, 14],
            [0, 7, 14, 19],
        ],
    ][[0, 1, 2, 0, 2, 1, 1, 2, 0, 0][index - 1]]
    beat = [0.75, 1.25, 0.938, 0.625, 0.75, 1.0, 0.46875, 1.25, 0.375, 0.83333][
        index - 1
    ]
    scale = (
        [0, 2, 3, 7, 10, 12, 14, 15, 19]
        if index in (2, 3, 5, 6, 7, 8)
        else [0, 2, 4, 7, 9, 12, 14, 16, 19]
    )
    melody = [
        [4, 3, 1, 2, 3, 0],
        [2, 0, 3, 1],
        [0, 3, 6, 4, 3],
        [7, 6, 4, 3, 4, 6],
        [3, 2, 1, 0, 4],
        [7, 5, 6, 3, 2],
        [0, 2, 3, 5],
        [2, 4, 1, 6, 3],
        [0, 1, 2],
        [2, 3, 5, 4, 2, 1, 0],
    ][index - 1]
    for i, chord in enumerate(chords):
        t0 = i * 7.5
        volume = [0.62, 0.72, 0.81, 0.87, 0.72, 0.92, 1.15, 0.83][i]
        if index == 9:
            volume *= 0.36
        for k, delta in enumerate(chord):
            note = key + delta
            if note < 32:
                note += 12
            tone(
                t0 + 0.14 * k,
                note,
                0.097 * volume / (1 + 0.32 * k),
                9.42,
                1,
                [-0.1, 0.42, -0.62, 0.14][k],
            )
        if index != 9:
            tone(t0 + 0.012, key + chord[0], 0.137 * volume, 4.8, 0, -0.08)
            for j in range(int(7.42 / beat)):
                if (i in (0, 4) and j % 3 == 0) or (i == 7 and j > 2):
                    continue
                deg = melody[(j + 2 * i) % len(melody)]
                v = scale[deg] + key + 12
                if index in [3, 6]:
                    v += 12
                if j % 3 == 1:
                    v = key + chord[2] + 12
                if index == 2 and j % 2 == 1:
                    continue
                instrument = {2: 3, 3: 0, 4: 0, 6: 2, 7: 2, 8: 3, 10: 0}.get(index, 0)
                tone(
                    t0 + j * beat + rnd(0.055, 0.081),
                    v,
                    volume * rnd(0.042, 0.116),
                    min(4.0, beat * 3.6),
                    instrument,
                    rnd(-0.54, 0.54),
                )
                if index in (1, 4, 5, 10) and j in (1, 4, 7):
                    tone(
                        t0 + j * beat + 0.179,
                        v - 12,
                        0.071 * volume,
                        3.3,
                        0,
                        rnd(-0.4, 0.42),
                    )
            if index in (2, 3, 5, 7, 8):
                for j in range(3):
                    t = clock(2.6)
                    drum = (
                        np.sin(TAU * (47 * t - 1.11 * np.exp(-36 * t)))
                        * np.exp(-3.41 * t)
                        * ramp(0, 0.026, t)
                    )
                    put(t0 + j * 2.5, drum, 0.17 * volume)
    t = clock(60)
    for side in [-1, 1]:
        w = 0.6 + 0.12 * np.sin(0.381 * t + side) + 0.14 * np.cos(0.731 * t)
        put(0, noise(t, [74, 450]) * w, 0.023, side)
        put(0, noise(t, [742, 4600]) * w, 0.007, side)
    if index == 9:
        data = json.load(open("data/9.json"))["history"]
        for h, gen in enumerate([0, 17, 45, 92, 177]):
            for i, note in enumerate(data[gen]["notes"]):
                time = h * 12 + i * 0.375
                tone(
                    time,
                    74 + [0, 2, 4, 7, 9, 12, 14][note],
                    0.119 + 0.041 * (i % 4 == 0),
                    2.4,
                    2,
                    note * 0.12 - 0.36,
                )
                t = clock(0.18)
                put(
                    time,
                    noise(t, [1102, 4660]) * np.exp(-t * 127),
                    0.058,
                    rnd(-0.52, 0.52),
                )
                put(time, np.sin(t * TAU * 240) * np.exp(-t * 60), 0.04, 0.26)
    if index in (1, 4):
        for k in range(23):
            t = clock(0.27)
            f = rnd(2030, 3470)
            call = (
                np.sin(TAU * (t * f + 1100 * t * t) - 8 * np.cos(43 * t))
                * ramp(0, 0.037, t)
                * ramp(0.27, 0.09, t)
            )
            put(rnd(0, 58), call, 0.019, rnd(-0.93, 0.93))
        if index == 1:
            t = clock(42.7)
            p = TAU * (0.835 * t + 0.055 * np.sin(t * 1.47) + 0.037 * np.sin(t * 0.57))
            put(15.15, noise(t, [230, 1070]) * (0.5 + 0.5 * np.sin(p)) ** 5, 0.023)
    if index in (2, 8):
        for j in range(108):
            t = clock(0.23)
            f = rnd(210, 1700)
            call = (
                np.sin(TAU * (f * t + f * 2.1 * t * t))
                * np.exp(-t * 42)
                * ramp(0, 0.008, t)
            )
            put(rnd(0.0, 59), call, 0.025, rnd(-0.87, 0.87))
    if index in (5, 10):
        for i in range(20):
            t = clock(5.0)
            put(
                i * 2.9,
                noise(t, [210, 1920]) * ramp(0, 1.7, t) * ramp(4.8, 1.39, t),
                0.024 if index == 5 else 0.012,
                rnd(-0.76, 0.76),
            )
    if index == 7:
        for k in range(37):
            t = clock(0.76)
            put(
                k * 1.46,
                np.sin((433.0 - 211.0 * t) * t) * np.exp(-6 * t) * ramp(0, 0.018, t),
                0.11,
                rnd(-0.66, 0.66),
            )
    # Early reflections plus a separate diffuse tail for each ear
    mono = mix.mean(axis=1)
    for i in [0, 1]:
        t = clock(3.65)
        impulse = (
            noise(t, [130, 5480])
            * np.exp(-t * (1.86 if index in (2, 3, 8) else 2.43))
            * ramp(0, 0.043, t)
        )
        wet = fftconvolve(mono, impulse, mode="full")[: len(mono)]
        mix[:, i] += wet * np.std(mono) * 0.38 / (np.std(wet) + 1e-7)
        for j in range(4):
            delay = int(sr * (0.028 + 0.038 * j + rnd(0.0, 0.02)))
            mix[delay:, i] += mono[:-delay] * 0.078
    t = clock(60)
    mix *= ramp(0, 0.31, t)[:, None] * ramp(60, 56.05, t)[:, None]
    mix = np.tanh(mix * 1.53)
    name = f"cache/score{index}.wav"
    write(name, sr, (mix * 31100).astype("int16"))
    sp.run(
        [
            "ffmpeg",
            "-nostdin",
            "-loglevel",
            "error",
            "-y",
            "-i",
            name,
            "-af",
            "loudnorm=I=-16:TP=-1.8:LRA=11",
            "-ar",
            "48000",
            "-b:a",
            "224k",
            "-movflags",
            "+faststart",
            f"audio/{index}.m4a",
        ],
        check=True,
    )
    print(index, round(float(np.std(mix)), 3), flush=True)


if __name__ == "__main__":
    for i in map(int, sys.argv[1:]) if len(sys.argv) > 1 else range(1, 11):
        compose(i)
