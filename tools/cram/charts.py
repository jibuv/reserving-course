"""Draw the reserving cram sheet's charts from the course's figures (design/bible-figures.json)."""
import json
import sys

from PIL import Image, ImageDraw, ImageFont

F = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
T = F["tiny"]
NAVY, BLUE, GOLD, GREY, INK = (17, 45, 78), (37, 99, 160), (196, 154, 66), (200, 205, 214), (30, 33, 40)
CORAL, MINT, LAV, SKY, PINK, TEAL = (230, 110, 80), (46, 160, 130), (140, 110, 200), (90, 160, 220), (220, 100, 190), (40, 170, 150)
BG = (244, 246, 250)


def font(size, bold=False):
    return ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf" % ("Bold" if bold else "Regular"), size)


def centred(d, x, y, text, f, fill=INK):
    d.text((x - d.textlength(text, font=f) / 2, y), text, fill=fill, font=f)


def journey():
    parts = [(NAVY, [1, 2, 3]), (GOLD, [4, 5]), (CORAL, [6, 7]), (LAV, [8, 9]), (MINT, [10, 11]), (BLUE, [12, 13]), (GREY, [14])]
    names = ["The Accident", "Claims Desk", "The Grid", "The Ladder", "The Horizon", "The Compass", "The Cape",
             "Two Ledgers", "Price Tag", "The Fog", "Thousand Futures", "Balance Sheet", "The Check-up", "Repair Shop"]
    W, H = 2100, 300
    img = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(img)
    x0, step, y = 110, (W - 220) / 13, 140
    d.line([(x0, y), (x0 + 13 * step, y)], fill=GREY, width=8)
    for colour, eps in parts:
        for n in eps:
            x = x0 + (n - 1) * step
            d.ellipse([x - 34, y - 34, x + 34, y + 34], fill=colour)
            centred(d, x, y - 17, str(n), font(30, True), "white")
            centred(d, x, y + (48 if n % 2 else -84), names[n - 1], font(26))
    img.save(OUT + "/journey.png")


def ladder():
    proj, paid, cl = T["projected_paid"], T["data"]["paid"], T["paid_cl"]
    W, H = 900, 470
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 16), "Tiny Triangle, paid, AED thousands: the ladder", fill=INK, font=font(26, True))
    cw, ch, x0, y0 = 150, 64, 150, 110
    for j, a in enumerate(T["ages"]):
        centred(d, x0 + j * cw + cw / 2, 72, str(a), font(24, True))
    for i, y in enumerate(T["years"]):
        d.text((40, y0 + i * ch + 18), str(y), fill=INK, font=font(24, True))
        row = proj[str(y)]
        for j, v in enumerate(row):
            known = j < len(paid[str(y)])
            box = [x0 + j * cw + 6, y0 + i * ch + 6, x0 + (j + 1) * cw - 6, y0 + (i + 1) * ch - 6]
            d.rounded_rectangle(box, 8, fill=(225, 242, 236) if known else (230, 240, 252), outline=TEAL if known else SKY, width=3)
            centred(d, (box[0] + box[2]) / 2, box[1] + 13, ("%d" % v) if known else ("%.2f" % v), font(24, known), TEAL if known else BLUE)
    for j, f in enumerate(cl["factors"]):
        centred(d, x0 + (j + 1) * cw, y0 + 4 * ch + 14, "× %.4f" % f["f"], font(22, True), GOLD)
    d.text((24, H - 46), "solid: paid so far · outlined: projected · reserve %.2f" % cl["total_reserve"], fill=INK, font=font(22))
    img.save(OUT + "/ladder.png")


def methods():
    rows = [(m["name"], m["reserve"]) for m in F["ep14"]["sensitivity"]["methods"]] + [("ELR method", T["elr_method"]["total_reserve"])]
    colours = [PINK, CORAL, GOLD, SKY, GREY]
    W, H = 900, 420
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 16), "Five methods, one Tiny Triangle (total reserve)", fill=INK, font=font(26, True))
    scale = 480 / 200
    for k, ((name, v), c) in enumerate(zip(rows, colours)):
        y = 80 + k * 64
        d.text((24, y + 10), name, fill=INK, font=font(23))
        d.rounded_rectangle([300, y, 300 + v * scale, y + 44], 6, fill=c)
        d.text((310 + v * scale, y + 10), "%.2f" % v, fill=INK, font=font(23, True))
    img.save(OUT + "/methods.png")


def histogram():
    st = F["ep11"]["real"]["stages"][-1]
    h, s = st["histogram"], st["summary"]
    W, H, m = 900, 460, 60
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 16), "10,000 bootstrapped reserves, real motor book (US$ thousands)", fill=INK, font=font(24, True))
    n, top = len(h["counts"]), max(h["counts"])
    bw = (W - 2 * m) / n
    xs = lambda v: m + (v - h["lo"]) / h["width"] * bw
    p75 = next(p["value"] for p in s["percentiles"] if p["p"] == 75)
    p995 = next(p["value"] for p in s["percentiles"] if p["p"] == 99.5)
    for i, c in enumerate(h["counts"]):
        x = m + i * bw
        mid = h["lo"] + (i + 0.5) * h["width"]
        d.rectangle([x + 1, H - 80 - c / top * 230, x + bw - 1, H - 80], fill=LAV if mid <= p75 else (200, 185, 230))
    for v, label in ((s["mean"], "mean %s" % format(s["mean"], ",")), (p75, "75th %s" % format(p75, ",")), (p995, "99.5th %s" % format(p995, ","))):
        d.line([(xs(v), 140), (xs(v), H - 80)], fill=NAVY, width=3)
    centred(d, xs(s["mean"]) - 40, 62, "mean %s" % format(s["mean"], ","), font(20, True), NAVY)
    centred(d, xs(p75) + 70, 92, "75th %s" % format(p75, ","), font(20, True), NAVY)
    centred(d, xs(p995) - 20, 122, "99.5th %s" % format(p995, ","), font(20, True), NAVY)
    for v in range(60000, 90000, 10000):
        centred(d, xs(v), H - 66, format(v, ","), font(20))
    d.text((24, H - 36), "sd %s · Mack's standard error %s" % (format(s["sd"], ","), format(F["ep11"]["real"]["mack_se"], ",")), fill=INK, font=font(21))
    img.save(OUT + "/histogram.png")


journey()
ladder()
methods()
histogram()
print("charts written")
