"""Mux the unbroken 4K camera take with the first score."""

import subprocess as sp, json

out = "dist/Flight.mp4"
sp.run(
    [
        "ffmpeg",
        "-y",
        "-nostdin",
        "-loglevel",
        "error",
        "-r",
        "48",
        "-i",
        "frames/flight.h264",
        "-i",
        "audio/1.m4a",
        "-c",
        "copy",
        "-bsf:v",
        "h264_metadata=tick_rate=96",
        "-metadata",
        "title=Flight • The Colour of Inheritance",
        "-video_track_timescale",
        "48000",
        "-movflags",
        "+faststart",
        out,
    ],
    check=True,
)
streams = json.loads(
    sp.check_output(["ffprobe", "-v", "error", "-show_streams", "-of", "json", out])
)["streams"]
assert (
    all(abs(float(k["duration"]) - 60) < 0.002 for k in streams)
    and streams[0]["nb_frames"] == "2880"
)
assert streams[0]["width"] == 3840 and streams[0]["height"] == 2160
print(out, streams[0]["r_frame_rate"], streams[0]["nb_frames"])
