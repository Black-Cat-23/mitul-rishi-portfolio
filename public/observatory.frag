#version 300 es
precision highp float;
uniform vec2 size;
uniform vec2 aim;
uniform float time;
uniform float travel;
uniform int mode;
uniform sampler2D field;
out vec4 pixel;
const float PI=3.14159265;
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float n(vec2 p){return textureLod(field,(p+.5)/256.,0.).x;}
float clouds(vec2 p){
 float f=0.,a=.43;
 for(int i=0;i<7;i++){f+=a*n(p);a*=.57;p=mat2(1.64,1.21,-1.21,1.64)*p+13.7;}
 return f;
}
float dust(vec2 uv,float freq,float threshold){
 vec2 tile=uv*freq;
 float seed=hash(floor(tile));
 vec2 delta=fract(tile)-.18-.64*vec2(fract(seed*67.3),fract(seed*142.5));
 return pow(sat((seed-threshold)/(1.-threshold)),3.)*exp(-dot(delta,delta)*250.);
}
vec3 sky(vec2 p){
 vec2 q=rot(-.54)*p;
 float f=clouds(q*vec2(1.8,3.3)+21.);
 float gas=clouds(q*3.+f*2.);
 float band=exp(-abs(q.y-.12+.85*(f-.5))*3.);
 float stars=dust(p,17.,.945)*1.65+dust(p,37.,.88)*1.65+dust(p,85.,.92)+dust(p,185.,.94)+dust(p,415.,.9);
 float streak=pow(gas*1.8,3.)*band;
 return vec3(.016,.021,.032)+vec3(.079,.087,.102)*gas*gas+vec3(.081,.058,.042)*streak+stars*(.95+streak);
}
vec3 planet(vec2 p,float angle,float aspect){
 float r=length(p),z=sqrt(max(0.,1.-r*r));
 vec3 L=normalize(vec3(-.76+.13*aim.x,.72+.16*aim.y,-.43));
 vec3 norm=vec3(p,z);
 float solar=dot(norm,L);
 float edge=pow(sat(dot(normalize(p),normalize(L.xy))),3.);
 vec3 amber=vec3(1.,.49,.22);
 vec3 warm=vec3(1.,.81,.65);
 bool earth=mode==1;
 if(earth){amber=vec3(.25,.74,.85);warm=vec3(.73,.99,.92);}
 vec3 col=sky(p*.98+aim*.016);
 float haze=max(0.,r-1.);
 col+=amber*(.22*exp(-haze*8.)+.47*exp(-haze*64.)+.55*exp(-haze*270.))*edge;
 if(r<=1.){
  vec2 axis=rot(-angle)*p;
  float lat=asin(clamp(axis.y*sqrt(1.-aspect*aspect)+z*aspect,-1.,1.));
  float lng=atan(axis.x,z*sqrt(1.-aspect*aspect)-axis.y*aspect)+time*.006+aim.x*.078;
  vec2 uv=vec2(lng,lat)+vec2(2.5,5.);
  float warp=clouds(uv*3.);
  float ridges=clouds(uv*10.+warp*4.);
  vec2 flow=uv*vec2(4.,28.)+vec2(warp,ridges)*2.8;
  float f=clouds(flow);
  float s=clouds(uv*vec2(33.,228.)+vec2(f*6.,ridges*6.+warp*4.));
  float rock=pow(sat(.45+1.29*(s-.5)+.86*(f-.48)+.36*(warp-.5)),1.3);
  float rough=n(uv*850.)-.5;
  float albedo=.48+.72*rock+.16*rough;
  vec3 ground=mix(vec3(.25,.18,.14),warm,rock);
  if(earth){
    float height=clouds(uv*4.+warp*3.);
    float land=smoothstep(.45,.49,height);
    ground=mix(vec3(.042,.23,.32),warm*albedo,land)+.17*pow(max(0.,cos(height*185.)),6.);
  }
  float irradiance=pow(sat(solar+.12),.68);
  float fresnel=pow(1.-z,4.);
  col=vec3(.011,.014,.022)+ground*(irradiance*albedo*1.36+.037)+vec3(.05,.06,.075)*fresnel;
  col+=amber*exp(-abs(solar-.18)*4.)*(.25+.3*rock)*smoothstep(-.19,.22,solar);
  col+=edge*(amber*.82+warm*1.26)*fresnel;
  col+=warm*edge*.37*pow(1.-z,1.35);
 }
 // Plane normal in camera space. Positive z faces the viewer.
 vec2 ring=rot(-angle)*p;
 float depth=-ring.y*sqrt(1.-aspect*aspect)/aspect;
 float radius=length(vec3(ring,depth));
 if(!earth && depth>z-.001 && radius>1.08 && radius<2.44 || !earth && r>1. && radius>1.08 && radius<2.44){
  float theta=atan(ring.x,ring.y/aspect);
  float line=n(vec2(radius*700.,32.4));
  float waves=n(vec2(radius*110.,3.))+n(vec2(radius*43.,28.));
  float band=smoothstep(1.1,1.56,radius)*(1.-smoothstep(1.82,2.36,radius));
  float gaps=1.-.89*smoothstep(1.72,1.73,radius)*(1.-smoothstep(1.77,1.78,radius));
  float rho=band*(.1+waves*.26+line*.45)*gaps;
  float lane=exp(-abs(radius-1.85)*52.)+.67*exp(-abs(radius-1.54)*180.)+.6*exp(-abs(radius-2.13)*500.);
  vec3 pos=vec3(p,depth);
  float along=dot(pos,L);
  float shadow=along<0.?smoothstep(.85,1.25,length(pos-L*along)):1.;
  float grit=n(vec2(theta*1800.+time*7.,radius*850.));
  float sparkle=pow(grit,9.)*2.3;
  vec3 light=mix(amber,warm,.38+line*.62);
  float density=(rho+lane*.52)*(1.05+sparkle+.53*(grit-.5));
  col=mix(col,light*(.1+.97*shadow),sat(density*.86))+warm*density*density*.25*shadow;
 }
 return col;
}
vec3 streams(vec2 p){
 vec3 col=sky(p);
 p=rot(-.45+aim.x*.08)*p;
 for(int i=0;i<5;i++){
  float k=float(i)-2.;
  float y=p.y+.48*sin(p.x*3.1+time*.22+k*.31)+k*.12;
  float t=length(vec2(p.x*.62,y*1.3));
  float band=sin(y*135.+p.x*4.+time*.2)*.5+.5;
  float power=(.09+pow(band,5.)*.51+pow(n(vec2(p.x*70.-time*4.,y*134.)),16.)*5.)*exp(-8.*abs(y))*exp(-t*t*1.8);
  col+=power*mix(vec3(.49,.76,.89),vec3(1.,.51,.23),float(i)/4.);
 }
 return col;
}
void main(){
 vec2 st=gl_FragCoord.xy/size;
 bool phone=size.x/size.y<1.08;
 vec2 center=phone?vec2(.55,.37):vec2(.748,.50);
 float scale=phone?min(size.x*.365,size.y*.198):min(size.x*.231,size.y*.38);
 vec2 p=(gl_FragCoord.xy-center*size)/scale;
 p-=aim*vec2(.043,.037)+vec2(0.,sin(time*.23)*.009);
 p=rot(.09*travel)*p/(1.+travel*.145);
 float a=.49+.034*aim.x+.013*sin(time*.16);
 vec3 c=mode==2?streams(p):planet(p,a,.215+.034*aim.y+.009*sin(.24*time));
 float mask=phone?1.-smoothstep(.54,.76,st.y):smoothstep(.23,.58,st.x);
 c=mix(vec3(.018,.022,.033),c,.27+.73*mask);
 c*=1.-.25*pow(length(st-.5)*1.45,3.);
 c+=(hash(gl_FragCoord.xy)-.5)*.017;
 pixel=vec4(c,1.);
}

