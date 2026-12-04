"""Build the SYNM review CSV and HTML email from items.json.

Usage: python build_digest.py items.json OUTDIR [--date YYYY-MM-DD] [--window-hours 48]
"""
import argparse
import csv
import html
import json
from datetime import date, datetime, timedelta
from pathlib import Path

EXPIRING_DAYS = 14

FIELDS = [
    "new_in_window", "status", "title", "organizer", "deadline", "location", "country",
    "sector", "activity_type", "why_money", "who", "phase", "amount_eur", "amount_note",
    "keywords", "summary", "url", "apply_url", "published", "flags",
]


def status_for(item, today):
    deadline = date.fromisoformat(item["deadline"])
    opens = item.get("opens")
    if opens and date.fromisoformat(opens) > today:
        return "Expected"
    if deadline < today:
        return "Expired"
    if (deadline - today).days <= EXPIRING_DAYS:
        return "Expiring soon"
    return "Available"


def is_new(item, run_dt, hours):
    if not item.get("published"):
        return False
    pub = datetime.fromisoformat(item["published"])
    return run_dt - pub <= timedelta(hours=hours)


def fmt_date(iso):
    return date.fromisoformat(iso).strftime("%d %b %Y")


def build(items, today, hours):
    run_dt = datetime.combine(today, datetime.max.time())
    rows = []
    for it in items:
        row = {k: it.get(k, "") for k in FIELDS}
        row["status"] = status_for(it, today)
        row["new_in_window"] = "yes" if is_new(it, run_dt, hours) else ""
        row["amount_eur"] = "" if it.get("amount_eur") is None else it["amount_eur"]
        rows.append(row)
    rows.sort(key=lambda r: r["deadline"])
    return rows


def write_csv(rows, path):
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)


STATUS_COLOR = {"Expiring soon": "#b45309", "Available": "#15803d", "Expected": "#1d4ed8", "Expired": "#6b7280"}


def write_html(rows, path, today, hours):
    e = html.escape
    new_count = sum(1 for r in rows if r["new_in_window"])
    open_rows = [r for r in rows if r["status"] != "Expired"]
    parts = [
        '<!DOCTYPE html><html><head><meta charset="utf-8"><title>SYNM items</title></head>',
        '<body style="margin:0;padding:24px;background:#f5f5f4;font-family:Arial,Helvetica,sans-serif;color:#1c1917;">',
        '<div style="max-width:720px;margin:0 auto;background:#ffffff;padding:24px;border-radius:6px;">',
        f'<h1 style="font-size:20px;margin:0 0 4px;">SYNM items for upload, {today.strftime("%d %b %Y")}</h1>',
        f'<p style="margin:0 0 16px;color:#57534e;font-size:14px;">{len(open_rows)} open calls. '
        f'{new_count} published in the last {hours} hours. Sorted by deadline. '
        'Items marked "Check" need a look before posting.</p>',
    ]
    for r in open_rows:
        color = STATUS_COLOR.get(r["status"], "#1c1917")
        badge_new = ('<span style="background:#fde68a;padding:1px 6px;border-radius:3px;font-size:11px;'
                     'margin-left:6px;">NEW</span>') if r["new_in_window"] else ""
        amount = f'€{int(r["amount_eur"]):,}' if r["amount_eur"] != "" else "—"
        parts.append(
            '<div style="border-top:1px solid #e7e5e4;padding:14px 0;">'
            f'<div style="font-size:12px;color:{color};font-weight:bold;">{e(r["status"]).upper()} · '
            f'Deadline {e(fmt_date(r["deadline"]))}{badge_new}</div>'
            f'<div style="font-size:16px;font-weight:bold;margin:4px 0;">'
            f'<a href="{e(r["url"])}" style="color:#1c1917;">{e(r["title"])}</a></div>'
            f'<div style="font-size:13px;color:#57534e;">{e(r["organizer"])} · {e(r["location"])}</div>'
            f'<p style="font-size:14px;margin:8px 0;">{e(r["summary"])}</p>'
            '<table style="font-size:13px;border-collapse:collapse;">'
            f'<tr><td style="color:#78716c;padding:1px 10px 1px 0;">Sector</td><td>{e(r["sector"])}</td></tr>'
            f'<tr><td style="color:#78716c;padding:1px 10px 1px 0;">Activity</td><td>{e(r["activity_type"])}</td></tr>'
            f'<tr><td style="color:#78716c;padding:1px 10px 1px 0;">Why money</td><td>{e(r["why_money"])}</td></tr>'
            f'<tr><td style="color:#78716c;padding:1px 10px 1px 0;">Who</td><td>{e(r["who"])}</td></tr>'
            f'<tr><td style="color:#78716c;padding:1px 10px 1px 0;">Phase</td><td>{e(r["phase"])}</td></tr>'
            f'<tr><td style="color:#78716c;padding:1px 10px 1px 0;">Country</td><td>{e(r["country"])}</td></tr>'
            f'<tr><td style="color:#78716c;padding:1px 10px 1px 0;">Amount</td><td>{e(amount)} — {e(r["amount_note"])}</td></tr>'
            f'<tr><td style="color:#78716c;padding:1px 10px 1px 0;">Keywords</td><td>{e(r["keywords"])}</td></tr>'
            '</table>'
            f'<div style="font-size:13px;margin-top:6px;"><a href="{e(r["apply_url"])}">Application link</a></div>'
        )
        if r["flags"]:
            parts.append(f'<div style="font-size:13px;background:#fef3c7;padding:6px 8px;margin-top:8px;">'
                         f'<b>Check:</b> {e(r["flags"])}</div>')
        parts.append('</div>')
    parts.append('<p style="font-size:12px;color:#78716c;border-top:1px solid #e7e5e4;padding-top:12px;">'
                 'Full table attached as CSV.</p></div></body></html>')
    Path(path).write_text("".join(parts), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("items")
    ap.add_argument("outdir")
    ap.add_argument("--date", default=date.today().isoformat())
    ap.add_argument("--window-hours", type=int, default=48)
    a = ap.parse_args()
    today = date.fromisoformat(a.date)
    items = json.loads(Path(a.items).read_text(encoding="utf-8"))
    rows = build(items, today, a.window_hours)
    out = Path(a.outdir)
    out.mkdir(parents=True, exist_ok=True)
    stamp = today.isoformat()
    write_csv(rows, out / f"SYNM items {stamp}.csv")
    write_html(rows, out / f"SYNM email {stamp}.html", today, a.window_hours)
    for r in rows:
        print(f'{r["status"]:<14} {r["deadline"]}  new={r["new_in_window"] or "-":<3} {r["title"]}')


if __name__ == "__main__":
    main()
