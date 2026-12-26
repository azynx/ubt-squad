"""Independent geometric invariants and specific given/diagram correspondences.
Schema validation and browser rendering are additional checks, not substituted
for metric checks. No content or release-state mutations.
"""
import json, math, re, hashlib
from pathlib import Path
def close(a,b):assert math.isclose(a,b,abs_tol=1e-8,rel_tol=1e-8),(a,b)
def dist(a,b):return math.dist(a,b)
def side_value(label):
 if re.fullmatch(r'-?\d+(?:\.\d+)?',label):return float(label)
 m=re.fullmatch(r'(\d+)\u221a(\d+)',label)
 return float(m[1])*math.sqrt(float(m[2])) if m else None
def area(points):return abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(points,points[1:]+points[:1])))/2
def angle_at(p,a,b):
 u=[a[i]-p[i] for i in range(2)];v=[b[i]-p[i] for i in range(2)]
 return math.degrees(math.acos(sum(x*y for x,y in zip(u,v))/(math.hypot(*u)*math.hypot(*v))))
rows,errors,hashes=[],[],{}
for batch in ['d','e']:
 file=Path(f'server/contentFactory/data/math-batch-{batch}-drafts.json')
 raw=file.read_text(encoding='utf-8');hashes[batch]=hashlib.sha256(raw.encode()).hexdigest()
 for u in json.loads(raw):
  v=u['payload'].get('visual',{}).get('diagram')
  if not v:continue
  try:
   kind=v['type']
   if kind in ['triangle','quadrilateral']:
    pts=v['points'];assert area(pts)>0
    lengths=[dist(pts[i],pts[(i+1)%len(pts)]) for i in range(len(pts))]
    for i,label in enumerate(v.get('sides',[])):
     value=side_value(label)
     if value is not None:close(value,lengths[i])
    if kind=='triangle':
     assert min(lengths)>0 and 2*max(lengths)<sum(lengths)
     if 'rightAngle' in v:
      i=v['rightAngle'];close(angle_at(pts[i],pts[(i+1)%3],pts[(i+2)%3]),90)
     marked=v.get('equalSides',[])
     for i in marked:close(lengths[i],lengths[marked[0]])
   if kind=='circle':
    assert v.get('radius',1)>0
    for field in ['chord','secant','arc','sector','centralAngle']:
     if field in v:assert (v[field][1]-v[field][0])%360>0
    if 'inscribedAngle' in v:assert len(set(v['inscribedAngle']))==3
   if kind=='solid':
    assert all(d>0 for d in v.get('dimensions',[1,1,1]))
    if v.get('section'):assert v['kind'] in ['cube','rectangular_prism']
   if kind=='vector3d':
    for field in ['from','to','secondTo']:
     if field in v:assert len(v[field])==3 and all(math.isfinite(c) for c in v[field])
    assert v['from']!=v['to']
   if kind=='coordinate_plane':
    for p in v.get('points',[]):
     assert v['xRange'][0]<=p['at'][0]<=v['xRange'][1]
     assert v['yRange'][0]<=p['at'][1]<=v['yRange'][1]
   if u['learningAction']!='learn':
    assert not v.get('area') and not v.get('showAngle') and not v.get('operation')
    assert not any(v.get(k) for k in ['distance','midpoint','transformation','section'])
    assert kind!='unit_circle'
   id=u['id']
   if id=='cf_math_d_triangle_types_angles_02_v1':close(angle_at(v['points'][2],v['points'][0],v['points'][1]),40)
   if id=='cf_math_d_quadrilateral_properties_02_v1':close(dist(v['points'][0],v['points'][2]),10)
   if id in ['cf_math_d_circle_elements_02_v1','cf_math_d_circle_elements_07_v1']:
    a,b=v['chord'];r=v['radius'];close(r*abs(math.cos(math.radians((b-a)/2))),3 if '_02_' in id else 5)
   if id=='cf_math_e_space_angles_02_v1':close(angle_at(v['points'][1],v['points'][0],v['points'][2]),60)
   if id=='cf_math_e_vector_3d_coordinates_03_v1':
    assert v['from']==[2,1,-3] and v['to']==[5,4,2] and v['label']=='AB'
   rows.append({'id':id,'type':kind,'schemaIndependentGeometry':'pass','preAnswerGivensOnly':u['learningAction']!='learn'})
  except (AssertionError,ValueError,KeyError,ZeroDivisionError) as exc:errors.append({'id':u['id'],'error':str(exc)})
assert len(rows)+len(errors)==137,(len(rows),errors)
report={'visualUnits':137,'checked':len(rows),'errors':errors,'factoryFileSha256':hashes,'checks':rows,'limitations':'Solid views are explicitly schematic. No metric conclusions are taken from perspective projections. Prose/labels inspected in assistant editorial review; browser smoke renders actual engine.'}
Path('docs/math-course/batches-de-geometry-audit.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
if errors:raise SystemExit(json.dumps(errors,indent=2))
print(json.dumps({'visualUnits':len(rows),'errors':0}))
