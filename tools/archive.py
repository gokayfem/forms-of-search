"""Prepare the portable source kit without intermediates or credentials."""

from pathlib import Path
import json, zipfile, html

out = Path("dist/Source.zip")
titles = json.load(open("titles.json"))
cards = []
for i, (title, alg, key, _) in enumerate(titles, 1):
    cards.append(
        f'<a href="dist/players/{i}.html"><img alt="" src="dist/covers/{i}.jpg"><h2>{i:02} &nbsp; {html.escape(title)}</h2><p>{html.escape(alg)}</p></a>'
    )
page = (
    """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forms of Search • Live shaders</title><style>
body{background:#101212;color:#eee9df;max-width:1110px;margin:auto;padding:5vw;font:15px/1.55 system-ui} h1,h2{font:normal 32px Georgia,serif;letter-spacing:-.035em;margin:14px 0 5px}h1{font-size:clamp(44px,7vw,90px)}h2{font-size:clamp(22px,2.5vw,32px)}
p{color:#bbb;margin:0 0 12px}a{color:inherit}a:hover,strong{color:#edc98e}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,355px),1fr));gap:26px;margin:36px 0}section a{text-decoration:none}img{width:100%;display:block}button{color:inherit}</style>
<main><h1>Forms of Search</h1><p>Ten live WebGL films · One minute each</p>
<a href="dist/players/1.html?longtake">Flight &nbsp; / &nbsp; Play the continuous take →</a><section>"""
    + "".join(cards)
    + """</section><p>Click to play or pause. Use Shift and the arrow keys to step a single frame. Press F for full screen and M to mute.</p></main></html>"""
)
folder = "Forms of Search/"
Path("dist").mkdir(exist_ok=True)
with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for f in [
        "README.md",
        "package.json",
        "package-lock.json",
        "requirements.txt",
        "build.cjs",
        "titles.json",
        "lessons.json",
        "media.json",
    ]:
        z.write(f, folder + f)
    for name in ["src", "tools", "data", "audio", "covers", "dist/covers", "dist/players"]:
        for f in sorted(Path(name).rglob("*")):
            if (
                not f.is_file()
                or f.is_symlink()
                or f.name.startswith(".")
                or "__pycache__" in f.parts
            ):
                continue
            z.write(f, folder + f.as_posix())
    z.writestr(folder + "Watch.html", page)
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    print(out, len(z.namelist()), out.stat().st_size)
