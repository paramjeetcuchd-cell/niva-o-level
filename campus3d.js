// Original meter-scale lab, perspective camera and depth-tested object selection.
window.mountRoom=function(cinema){
 const T=say
 const canvas=cinema||$('scene');if(!canvas)return
 const gl=canvas.getContext('webgl',{antialias:true,alpha:false})
 if(!gl&&cinema)return null; if(!gl)return plainRoom('3D is unavailable in this browser. All five stations work in 2D.')
 const program=gl.createProgram()
 function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh)}
 shader(gl.VERTEX_SHADER,`attribute vec3 pos,col,nor;attribute vec2 uv;varying vec2 U; attribute float obj; varying vec3 P,C,N;varying float ID;
 uniform vec3 eye,forward;uniform float ratio,lens,gate;
 void main(){vec3 right=normalize(cross(forward,vec3(0,1,0))),up=cross(right,forward),d=pos-eye;if(obj>9.5)d.x+=gate*(obj>10.5?1.16:-1.16);
 float z=dot(d,forward); gl_Position=vec4(dot(d,right)*lens/ratio,dot(d,up)*lens,1.001*z-0.056,z);P=pos;C=col;N=nor;ID=obj;U=uv;}`)
 shader(gl.FRAGMENT_SHADER,`precision highp float; varying vec3 P,C,N;varying float ID;uniform float picking;uniform sampler2D art; varying vec2 U;
 float shadow(vec2 d,vec2 extent,float edge){return 1.-smoothstep(0.,edge,length(max(abs(d)-extent,0.)));}
 void main(){
 if(picking>0.5){gl_FragColor=vec4(ID/255.,0.,0.,1.);return;}
 vec3 c=C;
 if(ID>8.5&&ID<9.5){
 float k=clamp((P.y-3.)*.052,0.,1.);
 gl_FragColor=vec4(mix(vec3(.83,.903,.954),vec3(.253,.519,.855),k),1.);return;
 }
 if(ID>5.5&&ID<6.5){
 float row=floor(P.y*12.);
 vec2 seam=fract(vec2((P.x+P.z)*3.96+mod(row,2.)*.5,P.y*12.));
 float joint=max(smoothstep(.92,.999,seam.y),smoothstep(.953,.999,seam.x));
 c*=.93-.17*joint+.04*sin(row*32.1+floor((P.x+P.z)*3.96)*45.);
 if(P.y<3.2&&abs(P.x)<3.46)c*=.66+.23*abs(P.x)*.28;
 }
 if(ID>6.5&&ID<7.5){
 vec2 grid=abs(fract(P.xz*1.22)-.5);
 if(abs(P.x)<=2.15)c*=1.-.11*smoothstep(.48,.5,max(grid.x,grid.y));
 c*=.68+.29*smoothstep(5.,8.2,P.z+P.x*.3);
 if(abs(P.x)>2.15){
   float turf=fract(sin(dot(floor(P.xz*85.),vec2(8.71,3.24)))*134.67);
   c*=vec3(.52,.743,.37)*(.91+.17*turf);
   c*=1.-.42*shadow(vec2(abs(P.x)-3.31,P.z-9.29),vec2(.6,2.17),.51);
 }else c*=1.-.24*shadow(vec2(abs(P.x)-1.7,P.z-6.19),vec2(.19,.12),.32);
 }
 if(ID>7.5&&ID<8.5){
 float k=smoothstep(.6,6.8,P.y);
 float r=smoothstep(.55,.83,sin(1.7*P.x+P.y*.29)+.23*sin(P.x*8.3+P.y*.13));
 c=mix(vec3(.098,.206,.312),vec3(.43,.73,.995),k)+.18*r;
 float glow=1.-smoothstep(.02,.055,abs(mod(P.y+.25,1.29)-.69));
 c+=vec3(.42,.28,.17)*glow*smoothstep(.15,.85,cos(P.x*1.6));
 }
 if(ID>9.5&&C.r<.25)c=mix(vec3(.10,.20,.29),vec3(.33,.48,.58),clamp(.6*P.y-.18*P.x,.0,1.))*(.88+.12*sin(8.*P.x));
 if(U.x>=0.){c=texture2D(art,U).rgb;if(abs(ID-2.)<.1){gl_FragColor=vec4(c,1.);return;}}
 float sun=max(dot(normalize(N),normalize(vec3(-.82,1.,.38))),0.);
 float stripe=smoothstep(.04,.16,abs(fract((P.z+P.x*.39)*.91)-.5));
 float grain=fract(sin(dot(floor(P.xz*830.+P.y*233.),vec2(12.93,4.19)))*445.3);
 float light=.68+.14*N.y+sun*.29+.085*stripe*sun+.08*clamp(1.-P.x,0.,1.);
 if(C.r>C.b+.18&&C.r>.6&&U.x<0.)c*=.95+.027*sin(P.z*490.+sin(P.x*13.+sin(P.z*28.))*2.)+.046*grain;
 if(ID==1.)c*=.976+.042*grain;
 if(P.y<.018&&ID<5.5){
 vec2 f=abs(fract(P.xz*1.6)-.5);c*=1.-.115*smoothstep(.485,.5,max(f.x,f.y));
 vec2 floorDesk=vec2(abs(P.x)-2.17,mod(P.z+.93,1.86)-.93);
 light*=.96-.24*max(shadow(floorDesk,vec2(.86,.47),.42),shadow(P.xz,vec2(.86,.47),.4));
 light*=.76+.24*smoothstep(0.,.62,min(3.34-abs(P.x),P.z+3.5));
 }
 if(abs(P.y-.762)<.002&&N.y>.8){
 vec2 p=P.xz;
 if(abs(p.x)>1.1)p=vec2(p.x-sign(p.x)*2.17,mod(p.y+.93,1.86)-.93);
 light*=1.-.36*shadow(p-vec2(.007,.135),vec2(.207,.077),.022);
 light*=1.-.32*shadow(p-vec2(.01,-.194),vec2(.144,.088),.04);
 light*=1.-.22*shadow(p-vec2(.294,.13),vec2(.03,.048),.019);
 light*=1.-.12*shadow(p-vec2(.15,-.27),vec2(.31,.11),.15);
 if(abs(P.x)<1.)light*=1.-.32*shadow(p-vec2(-.48,.093),vec2(.169,.195),.027)-.34*shadow(p-vec2(.602,-.045),vec2(.198,.225),.034);
 }
 if(P.z< -3.47&&ID<5.5)light*=1.-.22*shadow(P.xy-vec2(-.28,1.79),vec2(1.58,.77),.16);
 if(C.b>.96&&U.x<0.)light=1.;gl_FragColor=vec4(c*light,1.);
 }`)
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Unable to link classroom shaders');gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(.8,.9,.96,1)
 const verts=[],blue=0x295487,wood=0xdbae7e,steel=0x334d64,dark=0x233242,wall=0xfff9e8
 function box(x,y,z,w,b,d,color,obj=0){
 let c=[color>>16,(color>>8)&255,color&255].map(v=>v/255)
 for(let i=0;i<3;i++)for(let side of [-1,1]){
 const normal=[0,0,0];normal[i]=side
 for(let j of [0,1,2,0,2,3]){
 let v=[0,0,0];v[i]=side;v[(i+1)%3]=[-1,1,1,-1][j];v[(i+2)%3]=[-1,-1,1,1][j]
 verts.push(x+v[0]*w/2,y+v[1]*b/2,z+v[2]*d/2,...c,...normal,obj,-1,-1)
 }}}
 // Draw original teaching surfaces at print resolution and attach them to real faces.
 const atlas=document.createElement('canvas');atlas.width=atlas.height=2048
 const ink=atlas.getContext('2d')
 function paint(x,y,w,d,colour){ink.fillStyle=colour;ink.fillRect(x,y,w,d)}
 function textAt(str,x,y,size,colour,font='Helvetica Neue',weight=600){
 ink.fillStyle=colour;ink.font=weight+' '+size+'px "'+font+'",sans-serif';ink.fillText(str,x,y)
 }
 const chalk='#eef3dc',gold='#ffd987'
 paint(0,0,2048,1008,'#184947')
 const boardLight=ink.createLinearGradient(0,10,2048,810)
 boardLight.addColorStop(0,'#42716b');boardLight.addColorStop(.68,'#1d4a49');boardLight.addColorStop(1,'#143e3a')
 paint(0,0,2048,1008,boardLight)
 textAt('O LEVEL    /    COMPUTER BASICS',112,135,52,gold)
 textAt(T('How do we make a bill?','Bill kaise banega?','बिल कैसे बनेगा?'),112,285,103,chalk)
 for(const [i,title] of [T('Input','Input','इनपुट'),T('Process','Process','प्रक्रिया'),T('Output','Output','आउटपुट')].entries()){
 const x=115+650*i
 ink.strokeStyle='#dfedd6';ink.lineWidth=7;ink.strokeRect(x,422,515,310)
 textAt(title,x+48,531,78,gold)
 textAt([T('2 cups','2 chai','2 कप'),'2 × ₹15',T('Receipt','Raseed','रसीद')][i],x+48,655,73,chalk)
 if(i<2)textAt('→',x+521,617,108,chalk)
 }
 textAt(T('Predict the change before checking.','Pehle change ka andaaza lagao.','पहले शेष राशि का अनुमान लगाएँ।'),115,889,62,chalk,'Helvetica Neue',450)
 paint(0,1024,1152,660,'#0c223b');paint(0,1024,1152,100,'#193654')
 for(let i=0;i<3;i++){ink.fillStyle=['#f08975','#fbca71','#74d4b3'][i];ink.beginPath();ink.arc(52+i*43,1074,12,0,Math.PI*2);ink.fill()}
 textAt('NIVA    /    CODE STUDIO',226,1091,42,'#e6f2fb')
 const code=['cups = 2','price = 15','cost = cups * price','print(cost)']
 for(const [i,line] of code.entries()){
 textAt(String(i+1),52,1230+i*91,45,'#8aa6c0','Menlo')
 textAt(line,149,1230+i*91,60,['#9de7d6','#9de7d6','#f8cf82','#e1e9fb'][i],'Menlo',500)
 }
 paint(0,1576,1152,108,'#153452');textAt('Python     /     bill.py',60,1647,45,'#aedadf','Menlo')
 paint(1160,1024,888,1024,'#fffcec')
 for(let i=0;i<15;i++)paint(1187,1228+i*52,835,2,'#adc6df')
 paint(1262,1040,3,990,'#ed9b91')
 textAt('PRACTICAL     /     01',1300,1150,55,'#1e497d')
 textAt(T('Canteen receipt','Chai ki raseed','कैंटीन की रसीद'),1300,1324,65,'#174675')
 textAt('2  ×  ₹15',1300,1480,61,'#255684')
 textAt('₹50   −   ______',1300,1636,61,'#255684')
 textAt(T('Change','Baaki','शेष')+'   ______',1300,1792,61,'#255684')
 paint(0,1700,1152,344,'#116969')
 textAt('LIGHT   /   D13',80,1839,108,'#e2ffed','Menlo')
 textAt('A0     •     INPUT',80,1984,74,'#e2ffed','Menlo')
 const map=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,map);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 atlas.width=atlas.height=1
 function panel(x,y,z,w,d,uv,obj,top=false){
 const [a,b,width,height]=uv
 for(let j of [0,1,2,0,2,3]){
 const u=[0,1,1,0][j],v=[0,0,1,1][j]
 verts.push(x+(u-.5)*w,top?y:y+(.5-v)*d,top?z+(v-.5)*d:z,1,1,1,0,top?1:0,top?0:1,obj,(a+2+(width-4)*u)/2048,(b+2+(height-4)*v)/2048)
 }}
 // Curved surfaces share the same picking and depth buffer as the rest of the room.
 function dome(x,y,z,w,b,d,colour,obj){
 const rgb=[colour>>16,(colour>>8)&255,colour&255].map(v=>v/255)
 for(let r=0;r<7;r++)for(let t=0;t<16;t++)for(let j of [0,1,2,0,2,3]){
 const a=(t+[0,1,1,0][j])*Math.PI/8,k=(r+[0,0,1,1][j])*Math.PI/14
 const dx=Math.cos(a)*Math.cos(k),dy=Math.sin(k),dz=Math.sin(a)*Math.cos(k)
 const len=Math.hypot(dx/w,dy/b,dz/d)
 verts.push(x+dx*w,y+dy*b,z+dz*d,...rgb,dx/w/len,dy/b/len,dz/d/len,obj,-1,-1)
 }}

 box(0,-.055,0,7,.11,10,0xd7d6ce);box(0,3.13,0,7,.1,10,wall)
 box(0,1.54,-3.6,7,3.1,.12,wall)
 for(let side of [-1,1]){box(3.4*side,1.55,0,.12,3.1,9,wall);box(3.33*side,.4,0,.03,.8,9,0x7196b2)}
 box(0,.41,-3.51,7,.82,.06,0x7196b2);box(0,.84,-3.49,7,.06,.07,blue)
 for(let z of [-2.2,0,2.2]){
 box(-3.31,1.78,z,.06,1.67,2,0xd9f1ff)
 for(let z2 of [-1,0,1])box(-3.26,1.78,z+z2,.08,1.75,.05,blue)
 for(let y of [.94,2.13,2.6])box(-3.26,y,z,.1,.05,2.08,blue)
 box(-3.22,.89,z,.23,.06,2.14,wall)
 for(let x of [-1.6,1.6])box(x,3.02,z,.23,.07,1.55,0xffffff)}
 // board, connected diagram and chalk tray
 box(-.35,1.85,-3.41,3.13,1.56,.12,steel,1);box(-.35,1.85,-3.335,3.04,1.48,.04,0x224f4a,1)
 box(-.35,1.06,-3.28,3.18,.06,.2,0xaab9c6,1)
 panel(-.35,1.85,-3.307,3.035,1.474,[0,0,2048,1008],1)
 box(-1.14,1.107,-3.25,.21,.031,.07,0xc7a06e,1)
 box(.72,1.103,-3.25,.11,.014,.016,wall,1)
  box(2.23,1.05,-3.16,1.3,2.1,.48,blue,4)
 for(let i=0;i<5;i++){box(2.23,.17+i*.38,-2.91,1.24,.34,.05,0x213552,4)
 for(let j=0;j<12;j++){
 let h=.22+.08*Math.sin(i+j*2)**2;box(1.72+j*.086,.01+i*.38+h/2,-2.83,.078,h,.18,[0xa3513d,0x548bb6,0xf1e2ba,0x5e8784][(i+j)%4],4)
 box(1.72+j*.086,.075+i*.38,-2.735,.058,.015,.012,wall,4)}}
 function table(x,z,main){
 box(x,.728,z,1.8,.068,.84,wood);box(x,.663,z,1.78,.08,.81,blue)
 for(let dx of [-.82,.82])for(let dz of [-.34,.34])box(x+dx,.34,z+dz,.057,.68,.057,blue)
 box(x,.778,z-.19,.29,.024,.19,dark,2);box(x,.89,z-.23,.08,.24,.06,steel,2)
 box(x,1.107,z-.23,.65,.405,.046,dark,2);box(x,1.119,z-.204,.607,.345,.009,0x102f50,2)
 if(main)panel(x,1.119,z-.196,.605,.342,[0,1024,1152,660],2)
 else for(let i=0;i<8;i++){let shift=i%3*.024;box(x-.15+shift,1.24-i*.033,z-.196,.12+(i%4)*.05,.009,.004,[0x72d5c8,0xffd085,0xb7d6ff][i%3],2)}
 box(x,.78,z+.14,.41,.025,.153,dark,2)
 for(let i=0;i<5;i++)for(let j=0;j<14;j++)box(x-.187+j*.028,.796,z+.085+i*.026,.024,.009,.021,0x465767,2)
 if(main){
 dome(x+.288,.765,z+.13,.038,.04,.059,0x223143,2)
 box(x+.288,.803,z+.11,.008,.007,.022,steel,2)
 box(x,.903,z-.204,.045,.004,.007,0x9baab4,2)
 box(x+.278,.903,z-.204,.008,.004,.006,0x66edcc,2)
 box(x-.016,.801,z+.189,.15,.006,.022,steel,2)
 }else box(x+.288,.789,z+.13,.067,.043,.106,steel,2)
 if(!main){box(x,.49,z+.54,.5,.06,.45,blue);box(x,.71,z+.74,.5,.45,.06,blue);box(x,.25,z+.54,.06,.5,.06,steel)}
 }
 for(let x of [-2.17,2.17])for(let z of [-1.86,0,1.86])table(x,z,false)
 table(0,0,true)
 box(-.49,.774,.096,.34,.022,.39,0x22578d,5);box(-.49,.789,.096,.32,.014,.37,wall,5)
 panel(-.49,.797,.096,.319,.368,[1160,1024,888,1024],5,true)
 for(let i=0;i<13;i++)box(-.652,.799,-.064+i*.026,.034,.006,.007,steel,5)
 box(-.706,.782,.07,.017,.017,.23,blue,5)
 box(-.706,.788,.126,.022,.016,.105,0x15385e,5)
 box(-.706,.798,.133,.007,.006,.084,0xbcbec6,5)
  box(.59,.782,-.046,.395,.032,.45,0x295261,3);box(.58,.807,.045,.33,.021,.16,0x008c91,3)
 box(.59,.831,.055,.145,.024,.056,dark,3)
 for(let i=0;i<15;i++){box(.45+i*.019,.823,-.012,.012,.023,.01,dark,3);box(.45+i*.019,.824,.11,.012,.023,.01,dark,3)}
 for(let j=0;j<3;j++){box(.5+j*.08,.85,-.145,.007,.12,.007,steel,3);let colour=[0xe35446,0xf1ac30,0x4ecc99][j]
 box(.5+j*.08,.888,-.145,.049,.015,.049,colour,3)
 dome(.5+j*.08,.894,-.145,.022,.034,.022,colour,3)}
 panel(.586,.801,-.059,.17,.056,[0,1700,1152,344],3,true)
 for(let x of [.418,.764])for(let z of [-.242,.154])dome(x,.799,z,.009,.004,.009,0xb8ccdd,3)
 box(.717,.833,.047,.054,.033,.048,0xa5bccc,3)
 for(let i=0;i<8;i++)box(.517+i*.018,.842,.055,.003,.006,.066,0xb2b9b0,3)
 // Exterior shares the classroom camera, floor and depth buffer. Units are metres.
 const cream=0xffedcf,brick=0x234873,trim=0xf1d7b1,glass=0x213e59,metal=0xbfc8c6
 function bar(a,b,t,color,id=0){
  const d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d),n=d.map(v=>v/L)
  const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i]
  const r=cross(n,Math.abs(n[1])>.9?[0,0,1]:[0,1,0]),w=r.map(x=>x/Math.hypot(...r)),v=cross(n,w)
  const start=verts.length;box(0,0,0,t,t,L,color,id)
  for(let i=start;i<verts.length;i+=12){
   const [x,y,z,cr,cg,cb,nx,ny,nz]=verts.slice(i,i+9)
   for(let j=0;j<3;j++){
    verts[i+j]=(a[j]+b[j])/2+x*w[j]+y*v[j]+z*n[j]
    verts[i+6+j]=nx*w[j]+ny*v[j]+nz*n[j]
   }
  }
 }
 // Recessed main door and overhead transom
 box(0,-.045,12.25,52,.09,14.5,0xe5d9c4,7)
 box(0,9,-6,150,78,1,0xaaddff,9)
 for(const s of [-1,1]){
  box(s*3.81,1.63,4.58,5.18,3.26,.32,brick,6)
  box(s*6.07,3.35,2.84,5.18,6.7,3,brick,6)
  box(s*1.195,1.37,4.79,.12,2.74,.19,cream)
  // The two leaves slide apart along the lintel
  const g=s===1?11:10
  box(s*.565,1.28,4.84,1.12,2.56,.064,glass,g)
  for(const x of [.04,1.105])box(s*x,1.29,4.9,.069,2.58,.077,metal,g)
  for(const y of [.14,.86,2.52])box(s*.565,y,4.91,1.13,.068,.075,metal,g)
  box(s*.163,1.15,4.985,.045,.42,.05,0xffd399,g)
 }
 // The same cobalt arch and gold fins as the virtual atrium, with a recessed curtain wall.
 const cobalt=0x114ccc
 box(0,4.605,4.68,7.85,3.98,.37,0x6495be,8)
 for(const s of [-1,1]){
  box(s*2.61,1.31,4.76,2.82,2.65,.22,0x44739b,8)
  box(s*4.75,4.01,5.78,.76,8.02,1.6,cobalt)
  box(s*6.99,3.16,4.49,3.84,6.38,1.46,0x80b0cb,8)
  for(const y of [.12,3.06,6.19])box(s*7.12,y,5.2,4.51,.29,1.48,cream)
  for(let x=5.34;x<8.84;x+=.72)box(s*x,3.16,5.3,.047,6.05,.18,0x172c42)
  for(let i=0;i<6;i++)box(s*(3.25+.194*i),3.38,5.34,.089,6.76,.71,0xf5b04b)
  for(let i=1;i<=3;i++)box(s*(1.17*i),3.31,4.935,.05,6.62,.079,0x1b3554)
 }
 for(const y of [2.62,3.87,5.19,6.41])box(0,y,4.96,7.1,.057,.084,0x162f4b)
 box(0,4.65,4.935,.046,4.07,.079,0x162f4b)
 box(0,2.71,4.975,2.43,.144,.09,metal)
 box(0,7.31,5.78,9.62,1.45,1.6,cobalt)
 for(let x=-3;x<=3;x+=1.5)box(x,6.55,5.7,.16,.06,.16,0xfff9df)
 const sign=0xffffff
 for(const [i,ch] of [...'NIELIT'].entries()){
  const x=[-1.47,-.922,-.395,.28,.786,1.35][i]
  const stroke=(dx,y,w,H)=>box(x+dx,7.31+y,6.69,w,H,.14,sign)
  if(ch==='N'){
   stroke(-.214,0,.119,.75);stroke(.214,0,.119,.75)
   bar([x-.204,7.633,6.69],[x+.204,6.987,6.69],.119,sign)
  }else if(ch==='I')stroke(0,0,.142,.75)
  else if(ch==='T'){stroke(0,0,.133,.75);stroke(0,.312,.58,.126)}
  else{stroke(-.187,0,.125,.75);stroke(0,-.312,.49,.125)
   if(ch==='E'){stroke(0,.312,.49,.125);stroke(-.014,0,.435,.12)}
  }
 }
 // Planters, leaves, contact shadows
 let seed=3421
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 function palm(x,z,h){
  const p=h>.9?.42:.27
  dome(x,.006,z,.45,.01,.32,0x9c917e,0)
  for(let k=0;k<6;k++)box(x,(k+.5)*p/6,z,p*(.68+k*.055),p/6,p*(.68+k*.055),k===5?0xe09a6b:0xba6943)
  box(x,h*.48,z,.045,h*.92,.045,0x69432f)
  for(let i=0;i<25;i++){
   const a=rnd()*6.283,r=.14+rnd()*.26,y=h*(.8+.21*rnd()),u=Math.cos(a),v=Math.sin(a)
   const tip=[x+u*r,y+.08+(rnd()-.5)*.48,z+v*r],bend=[x+u*r*.54,y+.14,z+v*r*.54]
   const col=[0x728d3e,0x3e722e,0x7da849,0xabb74b,0x4c812e][i%5]
   bar([x,y,z],bend,.036,col);bar(bend,tip,.041,col)
  }
 }
 for(let s of [-1,1]){
  for(const x of [1.62,2.21,2.77,3.54,4.13])palm(s*x,6.18,x===2.77?1.59:.46+rnd()*.2)
  for(let j=0;j<12;j++)dome(s*(2.66+rnd()*1.4),.02,7+j*.39,.44,.3+rnd()*.4,.47,j%2?0x558142:0x81953d,0)
 }

 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW)
 ;['pos','col','nor','obj','uv'].forEach((n,i)=>{const loc=gl.getAttribLocation(program,n);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,i===4?2:i===3?1:3,gl.FLOAT,false,48,i===4?40:i*12)})
 const stops=[
 [0,1.59,3.8,0,1.28,-2.5],[.06,1.48,1.14,0,1.18,-.58],
 [-.26,1.76,-1.29,-.35,1.85,-3.31],[.025,1.17,.32,0,1.12,-.205],
 [.6,1.26,.353,.59,.798,-.035],[2.24,1.31,-.83,2.22,1.14,-3.15],[-.49,1.21,.308,-.49,.798,.096]]
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 const loc=k=>gl.getUniformLocation(program,k)
 let frame=0,gate=0,pose=[-.48,1.61,17.46,0,3.93,4.5],centre=0,walking=true
 const orbit=$('roomAngle')
 function draw(pick=false){
  const [x,y,z,a,b,c]=pose,L=Math.hypot(a-x,b-y,c-z)
  const ratio=canvas.width/canvas.height
  gl.uniform3f(loc('eye'),x,y,z);gl.uniform3f(loc('forward'),(a-x)/L,(b-y)/L,(c-z)/L)
  gl.uniform1f(loc('ratio'),ratio);gl.uniform1f(loc('picking'),+pick);gl.uniform1f(loc('gate'),gate)
  gl.uniform1f(loc('lens'),Math.min(1.74,ratio*1.19))
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,verts.length/12)
 }
 function fit(){
  const scale=Math.min(1.65,window.devicePixelRatio||1)
  canvas.width=Math.max(1,canvas.clientWidth*scale);canvas.height=Math.max(1,canvas.clientHeight*scale)
  gl.viewport(0,0,canvas.width,canvas.height);draw()
 }
 if(cinema){
  return {draw(progress){
   const scale=Math.min(1.45,window.devicePixelRatio||1,1920/Math.max(1,canvas.clientWidth))
   const w=Math.max(1,Math.round(canvas.clientWidth*scale)),h=Math.max(1,Math.round(canvas.clientHeight*scale))
   if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
   gate=1
   pose=[.06*progress,1.55-.07*progress,4.39-3.25*progress,0,1.47-.29*progress,-.58]
   draw()
  },dispose(){gl.deleteTexture(map);gl.deleteBuffer(buffer);gl.deleteProgram(program)}}
 }
 const obs=new ResizeObserver(fit);obs.observe(canvas);fit()
 function choose(n){
  centre=n;orbit.value=0;orbit.disabled=false
  document.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.look==n)))
  $('roomInfo').textContent=viewTitles[n]
 }
 function arrive(){
  walking=false;gate=1;$('walkSkip').hidden=true;$('sceneWrap').classList.remove('walking')
 }
 function move(n,snap=false){
  if(!stops[n])return
  cancelAnimationFrame(frame)
  if(walking){arrive();snap=true}
  choose(n)
  let start=performance.now(),a=pose,b=stops[n]
  function tick(t){
   if(!canvas.isConnected)return
   let k=reduced()||snap?1:Math.min(1,Math.max(0,(t-start)/680));k=k*k*(3-2*k)
   pose=a.map((v,i)=>v+k*(b[i]-v));draw()
   if(k<1)frame=requestAnimationFrame(tick)
  }
  tick(start)
 }
 function turn(angle){
  if(walking)return
  cancelAnimationFrame(frame)
  const a=stops[centre],dx=a[0]-a[3],dz=a[2]-a[5],rad=angle*Math.PI/180
  pose=[a[3]+dx*Math.cos(rad)+dz*Math.sin(rad),a[1],a[5]+dz*Math.cos(rad)-dx*Math.sin(rad),...a.slice(3)]
  draw()
 }
 orbit.oninput=()=>turn(+orbit.value)
 const entrance=pose
 let start=0,drag=null
 function walk(t){
  if(!canvas.isConnected)return
  let k=Math.min(1,Math.max(0,(t-start)/4250))
  if(k===1){move(1,true);return}
  
  const ease=f=>f*f*(3-2*f)
  let step=ease(k),z=entrance[2]+(stops[1][2]-entrance[2])*step
  const opening=Math.max(0,Math.min(1,(10.7-z)/4.65))
  gate=ease(opening)
  const phase=z<4.74?'Inside classroom':opening>0?'Opening doors…':'Entering the building…'
  if($('roomInfo').textContent!==phase)$('roomInfo').textContent=phase
  const target=ease(Math.max(0,Math.min(1,(10-z)/8.86)))
  const outside=ease(Math.min(1,step*1.8))
  pose=[entrance[0]*(1-outside)+.06*target,1.61-.13*target,z,0,3.93-2.41*outside-.34*target,4.5-5.08*target]
  draw();frame=requestAnimationFrame(walk)
 }
 function play(){
  cancelAnimationFrame(frame)
  drag=null;$('walkSkip').hidden=false
  $('sceneWrap').classList.add('walking');$('roomInfo').textContent='Entering the building…'
  document.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed','false'))
  walking=true;orbit.disabled=true;start=performance.now();walk(start)
 }
 if(returningToDesk||reduced())move(1,true)
 else play()
 canvas.onpointerdown=e=>{
  if(walking||e.button!==0)return
  drag=[e.clientX,e.clientY,+orbit.value];canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  if(Math.abs(e.clientX-drag[0])>4){
   orbit.value=drag[2]+(drag[0]-e.clientX)*.15;turn(+orbit.value)
  }
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
  if(!drag)return
  const init=drag;drag=null
  if(Math.hypot(e.clientX-init[0],e.clientY-init[1])>6)return
  const r=canvas.getBoundingClientRect(),pixel=new Uint8Array(4)
  draw(true);gl.readPixels(Math.floor((e.clientX-r.left)*canvas.width/r.width),canvas.height-1-Math.floor((e.clientY-r.top)*canvas.height/r.height),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);draw()
  if(pixel[0]>=1&&pixel[0]<=5)visitStation(pixel[0]-1)
 }
 canvas.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();orbit.value=+orbit.value+(e.key==='ArrowLeft'?-4:4);turn(+orbit.value)}
  if(e.key==='Enter'){e.preventDefault();if(walking)move(1,true);else if(centre>=2)visitStation(centre-2)}
 }
 canvas.addEventListener('webglcontextlost',()=>{if(canvas.isConnected&&window.releaseRoom)plainRoom('3D view paused. Use the room controls below.')})
 window.roomView=move
 window.releaseRoom=()=>{
  obs.disconnect();cancelAnimationFrame(frame);gl.deleteTexture(map);gl.deleteBuffer(buffer);gl.deleteProgram(program)
  window.roomView=null;window.releaseRoom=null;gl.getExtension('WEBGL_lose_context')?.loseContext()
 }
}

