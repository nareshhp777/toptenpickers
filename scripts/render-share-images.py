"""Render covers/*.svg to 1200x675 JPGs in covers/share/ for social previews and Google Discover.

Social sites do not accept SVG previews. Needs Microsoft Edge or Chrome, and Pillow.
Usage: python scripts/render-share-images.py [cover-name ...]   (no names = all covers)
"""
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "covers" / "share"
SIZE = (1200, 675)
BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "google-chrome",
    "chromium",
]


def find_browser():
    for candidate in BROWSERS:
        found = shutil.which(candidate)
        if found:
            return found
    raise SystemExit("No Edge or Chrome found.")


def render(browser, svg):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        tmp = Path(tmp)
        page, png = tmp / "cover.html", tmp / "cover.png"
        page.write_text(
            "<style>html,body{margin:0;overflow:hidden;background:#090d16}svg{display:block;width:1200px;height:675px}</style>"
            + svg.read_text(encoding="utf-8"),
            encoding="utf-8",
        )
        # The window is taller than the cover because headless windows reserve space for browser UI.
        subprocess.run(
            [browser, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
             f"--user-data-dir={tmp / 'profile'}", "--window-size=1200,900", f"--screenshot={png}", page.as_uri()],
            check=True, capture_output=True, timeout=60,
        )
        image = Image.open(png).convert("RGB").crop((0, 0, *SIZE))
        image.save(OUT / f"{svg.stem}.jpg", quality=86, optimize=True, progressive=True)
        return svg.stem


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    exe = find_browser()
    names = set(sys.argv[1:])
    covers = [svg for svg in sorted((ROOT / "covers").glob("*.svg")) if not names or svg.stem in names]
    with ThreadPoolExecutor(4) as pool:
        for name in pool.map(lambda svg: render(exe, svg), covers):
            print(name)
