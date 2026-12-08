#!/usr/bin/env python3
"""Rebuild src/data/cities.b64 from GeoNames (CC BY 4.0).

Usage: build-cities.py <geonamescache/data dir> <cities.json package dir (for admin1.json)>
  pip install geonamescache      # cities500.json, countries.json
  npm pack cities.json           # admin1.json
"""
import base64, gzip, json, pathlib, sys

geo, admin = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
cities = json.loads((geo / 'cities500.json').read_text()).values()
countries = {k: v['name'] for k, v in json.loads((geo / 'countries.json').read_text()).items()}
regions = {r['code']: r['name'] for r in json.loads((admin / 'admin1.json').read_text())}

cc_list, region_list, zone_list = {}, {'': 0}, {}
index = lambda table, key: table.setdefault(key, len(table))
rows = []
for c in sorted(cities, key=lambda c: (-c['population'], c['name'])):
    if not c['timezone']:
        continue
    country = countries.get(c['countrycode'], c['countrycode'])
    region = regions.get(f"{c['countrycode']}.{c['admin1code']}", '')
    name = c['name'].replace('\t', ' ').replace('\n', ' ')
    rows.append(f"{name}\t{index(cc_list, country)}\t{index(region_list, region)}\t{c['latitude']:.3f}\t{c['longitude']:.3f}\t{index(zone_list, c['timezone'])}")

header = json.dumps([list(cc_list), list(region_list), list(zone_list)], ensure_ascii=False)
packed = gzip.compress((header + '\n' + '\n'.join(rows)).encode(), 9, mtime=0)
out = pathlib.Path(__file__).resolve().parent.parent / 'src/data/cities.b64'
out.write_text(base64.b64encode(packed).decode())
print(len(rows), 'places,', len(zone_list), 'time zones,', out.stat().st_size // 1024, 'KB')
