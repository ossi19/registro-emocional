from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent.parent
COLORS = ["#df5e6d", "#ec9b39", "#9abb3a", "#f0cf53", "#4d82c8", "#9b74c2"]
FONT_CANDIDATES = [
    Path(r"C:\Windows\Fonts\segoeuib.ttf"),
    Path(r"C:\Windows\Fonts\segoeui.ttf"),
    Path(r"C:\Windows\Fonts\arialbd.ttf"),
    Path(r"C:\Windows\Fonts\arial.ttf"),
]


def get_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for candidate in FONT_CANDIDATES:
        try:
            return ImageFont.truetype(str(candidate), size=size)
        except OSError:
            continue
    return ImageFont.load_default()


def draw_wheel(image: Image.Image, center: tuple[int, int], radius: int) -> None:
    draw = ImageDraw.Draw(image, "RGBA")
    cx, cy = center

    for index, color in enumerate(COLORS):
        draw.pieslice(
            (cx - radius, cy - radius, cx + radius, cy + radius),
            start=-90 + index * 60,
            end=-90 + (index + 1) * 60,
            fill=color,
        )

    inner_radius = int(radius * 0.34)
    draw.ellipse((cx - inner_radius, cy - inner_radius, cx + inner_radius, cy + inner_radius), fill="#fffdfa")
    draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), outline="#fffdfa", width=max(4, int(radius * 0.03)))
    mark_radius = max(10, int(radius * 0.12))
    draw.ellipse((cx - mark_radius, cy - mark_radius, cx + mark_radius, cy + mark_radius), fill="#fffdfa", outline="#6a6057", width=max(3, int(radius * 0.02)))
    core_radius = max(4, int(radius * 0.05))
    draw.ellipse((cx - core_radius, cy - core_radius, cx + core_radius, cy + core_radius), fill="#df5e6d")


def vertical_gradient(size: tuple[int, int], top_rgb: tuple[int, int, int], bottom_rgb: tuple[int, int, int]) -> Image.Image:
    width, height = size
    image = Image.new("RGBA", size)
    draw = ImageDraw.Draw(image, "RGBA")

    for y in range(height):
        ratio = y / max(1, height - 1)
        color = tuple(int(top_rgb[index] + (bottom_rgb[index] - top_rgb[index]) * ratio) for index in range(3)) + (255,)
        draw.line((0, y, width, y), fill=color)

    return image


def build_icons() -> None:
    icon = vertical_gradient((512, 512), (255, 246, 233), (246, 238, 226))
    draw = ImageDraw.Draw(icon, "RGBA")
    draw.rounded_rectangle((0, 0, 511, 511), radius=120, outline="#eadfce", width=3)
    draw_wheel(icon, (256, 256), 170)
    icon.save(ROOT / "icon-512.png")
    icon.resize((192, 192), Image.Resampling.LANCZOS).save(ROOT / "icon-192.png")


def build_social_preview() -> None:
    social = vertical_gradient((1200, 630), (252, 250, 246), (246, 241, 233))
    draw = ImageDraw.Draw(social, "RGBA")
    draw.ellipse((-120, -120, 320, 320), fill=(255, 219, 186, 110))
    draw.ellipse((860, 340, 1260, 740), fill=(146, 183, 255, 70))
    draw.rounded_rectangle((42, 42, 1158, 588), radius=40, fill=(255, 253, 250, 235), outline="#e7ded3", width=2)
    draw.rounded_rectangle((92, 118, 530, 170), radius=26, fill="#f1e7da")
    draw.rounded_rectangle((92, 192, 690, 232), radius=20, fill="#ede4da")
    draw.rounded_rectangle((92, 248, 760, 288), radius=20, fill="#ede4da")
    draw.rounded_rectangle((92, 336, 330, 390), radius=27, fill="#f4e6da")
    draw.rounded_rectangle((352, 336, 560, 390), radius=27, fill="#edf3fe")
    draw.rounded_rectangle((92, 424, 748, 452), radius=14, fill="#efe6dd")
    draw.rounded_rectangle((92, 472, 680, 500), radius=14, fill="#efe6dd")

    icon = Image.open(ROOT / "icon-512.png").convert("RGBA").resize((320, 320), Image.Resampling.LANCZOS)
    social.alpha_composite(icon, (792, 155))
    draw.ellipse((770, 133, 1134, 497), outline="#fffdfa", width=14)
    social.save(ROOT / "social-preview.png")


if __name__ == "__main__":
    build_icons()
    build_social_preview()
    print("assets generated")
