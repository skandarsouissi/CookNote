"""Regenerate the local recipe illustrations. Requires Pillow."""

from pathlib import Path
import math
import random
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets" / "images"
SCALE = 2
SIZE = (512, 384)


class Canvas:
    def __init__(self, image):
        self.image = image
        self.draw = ImageDraw.Draw(image)

    def ellipse(self, box, fill, outline=None, width=1):
        self.draw.ellipse(tuple(round(v * SCALE) for v in box), fill,
                          outline, width * SCALE)

    def polygon(self, points, fill):
        self.draw.polygon([(round(x * SCALE), round(y * SCALE))
                           for x, y in points], fill)

    def line(self, points, fill, width=1):
        self.draw.line([(round(x * SCALE), round(y * SCALE))
                        for x, y in points], fill, width * SCALE, joint="curve")

    def arc(self, box, start, end, fill, width=1):
        self.draw.arc(tuple(round(v * SCALE) for v in box),
                      start, end, fill, width * SCALE)

    def dot(self, x, y, radius, fill):
        self.ellipse((x-radius, y-radius, x+radius, y+radius), fill)


def scatter(rng, count, radius=86):
    for _ in range(count):
        angle = rng.random() * math.tau
        distance = radius * math.sqrt(rng.random())
        yield 256 + math.cos(angle) * distance, 192 + math.sin(angle) * distance


def leaf(c, x, y, size=10):
    c.polygon([(x-size, y+2), (x-size/2, y-size/2), (x+size, y-size/3),
               (x+size/2, y+size/2)], "#477b42")
    c.line([(x-size, y+2), (x+size, y-size/3)], "#a5b85d")


def tomato(c, x, y, r=11):
    c.dot(x, y, r, "#9e392a")
    c.dot(x, y-1, r-2, "#e75b37")
    c.arc((x-r+3, y-r+2, x+r-3, y+r-3), 195, 290, "#ffad67", 2)
    for dx, dy in [(-3, 1), (3, -3), (3, 4)]:
        c.dot(x+dx, y+dy, 1.3, "#ffd391")


def grain(c, rng, colors, count=210):
    for x, y in scatter(rng, count):
        color = rng.choice(colors)
        c.ellipse((x-3, y-1.5, x+3, y+1.5), color)


def berries(c, rng, count=30):
    for x, y in scatter(rng, count, 78):
        c.dot(x, y, 6, "#283b67")
        c.dot(x-2, y-2, 2, "#718bc1")
        c.line([(x-2, y), (x+2, y)], "#1b2b50")


def toast(c, x, y, topping):
    c.polygon([(x-45,y+39),(x-48,y-26),(x-39,y-43),(x-15,y-48),
               (x+14,y-47),(x+40,y-40),(x+48,y-23),(x+43,y+39)], "#98512c")
    c.polygon([(x-38,y+32),(x-40,y-24),(x-31,y-36),(x+18,y-38),
               (x+38,y-26),(x+36,y+32)], "#e8b56c")
    c.ellipse((x-32,y-30,x+32,y+24), topping)


def bowl(c, color):
    c.dot(256, 192, 111, "#b8aa91")
    c.dot(256, 188, 108, "#f8f0dd")
    c.dot(256, 188, 96, color)


def draw_food(c, rng, name):
    if name == "porridge-pommes":
        bowl(c, "#d8ad72")
        grain(c, rng, ["#eac88d", "#b78b52", "#f1d99c"])
        for x, y in scatter(rng, 17, 63):
            c.ellipse((x-7,y-4,x+7,y+4), "#c85d38")
            c.ellipse((x-5,y-3,x+5,y+2), "#f5d49a")
    elif name == "pancakes-banane":
        for x, y in [(229,215),(275,197),(246,157)]:
            c.dot(x, y+3, 54, "#a66432")
            c.dot(x, y, 52, "#e4a653")
            c.dot(x, y, 44, "#f4c677")
        for x, y in [(236,145),(255,153),(270,165),(280,181)]:
            c.dot(x,y,10,"#e2b75d")
            c.dot(x-1,y-1,8,"#fff0ad")
    elif name == "tartines-avocat":
        for x, y in [(208,182),(299,204)]:
            toast(c,x,y,"#81a849")
            for i in range(4):
                c.arc((x-27+i*5,y-24,x+18+i*4,y+20), 210, 340, "#bfd071", 3)
    elif name == "omelette-champignons":
        c.ellipse((157,119,355,262), "#b77a25")
        c.ellipse((158,114,354,257), "#f3c34d")
        for x, y in scatter(rng, 18, 66):
            c.ellipse((x-8,y-5,x+8,y+4), "#8c694a")
            c.line([(x,y),(x+2,y+7)], "#d8b68b", 3)
    elif name in ("salade-pois-chiches", "taboule"):
        bowl(c, "#67834d" if name == "salade-pois-chiches" else "#9b9a51")
        grain(c, rng, ["#829d52","#b3b963","#5a793c"], 260)
        for x,y in scatter(rng, 30, 86):
            c.dot(x,y,5,"#e4bb72")
        for x,y in scatter(rng, 13, 78):
            tomato(c,x,y,9)
    elif name == "veloute-carottes":
        bowl(c, "#dc772a")
        c.arc((181,119,331,257), 20, 340, "#f3ae51", 4)
        c.arc((209,143,300,232), 15, 310, "#ffe0a0", 3)
        leaf(c,256,186,12)
    elif name == "sandwich-poulet":
        for x,y in [(204,184),(293,211)]:
            c.polygon([(x-43,y+27),(x+35,y+27),(x+38,y-40)], "#a76b3a")
            c.polygon([(x-42,y+18),(x+32,y+18),(x+35,y-39)], "#709b48")
            c.polygon([(x-39,y+9),(x+29,y+9),(x+32,y-40)], "#e6b07c")
            c.polygon([(x-38,y),(x+28,y),(x+31,y-45)], "#f1c27d")
    elif name == "pates-tomate":
        bowl(c, "#bb4b29")
        for x,y in scatter(rng, 95, 84):
            c.line([(x-5,y-3),(x+4,y+3)], "#f3b750", 5)
        for x,y in scatter(rng, 9, 76):
            leaf(c,x,y,9)
    elif name == "curry-lentilles":
        bowl(c, "#cf702e")
        grain(c, rng, ["#ed9e44","#b95a27","#e7a451"])
        c.arc((200,141,310,235), 20, 290, "#f4cf88", 4)
        leaf(c,265,180,12)
    elif name == "saumon-citron":
        for x,y in scatter(rng, 32, 83):
            c.ellipse((x-10,y-5,x+10,y+5), "#5f954e")
        for x,y in [(222,171),(279,204)]:
            c.polygon([(x-33,y-22),(x+27,y-23),(x+34,y+20),(x-30,y+24)], "#d65e3c")
            for i in range(4):
                c.line([(x-25+i*14,y-18),(x-17+i*14,y+16)], "#ffad76", 3)
        c.dot(297,145,19,"#f1c94f")
        c.dot(297,145,14,"#ffe59a")
    elif name == "pizza-vegetale":
        c.dot(256,192,99,"#a56430")
        c.dot(256,188,95,"#e0a34f")
        c.dot(256,188,83,"#b64b32")
        for x,y in scatter(rng, 24, 73):
            c.dot(x,y,10,"#f4db9c")
        for x,y in scatter(rng, 14, 75):
            c.arc((x-9,y-7,x+9,y+7), 10, 175, "#478849", 3)
    elif name == "mousse-chocolat":
        bowl(c, "#694034")
        for box in [(178,122,285,211),(222,159,330,256),(194,151,293,240)]:
            c.arc(box, 10, 310, "#95634c", 5)
        for x,y in scatter(rng, 70, 78):
            c.dot(x,y,1.5,"#43291f")
    elif name in ("salade-fruits", "yaourt-fruits"):
        bowl(c, "#efe0bb" if name == "yaourt-fruits" else "#e9ab56")
        for x,y in scatter(rng, 45, 80):
            c.dot(x,y,8,rng.choice(["#e75c49","#f0bd3d","#75a34d","#e78e3f"]))
            c.dot(x-2,y-2,2,"#ffe1a0")
        for x,y in scatter(rng, 5, 64):
            leaf(c,x,y,8)
    elif name == "muffins-myrtilles":
        for x,y in [(220,162),(288,171),(255,231)]:
            c.polygon([(x-30,y),(x+30,y),(x+22,y+35),(x-21,y+35)], "#ad7848")
            c.dot(x,y-3,34,"#c28b43")
            c.dot(x-2,y-7,31,"#e5ae59")
            for dx,dy in [(-12,-9),(9,-14),(4,5)]:
                c.dot(x+dx,y+dy,5,"#424575")
    elif name == "pommes-roties":
        for x,y in [(218,183),(291,204)]:
            c.dot(x,y+5,37,"#a7432d")
            c.dot(x,y,36,"#d75b36")
            c.dot(x-3,y-4,14,"#edab59")
            c.dot(x-3,y-4,7,"#86502c")
            leaf(c,x+15,y-27,10)
    elif name == "houmous":
        bowl(c, "#d5aa6d")
        c.arc((178,116,334,260), 15, 340, "#b68a48", 4)
        c.arc((202,140,309,238), 0, 310, "#f2d194", 4)
        c.dot(256,190,12,"#b77a35")
        for x,y in scatter(rng, 18, 65):
            c.dot(x,y,2,"#ad582e")
    elif name == "billes-avoine":
        for x,y in [(211,150),(269,147),(306,195),(251,197),(201,209),(257,245)]:
            c.dot(x,y+3,24,"#613b26")
            c.dot(x,y,23,"#805238")
            for _ in range(12):
                a,b = rng.uniform(-15,15),rng.uniform(-15,15)
                c.line([(x+a,y+b),(x+a+3,y+b-2)], "#c59b62", 2)
    elif name == "chips-pita":
        for x,y in scatter(rng, 13, 64):
            c.polygon([(x-23,y+17),(x+24,y+13),(x+3,y-25)], "#a56432")
            c.polygon([(x-20,y+13),(x+20,y+10),(x+3,y-21)], "#e6b664")
            c.dot(x,y,2,"#bd6835")


def render(name, index):
    rng = random.Random(index + 41)
    backgrounds = ["#b8c7a9", "#d6ab89", "#aebfcb", "#d3b4a5", "#c7bb9c"]
    image = Image.new("RGB", (SIZE[0]*SCALE, SIZE[1]*SCALE), backgrounds[index % 5])
    c = Canvas(image)
    for y in range(-80, 470, 12):
        c.line([(0,y),(512,y+26)], "#b4b39b", 1)
    c.polygon([(0,267),(103,239),(139,384),(0,384)], "#e4d2b5")
    for x in range(0, 95, 12):
        c.line([(x,267),(x+30,384)], "#c2aa90", 2)
    c.ellipse((107,47,409,351), "#888573")
    c.dot(256,190,150,"#d6c9ad")
    c.dot(256,186,148,"#f3e9d2")
    c.ellipse((119,49,393,323), None, "#d5c4a5", 2)
    c.dot(256,188,119,"#e8d9bb")
    c.dot(256,186,116,"#f6ecd5")
    draw_food(c,rng,name)
    c.line([(62,118),(62,257)], "#686b5a", 5)
    for x in [55,59,63,67]:
        c.line([(x,99),(x,130)], "#686b5a", 2)
    c.line([(449,120),(449,256)], "#686b5a", 5)
    c.ellipse((443,94,455,130), "#686b5a")
    return image.resize(SIZE, Image.Resampling.LANCZOS)


if __name__ == "__main__":
    import json
    recipes = json.loads((ROOT / "assets/data/recipes.json").read_text(encoding="utf-8"))
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for index, recipe in enumerate(recipes):
        render(recipe["id"], index).save(OUTPUT / (recipe["id"] + ".png"))
