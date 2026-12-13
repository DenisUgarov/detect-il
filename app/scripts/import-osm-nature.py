"""Extract the Geofabrik protected-areas layer into a redistributable GeoJSON."""
import argparse
from contextlib import closing
import json
import sqlite3
import struct
import tempfile
from pathlib import Path
from zipfile import ZipFile


def read_geometry(data, srs_id):
    assert data[:2] == b"GP", "Expected a GeoPackage geometry"
    flags = data[3]
    header_order = "<" if flags & 1 else ">"
    assert struct.unpack_from(header_order + "i", data, 4)[0] == srs_id
    offset = 8 + {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}[(flags >> 1) & 7]

    def parse():
        nonlocal offset
        order = "<" if data[offset] == 1 else ">"
        offset += 1

        def unpack(pattern):
            nonlocal offset
            values = struct.unpack_from(order + pattern, data, offset)
            offset += struct.calcsize(order + pattern)
            return values

        (kind,) = unpack("I")
        (count,) = unpack("I")
        if kind == 6:
            polygons = [parse() for _ in range(count)]
            assert all(p["type"] == "Polygon" for p in polygons)
            return {"type": "MultiPolygon", "coordinates": [p["coordinates"] for p in polygons]}
        if kind != 3:
            raise ValueError(f"Unsupported WKB geometry type {kind}")
        rings = []
        for _ in range(count):
            (points,) = unpack("I")
            ring = [unpack("dd") for _ in range(points)]
            assert len(ring) >= 4 and ring[0] == ring[-1]
            assert all(-180 <= x <= 180 and -90 <= y <= 90 for x, y in ring)
            rings.append(ring)
        assert rings
        return {"type": "Polygon", "coordinates": rings}

    geometry = parse()
    assert offset == len(data)
    return geometry


def extract(archive, snapshot):
    with ZipFile(archive) as zip_file, tempfile.TemporaryDirectory(dir=archive.parent) as temp:
        [member] = [name for name in zip_file.namelist() if name.endswith(".gpkg")]
        package = Path(temp) / "region.gpkg"
        with zip_file.open(member) as src, package.open("wb") as dst:
            while chunk := src.read(1024 * 1024):
                dst.write(chunk)
        with closing(sqlite3.connect(package)) as db:
            tables = db.execute("SELECT table_name, column_name, srs_id FROM gpkg_geometry_columns").fetchall()
            [(table, geometry, srs_id)] = [item for item in tables if "protected_areas" in item[0]]
            assert table.isidentifier() and geometry.isidentifier()
            (definition,) = db.execute("SELECT definition FROM gpkg_spatial_ref_sys WHERE srs_id=?", (srs_id,)).fetchone()
            assert srs_id == 4326 or 'AUTHORITY["OGC","CRS84"]' in definition
            rows = db.execute(f'SELECT osm_id, fclass, "{geometry}" FROM "{table}" ORDER BY osm_id')
            features = [
                {"type": "Feature", "properties": {"osmId": osm_id, "kind": kind},
                 "geometry": read_geometry(blob, srs_id)}
                for osm_id, kind, blob in rows if blob is not None
            ]

    if not features:
        raise ValueError("No protected-area polygons found")
    return {"type": "FeatureCollection", "snapshot": snapshot, "features": features}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("snapshot", help="ISO date of the Geofabrik export")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    output = extract(args.archive.resolve(), args.snapshot)
    args.output.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f'{len(output["features"])} features')
