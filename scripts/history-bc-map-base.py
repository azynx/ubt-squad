"""Clip Natural Earth public-domain land/lakes to the teaching map's regional extent."""
import hashlib,json,urllib.request
from pathlib import Path
root=Path(__file__).resolve().parents[1]
box=(32,30,118,61)
def clip(ring):
 points=ring
 for axis,bound,greater in [(0,box[0],True),(0,box[2],False),(1,box[1],True),(1,box[3],False)]:
  out=[]
  if not points: break
  a=points[-1]
  for b in points:
   inside_a=(a[axis]>=bound) if greater else (a[axis]<=bound)
   inside_b=(b[axis]>=bound) if greater else (b[axis]<=bound)
   if inside_a != inside_b:
    ratio=(bound-a[axis])/(b[axis]-a[axis])
    out.append([a[0]+ratio*(b[0]-a[0]),a[1]+ratio*(b[1]-a[1])])
   if inside_b: out.append(b)
   a=b
  points=out
 return [[round(x,4),round(y,4)] for x,y in points]
out={"land":[],"lakes":[],"provenance":[]}
for layer,file in [("land","ne_110m_land.geojson"),("lakes","ne_110m_lakes.geojson")]:
 url="https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"+file
 data=urllib.request.urlopen(url,timeout=90).read()
 for f in json.loads(data)["features"]:
  g=f["geometry"]
  polys=g["coordinates"] if g["type"]=="MultiPolygon" else [g["coordinates"]]
  for p in polys:
   rings=[c for r in p if len(c:=clip(r))>=3]
   if rings: out[layer].append(rings)
 out["provenance"].append(dict(sourceUrl=url,sourceSha256=hashlib.sha256(data).hexdigest(),author="Natural Earth contributors; Tom Patterson and Nathaniel Vaughn Kelso",license="Public domain",licenseUrl="https://www.naturalearthdata.com/about/terms-of-use/",retrievedAt="2026-10-11",changes="Coordinate polygons clipped to 32–118E / 30–61N and rounded to 4 decimal places; 1:110m generalized modern physical geography, not historical shoreline or political boundaries"))
(root/"src/features/historySources/batchBCMapBase.json").write_text(json.dumps(out,separators=(',',':'))+'\n',encoding='utf8')
print("Saved physical map base",len(out['land']),"land polygons",len(out['lakes']),"lake polygons")
