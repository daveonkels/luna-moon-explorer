"""Build walk-locations.js from the directory holding the three LROC APOLLO_nn.ZIP releases."""

import json
import math
from pathlib import Path
import re
import struct
import sys
import zipfile

R = 1737400
ROOT = Path(__file__).resolve().parent


def attributes(raw):
    count, start, width = struct.unpack_from('<IHH', raw, 4)
    fields = [(raw[i:i+11].split(b'\0')[0].decode(), raw[i+16]) for i in range(32, start-1, 32)]
    for i in range(count):
        pos = start + i * width + 1
        row = {}
        for name, size in fields:
            row[name] = raw[pos:pos+size].decode().strip()
            pos += size
        yield row


def shapes(raw):
    pos = 100
    while pos < len(raw):
        size = 2 * struct.unpack_from('>I', raw, pos+4)[0]
        pos += 8
        kind, = struct.unpack_from('<i', raw, pos)
        if kind in (1, 11, 21):
            yield [struct.unpack_from('<dd', raw, pos+4)]
        else:
            parts, count = struct.unpack_from('<II', raw, pos+36)
            assert kind in (3, 13, 23, 5, 15, 25) and parts == 1
            yield [struct.unpack_from('<dd', raw, pos+48+16*i) for i in range(count)]
        pos += size


def layers(folder, mission):
    features = {}
    with zipfile.ZipFile(folder / f'APOLLO_{mission}.ZIP') as archive:
        for name in archive.namelist():
            if not name.endswith(('_EQUIPMENT.SHP', '_PTS.SHP', '_PATHS.SHP', '_HBLADS.SHP',
                                  '_ALSCC.SHP', '_SAMPLES.SHP', '_SAMPLE_GROUPS.SHP')):
                continue
            key = name[:-4]
            prj = archive.read(key+'.PRJ').decode()
            assert 'Equidistant_Cylindrical' in prj and '1737400.0' in prj
            cm, sp = [math.radians(float(re.search(k+'",([-0-9.]+)', prj)[1]))
                      for k in ('Central_Meridian', 'Standard_Parallel_1')]
            records = attributes(archive.read(key+'.DBF'))
            features[key] = [(row, [(y/R, x/(R*math.cos(sp))+cm) for x, y in path])
                             for row, path in zip(records, shapes(archive.read(name)), strict=True)]
    return features


def elapsed(t):
    h, m, s = map(int, t.split(':'))
    return 3600*h + 60*m + s


def build(folder, mission):
    data = layers(folder, mission)
    lat, lon = next(p[0] for a, p in data[f'APOLLO_{mission}_EQUIPMENT'] if a['Equipment'] == 'LM descent stage')

    def local(a, b):
        x = R * math.cos(a) * math.sin(b-lon)
        y = R * (math.sin(a)*math.cos(lat) - math.cos(a)*math.sin(lat)*math.cos(b-lon))
        return [round(x, 1)+0, round(y, 1)+0]

    # Replay the same joins and clipping as walks.js. Check every vertex before
    # linking elapsed times to the immutable full walks by vertex index.
    src = (ROOT / 'walks.js').read_text().split(f'mission:{mission},')[1].split('});')[0]
    clocks = []
    for eva, role, start, end, raw in re.findall(
            r'// EVA (\d) .*? (CDR|LMP) records (\d+) to (\d+).*?\n(.*?)\n      \]', src, re.S):
        key = f'APOLLO_{mission}-{eva}_{role}'
        fixes = {int(a['ID']): (elapsed(a['G_E_Time']), local(*p[0])) for a, p in data[key+'_PTS']}
        lines = {int(a['ID']): p for a, p in data[key+'_PATHS']}
        if key == 'APOLLO_14-2_CDR':
            lines[700], lines[715] = lines[715], lines[700]
        if key == 'APOLLO_14-2_LMP':
            for i in (367, 600, 846, 895, 955):
                lines[i].reverse()
        # Two Bean segments use different IDs for a point and its outgoing line.
        if key == 'APOLLO_12-2_LMP':
            lines[295], lines[930] = lines.pop(297), lines.pop(935)
        points, clock = [], []
        raw = re.sub(r'//[^\n]*', '', raw)
        for i in sorted(lines):
            if key == 'APOLLO_14-1_LMP' and 200 <= i < 230:
                continue  # cabin interval excluded from walks.js
            if int(start) <= i < int(end):
                for j, pt in enumerate(lines[i]):
                    p = local(*pt)
                    if not points or points[-1] != p:
                        points.append(p)
                    if j == 0:
                        t, q = fixes[i]
                        assert math.dist(q, p) < .35, (key, i, p, q)
                        clock.append([len(points)-1, t])
        clock.append([len(points)-1, fixes[int(end)][0]])
        assert points == json.loads(raw+']') and all(a[1] <= b[1] for a, b in zip(clock, clock[1:]))
        clocks.append(clock)
    assert len(clocks) == (2 if mission == 11 else 4)
    records, groups = [], []
    for key, rows in data.items():
        if not key.endswith(('_HBLADS', '_ALSCC', '_SAMPLES', '_SAMPLE_GROUPS')):
            continue
        eva = int(key.split('-')[1][0])
        for a, path in rows:
            if key.endswith('_SAMPLE_GROUPS'):
                groups.append([a['Bag'], a['Type'], [local(*p) for p in path]])
                continue
            kind = 'sample' if 'Bag' in a else 'stereo' if key.endswith('_ALSCC') else 'photo'
            mag = a.get('Magazine')
            # ALSJ image library gives magazine 68 for these three frames.
            if mission == 14 and a['ID'] in ('9465', '9466', '9467'):
                mag = '68'
            ids = (a['IDList'] + a['IDListCont']).replace(' ', '')
            records.append([eva, a['G_E_Time'], local(*path[0]), kind, mag or a['Bag'],
                            a.get('Astronaut') or a.get('Type', ''), a['ID'], ids])
    records.sort(key=lambda r: (r[1], r[3], r[6]))
    return clocks, records, groups


def compact(value):
    return json.dumps(value, separators=(',', ':'))


def main(folder):
    out = ['// Generated by build_walk_locations.py from LROC APOLLO_nn.ZIP (2025).',
           '// clocks in walks.js order: [path vertex, elapsed seconds].',
           '// records: EVA, elapsed time, [east,north] metres, kind, magazine/bag,',
           '// astronaut/sample type, display ID, exact ID list. Groups: bag, type, polygon.',
           'const walkLocations={']
    for mission in (11, 12, 14):
        clocks, records, groups = build(folder, mission)
        out.append(f'  {mission}:{{clocks:[')
        for line in clocks:
            out.append('    [')
            for i in range(0, len(line), 8):
                out.append('      '+','.join(map(compact, line[i:i+8]))+',')
            out.append('    ],')
        out.append('  ],records:[')
        out.extend('    '+compact(r)+',' for r in records)
        out.append('  ],groups:'+compact(groups)+'},')
    (ROOT / 'walk-locations.js').write_text('\n'.join(out)+'\n};\n')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
