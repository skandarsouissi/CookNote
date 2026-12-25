from pathlib import Path
import json
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
GREEN = "#365C43"
CREAM = "#F7F5EF"


def brand_icon(size, rounded=False):
    scale = 4
    side = size * scale
    image = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    if rounded:
        draw.ellipse((0, 0, side - 1, side - 1), fill=GREEN)
    else:
        draw.rectangle((0, 0, side, side), fill=GREEN)
    def point(x, y):
        return (int(side * (0.25 + x * 0.025)), int(side * (0.25 + y * 0.025)))
    points = [point(x, y) for x, y in [(3,17),(5,9),(10,5),(17,3),(16,11),(12,16),(7,17),(3,17),(12,9)]]
    draw.line(points, fill=CREAM, width=max(1, int(side * 0.035)), joint="curve")
    return image.resize((size, size), Image.Resampling.LANCZOS)


android = ROOT / "android/app/src/main/res"
for density, size in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
    folder = android / ("mipmap-" + density)
    brand_icon(size).convert("RGB").save(folder / "ic_launcher.png")
    brand_icon(size, True).save(folder / "ic_launcher_round.png")

ios = ROOT / "ios/CookNote/Images.xcassets"
icons = ios / "AppIcon.appiconset"
contents = json.loads((icons / "Contents.json").read_text(encoding="utf-8"))
for entry in contents["images"]:
    width = int(entry["size"].split("x")[0])
    scale = int(entry["scale"].replace("x", ""))
    name = f"cooknote-{width * scale}.png"
    brand_icon(width * scale).convert("RGB").save(icons / name)
    entry["filename"] = name
(icons / "Contents.json").write_text(json.dumps(contents, indent=2) + "\n", encoding="utf-8")
launch = ios / "BrandLaunch.imageset"
launch.mkdir(exist_ok=True)
images = []
for scale in (1, 2, 3):
    name = f"brand-{scale}x.png"
    brand_icon(80 * scale).convert("RGB").save(launch / name)
    images.append({"idiom": "universal", "scale": f"{scale}x", "filename": name})
(launch / "Contents.json").write_text(json.dumps({"images": images, "info": {"author": "xcode", "version": 1}}, indent=2) + "\n", encoding="utf-8")
