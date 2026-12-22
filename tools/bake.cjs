// Bake articulated pixel sprites from the game's owned illustrations.
// Coordinates refer to a 200px fitting square, subject height 144px.
// id: pelvis x,y, neck y, foot y, natural facing, attack, hand x,y, weapon polygon.
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..'), output=process.argv[2]
if(!output)throw Error('Pass an empty frame output directory')
const specs={
1:[97,116,78,171,1,'cut',62,116,'43 87 66 88 74 107 66 119 112 138 112 151 43 123'],
2:[95,112,71,166,1,'bow',142,85,'117 27 171 27 173 134 130 134 138 94 112 91 110 76 137 77'],
3:[108,110,69,166,-1,'ice',74,93,'35 25 85 25 81 78 89 101 83 162 64 163'],
4:[101,122,85,168,-1,'gun',65,94,'34 26 88 26 86 83 74 90 74 114 49 111'],
5:[107,114,74,165,-1,'light',78,93,'42 24 86 24 85 71 88 97 85 164 65 164'],
6:[100,101,65,160,1,'stab',143,89,'124 78 148 66 175 115 158 123 132 97'],
7:[100,109,77,163,1,'lightning',132,104,'115 86 153 55 190 52 181 95 133 118 111 133 105 119'],
8:[104,114,79,155,-1,'axe',70,95,'38 25 65 25 79 82 81 99 88 158 62 157'],
9:[95,115,76,160,1,'cut',119,108,'111 92 132 92 174 135 156 147 109 118'],
10:[97,112,74,161,1,'bow',145,83,'124 23 173 23 172 137 128 137 133 91 109 86 112 74 135 73'],
11:[103,115,74,165,-1,'ice',70,93,'34 24 82 24 77 78 86 91 79 161 50 165'],
12:[100,119,83,165,-1,'gun',66,94,'32 20 71 21 78 79 72 109 41 105'],
13:[104,115,75,164,-1,'light',74,93,'44 23 85 23 85 83 82 115 79 164 59 164'],
14:[100,107,66,162,1,'stab',139,92,'124 77 173 46 173 98 134 110 117 98'],
15:[98,110,76,156,1,'great',133,80,'52 22 104 26 116 51 165 74 158 94 119 90 107 63 86 53'],
16:[96,110,72,160,1,'bow',141,85,'125 20 167 22 170 139 125 137 132 94 111 91 109 76 133 76'],
17:[105,111,73,161,-1,'ice',75,95,'37 21 84 21 80 76 89 100 83 163 61 161'],
18:[101,120,89,167,-1,'gun',72,89,'27 31 99 32 103 77 82 106 40 98'],
19:[108,111,73,159,-1,'light',77,95,'37 22 88 22 86 68 91 102 83 159 63 161'],
20:[100,105,74,158,1,'stab',134,101,'121 83 148 85 190 126 163 129 128 113'],
21:[84,102,66,166,1,'club',126,105,'105 90 146 60 168 60 135 117 111 121'],
22:[99,106,69,160,1,'hound'],
23:[97,116,83,161,1,'cut',62,120,'34 87 71 91 73 117 115 136 98 151 43 126'],
24:[103,117,80,164,-1,'cart'],
25:[102,108,76,163,1,'bow',141,86,'125 29 175 26 182 143 128 130 137 95 112 89 115 77 135 81'],
26:[100,109,78,165,-1,'spider'],
27:[100,110,72,165,-1,'hammer',133,83,'25 22 72 24 73 46 109 60 177 75 177 99 126 92 96 77 62 64 21 63'],
28:[68,105,68,162,-1,'fire',36,96,'0 23 36 24 47 102 35 112 8 93'],
29:[105,105,70,164,-1,'void',67,99,'26 23 75 22 74 83 79 113 69 164 43 164'],
30:[103,111,70,162,-1,'coin',66,78,'32 25 77 25 73 100 40 93'],
31:[100,114,81,166,-1,'fire',70,94,'34 22 80 23 74 91 82 110 78 170 61 170'],
32:[100,119,88,166,1,'great',138,89,'45 23 93 24 101 47 167 85 167 109 119 86 78 57 44 55'],
33:[100,112,74,162,1,'coin',118,87,'99 73 138 64 152 99 106 103'],
34:[100,120,71,169,1,'post'],
35:[144,105,71,161,1,'ice',173,93,'168 22 198 23 194 163 158 165 165 102 159 89'],
}
specs[36]=specs[23];specs[37]=specs[25]
const pi=Math.PI, {cos,sin,abs,max,min}=Math
const surface=(w=200,h=w)=>createCanvas(w,h)
const ctx=c=>{const v=c.getContext('2d');v.imageSmoothingEnabled=true;return v}
function poly(c,points,fill){
 c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath()
 c.fillStyle=fill;c.fill()
}
function part(src,points){
 const img=surface(),c=ctx(img)
 poly(c,points,'#fff');c.globalCompositeOperation='source-in';c.drawImage(src,0,0)
 return img
}
function remove(src,piece){
 let c=ctx(src);c.globalCompositeOperation='destination-out';c.drawImage(piece,0,0);c.globalCompositeOperation='source-over'
}
function piece(c,img,x,y,angle=0,dx=0,dy=0){
 c.save();c.translate(x+dx,y+dy);c.rotate(angle);c.drawImage(img,-x,-y);c.restore()
}
function stroke(c,x,y,u,v,w,color){
 c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function light(c,x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.3,color);g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function joint(c,x,y,u,v,w,color,gold){
 stroke(c,x,y,u,v,w+3,'#151421')
 stroke(c,x,y,u,v,w,color)
 stroke(c,x-2,y-2,u-2,v-2,2.5,gold)
}
const kit=['#63758c','#436835','#4a6d9c','#784127','#c7b27d','#38334b','#284b80','#b04224']
const palette={ice:'#77ddff',light:'#ffde72',void:'#c779ff',fire:'#ff6924',lightning:'#63d9ff',coin:'#ffcd55',gun:'#ffa346',stab:'#af7ff4',post:'#ffbe44'}
function rig(id,source){
 const [x,y,neck,floor,dir,type,hx,hy,outline]=specs[id]
 const base=surface(),c=ctx(base)
 const size=144*source.width/source.height
 c.drawImage(source,100-size/2,28,size,144)
 const data=c.getImageData(0,0,200,200),buf=data.data
 for(let j=0;j<buf.length;j+=4){
  const px=(j/4)%200,py=Math.floor(j/800)
  if((id===28&&px>=100)||(id===35&&px<100)||py>floor||buf[j+3]<72||(py>=floor-14&&buf[j]>165&&buf[j+1]>146&&buf[j+2]>121&&buf[j+2]<buf[j]))buf[j+3]=0
  if(py>floor-18 && (Math.max(buf[j],buf[j+1],buf[j+2])-Math.min(buf[j],buf[j+1],buf[j+2])<37 && buf[j]>121 || (id===22&&buf[j]>130&&buf[j+2]>83) || (id===6&&buf[j]>84)))buf[j+3]=0
  if(py>floor-8&&Math.abs(px-x)<8&&![24,34,26,29].includes(id))buf[j+3]=0
  if(id===36||id===37){buf[j]=min(255,buf[j]*1.25+22);buf[j+1]*=.79;buf[j+2]*=.86}
 }
 c.putImageData(data,0,0)
 let weapon,head,legs=[],extras=[]
 const robe=[3,5,11,13,17,19,29,31,33].includes(id)
 if(outline){
  weapon=part(base,outline.split(' ').map(Number))
  if([15,27,32].includes(id)){
   // Keep the helmet and face behind the swept diagonal of the original prop.
   const region=part(base,[80,34,118,34,118,84,80,84])
   remove(base,weapon)
   c.drawImage(region,0,0)
   if(id===27){c.clearRect(0,0,81,59);c.clearRect(120,0,80,67)}
   if(id===32){c.clearRect(0,0,78,54);c.clearRect(134,0,66,77)}
   if(id===15)c.clearRect(0,0,93,48)
   weapon=surface()
   const w=ctx(weapon)
   w.translate(hx,hy)
   w.rotate(id===27?.27:.45)
   const metal=id===27?'#8b8390':'#e3a346'
   joint(w,-87,0,17,0,5,'#73452b','#efb853')
   if(id===15){
    poly(w,[-97,0,-80,-8,-15,-7,-15,7,-80,8],'#513421')
    poly(w,[-95,0,-78,-6,-15,-5,-15,5,-78,6],metal)
    poly(w,[-95,0,-15,-5,-15,-1],'#ffffbe')
    joint(w,-14,-13,-14,13,4,metal,'#ffe9a6')
   }else if(id===27){
    poly(w,[-99,-16,-67,-16,-67,-10,-62,-10,-62,10,-67,10,-67,16,-99,16],'#261f2b')
    poly(w,[-97,-14,-69,-14,-69,14,-97,14],metal)
    poly(w,[-94,-7,-70,-7,-70,12,-94,12],'#4f4653')
    stroke(w,-96,-12,-71,-12,3,'#c8bcca')
    joint(w,-82,-15,-82,15,4,'#574550','#d78046')
   }else{
    for(const y of [-1,1]){
      stroke(w,-78,0,-85,12*y,10,'#58321c')
      stroke(w,-84,12*y,-96,10*y,9,'#58321c')
      stroke(w,-78,0,-85,12*y,6,metal)
      stroke(w,-84,12*y,-96,10*y,5,metal)
    }
   }
   joint(w,0,-3,0,4,10,'#76432d','#dfac68')
  }else remove(base,weapon)
  const hcx=({1:99,2:94,3:106,4:104,5:107,6:122,7:103,8:105,9:98,10:99,11:104,12:101,13:105,14:113,15:100,16:97,17:104,18:105,19:105,20:107,21:96,23:103,25:100,27:104,28:68,29:105,30:104,31:99,32:100,33:105,35:144,36:103,37:100})[id]
  head=part(base,[hcx-31,20,hcx+31,20,hcx+29,neck-9,hcx+14,neck+1,hcx-11,neck+2,hcx-31,neck-10]);remove(base,head)
  if(id===27){let hc=ctx(head);hc.globalCompositeOperation="source-over";poly(hc,[89,52,113,51,116,70,103,78,91,71],"#292735");poly(hc,[91,55,103,59,113,56,102,65],"#d34921");stroke(hc,103,59,103,73,3,"#7e695d");stroke(hc,92,56,103,59,2,"#ccc0a5")}
  if(!robe||id===33){
   const legTop=y+10
   for(const side of [-1,1]){
    const footX=x+side*({6:42,7:34,14:32,20:30,21:26,28:12,35:12}[id]||23)
    const cut=part(base,[x,legTop,x+side*43,legTop,x+side*57,floor+3,x,floor+3])
    remove(base,cut)
    const kneeY=legTop+(floor-legTop)*.47
    const shin=part(cut,[0,kneeY-3,200,kneeY-3,200,193,0,193])
    const thigh=part(cut,[0,0,200,0,200,kneeY+3,0,kneeY+3])
    legs.push({side,shin,thigh,kneeY,footX,legTop})
   }
  }else{
   for(const side of [-1,1]){
    const boot=part(base,[x,floor-13,x+side*38,floor-13,x+side*43,180,x,180])
    remove(base,boot)
    legs.push({side,boot})
   }
  }
 }else if(type==='hound'){
  for(const points of [[135,28,200,28,200,116,163,118,136,86],[0,30,60,53,56,82,0,102],[0,101,87,106,61,180,0,180],[105,102,200,106,200,180,108,180]]){
    const im=part(base,points);remove(base,im);extras.push(im)
  }
 }else if(type==='cart'){
  for(const [a,b] of [[98,147],[138,132]]){
   const p=[];for(let j=0;j<18;j++)p.push(a+14*cos(j*pi/9),b+16*sin(j*pi/9))
   const wheel=part(base,p);remove(base,wheel);extras.push(wheel)
  }
 }else if(type==='spider'){
  for(const points of [[0,69,45,88,82,124,180,101,200,120,200,200,0,200],[0,81,85,64,91,126,0,128]]){
   const im=part(base,points);remove(base,im);extras.push(im)
  }
 }else if(type==='post'){
   const arms=part(base,[0,66,66,78,68,102,0,133]);remove(base,arms);extras.push(arms)
 }
 return {id,x,y,neck,floor,dir,type,hx,hy,weapon,head,legs,extras,base,robe}
}
function pose(R,row,i){
 const {id,x,y,neck,floor,dir,type,hx,hy,weapon,head,legs,extras,base,robe}=R
 const img=surface(272,240),c=ctx(img),frame=i*pi/4
 const walk=row===1?1:0,cast=row===2?1:0,flinch=row===3?1:0,dead=row===4?1:0
 const breathe=row===0?sin(frame+.29):0
 const stride=walk*sin(frame),hop=walk*abs(sin(frame))
 const attack=cast*[-.1,-.38,-.6,-.25,.88,1,.54,.11][i]
 const jerk=flinch*[.18,.82,1,.68,.47,.28,.14,.03][i]
 const fall=dead*[.02,.14,.27,.45,.68,.86,.97,1][i]
 const collapse=dead*[0,.05,.18,.42,.68,.9,1,1][i]
 const magic=['ice','light','fire','void','coin'].includes(type)
 const color=palette[type]||'#fff4bc'
 const mat=id>=15&&id<=19?'#b88537':id>20?'#665042':kit[id<=8?id-1:(id<=14?id-9:id-15)]||'#3a4355'
 const edge=id>=15&&id<=19?'#ffdf83':'#b3a68d'
 // Place the pelvis above a stationary contact plane. Both legs are solved in world coordinates.
 const dx=dir*(attack*11-jerk*8-fall*13)
 const dy=-hop*5+jerk*5+abs(attack)*3+collapse*(floor-y-6)+breathe*1.35
 const rot=dir*(walk*.09+attack*.14-jerk*.27-fall*1.33)
 const scale=type==='hound'?.76:type==='spider'?.73:type==='cart'?.83:.88
 c.translate(136+fall*30,174-fall*(id===22?23:13));c.scale(scale*dir,scale);c.translate(-x,-floor)
 const pelvis=[x+dx,y+dy]
 for(const leg of legs){
  const {side,boot,thigh,shin,kneeY,footX,legTop}=leg
  const step=dir*stride*side,lift=max(0,side*cos(frame))*walk
  if(boot){
   piece(c,boot,x+side*14,floor-11,-step*.24,step*11+dx*.36,-lift*7+collapse*6)
   continue
  }
  const a=x+side*12+dx,b=legTop-2+dy
  const fx=footX+step*22+dir*(fall*18+attack*side*3),fy=floor-4-lift*14
  const kx=(fx+a)*.5+dir*(lift*12+abs(attack)*3+fall*10+jerk*4)
  const ky=(b+fy)*.5-4*lift-12*fall
  const kneeX=x+side*19
  const upperAngle=Math.atan2(ky-b,kx-a)-Math.atan2(kneeY-legTop,kneeX-x-side*12)
  const lowerAngle=Math.atan2(fy-ky,fx-kx)-Math.atan2(floor-4-kneeY,footX-kneeX)
  joint(c,a,b-4,kx,ky,id===21?7:11,mat,edge)
  piece(c,thigh,x+side*12,legTop,upperAngle,dx,dy-2)
  joint(c,kx,ky,fx,fy-3,id===21?6:9,mat,edge)
  piece(c,shin,footX,floor-4,lowerAngle,fx-footX,fy-floor+4)
 }
 c.save();c.translate(...pelvis);c.rotate(rot);c.translate(-x,-y)
 if(weapon){
  // Backfill neck, shoulder, hip and wrist behind moving painted layers.
  const coreY=(y+neck)/2
  joint(c,x,y+6,x,neck-4,id===21?16:24,mat,edge)
  const gun=type==='gun',bow=type==='bow',chop=['axe','club','hammer','great','cut'].includes(type)
  let tilt=.045*breathe+.12*stride-.44*jerk+.72*fall
  let vx=0,vy=0
  if(bow){vx=attack*13;vy=-cast*5;tilt-=attack*.09}
  else if(gun){vx=-max(0,attack)*13;vy=-abs(attack)*6;tilt-=max(0,attack)*.18}
  else if(magic){vx=attack*11;vy=-abs(attack)*14;tilt+=attack*.39}
  else if(chop){vx=attack*18;vy=-abs(attack)*6;tilt+=attack*(type==='cut'?-.97:type==="hammer"?.72:1.03)}
  else {vx=attack*24;vy=-8*attack;tilt-=attack*.53}
  const wx=hx+dir*vx,wy=hy+vy+fall*7
  const sx=x+Math.sign(hx-x)*15,sy=neck+11
  const ex=(wx+sx)/2-dir*(6+max(0,-attack)*8),ey=(sy+wy)/2+10
  joint(c,sx,sy,ex,ey,10,mat,edge);joint(c,ex,ey,wx,wy,9,mat,edge)
  c.drawImage(base,0,0)
  if(bow&&cast){
   const pull=13*max(0,-attack)
   stroke(c,wx,hy-43,wx-dir*(35+pull),hy-2,1,'#ffe0a4')
   stroke(c,wx,hy+40,wx-dir*(35+pull),hy-2,1,'#ffe0a4')
   joint(c,x-23,neck+7,wx-dir*(43+pull),hy-2,5,mat,edge)
  }
  piece(c,head,x,neck,dir*(.033*cos(frame)+.09*stride-.16*jerk+.31*fall-.09*attack),0,breathe*.8+fall*7)
  piece(c,weapon,hx,hy,dir*tilt,wx-hx,wy-hy)
  if([15,27,32].includes(id)&&abs(attack)<.7)piece(c,head,x,neck,dir*(.033*cos(frame)+.09*stride-.16*jerk+.31*fall-.09*attack),0,breathe*.8+fall*7)
  if(magic||type==='lightning'||gun){
   const tip=gun?38:magic?42:37
   const ang=dir*tilt+(gun?dir*.99:magic?0:dir*.94)
   const cx=wx+tip*sin(ang),cy=wy-tip*cos(ang)
   if(!gun||cast&&i>=4&&i<7)light(c,cx,cy,gun?22:6+2*sin(frame)+abs(attack)*15,color)
  }
 }else if(type==='hound'){
  for(const k of [-1,1]){
   const fore=k===1,px=fore?125:54
   joint(c,px,90,px-stride*k*23,147-hop*8,11,'#4c3324','#b28254')
   piece(c,extras[fore?3:2],px,102,stride*k*.54+attack*.27,0,-max(0,cos(frame)*k)*walk*8)
  }
  piece(c,extras[1],51,69,sin(frame+.22)*.19+attack*.3)
  c.drawImage(base,0,0);piece(c,extras[0],137,74,attack*.33-jerk*.27-breathe*.04,attack*12,0)
 }else if(type==='spider'){
  for(const k of [-1,1])for(let a=0;a<4;a++){
   let rootX=x+k*(21+a*6),foot=x+k*(33+a*18)+walk*12*sin(frame+a*pi*.5)
   let high=115-10*a-attack*12,low=157-10*walk*max(0,cos(frame+a*pi*.5))
   joint(c,rootX,101,foot-k*18,high,7,'#6d3824','#c5894c')
   joint(c,foot-k*18,high,foot,low-11,7,'#67402d','#a66547')
   poly(c,[foot-5,low-14,foot+4,low-14,foot+5*k,low+6],'#332032')
   light(c,foot-k*18,high,4,'#fc8732')
  }
  c.drawImage(base,0,0);piece(c,extras[1],63,94,.06*breathe-attack*.33,-attack*15,attack*4)
 }else if(type==='cart'){
  c.drawImage(base,0,0)
  for(const [j,px,py] of [[0,98,147],[1,138,132]])piece(c,extras[j],px,py,-walk*frame+jerk*.35+fall*2,j*fall*15,-hop*2)
  light(c,61,93,7+sin(frame+.37)*3+max(0,attack)*39,'#ff7712')
 }else{
  c.drawImage(base,0,0)
  piece(c,extras[0],67,92,.05*sin(frame+.4)+stride*.28+walk*cos(frame)*.065+attack*.94)
  if(cast)light(c,114,93,15+abs(attack)*23,'#ffd468')
 }
 c.restore()
 if(cast&&i>=3&&i<=6&&!magic&&!['bow','gun','cart','post'].includes(type)){
   const a=(i-4)*.57
   c.save();c.translate(x+dir*8,y-28);c.scale(dir,1)
   for(let j=0;j<3;j++){
    c.beginPath();c.arc(0,0,61-j*4,a-1.28,a+.19)
    c.strokeStyle=j===0?'#fff5dc':color+'99';c.lineWidth=3-j*.65;c.stroke()
   }
   c.restore()
 }
 if(flinch){
   c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,114,72,'+(.56*jerk)+')';c.fillRect(-100,-100,500,500)
   c.globalCompositeOperation='source-over'
   for(let j=0;j<6;j++){
    let a=j*pi/3+.4,r=9+i*6,px=x+dir*23+r*cos(a),py=y-22+r*sin(a)
    stroke(c,px,py,px+jerk*cos(a)*11,py+jerk*sin(a)*11,2,'#ffd178')
   }
 }
 if(dead){
  for(let j=0;j<14;j++){
   let p=fall*(1+j%3*.16)
   c.fillStyle=j%2?'#ffdf84':'#9ddcff'
   c.fillRect(x+(j*37%88-44)*p,floor-4-(j*17%82)*p,2.4,2.4)
  }
  if(i>4){c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,'+((i-4)*.21)+')';c.fillRect(-200,-200,600,600)}
 }
 return img
}
;(async()=>{
 const preview=surface(8*170,5*160),p=ctx(preview);p.fillStyle='#253444';p.fillRect(0,0,1360,800)
 for(let id=1;id<=37;id++){
  if(process.argv[3]&&id!==Number(process.argv[3]))continue
  const source=await loadImage(path.join(root,'art',({35:28,36:23,37:25}[id]||id)+'.png'))
  const rigged=rig(id,source),folder=path.join(output,String(id))
  fs.mkdirSync(folder,{recursive:true})
  for(let row=0;row<5;row++)for(let i=0;i<8;i++){
    const frame=pose(rigged,row,i)
    const dst=surface(204,180);ctx(dst).drawImage(frame,0,1.5,204,180)
    fs.writeFileSync(path.join(folder,row+'-'+i+'.png'),dst.toBuffer('image/png'))
    if(row===0&&i===0)p.drawImage(frame,43,14,186,186,((id-1)%8)*170,Math.floor((id-1)/8)*160,170,170)
  }
 }
 if(!process.argv[3])fs.writeFileSync(path.join(output,'cast.png'),preview.toBuffer('image/png'))
})()
