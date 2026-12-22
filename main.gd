extends Control
const GOLD=Color("f4c574")
const INK=Color("101926")
const BG=Color("101c2c")
const PLATE=Color("192c40")
const LINE=Color("384e60")
const WHITE=Color("f4eedf")
const DIM=Color("a5b7c9")
const GREEN=Color("6ed8b4")
const RED=Color("ff8877")
const BLUE=Color("8ccfee")
const CMD=["standard","gambler","witch","smith","merchant"]
const EN={"wood":21,"dog":22,"armor":23,"bomb":24,"shooter":25,"mother":26,"eliteArmor":23,"eliteShooter":25,"boss":27,"red":28,"blue":28,"final":29}
var rules=preload("res://rules.gd").new()
var s={}
var info={}
var b={}
var shots=[]
var tip=""
var pointer=Vector2.ZERO
var font=SystemFont.new()
var tex={}
var title=true
var saved=false
var cmd=1
var hard=false
var modal=""
var selected=-1
var marked=[]
var page=0
var target=0
var slot=0
var face=0
var speed=1
var paused=false
var clock=0.0
var elapsed=0.0
var toast=""
var until=0.0
var shake=0.0
var mute=false
var player=AudioStreamPlayer.new()
var test=false
var snap=""
var oldpos={}
var transition=0.0
var stars=[]
var hills=[]
func _ready():
	texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	font.font_names=PackedStringArray(["Microsoft YaHei","PingFang SC","Noto Sans CJK SC","WenQuanYi Micro Hei"])
	font.font_weight=600
	for i in range(1,35):tex[i]=load("res://art/%s.png"%i)
	var rng=RandomNumberGenerator.new()
	rng.seed=719
	for i in 145:stars.append(Vector2(rng.randf_range(0,1440),rng.randf_range(0,375)))
	for j in 4:
		var poly=PackedVector2Array([Vector2(-10,900)])
		for i in range(-1,148):
			poly.append(Vector2(i*10,253+43*j+48*sin(i*.073+j*3)+27*cos(i*.17+j)+rng.randf_range(-11,11)))
		poly.append(Vector2(1470,900))
		hills.append(poly)
	add_child(player)
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--verify="):
			snap=arg.trim_prefix("--verify=")
			test=true
	rules.start(test)
	call_game(["init"])
	if test:verify.call_deferred()

func _exit_tree():
	rules.close()

func tone(hz=490.0,duration=0.08):
	if mute or test:return
	var sound=AudioStreamWAV.new()
	sound.format=AudioStreamWAV.FORMAT_16_BITS
	sound.mix_rate=22050
	var n=int(duration*22050)
	var buf=PackedByteArray()
	buf.resize(2*n)
	for i in n:
		var t=float(i)/22050
		var a=t*hz*TAU
		buf.encode_s16(i*2,int(3900*(sin(a)+0.33*sin(2.01*a))*exp(-4.2*i/n)*min(1,t*280)))
	sound.data=buf
	player.stream=sound
	player.play()

func say(msg):
	toast=msg
	until=clock+2.3

func call_game(a):
	var d=rules.send(a)
	if d.is_empty():return
	if not d.get("ok",true):
		say("当前无法执行，请检查金币、目标或使用条件")
		tone(125)
		return
	if d.has("combat"):
		oldpos.clear()
		for u in b.get("actors",[]):oldpos[u.id]=world(u.x,u.y)
		transition=0.0
		if not b.is_empty() and d.kills>b.kills:tone(195,0.13)
		b=d
		return
	if not b.is_empty():
		tone(740 if d.state.result.won else 150,0.54)
		paused=false
		modal=""
	b={}
	s=d.state
	info=d.info
	saved=d.get("saved",true)
	page=0
	if a[0] in ["expand","sacrifice"]:marked=[]
	if a[0] in ["new","nextWave","hand","deployReserve","drillReserve","sacrificeReserve","sacrifice","move"]:
		selected=-1
		marked=[]
	if a[0] in ["roll","gamble"]:shake=clock+0.32
	if a[0] in ["buy","sellItem","useItem","gamble","train","sacrifice","buySupply","placeDecoy","chooseFacility","sacrificeReserve"]:
		say("已完成  ·  "+str(int(s.gold))+" 金币")
		modal="shop" if a[0] in ["buy","buySupply"] else ""
	if a[0]=="nextWave":modal=""
	if a[0]=="new":
		title=false
		modal=""
		paused=false

func _process(delta):
	clock+=delta
	pointer=Vector2.ZERO if test else get_local_mouse_position()
	if not b.is_empty() and not paused and not title and modal=="" and not test:
		elapsed+=delta*speed
		transition+=delta*speed
		if elapsed>=0.05:
			var n=mini(8,int(elapsed/0.05))
			elapsed-=n*0.05
			call_game(["step",n])
	queue_redraw()

func _input(e):
	if rules.error!="":return
	if e is InputEventKey and e.pressed and not e.echo:
		if e.keycode==KEY_ESCAPE:
			if modal!="":modal=""
			elif selected>=0:selected=-1
			elif not title:modal="pause"
		if e.keycode==KEY_F11:
			var w=get_window()
			w.mode=Window.MODE_WINDOWED if w.mode==Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
		if e.keycode==KEY_SPACE and not title and modal=="":
			if not b.is_empty():paused=not paused
			elif s.phase=="roll":call_game(["roll"])
			elif s.phase=="form" and not s.reserve and not s.facOffer:call_game(["battle"])
			elif s.phase=="result":call_game(["nextWave"])
	if e is InputEventMouseButton and e.pressed and e.button_index==1:
		for i in range(shots.size()-1,-1,-1):
			var h=shots[i]
			if h[0].has_point(e.position):
				if not h[1].is_empty():
					act(h[1])
					shots.clear()
				return

func act(a):
	tone(620 if a[0]!="roll" else 320)
	match a[0]:
		"cmd":cmd=a[1]
		"hard":hard=not hard
		"continue":title=false
		"begin":
			if saved and s.phase!="end":modal="confirm"
			else:act(["fresh"])
		"fresh":call_game(["new",0,CMD[cmd],"veteran" if hard else "standard"])
		"home":
			modal=""
			title=true
			if not b.is_empty():
				rules.close()
				rules=preload("res://rules.gd").new()
				rules.start(test)
				b={}
				call_game(["init"])
		"mute":mute=not mute
		"pop":
			modal=a[1]
			if a.size()>2:slot=a[2]
			target=0
			face=0
		"page":page+=a[1]
		"speed":speed=2*speed if speed<4 else 1
		"pause":paused=not paused
		"cell":
			if selected>=0 and selected!=a[3]:call_game(["move",selected,a[1],a[2]])
			else:selected=a[3] if selected!=a[3] else -1
		"mark":
			if a[1] in marked:marked.erase(a[1])
			else:marked.append(a[1])
		"target":target=a[1]
		"face":face=a[1]
		"witch":
			modal=""
			call_game(a)
		_:call_game(a)

func box(x,y,w,h,c,border=Color.TRANSPARENT,r=8):
	var style=StyleBoxFlat.new()
	style.bg_color=c
	style.set_corner_radius_all(r)
	if border.a>0:
		style.set_border_width_all(1)
		style.border_color=border
	draw_style_box(style,Rect2(x,y,w,h))
func text(v,x,y,n=20,c=WHITE,w=-1,align=0):
	draw_string(font,Vector2(x,y+n),str(v),align,w,n,c)
func mid(v,x,y,w,n=20,c=WHITE):
	text(v,x,y,n,c,w,1)
func paragraph(v,x,y,w,n=18,c=DIM,lines=3):
	draw_multiline_string(font,Vector2(x,y+n),str(v),0,w,n,lines,c)
func hot(x,y,w,h,a,t=""):
	var rect=Rect2(x,y,w,h)
	if not a.is_empty() or t!="":shots.append([rect,a])
	if rect.has_point(pointer):
		if t!="":tip=t
		return true
	return false
func btn(v,x,y,w,h,a,mode=0,t="",n=18):
	var hover=hot(x,y,w,h,a,t)
	var bg=[PLATE,GOLD,Color("20574e"),Color("4a2831"),BG][mode]
	var edge=[LINE,GOLD,GREEN,RED,LINE][mode]
	var color=[WHITE,INK,GREEN,RED,DIM][mode]
	if a.is_empty():bg=BG;color=LINE;edge=LINE
	elif hover:bg=bg.lightened(.14);edge=WHITE
	box(x,y,w,h,bg,edge,7)
	mid(v,x,y+(h-n)*.5-3,w,n,color)
func art(id,x,y,h,w=999,flip=false):
	var img=tex[int(id)]
	var width=float(h)*img.get_width()/img.get_height()
	if width>w:h*=float(w)/width;width=w
	var rect=Rect2(x-width*.5,y-h,width,h)
	if flip:rect.size.x=-width
	draw_texture_rect(img,rect,false)
func sprite(u):
	if u.get("kind","") in EN:return EN[u.kind]
	var id=int(u.role)
	if id==0:return 34
	if id<=6:
		if u.hand in ["five","four"]:id+=14
		elif u.hand in ["three","full"] and not u.sub:id+=8
	return id
func world(x,y):
	return Vector2(71+71*x,264+100*y)
func bar(x,y,w,p,c):
	box(x,y,w,6,INK,Color.TRANSPARENT,3)
	if p>0:box(x+1,y+1,(w-2)*clamp(p,0,1),4,c,Color.TRANSPARENT,2)

func scenery():
	for i in 90:
		draw_rect(Rect2(0,i*10,1440,10),Color("0a152a").lerp(Color("466479"),min(i/46.0,1.0)))
	for pt in stars:draw_circle(pt,1+sin(pt.x+clock)*.5,Color("adcbdc"))
	var moon=Vector2(1024,143) if title else Vector2(835,118)
	for j in range(13,0,-1):draw_circle(moon,35+j*6,Color(1,.84,.55,.017))
	draw_circle(moon,35,Color("ffe7b8"))
	draw_circle(moon+Vector2(-11,-7),30,Color("1f344b"))
	for j in 4:draw_colored_polygon(hills[j],[Color("31475d"),Color("263f55"),Color("20374c"),Color("172b3d")][j])
	for j in 2:
		var col=[Color("152839"),Color("102133")][j]
		for i in 52:
			var x=i*30+j*12
			var y=316+42*sin(i*.37)+j*47
			for k in 4:
				var wide=11+k*4
				var top=y+k*17+20*cos(x)
				draw_colored_polygon(PackedVector2Array([Vector2(x,top),Vector2(x-wide,top+47),Vector2(x+wide,top+47)]),col)
	draw_rect(Rect2(0,480,1440,420),INK)
	for i in 3:
		var cx=[106,180,1325][i]
		var cy=[159,206,175][i]
		draw_rect(Rect2(cx-30,cy,60,260),Color("132638"))
		draw_colored_polygon(PackedVector2Array([Vector2(cx-40,cy),Vector2(cx,cy-76),Vector2(cx+40,cy)]),INK)
		draw_line(Vector2(cx,cy-105),Vector2(cx,cy-60),GOLD,2)
		draw_colored_polygon(PackedVector2Array([Vector2(cx,cy-105),Vector2(cx+42,cy-95),Vector2(cx,cy-88)]),Color("af5142"))
		for j in 3:box(cx-18+j*15,cy+14,5,14,GOLD)

func menu():
	mid("D I C E    /    B A S T I O N",0,44,1440,18,GOLD)
	mid("骰 堡 守 夜",0,80,1440,69)
	mid("十五波围城    ·    选择你的指挥官",0,182,1440,22,WHITE)
	for i in 5:
		var x=110+i*248
		var c=info.cmd[CMD[i]]
		var hover=hot(x,262,228,392,["cmd",i])
		box(x,262,228,392,Color("21344a") if i==cmd else Color("101d30"),GOLD if i==cmd or hover else LINE,14)
		box(x+10,272,208,213,Color("344557") if i==cmd else PLATE)
		for j in range(6,0,-1):draw_circle(Vector2(x+114,379),j*17,Color(1,.84,.55,.035))
		art([15,30,31,32,33][i],x+114,478+sin(clock*2+i)*2,198,195)
		mid(c.name,x,497,228,24,GOLD if cmd==i else WHITE)
		paragraph(c.desc,x+20,543,188,17,DIM,4)
		if cmd==i:box(x+70,650,88,4,GOLD)
	btn("征战" if not hard else "险境",325,715,140,62,["hard"],0,"切换难度。险境从第 4 波起额外提高敌人生命和伤害。",21)
	btn("开始守夜",483,715,264,62,["begin"],1,"",23)
	btn("继续  ·  第 %d 波"%s.wave if saved and s.phase!="end" else "暂无存档",765,715,220,62,["continue"] if saved and s.phase!="end" else [],0)
	btn("玩法",1003,715,112,62,["pop","help"])
	mid("布阵自动保存     /     F11 全屏     /     规则 7.9",0,835,1440,15,DIM)

func hud():
	box(0,0,1440,80,BG,LINE,0)
	text("骰堡守夜",30,16,31,GOLD)
	text("第 %02d / 15 波"%s.wave,217,24,21)
	text(info.wave.name,385,24,21,BLUE)
	var hp=s.base if b.is_empty() else b.base
	text("城防  %d / 20"%hp,620,17,18)
	bar(620,50,126,hp/20.0,GREEN if hp>6 else RED)
	text("金币  %d"%s.gold,790,23,21,GOLD)
	text("兵力  %d / %d"%[info.pop,s.pop],937,23,20)
	btn("玩法",1120,18,85,44,["pop","help"])
	btn("静音" if not mute else "开声",1215,18,85,44,["mute"])
	btn("菜单",1310,18,100,44,["pop","pause"])
	for i in 15:
		var x=268+i*35
		var col=GREEN if i+1<s.wave else (GOLD if s.wave==i+1 else LINE)
		if i<14:draw_line(Vector2(x,111),Vector2(x+35,111),LINE,3)
		draw_circle(Vector2(x,111),10 if (i+1)%5==0 else 6,col)
		if (i+1)%5==0:mid(str(i+1),x-12,103,24,12,INK if i<s.wave else WHITE)
	box(24,153,1004,63,Color("101c2cf2"),LINE)
	text("敌情",45,171,19,RED)
	var x=113
	for k in info.enemies:
		if k=="red" or k=="blue":
			draw_texture_rect_region(tex[28],Rect2(x+7,162,32,46),Rect2(0 if k=="red" else 252,0,252,365))
		else:art(EN[k],x+23,208,47,44)
		text("×%d"%info.enemies[k],x+49,170,17)
		hot(x,155,87,59,[],info.enemy[k].name+"  ·  "+info.enemy[k].tip)
		x+=89
	paragraph(info.wave.hint,x+10,159,998-x,16,WHITE,2)

func board():
	box(24,229,1004,434,Color("172634"),LINE,10)
	for row in 4:
		for i in 13:
			var p=world(1+i,.5+row)
			var active=b.is_empty() and i<6
			var col=Color("30485a") if active else Color("263845")
			if (row+i)%2==0:col=col.lightened(.04)
			var rect=Rect2(p.x-35,p.y-77,70,98)
			if active:
				var id=-1
				for u in info.lineup:
					if not u.sub and u.x==i and u.y==row:id=int(u.id)
				if hot(rect.position.x,rect.position.y,70,98,["cell",i,row,id]):
					col=col.lightened(.16)
				if id>=0 and id==selected:col=Color("78613b")
			box(rect.position.x,rect.position.y,72,98,col,Color("547283") if active else Color("334856"),4)
			if (i+row*2)%3==0:draw_line(p+Vector2(-24,-55),p+Vector2(-9,-55),Color("233443"),2)
	for i in 12:
		box(34,237+35*i,57,33,Color("4c5c69"),LINE,3)
		box(51 if i%2 else 65,237+35*i,2,32,LINE)
		box(81,238+35*i,19,21,Color("798896"),INK,2)
	for y in [292,488]:
		box(45,y,34,61,Color("923d39"),GOLD,2)
		mid("守",45,y+11,34,23,GOLD)
		draw_circle(Vector2(62,y-8),21,Color(1,.67,.1,.15))
		draw_circle(Vector2(62,y-8),6+sin(clock*9),GOLD)
	if b.is_empty():
		for u in info.lineup:
			var p=world(u.x+1,u.y+.5)
			if u.sub:p+=Vector2(19,4)
			pawn(u,p,53 if u.sub else 85)
			if not u.sub:
				box(p.x-33,p.y+1,66,18,INK)
				mid(u.name+" "+str(int(u.lv)),p.x-33,p.y,66,12,GOLD if u.id==selected else WHITE)
		for f in info.facs:
			if f.type==1:
				var p=world(info.decoy.x,info.decoy.y)
				art(34,p.x,p.y,84)
		if not info.facs.any(func(f):return f.type==1):
			mid("敌 军 来 袭    < < ",625,367,360,20,DIM)
			mid("点选棋子，再点击蓝色格移动或交换",607,411,400,16,DIM)
	else:
		for u in b.actors:
			var p=world(u.x,u.y)
			p=oldpos.get(u.id,p).lerp(p,min(1.0,transition/.05))
			var h=104 if u.get("boss",false) else (53 if u.get("sub",false) else 74)
			p.y=maxf(p.y,232+h)
			pawn(u,p,h)
		var floaters=[]
		for f in b.effects:
			var p=world(f.x,f.y)-Vector2(0,39)
			var age=b.t-f.at
			var c=Color(f.get("color","#ffcd83"))
			match f.type:
				"hit":
					if age<.19:
						var end=world(f.tx,f.ty)-Vector2(0,39)
						var dot=p.lerp(end,minf(1,age*7))
						draw_line(dot.lerp(p,.33),dot,c,3,true)
						draw_circle(dot,4,WHITE)
				"damage","heal":
					var label=str(f.text).trim_suffix(".0")
					var anchor=Vector2(p.x,p.y-50-33*age)
					for prior in floaters:
						if abs(prior.x-anchor.x)<42 and abs(prior.y-anchor.y)<22:
							anchor.y=prior.y-23
					if anchor.y>206:
						floaters.append(anchor)
						var ww=maxf(34,font.get_string_size(label,0,-1,15).x+12)
						box(anchor.x-ww*.5,anchor.y,ww,21,Color("0d1524ce"))
						mid(label,anchor.x-ww*.5,anchor.y,ww,15,GREEN if f.type=="heal" else GOLD)
				"warning","zone","burst":
					if f.type=="warning":c=RED
					var r=minf(f.get("r",1)*71,178)
					draw_circle(p,r,Color(c,.1))
					draw_arc(p,r,0,TAU,48,Color(c,.75),2,true)
				"death":draw_arc(p,12+age*33,0,TAU,20,Color(c,max(0,.7-age)),2)

func pawn(u,p,h):
	var enemy=u.has("kind")
	var col=RED if enemy else GREEN
	var id=sprite(u)
	var lean=0.0
	if not b.is_empty():
		lean=clamp(1.0-(b.t+u.cd-u.get('next',0))*6,0,1)*9
		if enemy:lean*=-1
		if u.get("frost",false):col=BLUE
	draw_set_transform(p,0,Vector2(1,.28))
	draw_circle(Vector2.ZERO,29,Color("8c0d121e"))
	draw_arc(Vector2.ZERO,27,0,TAU,28,col,3)
	draw_set_transform(Vector2.ZERO)
	if id==28:
		var region=Rect2(0 if u.kind=="red" else 252,0,252,365)
		draw_texture_rect_region(tex[id],Rect2(p.x+lean-h*.35,p.y-h,h*.7,h),region)
	else:
		art(id,p.x+lean,p.y+sin(clock*3+p.x)*1.4,h,h*1.15,id in [22,25,24,27,23])
	if not b.is_empty():
		bar(p.x-27,p.y-h-7,54,u.hp/u.max,col)
		if u.get("shield",0)>0:bar(p.x-27,p.y-h-13,54,u.shield/u.max,BLUE)
		if u.get("fuse"):mid("!",p.x-15,p.y-h-38,30,24,RED)
		if b.witch and not enemy and u.hp<=u.max*.3 and u.role>0 and not u.sub:hot(p.x-31,p.y-h,62,h,["witch",u.id,null],"血祭这名濒死士兵")

func bottom():
	box(24,680,1004,196,BG,LINE,12)
	if not b.is_empty():
		text("交战中    %.1f 秒"%b.t,48,711,25,GOLD)
		text("击杀 %d     待入场 %d     设施自动施放"%[b.kills,b.waiting],48,763,18,DIM)
		btn("继续" if paused else "暂停",621,724,160,66,["pause"],0)
		btn("速度  ×%d"%speed,797,724,200,66,["speed"],1)
		if b.witch:text("点击生命不足 30% 的老兵发动血祭",48,820,17,RED)
		return
	var rolling=s.phase=="roll"
	text("点击骰子锁定，保留想要的点数" if rolling else "本波结算   ·   "+info.hands.get(s.get("lastHand",""),""),48,693,17,DIM)
	for i in 5:
		var d=s.dice[i]
		var x=47+i*111
		var hover=hot(x,731,98,123,["lock",i] if rolling and s.rolled else [])
		var val=int(d.value)
		if clock<shake and not d.locked:val=1+(int(clock*31)+i)%6
		box(x,731,98,123,Color("354539") if d.locked else PLATE,GOLD if d.locked or hover else LINE)
		if val>0:
			var y=741+int(4*sin(clock*51+i)) if shake>clock and not d.locked else 741
			box(x+18,y,62,62,Color("ffe1a1") if d.locked else WHITE,GOLD,11)
			for j in [[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][val]:
				draw_circle(Vector2(x+33+16*(j%3),y+15+16*floor(j/3.0)),6,Color("bd4537") if val in [1,4] else INK)
			mid(("锁 " if d.locked else "")+info.roles[str(val)].name,x,813,98,17,GOLD if d.locked else WHITE)
			if d.mark:mid(info.marks[d.mark],x,722,98,14,GREEN)
		else:mid("万能" if s.rolled else "?",x,765,98,30,DIM)
	if rolling:
		btn("投 掷 骰 子" if not s.rolled else "重 投   ·   %d 次"%s.rerolls,617,731,228,70,["roll"] if not s.rolled or s.rerolls>0 else [],1,"空格投骰。锁定所有骰子后请先解锁。",22)
		btn("加投 4 金",857,731,145,70,["paidReroll"] if not s.paid and s.gold>=4 else [])
		btn("回溯 2 金",617,811,135,43,["buyRewind"] if info.rewind else [])
		btn("背包 %d"%s.inventory.size(),762,811,110,43,["pop","bag"])
		btn("赌徒重投",882,811,120,43,["pop","gamble"] if s.commander=="gambler" and s.rolled and not s.gamblerUsed else [])
	else:
		var ready=not s.facOffer and not s.reserve
		btn("迎 战    >" if ready else ("选择设施" if s.facOffer else "请先处理预备队"),617,732,383,72,["battle"] if ready else (["pop","fac"] if s.facOffer else []),1,"",23)
		mid("可调整站位与采购，开战后自动战斗",617,820,383,16,DIM)

func side():
	box(1046,99,370,777,BG,LINE,12)
	var x=1066
	text(info.cmd[s.commander].name,x,119,23,GOLD)
	text("充能 %d / 4"%s.charge,1292,123,16,DIM)
	for i in 4:
		var k=["atk","hp","haste","guard"][i]
		mid(info.ess[k].name,x+84*i,168,76,15,DIM)
		mid("+%s%%"%str(float(info.ritual.pcts[k])).trim_suffix(".0"),x+84*i,192,76,18,Color(info.ess[k].color))
	if not b.is_empty():
		text("战场记录",x,260,22)
		var y=320
		for ev in b.events:
			paragraph(ev.text,x,y,329,17,DIM,3)
			y+=85
		if b.events.is_empty():
			text("守军正在拦截敌人…",x,310,18,DIM)
			var allies=b.actors.filter(func(u):return not u.has("kind") and u.role>0)
			allies.sort_custom(func(a,c):return a.damage>c.damage)
			for i in mini(5,allies.size()):
				var unit=allies[i]
				var row=372+i*69
				art(sprite(unit),x+31,row+51,52,60)
				text(info.roles[str(int(unit.role))].name,x+83,row+10,17)
				text("伤害 %d"%unit.damage,x+199,row+10,17,GOLD)
		for i in b.fac.size():text(info.fac[str(int(b.fac[i].type))].name+"   自动",x,765+i*40,17,GREEN)
		return
	btn("商店",x,237,102,46,["pop","shop"],2)
	btn("扩军 %d金"%info.cost if info.cost else "已满",x+113,237,106,46,["expand"] if info.cost and s.gold>=info.cost else [],0,"增加 1 人口，最多 7 人",16)
	btn("军团",x+230,237,100,46,["pop","army"])
	if selected>=0:
		for u in info.lineup:
			if u.id!=selected:continue
			text(u.name+"   Lv.%d"%u.lv,x,317,23,GOLD)
			btn("返回",1308,312,85,40,["cell",0,0,selected])
			art(sprite(u),x+160,526,157,238)
			text("生命 %d    攻击 %d    间隔 %.2f 秒"%[u.hp,u.atk,u.cd],x,542,17)
			paragraph(u.skill,x,584,325,16,DIM,5)
			btn("训练攻击",x,738,158,47,["train",u.role,"atk"] if u.train else [],0,"第 3 波起 6 金，单职业限一次，攻击 +10%")
			btn("训练生命",x+170,738,158,47,["train",u.role,"hp"] if u.train else [],0,"第 3 波起 6 金，单职业限一次，生命 +10%")
			btn("献祭  ·  %d 金"%u.sac.cost if u.sac.eligible else str(u.sac.reason),x,797,328,53,["pop","sac"] if u.sac.eligible else [],3)
		return
	if s.phase=="roll":
		text("可用牌型" if s.rolled else "骰面与职业",x,310,21,GOLD)
		if not s.rolled:
			for i in range(1,7):
				var y=363+(i-1)*68
				box(x,y,330,61,PLATE)
				art(i,x+43,y+57,54,67)
				text("%d    %s"%[i,info.roles[str(i)].name],x+97,y+16,18)
				text(["前排","远程","控制","群攻","治疗","突袭"][i-1],x+260,y+17,16,DIM)
			mid("投骰后在这里选择牌型",x,805,330,17,DIM)
		else:
			var opts=info.options
			var pages=ceili(opts.size()/6.0)
			for i in mini(6,opts.size()-page*6):
				var o=opts[page*6+i]
				var y=358+73*i
				var hv=hot(x,y,330,66,["hand",o.i],"使用点数 "+str(o.values)+"   "+o.mark+"   ·   点击结算")
				box(x,y,330,66,PLATE,GOLD if hv or o.rank>=4 else LINE)
				if o.units.size()>0:art(sprite({"role":o.units[0].role,"hand":o.kind,"sub":false}),x+36,y+62,57,59)
				text(info.hands[o.kind],x+76,y+5,18,GOLD if o.rank>=4 else WHITE)
				text(o.title if o.kind!="five" else info.fac[str(int(o.facility))].name,x+76,y+33,16,DIM)
				text("+%d 金"%o.cash,x+260,y+19,17,GREEN)
			btn("<",x,805,79,43,["page",-1] if page>0 else [])
			mid("%d / %d"%[page+1,pages],x+86,813,152,17)
			btn(">",x+250,805,79,43,["page",1] if page+1<pages else [])
	elif s.reserve:
		var q=s.reserve
		var need=maxi(0,int(info.pop+q.pop-s.pop))
		text("预备队  /  "+info.hands[q.kind],x,309,22,GOLD)
		for i in q.units.size():
			var u=q.units[i]
			art(sprite({"role":u.role,"hand":q.kind,"sub":u.sub}),x+61+162*i,448,98,125)
			mid(info.roles[str(int(u.role))].name,x+162*i,450,128,17)
		if need:
			text("选择替换 %d 人，或扩军"%need,x,492,16,RED)
			for i in info.lineup.size():
				var u=info.lineup[i]
				if not u.sub:btn(u.name,x+i%4*83,520+int(i/4)*39,78,35,["mark",u.id],3 if u.id in marked else 0,"",14)
		btn("编入守军",x,631,330,52,["deployReserve",marked] if marked.size()==need else [],1)
		btn("攻击 +%d%%"%info.drill.atk,x,698,160,48,["drillReserve","atk"],0,"消耗预备队，全军本波攻击提升")
		btn("生命 +%d%%"%info.drill.hp,x+170,698,160,48,["drillReserve","hp"],0,"消耗预备队，全军本波生命提升")
		mid("战前操练  ·  仅本波生效",x,750,330,15,DIM)
		btn("献祭  ·  %d 金"%info.reserve.cost if info.reserve.eligible else str(info.reserve.reason),x,793,330,54,["pop","sac"] if info.reserve.eligible else [],3)
	else:
		text("战前整备",x,316,22,GOLD)
		art(15,x+165,570,210)
		paragraph("点击棋子查看属性、训练或献祭。将盾卫放在右侧前排，让远程职业留在后方。",x,602,326,18,WHITE,4)
		if s.drill:mid("本波操练  攻 +%d%%  血 +%d%%"%[s.drill.atk,s.drill.hp],x,736,330,17,GREEN)
		btn("选择设施" if s.facOffer else "查看设施与补给",x,793,330,53,["pop","fac" if s.facOffer else "army"],2)

func popup():
	shots.clear()
	tip=""
	box(0,0,1440,900,Color("070e18d9"),Color.TRANSPARENT,0)
	box(240,120,960,660,BG,LINE,16)
	var headings={"pause":"暂停","help":"守夜手册","confirm":"开始新征程","shop":"夜市","army":"军团与设施","fac":"选择城防设施","sac":"献祭 · 永久强化","bag":"随身道具","gamble":"免费重投一颗","engrave":"骰面刻印","item":"使用道具","report":"战报"}
	text(headings[modal],283,153,28,GOLD)
	if modal!="report":btn("返回",1062,151,95,44,["pop",""])
	draw_line(Vector2(282,215),Vector2(1158,215),LINE)
	match modal:
		"help":
			var lines=[
				["01   掷骰","每波掷 5 颗骰子，点选锁定，再重投其余骰子。右侧点选牌型立即结算。"],
				["02   招募","三条招精英，四条招霸主，葫芦带副将。两对招两人，五同可得专属设施。"],
				["03   顺子","连续 4 点招雷电先锋，连续 5 点招五虎统领。作战会提升职业等级。"],
				["04   取舍","预备队可部署、替换、临时操练或献祭。商店有刻印、纹章与一次性道具。"],
				["05   防线","蓝格内点击交换站位。盾卫拦车，冰法与炮手触发冻裂，刺客切入后排。"],
				["06   守夜","每 5 波遭遇首领，守住 15 波获胜。设施和补给自动释放。城防耗尽即失败。"],
				["操作","空格投骰、开战或暂停，Esc 返回，F11 全屏。战斗中退出会回到开战前。"]]
			for i in lines.size():
				text(lines[i][0],287,253+i*70,18,GOLD)
				paragraph(lines[i][1],417,253+i*70,721,18,WHITE,2)
		"pause","confirm":
			art(15,720,511,255)
			mid("新开局将替换当前存档" if modal=="confirm" else "进度已保存，战斗中退出将返回本波布阵",270,548,900,21)
			btn("确认开局" if modal=="confirm" else "返回主菜单",550,633,340,64,["fresh" if modal=="confirm" else "home"],1)
		"shop":shop()
		"army":
			text("设施    ·    第 11 波开放第二槽位",285,239,19,GOLD)
			if not info.facs: text("累计 4 次高阶充能或掷出五同后选择设施",285,285,18,DIM)
			for i in info.facs.size():
				var f=info.facs[i]
				var cfg=info.fac[str(int(f.type))]
				text(cfg.name+"  Lv.%d"%f.lv,285,280+i*44,18)
				text(cfg.desc,505,280+i*44,16,DIM,630)
			if info.facs.any(func(f):return f.type==1):
				for j in 2:
					for i in 3:btn(["前线","中线"][j]+["上","中","下"][i],285+141*(j*3+i),379,130,42,["placeDecoy",["front","middle"][j],i])
			text("补给策略",285,465,19,GOLD)
			var plans=["auto","hold"]+s.supplies
			for i in plans.size():
				var k=plans[i]
				btn(["自动","保留"][i] if i<2 else info.sup[k].name,285+i*195,509,175,47,["setSupplyPlan",k],2 if k==s.supplyPlan else 0)
			text("已获纹章",285,591,19,GOLD)
			for i in s.badges.size():
				var item=info.items[s.badges[i]]
				btn(item.name,285+213*(i%4),634+int(i/4)*52,203,42,["pop","army"],0,item.desc,16)
			if not s.badges:text("暂无纹章",285,638,17,DIM)
		"sac":
			var q=info.reserve
			if selected>=0:
				for u in info.lineup:
					if u.id==selected:q=u.sac
			mid("消耗该部队与 %d 金币，为全军选择一项永久增益"%q.cost,280,323,880,22)
			var count=q.choices.size()
			for i in count:
				var k=q.choices[i]
				btn(info.ess[k].name+" +%s%%"%str(q.gains[k]),300+840.0/count*i,464,840.0/count-15,85,["sacrifice",selected,k] if selected>=0 else ["sacrificeReserve",k],2)
		"fac":
			for i in s.facOffer.choices.size():
				var k=int(s.facOffer.choices[i])
				var cfg=info.fac.get(str(k),{"name":"换取 4 金","desc":"放弃本次设施"})
				var y=247+97*i
				btn(cfg.name,284,y,218,66,["chooseFacility",k,0],1 if k else 0)
				paragraph(cfg.desc,527,y,460,16,DIM,3)
				if info.facs.size()==2 and k:btn("替换二号",1012,y,130,63,["chooseFacility",k,1])
		"bag","gamble","item","engrave":inventory()
		"report":
			var r=s.result
			mid(("守夜成功" if s.phase=="end" else "防守成功") if r.won else "城堡失守",280,245,880,40,GOLD if r.won else RED)
			mid("第 %d 波    /    %s    /    %.1f 秒"%[s.wave,info.wave.name,r.time],280,325,880,20)
			for i in 4:
				var x=295+217*i
				box(x,391,196,110,PLATE)
				mid(["击杀","伤害","治疗","城防损失"][i],x,408,196,17,DIM)
				mid("%d"%[r.kills,r.damage,r.healing,r.baseLoss][i],x,441,196,27)
			mid("收入  +%d 金     利息  +%d     额外奖励  +%d     修复  +%d"%[r.income,r.interest,r.bonus,r.repair],280,530,880,18,GREEN)
			if r.mvp:mid("最佳守军   "+r.mvp[0].name+"     伤害 %d   治疗 %d"%[r.mvp[0].damage,r.mvp[0].heal],280,578,880,18,DIM)
			btn("下一波" if s.phase=="result" else "返回主菜单",550,657,340,67,["nextWave"] if s.phase=="result" else ["home"],1)

func shop():
	text("余额  %d 金"%s.gold,438,160,19,GOLD)
	btn("背包",918,151,115,44,["pop","bag"])
	for i in 3:
		var id=s.shop[i]
		var x=282+i*297
		box(x,240,280,251,PLATE,LINE)
		if not id:
			mid("已售出",x,341,280,20,DIM)
			continue
		var it=info.items[id]
		text(it.rar+"   /   "+it.type,x+18,257,15,BLUE)
		text(it.name,x+18,285,22,GOLD)
		paragraph(it.desc,x+18,326,244,16,WHITE,4)
		var action=["pop","engrave",i] if it.type=="刻印" else ["buy",i]
		btn("购买   %d 金"%info.prices[i],x+18,428,244,45,action if s.gold>=info.prices[i] else [],1,it.desc)
	for i in info.orders.size():
		var q=info.orders[i]
		btn(q.name+" %d 金"%q.cost,282+i*223,517,206,48,["refreshShop",false,q.id] if q.ok else [],0,"刷新对应货架",16)
	text("战场补给    ·    第 2 波起每波限购一次，最多携带两件",282,596,17,DIM)
	var j=0
	for key in info.sup:
		var p=info.sup[key]
		btn(p.name+"   %d 金"%p.cost,282+j*297,648,280,66,["buySupply",key] if not s.supplyBought and s.wave>=2 and s.gold>=p.cost and s.supplies.size()<2 else [],2,p.desc)
		j+=1

func inventory():
	if modal=="bag":
		if not s.inventory:mid("背包是空的",283,363,870,23,DIM)
		for i in s.inventory.size():
			var q=info.items[s.inventory[i]]
			var y=260+i*130
			text(q.name,285,y,21,GOLD)
			paragraph(q.desc,285,y+40,508,17,DIM)
			btn("使用",820,y,140,52,["pop","item",i] if s.phase=="roll" and s.rolled else [],2)
			btn("出售",982,y,140,52,["sellItem",i],3)
		btn("前往商店",530,675,380,52,["pop","shop"])
		return
	text("选择骰子",286,253,19,DIM)
	for i in 5:
		btn("第 %d 颗    %d 点"%[i+1,s.dice[i].value],285+i*175,304,159,61,["gamble",i] if modal=="gamble" else ["target",i],2 if i==target else 0)
	if modal=="item":
		text(info.items[s.inventory[slot]].desc,285,414,18)
		var opts=info.targets[slot][target]
		if not opts: text("当前骰子无可用目标",285,515,19,DIM)
		for i in opts.size():
			var q=opts[i]
			btn("使用" if q.value==null else "变为 %d"%q.value,285+i*140,526,131,60,["useItem",slot,target,q.arg],1)
	if modal=="engrave":
		var id=s.shop[slot]
		text(info.items[id].desc,285,404,18)
		for i in 6:
			var f=s.dice[target].faces[i]
			btn("%d 点"%f.value if not f.mark else info.marks[f.mark],285+i*146,471,131,55,["face",i],2 if face==i else 0)
		if id=="E01":
			for i in 6:btn("改为 %d"%(i+1),285+i*146,605,131,56,["buy",slot,{"di":target,"fi":face,"target":i+1}],1)
		elif id=="E03":
			for i in 2:btn(["攻击","生命"][i],285+i*305,605,290,56,["buy",slot,{"di":target,"fi":face,"mark":["atk","hp"][i]}],1)
		else:btn("确认购买并刻印",285,605,330,56,["buy",slot,{"di":target,"fi":face}],1)

func _draw():
	shots.clear()
	tip=""
	if rules.error!="":
		paragraph(rules.error,100,300,1200,23,RED)
		return
	scenery()
	if title:menu()
	else:
		hud()
		board()
		bottom()
		side()
		if s.phase in ["result","end"]:modal="report"
	if modal!="":popup()
	if clock<until and not test:
		box(405,85,630,51,INK,GOLD)
		mid(toast,405,96,630,18,GOLD)
	if tip!="":
		var x=clamp(pointer.x-160,12,1070)
		var y=pointer.y-130 if pointer.y>155 else pointer.y+49
		box(x,y,355,117,INK,GOLD)
		paragraph(tip,x+15,y+12,325,16,WHITE,4)

func capture(key):
	queue_redraw()
	await RenderingServer.frame_post_draw
	if DisplayServer.get_name()!="headless":
		get_viewport().get_texture().get_image().save_png(snap+"/"+key+".png")
func verify():
	saved=false
	await capture("title")
	call_game(["new",454,"gambler","standard"])
	await capture("start")
	act(["roll"])
	shake=0
	await capture("dice")
	for key in ["shop","army","bag","gamble","help"]:
		modal=key
		await capture(key)
	modal=""
	act(["pop","engrave",1])
	await capture("engrave")
	act(["buy",0])
	act(["pop","item",0])
	await capture("item")
	act(["useItem",0,0,null])
	act(["cell",3,1,1])
	await capture("unit")
	act(["cell",5,1,-1])
	act(["hand",0])
	await capture("reserve")
	act(["deployReserve",[]])
	act(["battle"])
	for i in 12:call_game(["step",9])
	await capture("fight")
	while not b.is_empty() and rules.error=="":call_game(["step",12])
	await capture("report")
	print("CHECK ",s.phase," ",rules.error)
	if OS.get_cmdline_user_args().has("--campaign"):await campaign()
	get_tree().quit(0 if rules.error=="" else 1)

func campaign():
	call_game(["new",4,"smith","standard"])
	for wave in range(1,16):
		call_game(["roll"])
		for j in 2:
			if info.options[0].rank>=4:break
			var values=s.dice.map(func(d):return d.value)
			for die in s.dice:
				if die.locked!=(values.count(die.value)>=2):call_game(["lock",die.id])
			call_game(["roll"])
		call_game(["hand",0])
		if s.facOffer:
			modal="fac"
			await capture("facility")
			call_game(["chooseFacility",s.facOffer.choices[0],0])
		if s.reserve:
			if s.reserve.pop+info.pop>s.pop and info.cost and s.gold>=info.cost:call_game(["expand"])
			if s.reserve.pop+info.pop<=s.pop:call_game(["deployReserve",[]])
			else:call_game(["drillReserve","atk"])
		await capture("prepared")
		call_game(["battle"])
		for j in 400:
			if b.is_empty():break
			call_game(["step",12])
			if j==9:await capture("battle"+str(wave))
		if not s.has("result") or not s.result.won or s.result.wave!=wave:
			rules.error="failed wave "+str(wave)
			break
		print("PASS wave ",wave," hp ",s.base)
		if wave<15:act(["nextWave"])
	await capture("win")
