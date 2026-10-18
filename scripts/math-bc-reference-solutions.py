"""Separate reference solutions from the actual problem facts, not stored answerModel.
Static SymPy/standard-library calculations only. No eval or execution of asset text.
The editorial ledger binds these per-slot derivations to the exact audited prompt digest.
Requires sympy 1.14 (available in the workspace Python runtime).
"""
import json, math, hashlib
from pathlib import Path
import sympy as s
x,y,t,m=s.symbols('x y t m',real=True)
R=s.Rational
truth=lambda condition:int(bool(condition))

def roots(expr,var=x):
    return [v for v in s.solve(expr,var) if v.is_real is True]
def posroot(expr):return next(v for v in roots(expr) if v>0)
def smaller(expr):return min(roots(expr))
def larger(expr):return max(roots(expr))
def rsum(expr):return sum(roots(expr))
def pair(a,b):return s.solve([a,b],(x,y))
def cnt(lo,hi,condition):return sum(bool(condition(s.Integer(k))) for k in range(lo,hi+1))
def trig(lo,hi,condition,left=True,right=False):
    # All roots/boundaries in the authored reference cases are on this exact π/12 mesh.
    # This is a finite symbolic standard-angle enumeration, not a numerical approximation.
    values=[R(k,12)*s.pi for k in range(math.floor(lo*12),math.ceil(hi*12)+1)]
    return [v for v in values if (v>=lo*s.pi if left else v>lo*s.pi) and (v<=hi*s.pi if right else v<hi*s.pi) and condition(v)]
def eq(a,b):return s.simplify(a-b)==0
def dc(a,b,c):return b*b-4*a*c

def reference():
    out={}
    out['linear_equations']=[roots(5*x-7-18)[0],roots(2*(x+3)-14)[0],roots(x/3+2-x/6-5)[0],roots(500+120*x-1460)[0],roots(900+60*x-300-100*x)[0],roots(7-2*x+3)[0],len(roots(4*(x-1)-4*x-2)),roots(10*R(1,5)+R(1,2)*x-R(3,10)*(10+x))[0]]
    out['quadratic_equations']=[s.Poly(3*x*x-5*x+2,x).coeff_monomial(x),smaller(x*x-16),len(roots(x*x+7)),s.sqrt(147/3),posroot(x*(x+2)-24),larger(x*x-5*x),roots((x+1)**2-x*x-9)[0],2*(posroot(x*(x+3)-40)*2+3)]
    out['discriminant']=[dc(1,-7,10),dc(1,2,-3),len(roots(9*x*x-12*x+4)),dc(-1,6,7-12),roots(36-4*x)[0],dc(4,3,-1),len(roots(x*x+x+1)),sum(roots(m*m-m-2,m))]
    out['quadratic_formula']=[larger(x*x-5*x+6),larger(3*x*x-7*x+2),smaller(-x*x+2*x+3),posroot(-5*x*x+20*x+25),posroot((6+2*x)*(8+2*x)-120),roots(4*x*x-4*x+1)[0],posroot(x*x-2)**2,2*(3*posroot(x*(2*x+1)-21)+1)]
    rr=roots(x*x-5*x+3)
    out['vieta']=[rsum(2*x*x-10*x+3),s.prod(roots(x*x+4*x-5)),sum(1/v for v in roots(x*x-7*x+10)),2*rsum(x*x-9*x+20),larger(x*x-8*x+12)-smaller(x*x-8*x+12),rsum(5*x*x+15*x-20),2*7,rr[0]/rr[1]+rr[1]/rr[0]]
    out['quadratic_factorization']=[s.Poly(3*x*x-12*x+9,x).LC(),next(v for v in roots(x*x+x-6) if v!=2),roots(x*x-10*x+25)[0],smaller(x*x-7*x+12),(2*x*x-10*x+12).subs(x,4),s.Poly((x-4)*(x+2),x).coeff_monomial(x),smaller(5*(x+1)*(x-6)),roots(x-3-4)[0]]
    forbidden=set(roots(x*x-x-6)+roots(x*x-4))
    out['rational_equation_domain']=[roots(x-5)[0],truth(4!=4),len({0,-2}),roots(t-1,t)[0],min(k for k in range(10) if k>0 and k-3>0),rsum(x*x-16),roots(x-1)[0],sum(forbidden)]
    out['rational_equations']=[roots(6-3*(x-2))[0],next(v for v in roots(x*x-4) if v!=2),roots(x+3-2*x)[0],roots(1/x+R(1,6)-R(1,2))[0],roots(30/x+30/(2*x)-3)[0],roots(x+1-2*(x-1))[0],len(roots(1/(x-2))),rsum(x*x-2*x-1)]
    out['basic_trig_equations']=[len(trig(0,2,lambda a:eq(s.sin(a),R(1,2)))),truth(R(6,5)<=1),len(trig(0,2,lambda a:eq(s.sin(a),s.cos(a)) and s.cos(a)!=0)),max([120,240]),len(trig(0,4,lambda a:eq(s.sin(a),0))),min(trig(0,2,lambda a:eq(s.cos(a),0)))/s.pi,len(trig(0,3,lambda a:eq(s.sin(a),0) and s.cos(a)!=0,right=True)),len(trig(0,2,lambda a:eq(s.sin(2*a),R(1,2))))]
    out['trig_equation_transform']=[len(trig(0,2,lambda a:eq(s.cos(2*a),1))),len(trig(0,2,lambda a:eq(s.sin(a),0))),len(trig(0,2,lambda a:eq(2*s.sin(a)**2-3*s.sin(a)+1,0))),len(trig(0,2,lambda a:eq(s.sin(2*a),s.sin(a)))),len(trig(0,2,lambda a:eq(2*s.cos(a)**2-1,0))),len(trig(0,1,lambda a:eq(1-s.cos(2*a),0),right=True)),len(trig(0,2,lambda a:eq(s.sin(a)**2+s.sin(a)-2,0))),len(trig(0,2,lambda a:eq(s.sin(2*a),2*s.sin(a))))]
    out['trig_equations_interval']=[len(trig(0,4,lambda a:eq(s.cos(a),1))),len(trig(0,2,lambda a:eq(s.sin(a),0),right=True))-2,len(trig(-1,1,lambda a:eq(s.cos(a),0),right=True)),120-60,len(trig(0,3,lambda a:eq(s.sin(a),s.cos(a)) and s.cos(a)!=0,right=True)),len(trig(0,2,lambda a:eq(s.cos(a),-1),right=True)),trig(-2,0,lambda a:eq(s.sin(a),-1),right=True)[0]/s.pi,len(trig(-1,2,lambda a:eq(s.cos(2*a),0)))]
    out['irrational_equation_domain']=[roots(3*x-12)[0],max(-5,1),roots(8-2*x)[0],min(k for k in range(10) if k-3>=0),cnt(0,10,lambda k:k-2>=0 and 7-k>=0),roots(x-6)[0],truth(-3>=0),cnt(0,5,lambda k:k-1>=0 and k!=3)]
    out['irrational_equations']=[roots(x+9-25)[0],next(v for v in roots(x+2-x*x) if v>=0),next(v for v in roots(2*x+3-x*x) if v>=0),roots(x+7-36)[0],next(v for v in roots(t+1-(t-1)**2,t) if v>=1),roots(x-4-25)[0],roots(3*x+1-x-9)[0],s.solve(s.sqrt(x+1)+s.sqrt(x-2)-3,x)[0]]
    out['exponential_equations']=[s.log(32,2),-s.log(8,2),roots(2*x-x-6)[0],s.log(R(1600,200),2),s.log(R(64,2),2),roots(2*x-4)[0],-s.log(81,3),rsum(x*x-3*x-4)]
    u=roots(t*t-5*t+4,t)
    out['exponential_substitution']=[sum(s.log(v,2) for v in u),s.log(next(v for v in roots(t*t+2*t-3,t) if v>0),3),max(s.log(v,2) for v in roots(2*t*t-5*t+2,t)),s.log(next(v for v in roots(t*t-3*t-4,t) if v>0),2),max(s.log(v,3) for v in roots(t*t-10*t+9,t))-min(s.log(v,3) for v in roots(t*t-10*t+9,t)),s.log(25,5),len([v for v in roots(t*t+2*t+1,t) if v>0]),s.prod(s.log(v,2) for v in roots(t*t-6*t+8,t))]
    out['logarithm_definition']=[s.log(32,2),s.log(1,7),s.log(8,R(1,2)),s.log(10000,10),10**R(30,10),s.log(9,9),s.real_root(81,4),1+s.sqrt(16)]
    out['logarithm_laws']=[s.log(R(81,9),3),s.log(4+4,2),s.log(25*125,5),s.log(R(1000,10),10),s.log((2**3)**2/4,2),s.log(16,4),s.log((-3)**2,3),next(v for v in roots(x*(x-2)-8) if v>2)]
    out['log_equation_domain']=[min(k for k in range(10) if k-4>0),roots(x+1-1)[0],cnt(0,10,lambda k:k-2>0 and 8-k>0),min(k for k in range(10) if k-3>0),truth(0-1>0 and 0-3>0),cnt(-5,5,lambda k:k*k-9>0),sum(a>0 and a!=1 for a in [-2,0,1,2]),cnt(-2,10,lambda k:k-1>0 and k-1!=1 and 8-k>0)]
    out['logarithmic_equations']=[3**2+1,next(v for v in roots(x*(x+2)-8) if v>0),R(1,2)**(-2),100*2**4,roots(x+5-10*x)[0],roots(2*x+1-x-6)[0],4**0+3,next(v for v in roots((x-1)*(x+1)-8) if v>1)]
    out['linear_system_substitution']=[pair(x+y-9,x-y-3)[x],pair(x-8+2*y,x+y-5)[y],pair(2*x+y-4,y-x-1)[x],pair(x+y-5,1000*x+600*y-4200)[x],pair(x-y-30,x+y-90)[x],pair(y-2*x+1,x+y-8)[y],s.prod(pair(x+y-6,2*x-y-3).values()),pair(x+y-10,R(1,5)*x+R(1,2)*y-R(32,10))[y]]
    out['linear_system_elimination']=[pair(3*x+2*y-16,x-2*y)[x],2*5-4,pair(2*x+3*y-18,3*x-2*y-1)[x],pair(2*x+3*y-1900,2*x+y-1100)[y],pair(2*x+3*y-31,3*x+2*y-34)[x]-pair(2*x+3*y-31,3*x+2*y-34)[y],pair(4*x+y-11,x-y-4)[x],pair(x+2*y-8,x-2*y)[y],(2*x+3*y).subs({x:R(18,4),y:2})]
    out['system_solution_count']=[len(s.solve([x+y-5,x-y-1],(x,y),set=True)[1]),len(s.solve([x+y-2,2*x+2*y-6],(x,y),set=True)[1]),3*3,len(roots(2*x+3-2*x-7)),roots(2*x+1+x-7)[0],pair(2*x+y-4,y)[x],len(s.solve([s.Integer(-1),x+y-2],(x,y))),roots(2*2-x)[0]]
    out['nonlinear_systems']=[rsum(x*x+2*x-8),1-2,len(s.solve([y-x-4,x*x+y-3],(x,y))),larger(x*x-4)-smaller(x*x-4),((x+y)**2-x*x-y*y).subs({x:3,y:4})/2,larger(x*x-5*x+6),len(s.solve([y-2*x+1,y-x*x],(x,y))),sum(v*v for v in [2,4])]
    out['symmetric_systems']=[8**2-2*15,len(s.solve([x+y-5,x*y-6],(x,y))),roots(t*t-10*t+25,t)[0],4**3-3*3*4,s.sqrt(13**2-4*36),R(9,14),len(s.solve([x+y-2,x*y-5],(x,y))),7**3-3*((7**2-29)/2)*7]
    out['trig_systems']=[len(trig(0,2,lambda a:eq(s.sin(a),0) and eq(s.cos(a),1))),truth(R(8,10)**2+R(8,10)**2==1),330,90,len(trig(0,4,lambda a:eq(s.sin(a),-1) and eq(s.cos(a),0))),225,len(trig(-1,1,lambda a:eq(s.sin(a),0) and eq(s.cos(a),-1),right=True)),len(trig(0,3,lambda a:eq(s.sin(2*a),0) and eq(s.cos(a),0),right=True))]
    out['irrational_systems']=[3**2,truth(-2>=0),next(v for v in roots(y*y-y-2,y) if v>=0),next(v for v in roots(y*y+y-12,y) if v>=0),s.simplify(posroot(x*x-x-4)**2-posroot(x*x-x-4)),2,((5+1)/2)**2-((5-1)/2)**2,1+2*s.sqrt(36)]
    out['exponential_systems']=[s.log(8,2)+s.log(9,3),s.log(4,2),pair(x-y-3,x+y-7)[x],max(s.log(v,2) for v in roots(t*t-10*t+16,t)),pair(x-y-2,x+y-8)[y],pair(x+y-3,x-y-1)[y],truth(0>0),len(s.solve([x+y-12,x*y-32],(x,y)))]
    out['logarithmic_systems']=[3**2+2**3,2**R(4-2,2),pair(x-5*y,x+y-30)[x],s.sqrt(10**4),2**5,9*R(1,3),truth(-2>0),s.sqrt(20+2*2**3)]
    return out

def reference_c():
    out={}
    out['linear_inequalities']=[roots(3*x+2-14)[0],roots(-2*x-6)[0],max(k for k in range(20) if 2*(k-1)<=k+4),max(k for k in range(20) if 500+700*k<=4000),max(k for k in range(20) if 2+3*k<=19),min(k for k in range(20) if R(k,4)>3),roots(5-x-2)[0],min(k for k in range(50) if 1000+80*k<400+120*k)]
    out['quadratic_inequalities']=[cnt(-10,10,lambda k:k*k-5*k+6<=0),cnt(-10,10,lambda k:k*k-4<0),min(roots(-x*x+4*x-3)),cnt(0,10,lambda k:(k-2)*(k-6)<=0),cnt(0,10,lambda k:-k*k+8*k-12>0),cnt(-10,10,lambda k:(k-4)**2<0),cnt(-10,10,lambda k:k*k+1<=0),cnt(0,6,lambda k:k*k-6*k+5>=0)]
    out['interval_method']=[cnt(-2,3,lambda k:(k+1)*k*(k-2)>0),-1,cnt(-10,10,lambda k:(k-1)*(k-4)<=0),cnt(0,6,lambda k:(k-1)*(k-3)*(k-5)<0),cnt(0,8,lambda k:(k-2)**2*(k-6)>=0),s.sign(R(3,2)*(R(3,2)-1)*(R(3,2)-2)),len(roots((x+2)*(x-3))),cnt(0,5,lambda k:k!=3 and (k-1)**2/(k-3)<=0)]
    out['rational_inequalities']=[cnt(-3,3,lambda k:k!=-2 and (k-1)/(k+2)>0),1,cnt(-3,3,lambda k:k!=2 and (k*k-4)/(k-2)>=0),cnt(0,10,lambda k:(k-4)/(k+2)<0),min(k for k in range(3,10) if R(k,k-2)<=2),5,roots(x+3)[0],cnt(-3,3,lambda k:k not in [-1,1] and 1/(k-1)-1/(k+1)>0)]
    out['irrational_inequalities']=[cnt(0,10,lambda k:k>=2 and s.sqrt(k-2)<=2),truth(-2>=0),min(k for k in range(10) if 2*k+1>=0 and s.sqrt(2*k+1)>3),4**2,cnt(0,10,lambda k:9-k>=0 and s.sqrt(9-k)>=2),3,7,cnt(0,5,lambda k:s.sqrt(k+2)<=k)]
    out['exponential_inequalities']=[s.log(16,2),s.log(9,R(1,3)),max(k for k in range(-10,10) if 4**k<=2**(k+3)),min(k for k in range(10) if 100*2**k>800),min(k for k in range(10) if 64*R(1,2)**k<=4),s.log(1,5),truth(-1>0),cnt(-5,5,lambda k:4**k-5*2**k+4<=0)]
    out['logarithmic_inequalities']=[2**3,R(1,3)**(-1),min(k for k in range(3,20) if k-2>2**2),10**2,min(k for k in range(2,20) if R(k,k-1)<=2),5**0,R(1,2)**0,cnt(2,6,lambda k:k-1<=7-k)]
    a=[0,90,180,270,360]
    out['trig_inequalities']=[sum(bool(s.cos(R(k,180)*s.pi)>0) for k in a),truth(s.sin(s.pi/6)>R(1,2)),150-30,sum(bool(s.cos(R(k,180)*s.pi)<0) for k in [45,135,225,315]),360-180,sum(bool(s.sin(R(k,180)*s.pi)>=0) for k in [0,90,180,270]),240-120,180-90]
    out['linear_inequality_systems']=[cnt(0,10,lambda k:k>2 and k<=6),truth(5<3),cnt(-10,10,lambda k:-2*k<=-4 and k<5),cnt(0,20,lambda k:k>=7 and k+2<=12),cnt(0,20,lambda k:k>=3 and 200+150*k<=1100),-1,max(k for k in range(10) if 2*k>6 and k<7),sum(k for k in range(10) if k>=0 and 3*k+1<16 and 10-2*k<=4)]
    out['rational_inequality_systems']=[cnt(0,10,lambda k:k!=2 and 1/(k-2)>0 and k<=5),min(k for k in range(1,10) if k!=1 and (k-3)/(k-1)<=0),cnt(-3,2,lambda k:k!=1 and (k*k-1)/(k-1)>=0),cnt(3,7,lambda k:R(k,k-2)<=2),sum(k for k in range(-5,10) if k not in [1,4] and 1/(k-1)>0 and 1/(k-4)<0),-3,cnt(4,10,lambda k:1/(k-1)>0 and 1/(k-3)<0),sum(k for k in range(-5,10) if k not in [1,3] and (k-2)/(k-1)>=0 and (k-4)/(k-3)<=0)]
    out['nonlinear_inequality_systems']=[cnt(-10,10,lambda k:k*k<=16 and k>=1),max(k for k in range(-10,0) if k*k>4),cnt(-10,10,lambda k:-k*k+6*k-5>=0 and k<4),cnt(5,10,lambda k:(k-2)*(8-k)>=0),max(v for v in roots(x*x+2*x-15) if v>=2),roots((x-2)**2)[0],truth(1<1),sum(k for k in range(-10,10) if k*k-5*k+6<=0 and k*k-4*k+3>=0)]
    out['exponential_inequality_systems']=[cnt(-5,10,lambda k:2**k>=8 and 3**k<=81),min(k for k in range(-5,5) if R(1,2)**k<=R(1,8)),cnt(-5,10,lambda k:2**k>2 and 4**k<64),cnt(0,10,lambda k:800<=100*2**k<=3200),cnt(0,10,lambda k:64*R(1,2)**k<=8 and 81*R(1,3)**k>=1),0,truth(3<2),sum(k for k in range(-5,10) if 4**k-5*2**k+4<=0 and R(1,2)**k<=R(1,2))]
    out['logarithmic_inequality_systems']=[cnt(1,15,lambda k:2**2<=k<=3**2),min(k for k in range(1,10) if k>=R(1,2)**(-1) and k<2**2),cnt(2,6,lambda k:k-1>=2 and 7-k>=2),cnt(1,12,lambda k:10<=k<=100),sum(k for k in range(2,10) if k>2 and k-1<=R(1,2)**(-2)),1,truth(3<2),sum(k for k in range(2,8) if k-1>=1 and 8-k>=2 and k-1<=8-k)]
    out['arithmetic_progression']=[11-7,6-3,2+(14-20),18+2,-1+(2-5),6-6,R(4+16,2),R(27-11,7-3)]
    out['arithmetic_nth_term']=[5+(8-1)*2,3+(5-1)*4,roots(2+(x-1)*3-23)[0],100+(10-1)*50,roots(60-4*(x-1)-20)[0],22-(6-1)*3,R(35,12-5),R(30+16,2)+(10-7)*R(16,7-3)]
    out['arithmetic_sum']=[sum(4+2*k for k in range(10)),sum(range(1,9)),sum(5-2*k for k in range(6)),sum(12+3*k for k in range(8)),sum(200+100*k for k in range(5)),sum(1+2*k for k in range(7)),sum(-3+2*k for k in range(9)),next(n for n in range(1,20) if sum(3+2*k for k in range(n))==48)]
    out['geometric_progression']=[R(15,5),R(-8,2),20*R(1,2),R(360,120),4*R(1,4),R(7,7),s.sqrt(2*18),-s.sqrt(R(-54,-6))]
    out['geometric_nth_term']=[3*2**(6-1),5*2**(4-1),4*(-2)**(5-1),next(n for n in range(1,20) if 50*2**(n-1)==800),81*R(1,3)**(5-1),R(54,3**(4-1)),12*2**(7-3),48*(s.real_root(R(48,6),3))**(7-5)]
    out['geometric_sum']=[sum(2**k for k in range(5)),sum(3*2**k for k in range(3)),sum((-2)**k for k in range(5)),sum(100*2**k for k in range(3)),sum(64*R(1,2)**k for k in range(4)),sum(7 for _ in range(6)),sum(5*(-3)**k for k in range(2)),next(n for n in range(1,10) if sum(2*3**k for k in range(n))==80)]
    out['infinite_geometric_sum']=[s.limit(8*(1-R(1,2)**m)/(1-R(1,2)),m,s.oo),3/(1+R(1,2)),sum(bool(abs(v)<1) for v in [-2,-1,R(1,2),2]),12/(1-R(1,2)),9/(1-R(1,3)),truth(2<1),20*(1-R(1,4)),18*(1-s.sqrt(1-R(16,18)))]
    out['progression_modeling']=[200+3*30,100*R(4,5)**2,5+(4-1)*2,sum(10+5*k for k in range(7)),100*2**2-(100+2*50),80*R(1,2)**3,R(5,4)**2,(1000*R(11,10)+1000)*R(11,10)]
    out['function_domain_range']=[4,min([k*k+5 for k in range(-5,6)]),3,max([-(k-2)**2+9 for k in range(5)]),max([k*k+2*k+1 for k in range(4)]),0,max([-k*k-2 for k in range(-5,6)]),cnt(0,6,lambda k:k>=1 and k!=3)]
    out['function_graphs']=[(2*x-2).subs(x,3),(-x+5).subs(x,0),roots(3*x+1-x-5)[0],roots(12-2*t-4,t)[0],(2*t+1).subs(t,roots(2*t+1+t-10,t)[0]),(x*x-4).subs(x,-3),len(roots((x-2)**2)),larger(x*x-2*x-3)-smaller(x*x-2*x-3)]
    out['function_transformations']=[roots(x-4)[0],roots(x+2)[0],-7,roots(t-3,t)[0],(x*x).subs(x,5-2)+3,(-x*x).subs(x,2),(2*x+1).subs(x,-3),rsum(-(x-1)**2+4)]
    out['derivative_meaning']=[s.diff(t*t,t).subs(t,3),s.diff(t*t,t).subs(t,4),s.diff(3*x*x-2*x,x).subs(x,1),s.diff(100+5*t*t,t).subs(t,2),roots(s.diff(-t*t+6*t+1,t),t)[0],s.diff(7*t-2,t),R(-3,10),s.diff(t*t-4*t,t).subs(t,posroot(x*x-4*x))]
    out['derivative_rules']=[s.diff(x**3-4*x+2,x).subs(x,2),s.diff((3*x-1)**2,x).subs(x,1),s.diff(x*x*(x+1),x).subs(x,1),s.diff(2*x*x+3*x+100,x).subs(x,5),s.diff(x/(x+1),x).subs(x,1),s.diff(s.Integer(12),x),s.diff(1/x,x).subs(x,2),s.diff(x*(2*x-1)**2,x).subs(x,2)]
    def intercept(f,at):return f.subs(x,at)-at*s.diff(f,x).subs(x,at)
    out['tangent_line']=[intercept(x*x,3),s.diff(x*x+1,x).subs(x,2),intercept((x-1)**2,3),(t*t+10).subs(t,2)+s.diff(t*t+10,t).subs(t,2)*R(1,10),roots(4*x-4)[0],((x-3)**2+2).subs(x,3),s.diff(5*x+2,x),intercept(x*x,roots(s.diff(x*x,x)-6)[0])]
    out['monotonicity_extrema']=[roots(s.diff(x*x-6*x+5,x))[0],truth(s.sign(s.diff(x**3,x).subs(x,-1))!=s.sign(s.diff(x**3,x).subs(x,1))),(-x*x+8*x-7).subs(x,roots(s.diff(-x*x+8*x-7,x))[0]),roots(s.diff(-t*t+10*t,t),t)[0],min(((k-4)**2+2) for k in range(3)),s.sign((2*x-8).subs(x,5)),max(k*k for k in range(-1,4)),max((x**3-3*x).subs(x,v) for v in [-2,-1,1,2])]
    out['optimization_modeling']=[max(k*(12-k) for k in range(13)),min((k-5)**2+1 for k in range(4)),max(-k*k+12*k-20 for k in range(20)),(x*(40-2*x)).subs(x,roots(s.diff(x*(40-2*x),x))[0]),roots(s.diff(x*(100-2*x),x))[0],roots(s.diff(x*x-8*x+20,x))[0],max(k*(8-k) for k in range(3)),max(-2*k*k+18*k for k in range(10))]
    out['antiderivative_integral']=[s.integrate(3*x*x,(x,0,2)),s.integrate(2*x,(x,2,4)),5-1,s.integrate(2*t+1,(t,0,3)),10+s.integrate(3*t*t,(t,0,2)),s.integrate(4,(x,1,5)),s.integrate(x,(x,-1,1)),s.integrate(2*x+3,(x,0,2))]
    out['area_under_graph']=[s.integrate(2*x,(x,0,3)),s.integrate(-x,(x,-2,0))+s.integrate(x,(x,0,2)),s.integrate(3,(x,1,4)),s.integrate(t,(t,0,4)),s.integrate(4-x*x,(x,-2,2)),s.integrate(x*x,(x,0,3)),s.integrate(5,(x,2,6)),s.integrate(2*x-x*x,(x,0,2))]
    out['applied_equation_models']=[R(120,60),R(9,8-5),1/(R(1,4)+R(1,12)),100*(4*R(1,10)+6*R(3,10))/(4+6),60/(R(30,10)+R(30,15)),8000*R(85,100),6000/R(6,5),2+(1-R(2,6))/(R(1,6)+R(1,3))]
    return out

if __name__=='__main__':
    ref={**reference(),**reference_c()}
    assert len(ref)==60 and all(len(v)==8 for v in ref.values())
    errors=[];checks=[];digests={}
    for batch in ['b','c']:
        raw=Path(f'server/contentFactory/data/math-batch-{batch}-drafts.json').read_text(encoding='utf-8-sig')
        digests[batch]=hashlib.sha256(raw.encode('utf-8')).hexdigest()
        records=json.loads(raw)
        for u in records:
            if u['learningAction']=='learn':continue
            slug=u['skillId'].split('/')[-1];slot=int(u['logicalId'].split('_')[-1])-3
            value=float(s.N(ref[slug][slot],16))
            key=next(o['text'] for o in u['payload']['options'] if o['id'] in u['payload']['correctAnswerIds'])
            n,d=key.split('/') if '/' in key else (key,'1')
            actual=float(n)/float(d)
            if not math.isclose(value,actual,abs_tol=1e-9,rel_tol=0):errors.append({'id':u['id'],'reference':value,'key':actual})
            checks.append({'id':u['id'],'answer':value,'method':'separate problem-facts reference; SymPy roots/derivatives/integrals or finite enumeration'})
    Path('docs/math-course/batches-abc-semantic-audit.json').write_text(json.dumps({'assessments':len(checks),'errors':errors,'factoryFileSha256':digests,'checks':checks},indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'assessments':len(checks),'errors':errors}))
    if errors:raise SystemExit(1)
