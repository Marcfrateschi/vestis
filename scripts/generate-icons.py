#!/usr/bin/env python3
"""Generate The Lewk L monogram icons. Not part of the app runtime."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
INK = (26, 26, 26, 255)
CREAM = (245, 240, 230, 255)
GOLD = (184, 149, 90, 255)

def load_font(size):
    for path in (
        "/System/Library/Fonts/Supplemental/Didot.ttc",
        "/System/Library/Fonts/Supplemental/Georgia.ttf",
        "/Library/Fonts/Georgia.ttf",
        "/System/Library/Fonts/Supplemental/Times New Roman.ttf",
    ):
        try:
            return ImageFont.truetype(path, size=size)
        except OSError:
            continue
    return ImageFont.load_default()

def draw_icon(size, maskable=False):
    img = Image.new("RGB", (size, size), INK[:3])
    draw = ImageDraw.Draw(img)
    inset = int(size * (0.18 if maskable else 0.07))
    width = max(2, size // 128)
    draw.rectangle([inset, inset, size - inset - 1, size - inset - 1], outline=GOLD[:3], width=width)
    font = load_font(int(size * (0.52 if maskable else 0.62)))
    text = "L"
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (size - tw) / 2 - bbox[0]
    y = (size - th) / 2 - bbox[1] - size * 0.02
    draw.text((x, y), text, font=font, fill=CREAM[:3])
    return img

def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, format="PNG")

def main():
    master = draw_icon(1024)
    icon_dir = ROOT / "ios/App/App/Assets.xcassets/AppIcon.appiconset"
    save(master, icon_dir / "AppIcon-512@2x.png")
    for size, name in (
        (40, "AppIcon-20@2x.png"),
        (60, "AppIcon-20@3x.png"),
        (58, "AppIcon-29@2x.png"),
        (87, "AppIcon-29@3x.png"),
        (80, "AppIcon-40@2x.png"),
        (120, "AppIcon-40@3x.png"),
        (120, "AppIcon-60@2x.png"),
        (180, "AppIcon-60@3x.png"),
    ):
        save(draw_icon(size), icon_dir / name)
    public = ROOT / "public"
    save(draw_icon(16), public / "favicon-16.png")
    save(draw_icon(32), public / "favicon-32.png")
    save(draw_icon(180), public / "apple-touch-icon.png")
    save(draw_icon(192), public / "icon-192.png")
    save(draw_icon(512), public / "icon-512.png")
    save(draw_icon(512, maskable=True), public / "icon-maskable-512.png")

    artifacts = Path("/opt/cursor/artifacts")
    artifacts.mkdir(parents=True, exist_ok=True)
    save(master, artifacts / "lewk_icon_1024.png")

    home = Image.new("RGB", (1170, 2532), (42, 36, 32))
    draw = ImageDraw.Draw(home)
    draw.rectangle([0, 0, 1169, 120], fill=(32, 28, 26))
    draw.text((48, 48), "9:41", fill=(245, 240, 230))
    icon = master.resize((180, 180), Image.Resampling.LANCZOS)
    mask = Image.new("L", (180, 180), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, 179, 179], radius=40, fill=255)
    positions = [(96, 220), (366, 220), (636, 220), (906, 220)]
    labels = ["The Lewk", "Mail", "Safari", "Photos"]
    colors = [None, (40, 90, 180), (30, 140, 220), (220, 80, 90)]
    label_font = load_font(28)
    for i, (x, y) in enumerate(positions):
        if i == 0:
            home.paste(icon, (x, y), mask)
        else:
            tile = Image.new("RGB", (180, 180), colors[i])
            home.paste(tile, (x, y), mask)
        bbox = draw.textbbox((0, 0), labels[i], font=label_font)
        tw = bbox[2] - bbox[0]
        draw.text((x + (180 - tw) / 2, y + 196), labels[i], font=label_font, fill=(245, 240, 230))
    dock = Image.new("RGBA", (980, 220), (245, 240, 230, 40))
    home.paste(Image.new("RGB", (980, 220), (58, 50, 44)), (95, 2140))
    save(home, artifacts / "lewk_icon_homescreen.png")

if __name__ == "__main__":
    main()
