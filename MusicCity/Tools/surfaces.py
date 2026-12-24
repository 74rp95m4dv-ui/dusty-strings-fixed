def finish(channel,source,prop):
    custom=ml.create_material_expression(master,u.MaterialExpressionCustom,-330,channel*450)
    params=[('Ink',source),('Pos',position),('Kind',kind),('PM',evening),('ClockSec',clock)]
    put(custom,inputs=[put(u.CustomInput(),input_name=k) for k,node in params],output_type=u.CustomMaterialOutputType.CMOT_FLOAT3,description=['Surface grain','Night life'][channel],code=common+[albedo,lights][channel])
    for k,node in params:assert ml.connect_material_expressions(node,'',custom,k),k
    assert ml.connect_material_property(custom,'',prop)
common="""
float3 p=Pos.xyz*float3(1,-1,1)/270.;
float2 uv=float2(p.x+p.y,p.z);
float2 xy=p.xy;
float3 h=frac(p*float3(123.23,154.97,189.73));
float grain=frac((h.x+h.y)*(h.z+8.47));
float fade=1-smoothstep(.013,.07,length(fwidth(p)));
float3 c=Ink.rgb;
float x=p.x,y=p.y;
float a=sin(22*y+3*x+sin(8*x+3*y)+1.8*sin(x*3+y*6)+sin(y*15+x*1.57)+ClockSec*1.3)+.6*sin(44*y-7*x+sin(6*x+y*21)-ClockSec)+.33*sin(173*y+11*x+ClockSec*2);
"""
albedo="""
if (Kind==1 && abs(normalize(cross(ddx(p),ddy(p))).z)<.35){
 float2 t=uv*float2(4.2,10.6);
 t.x+=.5*fmod(floor(t.y),2.);
 float2 b=abs(frac(t)-.5);
 float2 id=floor(t);
 float hue=frac(sin(dot(id,float2(23.6,78.3)))*437.7);
 float edge=smoothstep(.82,.99,max(b.x*1.87,b.y*2.));
 c=lerp(c,c*(.69+.42*hue+.17*grain)+edge*(.075+c*.12),fade);
}
if(Kind==2){
 float pools=sin(3*x+sin(9*y))+sin(5*y+2*x)+.4*sin(17*x+11*y);
 c*=.51+.42*grain+.18*pools;
}
if(Kind==3){
 float2 q=abs(frac(xy*float2(2.,2.))-.5);
 c*=1.-fade*(smoothstep(.465,.499,max(q.x,q.y))*.38+.13*grain);
}
if(Kind==4)c*=.42+.096*a+.065*grain;
if(Kind==5)c*=.78+.21*sin(uv.x*15.);
return c;
"""
lights="""
if(Kind==6){
 float t=saturate(p.z/360.);
 float3 dawn=lerp(float3(1.5,.825,.49),float3(.13,.46,1.12),smoothstep(-.055,.52,t));
 float3 dusk=lerp(float3(.143,.051,.109),float3(.008,.018,.092),smoothstep(-.038,.32,t));
 float2 st=floor(p.xy*.83+p.z*float2(.37,.15));
 float s=frac(sin(dot(st,float2(12.58,73.97)))*1151.7);
 return lerp(dawn,dusk+.45*step(.9975,s)*smoothstep(.09,.24,t),PM);
}
if(Kind==5){
 float blind=smoothstep(.68,.86,frac(p.z*13.));
 float shade=smoothstep(-.45,.65,sin(uv.x*6.1+floor(p.z*.65)));
 c*=lerp(.68,(.36+.57*shade)*(1.-.49*blind),fade);
}
if(Kind==2 && PM>.5){
 float2 q=xy+float2(.15*sin(y*51+x*2)+.18*grain,.14*sin(x*41));
 float u=q.x+.46*(q.y+3.);
 float3 glow=float3(1,.024,.12)*exp(-1.8*abs(u-2.4))+float3(1,.38,.036)*exp(-2*abs(u-6))+float3(.015,.67,1)*exp(-1.6*abs(u-9.6))+float3(1,.18,.026)*exp(-.73*abs(u-19.));
 c+=glow*exp(-.47*abs(y+4.1))*(.09+grain*grain*.87);
}
if(Kind==4){
 float band=abs(y-4.15+a*.35);
 float boat=abs(y+9.+a*.41);
 float3 gold=float3(1,.41,.069);
 float3 streak=gold*(exp(-band*1.6)+exp(-boat*.69))+.34*float3(.17,.51,1)*pow(abs(sin(y*1.57+a*.35)),10.);
 c+=PM*streak*(.065+1.45*smoothstep(.66,1.63,a))*smoothstep(-.4,-.35,p.z);
 c+=float3(.28,.61,.83)*smoothstep(1.62,1.94,a)*.36;
}
return c;
"""
def parameter(name,y):
    return put(ml.create_material_expression(master,u.MaterialExpressionScalarParameter,-880,y),parameter_name=name,default_value=0.)
kind=parameter('Surface',1000)
evening=parameter('Evening',1200)
position=ml.create_material_expression(master,u.MaterialExpressionWorldPosition,-880,1400)
clock=ml.create_material_expression(master,u.MaterialExpressionTime,-880,1600)

