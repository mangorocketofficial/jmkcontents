"""Convert KEIS training institution CSV (data.go.kr/15149261) to static map records."""
import csv
import json
import sys
from pathlib import Path

records = {}
with open(sys.argv[1], encoding="utf-8-sig", newline="") as src:
    reader = csv.reader(src)
    assert next(reader)[:4] == ["연번", "훈련기관명", "지역(시군구)", "주소"]
    for _, name, district, address, x, y in reader:
        name, district, address = [" ".join(v.split()) for v in (name, district, address)]
        key = name, address
        point = None
        try:
            a, b = float(x), float(y)
            lat, lon = min(a, b), max(a, b)  # Some releases swap the coordinate headings.
            if 33 <= lat <= 39 and 124 <= lon <= 132:
                point = [round(lat, 6), round(lon, 6)]
        except ValueError:
            pass
        if name and address and (key not in records or point):
            records[key] = dict(name=name, district=district.replace("경기도 ", "경기 "), address=address, point=point)
rows = sorted(records.values(), key=lambda row: (row["district"], row["name"]))
print(len(rows), sum(bool(row["point"]) for row in rows))
assert len(rows) > 1000 and sum(bool(row["point"]) for row in rows) > len(rows) / 2
Path("public/training-20260910.json").write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
