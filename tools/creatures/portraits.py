"""High resolution face fields for the combat cast. Accessories and hair are bound separately."""
from forms import *

def face(kind):
 m=Field((-.81,2.141,-.611),(.81,3.626,1.144),.011)
 F=m.form
 def M(*a,**kw):F(*a,mirror=True,**kw)
 def L(*a,**kw):m.link(*a,mirror=True,**kw)
 a='dedede';b='b8aaa8';c='918185';d='f4efeb';e='392538'
 if kind in ['stag','pelt']:
  bear=kind=='pelt'
  F(a,(0,2.901,0),(.416,.446,.432),.073)
  M(b,(.261,2.811,.186),(.212,.286,.281),.083)
  M(e,(.253,2.889,.406),(.134,.112,.136),.026,cut=True)
  M(d,(.241,2.989,.394),(.203,.071,.138),.031,(0,28,23))
  F(a,(0,2.8,.477),(.208,.156,.489),.051,(24,0,0),power=2.49)
  M(b,(.124,2.611,.791),(.132 if bear else .086,.121,.177),.059)
  M(e,(.124,2.657,.909),(.048,.056,.114),.019,(28,18,13),cut=True)
  M(c,(.178,2.513,.467),(.083,.071,.362),.044,(11,0,0))
  F(b,(0,2.449,.706),(.187,.067,.178),.024)
  if bear:
   M(b,(.424,3.157,-.063),(.152,.191,.083),.044,(0,27,-32))
   M(c,(.439,3.171,.008),(.093,.123,.061),.013,(0,29,-32),cut=True)
  else:
   M(b,(.407,2.961,-.07),(.119,.354,.099),.039,(-24,20,-60),pin=-.492)
   M(e,(.116,2.814,.626),(.062,.098,.168),.016,(27,18,14),cut=True)
 else:
  young=kind in ('ranger','corsair','lancer')
  elder=kind in ('frost','regent','mariner')
  heavy=kind in ('smith','stone','mariner')
  w=.292 if young else .349 if heavy else .314
  F(b,(0,2.777,-.011),(w,.409,.364),.068,(-4,0,0))
  F(a,(0,2.879,.021),(w,.37,.347),.071,(4,0,0),power=2.33)
  F(b,(0,2.653,.111),(w*.92,.243,.272),.057,(-11,0,0),power=2.42,pin=.234 if young else .084)
  F(a,(0,2.456,.194),(w*(.568 if young else .69),.103,.162),.034,power=2.39)
  M(a,(.61*w,2.694,.237),(.114,.092,.114),.059,(12,29,14))
  M(b,(w,2.701,.019),(.066,.13,.074),.022,(12,0,-13))
  M(c,(w+.026,2.723,.065),(.047,.078,.048),.011,cut=True)
  F(a,(0,2.576,.261),(.145,.09,.137),.04,power=2.35)
  # Bridge and alae, rim of the socket, fold under the cheekbone.
  F(a,(0,2.751,.355),(.047 if young else .052,.166,.069),.034,(-21,0,0))
  F(d,(0,2.67,.411),(.049 if young else .064,.046,.059 if young else .079),.019)
  M(b,(.05,2.651,.393),(.038,.029,.045),.022)
  M(e,(.045,2.636,.427),(.015,.011,.021),.006,cut=True)
  M(c,(.139,2.795,.343),(.114,.078,.095),.021,(0,21,8),cut=True)
  M(a,(.14,2.875,.312),(.147,.042 if young else .056,.069),.027,(-11,19,14),power=2.46)
  M(c,(.101,2.601,.38),(.011 if elder else .006,.068,.009),.008,(19,0,27),cut=True)
  lip='b86168' if young else 'b78d88'
  F(lip,(0,2.533,.377),(.086,.024,.03),.016)
  M(lip,(.046,2.565,.378),(.063,.018,.031),.012,(0,13,-6))
  M('3b2333',(.054,2.549,.398),(.071,.008,.031),.005,(0,14,-4 if kind!='corsair' else 8),cut=True)
  if elder:
   for j in range(2):
    M(c,(.225,2.742-.031*j,.324),(.067,.007,.022),.007,(0,31,12),cut=True)
    F(c,(0,2.961+.042*j,.366-.015*j),(.168,.007,.029),.006,cut=True)
 def paint(v,n,col):
  x,y,z=v.T
  if kind=='stone': col=np.repeat(col.mean(1)[:,None],3,axis=1)
  if kind in ['regent','frost','corsair','ranger','lancer']:
   scar=ss(.021,.006,abs(x+.141+(y-2.79)*.421))*ss(.166,.095,abs(y-2.798))*ss(.13,.257,z)
   col=mix(col,rgb('7c3643' if kind!='frost' else '96bdd2'),scar[:,None])
  return col*(1+.03*np.cos(76*y+11*x)*np.sin(z*65))[:,None]
 m.pack(kind,11600,paint)
if __name__=='__main__':
 for name in sys.argv[1:] or 'ranger corsair lancer regent frost mariner smith stone stag pelt'.split():face(name)
