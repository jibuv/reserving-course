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


def timeline():
    c = F["ep01"]["crash"]
    import datetime as dt
    day = lambda s: dt.date.fromisoformat(s)
    t0, t1 = day("2023-01-01"), day("2026-06-30")
    W, H = 900, 330
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 16), "One crash, two claims (AED): own damage settles fast, injury takes years", fill=INK, font=font(22, True))
    xs = lambda s: 60 + (day(s) - t0).days / (t1 - t0).days * (W - 120)
    for yr in (2023, 2024, 2025, 2026):
        x = xs("%d-01-01" % yr)
        d.line([(x, 70), (x, H - 80)], fill=GREY, width=1)
        centred(d, x, H - 72, str(yr), font(20))
    lanes = {"own_damage": (110, CORAL, "own damage"), "injury": (200, LAV, "injury")}
    for part, (y, col, name) in lanes.items():
        evs = [e for e in c["events"] if e["part"] == part]
        d.line([(xs(evs[0]["date"]), y), (xs(evs[-1]["date"]), y)], fill=col, width=6)
        d.text((xs(evs[-1]["date"]) + 12, y - 12), name, fill=INK, font=font(20, True))
        for e in evs:
            x = xs(e["date"])
            r = 9 if e["kind"] != "payment" else 12
            d.ellipse([x - r, y - r, x + r, y + r], fill=NAVY if e["kind"] == "payment" else col)
    d.text((24, H - 20 - 4), "dots: events · navy: payments · ultimate AED %s" % format(c["ultimate"], ","), fill=INK, font=font(18))
    img.save(OUT + "/timeline.png")


def tailfit():
    tl = T["tail"]
    W, H, m = 900, 380, 70
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 16), "ln(f − 1) against step k: a straight line, extended past the triangle", fill=INK, font=font(22, True))
    xs = lambda k: m + (k - 0.5) / 6 * (W - 2 * m)
    ys = lambda v: 70 + (0.5 - v) / 7.6 * (H - 140)
    d.line([(xs(0.5), ys(tl["a"] + tl["b"] * 0.5)), (xs(6.3), ys(tl["a"] + tl["b"] * 6.3))], fill=GOLD, width=4)
    for k, v in zip(tl["x"], tl["ln_excess"]):
        d.ellipse([xs(k) - 10, ys(v) - 10, xs(k) + 10, ys(v) + 10], fill=NAVY)
    edge = xs(3.5)
    d.line([(edge, 60), (edge, H - 60)], fill=CORAL, width=3)
    d.text((edge + 8, 64), "edge of the triangle", fill=CORAL, font=font(18, True))
    for k in range(1, 7):
        centred(d, xs(k), H - 52, "k=%d" % k, font(18))
    d.text((24, H - 28), "a %.4f · b %.4f · decay e^b %.4f · tail %.4f" % (tl["a"], tl["b"], tl["decay"], tl["tail"]), fill=INK, font=font(20))
    img.save(OUT + "/tailfit.png")


def cashflows():
    pv = T["pv_end_year"]
    W, H = 900, 370
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 16), "Payments by calendar year and their value today at 3% (AED thousands)", fill=INK, font=font(22, True))
    scale = 200 / max(t["flow"] for t in pv["terms"])
    for i, t in enumerate(pv["terms"]):
        x = 120 + i * 250
        d.rectangle([x, H - 70 - t["flow"] * scale, x + 70, H - 70], fill=SKY)
        d.rectangle([x + 80, H - 70 - t["pv"] * scale, x + 150, H - 70], fill=NAVY)
        centred(d, x + 35, H - 96 - t["flow"] * scale, "%.2f" % t["flow"], font(18, True))
        centred(d, x + 115, H - 96 - t["pv"] * scale, "%.2f" % t["pv"], font(18, True), NAVY)
        centred(d, x + 75, H - 60, str(t["year"]), font(20, True))
    d.text((24, H - 28), "light: paid that year · dark: present value · total %.2f → %.2f" % (sum(t["flow"] for t in pv["terms"]), pv["pv"]), fill=INK, font=font(20))
    img.save(OUT + "/cashflows.png")


journey()
timeline()
tailfit()
cashflows()
ladder()
methods()
histogram()
print("charts written")
