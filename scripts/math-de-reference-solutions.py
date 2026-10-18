"""Independent geometry/vector solutions from the reviewed problem facts.
Never reads answerModel expressions to obtain a reference answer. SymPy handles
equations exactly; vectors, incidence sets and geometry formulas are separate
implementations. Prompt SHA binds each reference to the inspected wording.
This is assistant verification, never founder approval.
"""
import json, hashlib, math
from pathlib import Path
import sympy as s
R=s.Rational
x=s.symbols('x',real=True)
def solve(expr):return s.solve(expr,x)[0]
def norm(v):return s.sqrt(sum(s.sympify(a)**2 for a in v))
def dot(a,b):return sum(u*v for u,v in zip(a,b))
def sub(a,b):return tuple(u-v for u,v in zip(a,b))
def add(a,b):return tuple(u+v for u,v in zip(a,b))
def scale(k,a):return tuple(k*v for v in a)
def distance(a,b):return norm(sub(a,b))
def cos(a,b):return s.simplify(dot(a,b)/(norm(a)*norm(b)))
def angle(a,b):return s.acos(cos(a,b))*180/s.pi
def hyp(a,b):return norm((a,b))
def leg(c,a):return s.sqrt(c*c-a*a)
def tri(a,h):return s.sympify(a)*h/2
def heron(a,b,c):
 p=R(a+b+c,2);return s.sqrt(p*(p-a)*(p-b)*(p-c))
def box(a,b,c):return a*b*c
def surface(a,b,c):return 2*(a*b+a*c+b*c)
def cyl(r,h):return r*r*h # pi coefficient
def cone(r,h):return s.sympify(r*r)*h/3
def ball(r):return R(4*r**3,3)
def chord(r,d):return 2*leg(r,d)
def sector(r,deg):return r*r*s.sympify(deg)/360
def arc(r,deg):return 2*r*s.sympify(deg)/360
def prism(n):return (2*n,3*n,n+2)
def pyramid(n):return(n+1,2*n,n+1)
def similar_area(area,k):return area*k*k
def midpoint(a,b):return tuple(R(u+v,2) for u,v in zip(a,b))
def reflect(c,p):return sub(scale(2,c),p)

D={
 'points_lines_angles':[360,1,solve(x+65-180),R(360,4),360-sum([120,150]),90,sum([7,11]),180-R(86,2)],
 'parallel_perpendicular_plane':[3,-R(1,4),0,90,0,0,-2*R(1,2),dot(sub((2,4),(0,0)),sub((6,2),(2,4)))],
 'angle_relationships':[73,0,180-128,180-110,solve(3*x+5-(5*x-15)),180,42,(2*x+10).subs(x,solve(2*x+10+4*x-10-180))],
 'triangle_types_angles':[180-45-65,R(180-50,2),60,180-90-35,180-50-60,180-75,180-144,R(120*2,5)],
 'triangle_congruence':[9,0,sum([5,6,7]),24,4*5,3,38,solve(2*x+1-11)+sum([11,7,8])],
 'triangle_similarity':[R(12,4),similar_area(1,2),8*R(9,6),12*R(2,3),similar_area(12,5),2,R(42,3),9*s.sqrt(R(50,18))],
 'triangle_special_lines':[R(18,2),90,R(76,2),7,15*R(2,3),2,R(6,9),20*R(10,25)],
 'quadrilateral_properties':[13,0,180-68,2*sum([7,11]),2*(3*x-1).subs(x,solve(3*x-1-(x+7))),360,13,(3*x+15).subs(x,solve(3*x+15+2*x+5-180))],
 'rectangle_rhombus_square':[28,0,hyp(5,12),9,4*hyp(5,12),1,25,tri(6,8)+4*hyp(3,4)],
 'trapezoid_properties':[midpoint((6,),(14,))[0],midpoint((5,),(11,))[0],62,14,36,14,75,solve((x+3*x)/2-12)],
 'polygon_angles':[(5-2)*180,(8-2)*180,R(360,45),60,R((10-2)*180,10),360,5,R(360,int(solve((x-2)*180-1260)))],
 'circle_elements':[9,0,14,12,chord(13,5),8,11,2*hyp(8,6)],
 'tangent_secant_relations':[90,2,11,28,(2*x+3).subs(x,solve(2*x+3-(5*x-9))),0,2,leg(13,5)],
 'central_inscribed_angles':[50,70,90,48,R(360-80,2),54,68,R(360,10)],
 'pythagorean_theorem':[hyp(6,8),leg(13,5),int(8**2+15**2==17**2)*90,hyp(9,12),sum([20,21])-hyp(20,21),hyp(5,12)**2,int(3+4>8),hyp(5,solve(tri(5,x)-30))],
 'special_right_triangles':[9,18,5,8,6,14,30,solve(2*x+s.sqrt(2)*x-(20+10*s.sqrt(2)))],
 'triangle_metric_lines':[7,R(6*8,10),leg(13,5),13,15*R(8,20),solve(tri(9,x)-27),7,hyp(9,12)/2+R(9*12,15)],
 'triangle_area':[tri(10,7),tri(4,9),heron(13,14,15),tri(8,6)*500,similar_area(tri(5,4),3),solve(tri(16,x)-40),R(6,9),solve(tri(12,x)-tri(4,x)-28)],
 'sine_cosine_rules':[3**2+5**2-2*3*5*s.cos(s.pi/3),4**2+7**2-2*4*7*s.cos(s.pi/3),3**2+4**2-2*3*4*s.cos(2*s.pi/3),7,8/(2*s.sin(s.pi/6)),hyp(5,12),6*s.sin(s.pi/2)/s.sin(s.pi/6),R(5**2+8**2-7**2,2*5*8)],
 'similarity_metric_ratios':[similar_area(1,R(45,15)),s.sqrt(16),similar_area(24,R(9,6)),similar_area(5,20),20*s.sqrt(R(72,32)),10,R(1,4),solve(similar_area(x,R(18,12))-x-20)],
 'quadrilateral_areas':[45,40,tri(12,16),R((15+25)*8,2),80-tri(3,4),42,solve((8+12)*x/2-70),tri(10,10)],
 'circle_length_arc':[10,14,arc(8,180),arc(12,90),12,9,solve(arc(10,x)-5),12+arc(6,120)],
 'circle_area_sector':[49,25,sector(4,90),sector(9,120),100-36,18,8,s.sqrt(12/R(120,360))],
 'circle_metric_relations':[solve(4*x-3*8),5*20,s.sqrt(9*16),solve(3*x-2*18),chord(10,8),leg(10,6),leg(13,12),solve(8*(8+x)-12**2)],
 'inscribed_circumscribed':[2,2,10,R(6+8-10,2),6,6,9,heron(13,14,15)/21],
 'coordinate_distance_midpoint':[distance((1,2),(4,6)),midpoint((-2,3),(6,5))[0],distance((3,-5),(3,7)),100*distance((0,0),(6,8)),sub(scale(2,(5,3)),(2,-1))[1],midpoint((-4,0),(8,0))[0],distance((-1,2),(2,6))**2,2*distance((-3,-1),(1,2))],
 'line_circle_equations':[7,-4,solve(2*x+1-(-x+7)),int(distance((3,4),(6,8))==5),2*leg(5,3),-3,6,3**2],
 'planar_vector_operations':[add((2,5),(4,-1))[0],sub((3,-2),(1,4))[1],scale(3,(-2,3))[1],add((5,2),(-1,3))[1],scale(-1,add((2,1),(3,-4)))[0],sub((4,6),(1,2))[0],0,sum(sub((8,1),scale(2,(3,-2))))],
 'planar_scalar_product':[dot((2,3),(4,-1)),dot((1,2),(3,4)),solve(dot((2,3),(x,-4))),dot((4,2),(3,1)),cos((3,0),(3,4)),dot((6,8),(6,8)),1,norm((solve(dot((1,2),(x,1))-5),1))**2],
 'planar_transformations':[reflect((0,0),(0,-4))[1],add((1,2),(4,-3))[1],reflect((0,0),(-2,5))[0],similar_area(18,3),-3,11,scale(-2,(2,-1))[1],sum(add((-2,1),(3,-1)))],
}

E={
 'space_incidence':[1,0,1,1,len(set('ABCD')&set('ABFE')),1,1,len(set('ABCD')&set('ABFE')&set('ADHE'))],
 'space_parallelism':[1,0,3,0,distance((0,0,2),(0,0,9)),0,1,3+2*(midpoint((1,),(13,))[0]-3)],
 'space_perpendicularity':[1,0,90,90,leg(13,5),2,1,hyp(12,9)-hyp(12,5)],
 'prisms_structure':[prism(5)[0],prism(6)[1],prism(4)[2],3,solve(3*x-21),2,90,prism(8)[0]+prism(8)[2]-prism(8)[1]],
 'pyramids_structure':[pyramid(6)[0],0,pyramid(5)[1],4,solve(x+1-9),1,pyramid(3)[2],2*(solve(2*x-14)+1)],
 'cylinder_structure':[8,12,2,32,leg(13,12)/2,90,9,s.sqrt(144)/2],
 'cone_structure':[hyp(5,12),8,leg(10,6),2*(5+3),leg(17,8),1,int(5>7),hyp(5,solve(tri(10,x)-60))],
 'sphere_structure':[8,1,0,18,leg(13,5),1,7,2*hyp(8,6)],
 'polyhedron_sections':[4,0,3,5,7,1,4,(4+1)+2*4],
 'space_angles':[90,60,s.acos(R(6,12))*180/s.pi,s.asin(R(5,10))*180/s.pi,45,0,90,leg(13,5)/13],
 'space_distances':[7,abs(-5),7,12,leg(17,8),0,hyp(3,4),hyp(6,8)+12],
 'skew_lines_distance':[7,0,6,7,12,90,7,distance((0,0,1),(0,0,10-4))],
 'prism_surface':[surface(5,5,5),12*5+12,20*8,surface(2,3,4),surface(4,5,3)-20,54,4,surface(6,3,3)],
 'prism_volume':[126,box(4,4,4),tri(6,8)*10,R(box(40,30,20),1000),solve(120*x-600),27,27,box(10,8,6)-box(2,3,6)],
 'pyramid_surface':[4*tri(8,5),hyp(4,3),100+4*tri(10,13),4*tri(12,10),solve(4*tri(6,x)-120),tri(8,7),126,100+4*tri(10,hyp(12,5))],
 'pyramid_volume':[R(30*9,3),R(16*6,3),tri(5,12)*R(7,3),R(81*4,3),solve(45*x/3-120),R(1,3),R(1,8),216-216*R(1,2)**3],
 'cylinder_surface_volume':[cyl(4,5),cyl(3,10),42,2*2*8+2*4,2*3*5+9,25,solve(cyl(3,x)-72),cyl(4,6)],
 'cone_surface_volume':[cone(3,8),65,4*5+16,60,cone(8,leg(17,8)),49,solve(cone(3,x)-36),5*13+25],
 'sphere_surface_volume':[4*16,4*9,ball(6),ball(3)/2,5,4,5,ball(6)-ball(3)],
 'section_metric_relations':[leg(10,6),hyp(3,4)*7,tri(10,12),8*9,leg(13,5)**2,40,100*R(1,2)**2,leg(10,6)**2-leg(10,8)**2],
 'composite_solids':[box(2,3,4)+box(2,3,5),surface(4,2,2),box(6,5,4)-box(2,2,4),cyl(3,4)+cone(3,6),24+15+9,30,24,(box(5,5,6)-box(3,3,6))*20],
 'vector_3d_coordinates':[sub((5,4,2),(2,1,-3))[2],sub((4,-1,5),(1,3,2))[0],add((1,4,-2),(2,-3,5))[1],sub((3,-1,10),(-2,3,4))[0],sub(scale(2,(2,1,-1)),(-1,4,3))[2],7,0,add(add((1,2,-3),(2,-1,4)),(-3,5,-2))[2]],
 'vector_3d_operations':[add((2,-1,4),(-3,5,2))[2],scale(3,(2,-3,1))[1],sub((1,2,-3),(4,-1,5))[2],add(scale(2,(1,2,3)),(-2,1,-4))[1],solve(-x+2-5),0,scale(R(1,2),(6,-2,8))[2],scale(-1,add((2,-1,3),(-4,5,-2)))[1]],
 'vector_3d_length':[norm((1,2,2)),norm((3,4,12)),norm((-8,0,6)),distance((1,2,3),(3,5,9)),leg(7,norm((2,3))),15,norm((0,0,-9)),36-norm((2,2))**2],
 'vector_3d_scalar_product':[dot((2,1,-3),(4,-2,1)),dot((1,2,3),(3,2,1)),solve(dot((1,2,3),(x,-1,1))),dot((2,-1,2),(2,-1,2)),12,dot((0,0,4),(0,0,-2)),90,solve(dot((1,2,-1),add((1,2,-1),(2,x,3)))-11)],
 'vector_3d_angle':[angle((1,0,0),(0,0,2)),cos((2,0,0),(1,1,0))**2,angle((1,2,3),(-2,-4,-6)),angle((1,1,0),(1,0,1)),cos((1,2,2),(2,1,2))**2,0,angle((1,1,0),(1,-1,0)),1],
 'vector_space_relations':[scale(3,(2,3,4))[2],scale(2,(1,2,3))[2],solve(dot((1,-2,1),(x,1,3))),-2,s.sqrt(R(54,int(dot((1,-1,2),(1,-1,2))))),3,dot((4,0,0),(0,5,0)),6+solve(dot((1,2,3),(1,1,x)))],
 'space_transformations':[add((2,-1,3),(-4,2,5))[2],reflect((1,2,3),(4,0,-1))[2],scale(-2,(2,-3,4))[1],7,scale(2,add((1,2,3),(2,-1,1)))[2],reflect((0,0,0),(-2,3,-5))[2],12,reflect((2,-1,0),reflect((0,0,1),(1,2,3)))[2]],
}

checks,errors,hashes=[],[],{}
for batch,ref,size in [('d',D,300),('e',E,280)]:
 path=Path(f'server/contentFactory/data/math-batch-{batch}-drafts.json')
 raw=path.read_text(encoding='utf-8');units=json.loads(raw)
 hashes[batch]=hashlib.sha256(raw.encode()).hexdigest()
 assert len(units)==size and len(ref)==size//10
 for slug,answers in ref.items():
  assert len(answers)==8
  for slot,expected in enumerate(answers,3):
   id=f'cf_math_{batch}_{slug}_{slot:02d}_v1'
   u=next(u for u in units if u['id']==id)
   choice=next(o['text'] for o in u['payload']['options'] if o['id'] in u['payload']['correctAnswerIds'])
   # Numeric choices consist of integers, decimals or rational fractions only.
   actual=R(choice);expected=s.simplify(expected)
   if abs(float(actual-expected))>1e-9:errors.append({'id':id,'actual':str(actual),'expected':str(expected)})
   checks.append({'id':id,'answer':float(expected),'exactAnswer':str(expected),'promptSha256':hashlib.sha256(u['payload']['body'].encode()).hexdigest()})
assert len(checks)==464
report={'implementation':'Separate problem-fact geometry, incidence and exact SymPy vector/equation references; no answerModel input','assessments':len(checks),'errors':errors,'factoryFileSha256':hashes,'checks':checks,'founderApproval':False}
Path('docs/math-course/batches-de-semantic-audit.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
if errors:raise SystemExit(json.dumps(errors,indent=2))
print(json.dumps({'assessments':len(checks),'errors':0}))
