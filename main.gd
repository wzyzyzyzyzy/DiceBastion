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
var hard=0
var total=15
const ROUTES=[5,10,15,20,25,30]
const FINALES=["破城锤将","焚城双子","终焉骰神","双锤围城","双子复燃","双王终夜"]
const SHELLS=["he","ap","frost"]
var lesson=false
var boom=AudioStreamPlayer.new()
var blast_sound=AudioStreamWAV.new()
var last_blast=-1.0
var blast_points={}
var fire_points={}
const ORDERS=["normal","guard","rush"]
const ORDER_NAMES=["均衡","固守","强攻"]
const ORDER_HINTS=["全程保持基础属性","前 10 秒守军受到敌人伤害 −25%，输出 −10%","前 10 秒守军输出 +25%，受到敌人伤害 +20%"]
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
var motion=preload("res://motion.gd").new()
var icons={}
var draw_time=0.0
var from_cells={}
var moved_at=-1.0
var last_note=0.0
var last_fx=-1.0
var filming=false
var drag_id=-1
var drag_origin=Vector2.ZERO
var stars=[]
var hills=[]
const CAST_NAMES=["","盾卫","弓手","冰法","炮手","牧师","刺客","雷电先锋","五虎统领","精英盾卫","精英弓手","精英冰法","精英炮手","精英牧师","精英刺客","霸主骑士","霸主弓手","霸主冰法","霸主炮兵","霸主牧师","霸主刺客","木偶杂兵","疾风猎犬","铁皮重甲","自爆攻城车","暗影射手","裂变母体","破城锤将","焚城双子 · 赤","终焉骰神","老千赌徒","血祭巫医","大匠师","吝啬商人","稻草人","焚城双子 · 蓝","精英重甲","精英射手"]
const ACTIONS=["待机","移动","攻击","受伤","死亡"]
const RATE=[6.0,12.0,15.0,24.0,12.0]
const FAC_COLORS=[WHITE,GOLD,Color("fff2be"),BLUE,Color("ff9560"),GREEN,Color("d591ff")]
var atlas={}
var keep=preload("res://realm/keep.png")
var towers=preload("res://realm/forts.png")
var guide_id=1
var guide_start=0.0
var guide_row=1
var guide_frame=-1
var forms=[]
var form_at=-3.0

func frame(id,row,index,p,h,dir=1,alpha=1.0):
	if row in [1,2]:
		if index%2==1:row+=4
		index=index>>1
	var src=Rect2(clampi(index,0,7)*204,row*180,204,180)
	var factor=h/94.0
	draw_set_transform(p.round(),0,Vector2(dir,1))
	draw_texture_rect_region(atlas[int(id)],Rect2(-102*factor,-132*factor,204*factor,180*factor),src,Color(1,1,1,alpha))
	draw_set_transform(Vector2.ZERO)

func animate(u,t,p,h):
	var id=sprite(u)
	if u.get("kind")=="blue":id=35
	if u.get("kind")=="eliteShooter":id=37
	if u.get("kind")=="eliteArmor":id=36
	var now=draw_time if not b.is_empty() else clock
	var row=0
	var n=int((now+float(hash(u.id)%49)*.09)*6)%8
	var dir=t.get("dir",1)
	var hit=now-t.get("hurt",-2)
	var swing=now-t.get("swing",-2)
	var delay=u.get("next",0)-now
	var wind=clampf(u.get("cd",1)*.31,.095,.28)
	var recover=clampf(u.get("cd",1)*.38,.11,.32)
	if swing>=0 and swing<recover:
		row=2
		n=8+int(swing*8/recover)
	elif u.get("aim")!=null and delay<=wind and delay>-.05:
		row=2
		n=clampi(int((wind-delay)*8/wind),0,7)
	elif u.get("fuse"):
		row=2
		n=clampi(int((1.4-u.fuse.at+now)*11.4),0,15)
	elif t.get("walk",0)>.24:
		row=1
		n=int(t.pace)%16
	elif hit>=0 and hit<.22:
		row=3
		n=int(hit*36)
	elif b.is_empty() and moved_at+.24>clock and from_cells.has(u.id) and from_cells[u.id]!=world(u.x+1,u.y+.5):
		row=1
		n=int((clock-moved_at)*66)%16
	if row==2 and u.get("role")==4 and n>=8:
		p.x-=dir*[3,6,7,5,3,2,1,0][n-8]
	if row==2 and u.get("melee",false):
		var strike:Vector2=t.get("strike",Vector2(dir,0))
		if swing>=recover and motion.tracks.has(u.get("aim")):strike=motion.tracks[u.aim].pos-p
		var lunge=[0,-1,-2,-3,-4,-4,-2,3,9,12,12,10,7,4,2,0][n]
		p+=strike.normalized()*lunge*clampf((strike.length()-50)/36,.4,1.5)
	if row in [1,2] and hit>=0 and hit<.14:p.x-=dir*2*sin(hit*PI/.14)
	if id==34:
		fort(1,p,h*1.14,2 if info.facs.any(func(f):return f.type==1 and f.lv==2) else 1)
		if row==3:draw_circle(p-Vector2(0,h*.55),17,Color(RED,.35))
	else:
		frame(id,row,n,p,h,dir)

func fort(k,p,size,lv,active=0.0):
	var j=int(k)-1
	var col=FAC_COLORS[j+1]
	var src=Rect2(512*(j%3),0 if j<3 else 491,512,490 if j<3 else 533)
	var time=clock if b.is_empty() else draw_time
	var pos=p-Vector2(0,3*sin(time*2.8) if k==4 else 0)
	var center=pos-Vector2(0,size*.47)
	for n in 4:draw_circle(center,size*(.27+n*.06),Color(col,.04+.05*active))
	draw_texture_rect_region(towers,Rect2(pos.x-size*.5,pos.y-size,size,size),src)
	if lv==2:
		for n in [-1,1]:draw_circle(pos+Vector2(n*5,-3),3,GOLD)
	if active>0:
		for i in 6:
			var a=i*TAU/6+time*3
			draw_circle(center+Vector2.from_angle(a)*size*.43,2.6,col)

func synergies():
	var ids=s.units.map(func(u):return int(u.role))
	var tags=[]
	if 3 in ids and 4 in ids:tags.append(["霜火",BLUE,[3,4],"炮击霜印触发冻裂，扩散至附近普通敌人"])
	if 1 in ids and 5 in ids:tags.append(["盾牧",GREEN,[1,5],"牧师在场时盾卫每第三击追加盾震"])
	if 6 in ids and ids.size()>1:tags.append(["侧击",Color("d3a7ff"),[6],"队友牵制正面首领时刺客获得侧击加成"])
	if 7 in ids and 8 in ids and "T06" in s.badges:tags.append(["顺子",GOLD,[7,8],"五虎统领附近触发顺子共鸣"])
	if s.units.any(func(u):return u.hand=="full"):tags.append(["葫芦",GOLD,[],"主副将共生，阵亡时触发共鸣"])
	if s.units.any(func(u):return u.hand=="four"):tags.append(["霸主",GOLD,[],"四条召唤的霸主获得高额生命与攻击加成"])
	if tags.size()>forms.size() and not test:form_at=clock
	forms=tags

func aura(u,p):
	if u.has("kind"):return
	var time=clock if b.is_empty() else draw_time
	for group in forms:
		if int(u.role) not in group[2] and not (group[0]=="霸主" and u.get("hand")=="four") and not (group[0]=="葫芦" and u.get("hand")=="full"):continue
		var color=group[1]
		var flash=clampf(1-(clock-form_at)*.7,0,1)
		var r=28+flash*10
		draw_set_transform(p,0,Vector2(1,.36))
		for j in 3:
			var a=time*1.6+j*TAU/3
			draw_arc(Vector2.ZERO,r,a,a+1.48,14,Color(color,.78),2.5,true)
		draw_set_transform(Vector2.ZERO)
		for j in 3:
			var k=fposmod(time*.6+j*.36,1)
			draw_circle(p+Vector2(25*cos(j*2.9+time),-k*(27+flash*44)),1.7+flash,Color(color,1-k))
		break

func formation_strip():
	var n=forms.size()
	if not n:return
	var compact=n>=6 or (info.get("omen","")!="" and n>3)
	var step=47 if compact else 83
	var x=1009-n*step
	for i in n:
		var tag=forms[i]
		var color=tag[1]
		var pulse=maxf(0,1-(clock-form_at)*.65)
		box(x,92,step-4,37,Color(color,.14+pulse*.28),Color(color,.68),6)
		mid(("" if compact else "◆ ")+tag[0],x,98,step-4,16,color)
		hot(x,92,step-4,37,[],tag[3])
		x+=step

func architecture():
	var time=clock if b.is_empty() else draw_time
	for i in 2:
		var p=Vector2(144,303+184*i)
		for j in 4:
			draw_circle(p,10+j*5+sin(time*8+i)*3,Color(1,.57,.11,.049))
		for j in 6:
			var phase=fposmod(time*.7+j*.37,1.0)
			draw_circle(p+Vector2(sin(j*8+time*2)*11,-phase*41),1.6,Color(GOLD,1-phase))
	var fac=info.facs if b.is_empty() else b.fac
	var slot_index=0
	for f in fac:
		if f.type==1:continue
		var pos=Vector2(85,368+slot_index*204)
		var age=time-f.get("firedAt",-10)
		var active=1.0 if age<1.0 or f.get("until",0)>time else 0.0
		fort(f.type,pos,110,f.lv,active)
		hot(pos.x-49,pos.y-98,98,98,[],info.fac[str(int(f.type))].name+"   Lv.%d"%f.lv+"  "+info.fac[str(int(f.type))].desc)
		if age>=0 and age<.56 and f.get("aimPoint"):
			var dst=world(f.aimPoint.x,f.aimPoint.y)-Vector2(0,28)
			var start=pos-Vector2(0,48)
			var c=FAC_COLORS[int(f.type)]
			var k=age/.56
			var orb=start.lerp(dst,k)-Vector2(0,sin(k*PI)*55)
			draw_line(orb.lerp(start,.15),orb,c,3,true)
			draw_circle(orb,10,Color(c,.45))
			draw_circle(orb,5,WHITE)
		slot_index+=1

func gallery():
	mid(CAST_NAMES[guide_id]+"   %02d / 37"%guide_id,415,240,610,23,GOLD)
	btn("<",285,244,81,45,["browse",-1])
	btn(">",1074,244,81,45,["browse",1])
	var elapsed_time=clock-guide_start
	var count=16 if guide_row in [1,2] else 8
	var current=int(elapsed_time*RATE[guide_row]*count/8)%count if guide_frame<0 else guide_frame
	box(290,304,860,242,Color("1c3046"),LINE)
	for i in 5:
		var x=376+i*172
		if guide_row==i:box(x-79,311,158,226,Color("314660"),GOLD)
		var length=16 if i in [1,2] else 8
		var ix=int(elapsed_time*RATE[i]*length/8)%length
		if i==guide_row:ix=current
		frame(guide_id,i,ix,Vector2(x,478),100)
		mid(ACTIONS[i],x-77,495,154,18,GOLD if guide_row==i else WHITE)
		hot(x-79,310,158,226,["row",i])
	for j in count:
		var width=856.0/count
		var x=292+j*width
		box(x,576,width-3,111,PLATE,GOLD if j==current else LINE)
		frame(guide_id,guide_row,j,Vector2(x+width*.5,654),45 if count==16 else 61)
		hot(x,576,width-3,111,["still",j])
	mid("点击动作查看逐帧分解    ·    点击单帧暂停，再点一次播放",270,716,900,17,DIM)

func _ready():
	for i in range(1,38):atlas[i]=load("res://atlas/%d.png"%i)
	texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	font.font_names=PackedStringArray(["Microsoft YaHei","PingFang SC","Noto Sans CJK SC","WenQuanYi Micro Hei"])
	font.font_weight=600
	for file in ResourceLoader.list_directory("res://icons/"):
		if file.ends_with(".svg"):icons[file.get_basename()]=load("res://icons/"+file)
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
	prepare_blast()
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--verify="):
			snap=arg.trim_prefix("--verify=")
			test=true
	rules.start(test)
	call_game(["init"])
	if saved:total=int(s.total)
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
	var old_rank=info.get("ritual",{}).get("rank",0)
	var d=rules.send(a)
	if d.is_empty():return
	if not d.get("ok",true):
		say("当前无法执行，请检查金币、目标或使用条件")
		tone(125)
		return
	if d.has("combat"):
		if b.is_empty():
			elapsed=0.0
			draw_time=0.0
			motion.reset()
			last_fx=-1.0
			last_blast=-1.0
			blast_points.clear()
			fire_points.clear()
		motion.snapshot(d)
		record_fire(d)
		if not b.is_empty() and d.kills>b.kills:tone(195,0.13)
		elif clock-last_note>.17:
			for fx in d.effects:
				if fx.at>last_fx and fx.type=="hit":
					tone(104 if int(fx.get("role",0)) in [1,4,8] else 275,.055)
					last_note=clock
					break
		last_fx=d.t
		b=d
		if test and not filming:
			motion.advance(.05,true)
			draw_time=b.t
		return
	if not b.is_empty():
		tone(740 if d.state.result.won else 150,0.54)
		paused=false
		modal=""
	b={}
	if a[0]=="move":
		from_cells.clear()
		for unit in info.lineup:from_cells[unit.id]=world(unit.x+1,unit.y+.5)
		moved_at=clock
	elif a[0] in ["new","nextWave"]:from_cells.clear()
	s=d.state
	info=d.info
	synergies()
	saved=d.get("saved",true)
	page=0
	if a[0] in ["expand","sacrifice"]:marked=[]
	if a[0] in ["learn","new","nextWave","hand","deployReserve","drillReserve","sacrificeReserve","sacrifice","move"]:
		selected=-1
		marked=[]
	if a[0] in ["roll","gamble"]:shake=clock+0.32
	if a[0] in ["buy","sellItem","useItem","gamble","train","sacrifice","buySupply","placeDecoy","chooseFacility","sacrificeReserve"]:
		say("已完成  ·  "+str(int(s.gold))+" 金币")
		modal="shop" if a[0] in ["buy","buySupply"] else ""
	if a[0]=="forge":say("已锻造  ·  "+info.forge[a[1]].name)
	if a[0]=="setSoul":
		modal=""
		say("已启用  ·  "+info.souls[info.ritual.soul].name)
	if a[0] in ["sacrifice","sacrificeReserve"]:
		say("献祭完成  ·  军团精华 %d 点"%info.ritual.points)
		if info.ritual.rank>old_rank:modal="souls"
	if a[0]=="nextWave":
		modal=""
		if s.wave in [16.0,21.0,26.0]:say("远征工坊新增军备  ·  可在战前锻造")
	if a[0]=="new":
		speed=1
		title=false
		modal=""
		paused=false

func _process(delta):
	clock+=delta
	pointer=Vector2.ZERO if test else get_local_mouse_position()
	if not b.is_empty() and not paused and not title and modal=="" and not test:
		elapsed+=delta*speed

		if elapsed>=0.05:
			var n=mini(8,int(elapsed/0.05))
			elapsed-=n*0.05
			call_game(["step",n])
		if not b.is_empty():
			motion.advance(minf(delta*speed,.095))
			draw_time=b.t+minf(.05,elapsed)
	queue_redraw()

# A sandbox backed by the normal rules engine. Only the highlighted action advances the lesson.
func objective():
	if s.phase=="end":return 8
	if not b.is_empty():return 7
	if s.reserve:return 5
	if s.phase=="form":return 6
	if not s.rolled:return 0
	if s.rerolls<2:return 4
	if not s.dice[0].locked:return 1
	if not s.dice[1].locked:return 2
	return 3

func training_overlay():
	tip=""
	var n=objective()
	if n==8:
		shots.clear()
		box(0,0,1440,900,Color("07111ed9"))
		box(300,154,840,582,BG,LINE,18)
		art(12,720,365,165)
		mid("演练完成" if s.result.won else "演练结束",328,391,784,36,GOLD)
		var stats=s.result.counters
		mid("炮击 %d 发    ·    最佳单发命中 %d 人    ·    守住城防 %d / 20"%[stats.get("fired",0),stats.get("bestBlast",0),s.base],330,468,780,21)
		paragraph("正式战役中，每波结算一种牌型。满员后可替换老兵、操练或献祭。遇到首领时，试试切换穿甲弹，暂停后点敌人集火。",390,531,665,19,DIM,3)
		btn("再练一次",414,633,243,59,["learn"])
		btn("返回主菜单",675,633,348,59,["lesson_exit"],1)
		return
	var prompts=[
		"点击投掷骰子。每波投 5 颗，点数代表职业，4 点是炮手。",
		"点第一颗 4 点锁定。重投时，锁定的骰子会保留。",
		"再点第二颗 4 点，保住这对炮手骰。",
		"点击重投。我们只重投另外三颗，争取第三颗 4 点。",
		"右侧选择「三条」招募精英炮手。每波只能结算一种牌型。",
		"点击「编入守军」。新兵先进入预备队，上阵后才能作战。",
		"盾卫在前，炮手在后。可切换弹药、查看射程，再点击迎战。",
		"点击敌人集火。虚线圈是落点，金色短线标记命中。空格可暂停。"]
	# Dim the unneeded controls without covering the step target.
	if n<7:
		if n<4 or n==6:draw_rect(Rect2(1046,99,370,777),Color("060e1b9c"))
		else:draw_rect(Rect2(24,680,1004,196),Color("060e1b9c"))
	draw_rect(Rect2(1113,9,310,62),Color("060e1bc4"))
	var keep=[]
	for shot in shots:
		var a=shot[1]
		if a.is_empty():continue
		var ok=false
		match n:
			0,3:ok=a[0]=="roll"
			1,2:ok=a[0]=="lock" and a[1]==n-1
			4:ok=a[0]=="hand" and a[1]==info.options[0].i
			5:ok=a[0]=="deployReserve"
			6:ok=a[0] in ["battle","setAmmo"]
			7:ok=a[0] in ["pause","speed","focus"]
		if ok:
			keep.append(shot)
			if n<7 and a[0]!="setAmmo":draw_rect(shot[0].grow(5),Color(GOLD,.8+.2*sin(6*clock)),false,3,true)
	shots=keep
	box(24,151,1004,67,Color("123347"),BLUE,9)
	mid("实训   %d / 8"%(n+1),31,170,129,18,GOLD)
	text(prompts[n],170,170,17,WHITE,707)
	btn("退出教学",893,162,122,44,["lesson_exit"],0,"不影响战役存档",16)

func training_input(e):
	if e is InputEventKey and e.pressed and not e.echo:
		if e.keycode==KEY_ESCAPE:act(["lesson_exit"])
		elif e.keycode==KEY_SPACE:
			match objective():
				0,3:act(["roll"])
				6:act(["battle"])
				7:act(["pause"])
		elif objective() in [1,2] and e.keycode==KEY_1+objective()-1:act(["lock",objective()-1])
		elif e.keycode==KEY_F11:get_window().mode=Window.MODE_WINDOWED if get_window().mode==Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
		shots.clear()
	if e is InputEventMouseButton and e.pressed and e.button_index==1:
		for entry in shots:
			if entry[0].has_point(e.position):
				act(entry[1])
				shots.clear()
				return

func _input(e):
	if rules.error!="":return
	if lesson:
		training_input(e)
		return
	if e is InputEventKey and e.pressed and not e.echo:
		if not title and modal=="" and b.is_empty() and s.phase=="roll" and s.rolled and e.keycode>=KEY_1 and e.keycode<=KEY_5:
			act(["lock",e.keycode-KEY_1])
		if e.keycode==KEY_ESCAPE:
			drag_id=-1
			if modal!="":modal=""
			elif selected>=0:selected=-1
			elif not title:modal="pause"
		if e.keycode==KEY_F11:
			var w=get_window()
			w.mode=Window.MODE_WINDOWED if w.mode==Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
		if e.keycode==KEY_SPACE and not title and modal=="" and drag_id<0:
			if not b.is_empty():paused=not paused
			elif s.phase=="roll":call_game(["roll"])
			elif s.phase=="form" and not s.reserve and not s.facOffer:call_game(["battle"])
			elif s.phase=="result" and not (s.wave>=15 and int(s.wave)%5==0):call_game(["nextWave"])
	if e is InputEventMouseButton and not e.pressed and e.button_index==1 and drag_id>=0:
		var id=drag_id
		drag_id=-1
		if e.position.distance_to(drag_origin)>8:
			for h in shots:
				if h[0].has_point(e.position) and h[1].size()>0 and h[1][0]=="cell":
					call_game(["move",id,h[1][1],h[1][2]])
					return
		else:act(["cell",0,0,id])
		return
	if e is InputEventMouseButton and e.pressed and e.button_index==1:
		for i in range(shots.size()-1,-1,-1):
			var h=shots[i]
			if h[0].has_point(e.position):
				if not h[1].is_empty():
					if h[1][0]=="cell" and h[1][3]>=0 and selected<0:
						drag_id=h[1][3]
						drag_origin=e.position
						return
					act(h[1])
					shots.clear()
				return

func act(a):
	tone(620 if a[0]!="roll" else 320)
	match a[0]:
		"browse":
			guide_id=posmod(guide_id-1+a[1],37)+1
			guide_frame=-1
		"row":
			guide_row=a[1]
			guide_frame=-1
			guide_start=clock
		"still":guide_frame=-1 if guide_frame==a[1] else a[1]
		"cmd":cmd=a[1]
		"hard":hard=a[1]
		"length":total=a[1]
		"learn":
			title=false
			modal=""
			lesson=true
			paused=false
			speed=1
			selected=-1
			marked=[]
			shake=0
			call_game(["learn"])
		"lesson_exit":
			lesson=false
			title=true
			paused=false
			speed=1
			modal=""
			b={}
			selected=-1
			marked=[]
			motion.reset()
			call_game(["init"])
		"continue":title=false
		"begin":
			if saved and s.phase!="end":modal="confirm"
			else:act(["fresh"])
		"fresh":call_game(["new",0,CMD[cmd],["standard","veteran","night"][hard],total])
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
	if a.is_empty():bg=BG;color=Color("8195a7");edge=LINE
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
	return Vector2(71+71*x,289+87*y)
func bar(x,y,w,p,c):
	box(x,y,w,6,INK,Color.TRANSPARENT,3)
	if p>0:box(x+1,y+1,(w-2)*clamp(p,0,1),4,c,Color.TRANSPARENT,2)

func scenery():
	for i in 90:
		draw_rect(Rect2(0,i*10,1440,10),Color("0a152a").lerp(Color("466479"),min(i/46.0,1.0)))
	for pt in stars:draw_circle(pt,1+sin(pt.x+clock)*.5,Color("adcbdc"))
	var moon=Vector2(1084,78) if title else Vector2(-200,-200)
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
	mid("D I C E    /    B A S T I O N     ·     1.5",0,21,1440,16,GOLD)
	mid("骰 堡 守 夜",0,46,1440,56)
	box(110,138,1220,89,Color("101d30ef"),LINE,12)
	text("战役波数",135,165,21,GOLD)
	for i in ROUTES.size():
		var n=ROUTES[i]
		btn("%d 波"%n,254+i*118,156,107,53,["length",n],1 if n==total else 0,"每五波迎战首领。最终战 · "+FINALES[i],20)
	var stage=int(total/5)
	text("终战  ·  "+FINALES[stage-1],990,149,20,WHITE)
	text("共 %d 场首领战"%stage+("    /    含远征奖励" if total>15 else "    /    经典守城"),990,182,16,DIM)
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
	text("难度",116,706,19,DIM)
	for i in 3:
		btn(["征战","险境","永夜"][i],178+i*112,690,102,64,["hard",i],2 if hard==i else 0,["基础难度，适合熟悉阵容。","第 4 波起敌人生命 +15%、伤害 +12%。","险境基础上轮换疾行、铁甲与狂怒。"][i],19)
	btn("开始守夜   ·   %d 波"%total,535,686,311,72,["begin"],1,"",23)
	btn("继续   %d / %d 波"%[s.wave,s.total] if saved and s.phase!="end" else "暂无存档",865,690,213,64,["continue"] if saved and s.phase!="end" else [],0)
	btn("新手实战教学",1096,690,234,64,["learn"],2,"约 1 分钟，练习锁骰、招募与炮击。不会覆盖存档。",20)
	btn("守夜手册",385,794,180,46,["pop","help"])
	btn("角色图鉴    /    37",580,794,224,46,["pop","gallery"])
	btn("城防建筑    /    6",819,794,208,46,["pop","buildings"])
	mid("布阵自动保存     /     F11 全屏     /     新手教学可随时退出",0,859,1440,14,DIM)

func hud():
	box(0,0,1440,80,BG,LINE,0)
	text("骰堡守夜",30,16,31,GOLD)
	text("训练场" if lesson else "第 %02d / %02d 波"%[s.wave,s.total],217,24,21)
	text(info.wave.name,385,24,21,BLUE)
	var hp=s.base if b.is_empty() else b.base
	text("城防  %d / 20"%hp,620,17,18)
	bar(620,50,126,hp/20.0,GREEN if hp>6 else RED)
	text("金币  %d"%s.gold,790,23,21,GOLD)
	text("兵力  %d / %d"%[info.pop,s.pop],937,23,20)
	btn("玩法",1120,18,85,44,["pop","help"])
	btn("静音" if not mute else "开声",1215,18,85,44,["mute"])
	btn("菜单",1310,18,100,44,["pop","pause"])
	formation_strip()
	if info.get("omen","")!="":
		var omen={"疾行":"移速 +25%","铁甲":"前12秒减伤20%","狂怒":"10秒后增伤30%"}
		text("永夜 · "+info.omen+"  "+omen[info.omen],516,99,16,RED)
	var step=430.0/(s.total-1)
	for i in int(s.total):
		var x=54+i*step
		var col=GREEN if i+1<s.wave else (GOLD if s.wave==i+1 else LINE)
		var boss=(i+1)%5==0
		if i<s.total-1:draw_line(Vector2(x,111),Vector2(x+step,111),LINE,3)
		draw_circle(Vector2(x,111),10 if boss else minf(6,step*.26),col)
		if boss:mid(str(i+1),x-12,103,24,12,INK if i<s.wave else WHITE)
		if i+1==s.wave:draw_arc(Vector2(x,111),12,0,TAU,24,GOLD,1.4,true)
		hot(x-step*.5,95,step,33,[],"第 %d 波   "%(i+1)+info.route[i][0]+"\n"+info.route[i][1])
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

func prepare_blast():
	add_child(boom)
	var rng=RandomNumberGenerator.new()
	rng.seed=145
	blast_sound.format=AudioStreamWAV.FORMAT_16_BITS
	blast_sound.mix_rate=22050
	var pcm=PackedByteArray()
	pcm.resize(22050)
	var rumble=0.0
	for i in 11025:
		var t=i/22050.0
		var noise=rng.randf_range(-1,1)
		rumble=lerpf(rumble,noise,.18)
		var thump=sin(TAU*(47*t+2*(1-exp(-36*t))))
		var value=thump*exp(-12*t)+rumble*1.7*exp(-8*t)+noise*.55*exp(-66*t)
		pcm.encode_s16(i*2,int(8900*value*minf(1,t*600)))
	blast_sound.data=pcm
	boom.stream=blast_sound

func record_fire(d):
	for q in d.shells:
		var key=Vector2(q.source,q.at)
		if not fire_points.has(key):
			var src=motion.position_of(q.source,world(q.x,q.y))
			var dir=signf(motion.position_of(q.target,world(q.tx,q.ty)).x-src.x)
			fire_points[key]=src+Vector2(dir*31,-46)
	for f in d.effects:
		if f.type!="impact":continue
		var key=Vector2(f.source,f.at)
		if blast_points.has(key):continue
		blast_points[key]=motion.position_of(f.get("target"),world(f.x,f.y))
		if not test and not mute and d.t-last_blast>.08:
			boom.pitch_scale=1.18 if f.key=="frost" else (.89 if f.key=="he" else 1.04)
			boom.play()
			last_blast=d.t

# Warped to the combat grid: 71 px per column and 87 px per row.
func ground_ring(p,r,c,fill=0.0,dash=false):
	var path=PackedVector2Array()
	for j in 65:
		var v=p+Vector2.from_angle(TAU*j/64.0)*Vector2(71,87)*r
		path.append(v)
	if fill>0:
		var shape=Geometry2D.intersect_polygons(path,PackedVector2Array([Vector2(26,230),Vector2(1026,230),Vector2(1026,661),Vector2(26,661)]))
		if shape.size() and shape[0].size()>=3:draw_colored_polygon(shape[0],Color(c,fill))
	for j in 64:
		if dash and j%2:continue
		if not Rect2(26,230,1000,431).has_point(path[j]) or not Rect2(26,230,1000,431).has_point(path[j+1]):continue
		draw_line(path[j],path[j+1],c,2,true)

func arc_point(a,z,rise,k):
	return a.lerp(z,k)-Vector2(0,4*rise*k*(1-k))

func shells(foreground):
	for q in b.shells:
		var k=clampf((draw_time-q.at)/q.dur,0,1)
		var a=fire_points.get(Vector2(q.source,q.at),world(q.x,q.y)-Vector2(0,46))
		var z=motion.position_of(q.target,world(q.tx,q.ty))
		var color=Color(q.color)
		if not foreground:
			ground_ring(z,q.r,Color(color,.34+k*.48),.04+k*.05,true)
			draw_arc(z,16,0,TAU*k,28,color,2,true)
			continue
		var rise=maxf(24,minf(58+.16*a.distance_to(z),minf(a.y,z.y)-216))
		var head=arc_point(a,z,rise,k)
		var tip=arc_point(a,z,rise,minf(1,k+.01))
		var tangent=(tip-head).normalized()
		var flash=maxf(0,1-k*4.5)
		if flash>0:
			for j in 7:
				var spark=a+Vector2.from_angle(tangent.angle()+.31*(j-3))*(13+17*(1-flash))
				draw_line(a,spark,Color(color,flash),3,true)
			draw_circle(a,14*flash,Color(WHITE,flash*.9))
		for j in range(11,0,-1):
			var t=maxf(0,k-j*.019)
			var p=arc_point(a,z,rise,t)
			var alpha=1-j/12.0
			draw_circle(p,3+4*alpha,Color(color,alpha*.72))
			draw_circle(p,2+alpha,Color(WHITE,alpha*.9))
		draw_circle(head,13,Color(color,.22))
		draw_circle(head,7,INK)
		draw_arc(head,6,tangent.angle()-1.85,tangent.angle()+1.85,16,color,2.5,true)
		draw_circle(head-Vector2(1,2),2,WHITE)
	for f in b.effects:
		if f.type!="impact":continue
		var k=clampf((draw_time-f.at)/f.dur,0,1)
		var color=Color(f.color)
		var p=blast_points.get(Vector2(f.source,f.at),world(f.x,f.y))
		var cold=f.key=="frost"
		var fade=1-k
		if not foreground:
			var ripple=1-pow(1-minf(1,k*1.9),3)
			ground_ring(p,f.r*(.16+.84*ripple),Color(color,fade),.19*fade)
			draw_set_transform(p,0,Vector2(1,.52))
			draw_circle(Vector2.ZERO,36*f.r,Color(INK,fade*.65))
			for j in 9:
				var v=Vector2.from_angle(j*2.4+f.at)
				draw_line(v*10,v*(17+j%4*9)*f.r,Color(color,fade*.75),2,true)
			draw_set_transform(Vector2.ZERO)
			continue
		# A flash, a widening crown of fragments and a drifting smoke plume.
		var hot=maxf(0,1-k*3.3)
		var center=p-Vector2(0,14+12*k)
		if hot>0:
			draw_circle(center,42*f.r*hot,Color(color,.42*hot))
			draw_circle(center,20*hot,Color(WHITE,.94*hot))
		for j in 16:
			var dir=Vector2.from_angle(j*2.4+f.at)
			var length=(27+j%6*10)*f.r
			var v=center+dir*Vector2(1,.68)*length*(1-pow(fade,3))
			v.y-=k*(1-k)*(62+j%5*30)
			if not Rect2(31,236,984,419).has_point(v):continue
			if j%3==0 and not cold:
				draw_circle(v,6+14*k,Color("8a7972",.31*fade))
			var tail=v-dir*fade*12+Vector2(0,5-12*k)
			draw_line(tail,v,Color(color,fade),2.8,true)
			draw_circle(v,2.4*fade,Color(WHITE,fade))
		for id in f.ids:
			var hit=motion.position_of(id,p)
			draw_set_transform(hit,0,Vector2(1,.46))
			for j in 3:draw_arc(Vector2.ZERO,19+13*k,j*TAU/3+k,j*TAU/3+k+1.4,12,Color(color,fade),3,true)
			draw_set_transform(Vector2.ZERO)
		if f.ids.size()>=2 and k<.76:
			var x=clampf(p.x-48,28,921)
			var y=maxf(233,p.y-123-k*34)
			box(x,y,96,25,Color("0c1523df"),Color(color,.7))
			mid("命中  × %d"%f.ids.size(),x,y+1,96,16,color)

func range_preview():
	var viewed=null
	for u in info.lineup:
		if u.sub:continue
		if u.id==selected or u.id==drag_id:viewed=u
		if selected<0 and drag_id<0 and (world(u.x+1,u.y+.5)-Vector2(0,27)).distance_to(pointer)<36:
			viewed=u
			break
	if viewed==null and lesson and not s.reserve:
		for u in info.lineup:
			if u.role==4:viewed=u
	if viewed==null:return
	var pos=world(viewed.x+1,viewed.y+.5)
	if drag_id==viewed.id:
		for region in shots:
			if region[0].has_point(pointer) and region[1].size() and region[1][0]=="cell":
				pos=world(region[1][1]+1,region[1][2]+.5)
	ground_ring(pos,viewed.range,Color(BLUE,.9),.115)
	var label=viewed.name+"   ·   射程 %s 格"%fmt(viewed.range)
	if viewed.role==4:
		var radius=info.ammo[s.ammo].radius
		ground_ring(pos+Vector2(71*viewed.range,0),radius,Color(info.ammo[s.ammo].color),.095,true)
		label+="   ·   爆炸半径 %s 格"%fmt(radius)
	box(37,239,401,34,Color("0c1523ec"))
	mid(label,37,242,401,16,BLUE)

func board():
	draw_texture_rect_region(keep,Rect2(24,229,1004,434),Rect2(0,78,1902,648))
	draw_rect(Rect2(24,229,1004,434),Color("09122524"))
	architecture()
	for row in 4:
		for i in 13:
			var p=world(1+i,.5+row)
			var active=b.is_empty() and i<6
			var col=Color("315b7959")
			if not active:continue
			var rect=Rect2(p.x-35,p.y-69,70,86)
			if active:
				var id=-1
				for u in info.lineup:
					if not u.sub and u.x==i and u.y==row:id=int(u.id)
				if hot(rect.position.x,rect.position.y,70,86,["cell",i,row,id]):
					col=col.lightened(.16)
				if id>=0 and id==selected:col=Color("78613b")
			box(rect.position.x,rect.position.y,70,86,col,Color("90c1db69"),4)
	if b.is_empty():
		range_preview()
		for u in info.lineup:
			var p=world(u.x+1,u.y+.5)
			if not test and clock-moved_at<.24 and from_cells.has(u.id) and from_cells[u.id]!=p:
				var phase=smoothstep(0.0,.24,clock-moved_at)
				p=from_cells[u.id].lerp(p,phase)-Vector2(0,sin(phase*PI)*21)
			if u.id==drag_id and pointer.distance_to(drag_origin)>8:p=pointer+Vector2(0,35)
			if u.sub:p+=Vector2(19,4)
			pawn(u,p,49 if u.sub else 71)
			if not u.sub:
				box(p.x-33,p.y+1,66,18,INK)
				mid(u.name+" "+str(int(u.lv)),p.x-33,p.y,66,12,GOLD if u.id==selected else WHITE)
		for f in info.facs:
			if f.type==1:
				var p=world(info.decoy.x,info.decoy.y)
				fort(1,p,85,f.lv)
		if info.lineup.any(func(u):return u.role==4):
			var cfg=info.ammo[s.ammo]
			var off=-192 if info.lineup.any(func(u):return u.role==4 and u.y>=2 and (selected==u.id or drag_id==u.id)) or (drag_id>=0 and pointer.y>438) else 0
			box(655,489+off,354,156,Color("0d1b2bf3"),LINE,11)
			text("炮手弹药",674,500+off,18,GOLD)
			text("爆炸半径 %s 格"%fmt(cfg.radius),810,502+off,15,Color(cfg.color))
			for j in 3:
				var key=SHELLS[j]
				btn(info.ammo[key].name,670+j*110,536+off,103,43,["setAmmo",key],2 if key==s.ammo else 0,info.ammo[key].desc,17)
			paragraph(cfg.desc,673,589+off,321,15,WHITE,2)
		elif not info.facs.any(func(f):return f.type==1):
			mid("敌 军 来 袭    < < ",625,367,360,20,DIM)
			mid("悬停查看射程，拖动蓝格棋子换位",607,411,400,16,DIM)
	else:
		for f in b.effects:
			if f.type not in ["warning","zone","burst"]:continue
			var p=world(f.x,f.y)
			var c=Color(f.get("color","#ffcd83"))
			var k=clampf((draw_time-f.at)/f.get("dur",.75),0,1)
			var r=f.get("r",1)
			if f.type=="zone" and r>2.4:
				draw_arc(p,39,0,TAU,48,Color(c,.7),2,true)
				continue
			if f.type=="warning" and r>=1.5:
				c=RED
				for t in motion.order:
					var unit=t.actor
					if unit.get("role",0)>0 and Vector2(unit.x-f.x,unit.y-f.y).length()<=r:
						draw_arc(t.pos,29,-PI/2,TAU*k-PI/2,36,RED,3,true)
			if f.type=="burst":r*=.3+.7*sqrt(k)
			draw_set_transform(p,0,Vector2(1,1.18))
			draw_circle(Vector2.ZERO,r*71,Color(c,.08 if f.type=="zone" else .16))
			draw_arc(Vector2.ZERO,r*71,0,TAU,64,Color(c,.57),1.8,true)
			if f.type=="warning" and k>0:draw_arc(Vector2.ZERO,r*71,-PI/2,-PI/2+TAU*k,64,GOLD,4,true)
			draw_set_transform(Vector2.ZERO)
		shells(false)
		for f in motion.fallen:
			var age=maxf(0,draw_time-f.at)
			var id=sprite(f.actor)
			if f.actor.get("kind")=="blue":id=35
			if f.actor.get("kind")=="eliteArmor":id=36
			if f.actor.get("kind")=="eliteShooter":id=37
			frame(id,4,int(age*12),f.pos,motion.height(f.actor),f.dir,clampf(1.0-(age-.53)*5,0,1))
		for t in motion.order:pawn(t.actor,t.pos,motion.height(t.actor))
		shells(true)
		var floaters=[]
		var sums={}
		for item in b.effects:
			if item.type=="damage" and draw_time-item.at<.48 and str(item.text).is_valid_float():
				var entry=sums.get(item.target,[0,0])
				sums[item.target]=[entry[0]+int(item.text),item.at]
		for f in b.effects:
			var p=world(f.x,f.y)-Vector2(0,39)
			var age=draw_time-f.at
			var c=Color(f.get("color","#ffcd83"))
			match f.type:
				"burst":
					if f.get("label") and age<.52:
						for ray in 9:
							var radius=20+47*sqrt(age)
							var direction=Vector2.from_angle(ray*TAU/9+age)
							draw_line(p+direction*radius,p+direction*(radius+12),Color(c,1-age),3,true)
						box(p.x-57,p.y-88-age*65,114,27,INK,c)
						mid(f.label,p.x-57,p.y-86-age*65,114,16,c)
				"hit":
					if age<.2:
						p=motion.position_of(f.get("source"),world(f.x,f.y))-Vector2(0,36)
						var end=motion.position_of(f.get("target"),world(f.tx,f.ty))-Vector2(0,36)
						var k=clampf(age/.19,0,1)
						var dir=p.direction_to(end)
						if motion.tracks.get(f.get("source"),{}).get("actor",{}).get("melee",false):
							var reach=p.distance_to(end)
							if reach>65:
								var point=p.lerp(end,.42+.49*sqrt(k))
								draw_line(point-dir*minf(reach*.38,34),point,Color(c,.84*(1-k)),4,true)
								draw_line(point-dir*13,point,Color(WHITE,1-k),2,true)
								p=p.lerp(end,clampf(1-55/reach,0,.64)*sqrt(k))
							var start=dir.angle()-1.2+1.85*k
							draw_arc(p,36+11*sin(k*PI),start,start+1.12,15,Color(c,1-k),5,true)
							draw_arc(p,39+11*sin(k*PI),start,start+1.12,15,Color(WHITE,1-k),2,true)
						else:
							var role=f.get("role")
							var dot=p.lerp(end,k)-Vector2(0,sin(k*PI)*8)
							if role==7:
								var prev=p
								for j in range(1,7):
									var edge=p.lerp(end,j/6.0)+dir.orthogonal()*(0 if j==6 else 7*sin(j*13.5+f.at*30))
									draw_line(prev,edge,Color(BLUE,.66*(1-k)),5,true)
									draw_line(prev,edge,Color(WHITE,1-k),1.6,true)
									prev=edge
							else:
								draw_line(dot-dir*22,dot,c,3,true)
								draw_circle(dot,5,Color(c,.38))
								draw_circle(dot,3,WHITE)
								if role==2:
									for side in [-1,1]:draw_line(dot,dot-dir.rotated(.48*side)*9,GOLD,2,true)
								if role==3:
									for j in 6:draw_line(dot,dot+Vector2.from_angle(j*PI/3+k)*8,BLUE,1.6,true)
				"sigil":
					if age<.48:
						var pos=motion.position_of(f.target,p)-Vector2(0,50+age*62)
						sigil(pos,f.soul,Color(c,1-age/.48),15+age*10)
				"damage","heal":
					p=motion.position_of(f.get("target"),world(f.x,f.y))-Vector2(0,39)
					var label=str(f.text).trim_suffix(".0")
					if age>.53:continue
					if f.type=="damage" and str(f.text).is_valid_float():
						if not sums.has(f.target) or sums[f.target][1]!=f.at:continue
						label=str(sums[f.target][0])
						sums.erase(f.target)
					var anchor=Vector2(p.x,p.y-66-23*age)
					for prior in floaters:
						if abs(prior.x-anchor.x)<42 and abs(prior.y-anchor.y)<22:
							anchor.y=prior.y-23
					if anchor.y>222 and anchor.y>p.y-115 and not motion.order.any(func(t):return not is_same(t.actor.id,f.get("target")) and abs(t.pos.x-anchor.x)<34 and t.pos.y-anchor.y>8 and t.pos.y-anchor.y<motion.height(t.actor)+15):
						floaters.append(anchor)
						var ww=maxf(34,font.get_string_size(label,0,-1,15).x+12)
						box(anchor.x-ww*.5,anchor.y,ww,21,Color("0d1524ce"))
						mid(label,anchor.x-ww*.5,anchor.y,ww,15,GREEN if f.type=="heal" else GOLD)
				"death":draw_arc(p,12+age*33,0,TAU,20,Color(c,max(0,.7-age)),2)

func pawn(u,p,h):
	var enemy=u.has("kind")
	var col=RED if enemy else GREEN
	var id=sprite(u)
	var fighting=not b.is_empty()
	var t=motion.tracks.get(u.id,{}) if fighting else {}
	var time=draw_time if fighting else clock
	var hurt=clampf((time-t.get("hurt",-2.0))/.18,0,1)
	var recoil=sin(hurt*PI)
	if u.get("frost",false) or u.get("chilled",false):col=BLUE
	if fighting and (pointer-(p-Vector2(0,h*.45))).length()<26 and (paused or speed==1) and u.get("range",0)>0:
		ground_ring(p,u.range,Color(RED if enemy else BLUE,.73),.045,true)
	var shadow=clampf(h*.36,17,35)
	draw_set_transform(p,0,Vector2(1,.29))
	draw_circle(Vector2.ZERO,shadow,Color("070e19bc"))
	draw_arc(Vector2.ZERO,shadow,-.1,PI+.1,26,col,3)
	draw_set_transform(Vector2.ZERO)
	aura(u,p)
	var body=p
	if fighting and enemy:
		var phase=clampf((time-t.get("shock",-1))/.24,0,1)
		if phase<1:
			body+=t.push*sin(phase*PI)*(1-phase)*(5 if u.get("boss",false) else 14)
		if u.get("chilled",false):
			for j in 4:
				var a=time*2+j*PI/2
				draw_line(p+Vector2(22*cos(a),6*sin(a)),p+Vector2(22*cos(a),6*sin(a)-9),BLUE,2,true)
	animate(u,t,body,h)
	if fighting:
		var w=70 if u.get("boss",false) else 46
		bar(p.x-w*.5,p.y-h-7,w,u.hp/u.max,col)
		if u.get("shield",0)>0:bar(p.x-w*.5,p.y-h-13,w,u.shield/u.max,BLUE)
		if u.get("fuse"):mid("%.1f"%maxf(0,u.fuse.at-time),p.x-22,p.y-h-36,44,19,RED)
		var action=["witch",u.id,null] if b.witch and not enemy and u.get("fought",false) and u.hp<=u.max*.3 and u.role>0 and not u.sub else []
		if enemy:
			if b.focus.get("ready",0)<=b.t:action=["focus",u.id]
			if is_same(b.focus.get("id"),u.id) and b.focus.until>b.t:
				var center=p-Vector2(0,h*.52)
				for j in 4:
					var a=PI*.5*j+time*1.8
					draw_arc(center,h*.51,a,a+.84,18,GOLD,3,true)
				draw_colored_polygon(PackedVector2Array([p+Vector2(-7,-h-22),p+Vector2(7,-h-22),p+Vector2(0,-h-13)]),GOLD)
		hot(p.x-26,p.y-h,52,h,action,u.name+"    %d / %d 生命"%[ceil(u.hp),u.max]+"\n射程 "+fmt(u.get("range",0))+" 格"+(("    点击集火" if enemy else "    点击血祭") if action else ""))
		if recoil>.01:
			for j in 4:
				var v=Vector2.from_angle(PI*.5*j+.6)
				draw_line(p-Vector2(0,37)+v*(6+12*hurt),p-Vector2(0,37)+v*(10+15*hurt),Color(GOLD,recoil),2,true)

func bottom():
	box(24,680,1004,196,BG,LINE,12)
	if not b.is_empty():
		var left=maxf(0,(100 if int(s.wave)%5==0 else 65)-b.t)
		text("已暂停" if paused else "交战中",48,704,23,GOLD)
		text("剩余 %02d 秒"%ceil(left),170,708,18,RED if left<12 else DIM)
		text("击杀 %d    待入场 %d"%[b.kills,b.waiting],363,708,18,DIM)
		if s.get("stance","normal")!="normal" and b.t<10:
			mid(ORDER_NAMES[ORDERS.find(s.stance)]+"  ·  %d 秒"%ceil(10-b.t),681,692,250,17,GOLD)
		var bosses=b.actors.filter(func(u):return u.get("boss",false))
		if bosses.size()>0:
			for i in bosses.size():
				var boss=bosses[i]
				var y=753+i*45
				text(boss.name,48,y,17,WHITE)
				bar(213,y+10,243,boss.hp/boss.max,RED)
				if boss.get("shield",0)>0:bar(213,y+18,243,boss.shield/boss.max,BLUE)
				text("%d / %d"%[ceil(boss.hp),boss.max],470,y,15,DIM)
		else:
			var alive=b.actors.filter(func(u):return not u.has("kind") and u.role>0)
			for i in mini(10,alive.size()):
				var u=alive[i]
				art(sprite(u),76+i*55,826,63,52)
				bar(55+i*55,835,42,u.hp/u.max,GREEN)
		btn("继续" if paused else "暂停",621,724,160,66,["pause"],0)
		btn("速度  ×%d"%speed,797,724,200,66,["speed"],1)
		var wait=maxf(0,b.focus.get("ready",0)-b.t)
		var remaining=maxf(0,b.focus.get("until",0)-b.t)
		var active=remaining>0 and motion.tracks.has(b.focus.get("id"))
		mid(("集火中  %.1f 秒"%remaining if active else "集火冷却  %.1f 秒"%wait) if wait>0 else "点击敌人集火  ·  持续 5 秒",620,802,380,17,GOLD if wait<=0 or active else DIM)
		mid("点击濒死老兵血祭" if b.witch else "空格暂停    ·    悬停查看射程",620,838,380,15,DIM)
		return
	var rolling=s.phase=="roll"
	text("点击骰子或按 1–5 锁定    ·    空格投掷" if rolling else "本波结算   ·   "+info.hands.get(s.get("lastHand",""),""),48,693,17,DIM)
	for i in 5:
		var d=s.dice[i]
		var preview=false
		if rolling and s.rolled and modal=="" and selected<0:
			for j in mini(6,info.options.size()-page*6):
				if Rect2(1066,358+73*j,330,66).has_point(pointer):preview=float(i) in info.options[page*6+j].ids
		var x=47+i*111
		var hover=hot(x,731,98,123,["lock",i] if rolling and s.rolled else [])
		var val=int(d.value)
		if clock<shake and not d.locked:val=1+(int(clock*31)+i)%6
		box(x,731,98,123,Color("354539") if d.locked else PLATE,GOLD if d.locked or hover else LINE)
		if preview:box(x+8,849,82,5,GREEN)
		if val>0:
			var y=741+int(4*sin(clock*51+i)) if shake>clock and not d.locked else 741
			box(x+18,y,62,62,Color("ffe1a1") if d.locked else WHITE,GOLD,11)
			for j in [[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][val]:
				draw_circle(Vector2(x+33+16*(j%3),y+15+16*floor(j/3.0)),6,Color("bd4537") if int(val) in [1,4] else INK)
			mid(("锁 " if d.locked else "")+info.roles[str(val)].name,x,813,98,17,GOLD if d.locked else WHITE)
			if d.mark:mid(info.marks[d.mark],x,722,98,14,GREEN)
		else:mid("万能" if s.rolled else "?",x,765,98,30,DIM)
	if rolling:
		btn("投 掷 骰 子" if not s.rolled else "重 投   ·   %d 次"%s.rerolls,617,731,228,70,["roll"] if not s.rolled or (s.rerolls>0 and not s.dice.all(func(d):return d.locked)) else [],1,"空格投骰。锁定所有骰子后请先解锁。",22)
		btn("加投 4 金",857,731,145,70,["paidReroll"] if not s.paid and s.gold>=4 else [])
		btn("回溯 2 金",617,811,135,43,["buyRewind"] if info.rewind else [])
		btn("背包 %d"%s.inventory.size(),762,811,110,43,["pop","bag"])
		btn("赌徒重投",882,811,120,43,["pop","gamble"] if s.commander=="gambler" and s.rolled and not s.gamblerUsed else [])
	else:
		var ready=not s.facOffer and not s.reserve
		btn("迎 战    >" if ready else ("选择设施" if s.facOffer else "请先处理预备队"),617,732,383,72,["battle"] if ready else (["pop","fac"] if s.facOffer else []),1,"",23)
		for i in 3:
			btn(ORDER_NAMES[i],617+130*i,815,123,43,["setStance",ORDERS[i]],2 if s.get("stance","normal")==ORDERS[i] else 0,ORDER_HINTS[i],17)

func side():
	box(1046,99,370,777,BG,LINE,12)
	var x=1066
	text(info.cmd[s.commander].name,x,117,19,GOLD)
	text("充能 %d/4"%s.charge,1182,121,15,DIM)
	var spirit=info.ritual if b.is_empty() else b.blessing
	var caption=info.souls[spirit.soul].name if spirit.rank else "战魂"
	if b.is_empty():
		btn("%s  ·  %d"%[caption,spirit.points],1265,109,132,43,["pop","souls"],2 if spirit.rank else 0,"查看献祭进度与战魂。战前可自由切换。",17)
	else:
		mid("%s  × %d"%[caption,b.procs] if spirit.rank else "精华 %d / 3"%spirit.points,1260,119,137,17,Color(info.souls[spirit.soul].color) if spirit.rank else DIM)
	for i in 4:
		var k=["atk","hp","haste","guard"][i]
		mid(info.ess[k].name,x+84*i,168,76,15,DIM)
		mid("+%s%%"%str(float(spirit.pcts[k])).trim_suffix(".0"),x+84*i,192,76,18,Color(info.ess[k].color))
	if not b.is_empty():
		text("守军贡献",x,247,21)
		text("伤害  /  治疗",1275,252,16,DIM)
		var allies=b.actors.filter(func(u):return not u.has("kind") and u.role>0)
		allies.sort_custom(func(a,c):return a.damage+a.healing>c.damage+c.healing)
		for i in mini(5,allies.size()):
			var u=allies[i]
			var row=291+i*58
			art(sprite(u),x+22,row+47,46,46)
			text(u.name,x+59,row+2,16)
			text("%d   /   %d"%[u.damage,u.healing],x+180,row+3,16,WHITE,146,2)
			bar(x+60,row+34,264,(u.damage+u.healing)/maxf(1,allies[0].damage+allies[0].healing),GREEN if u.healing>u.damage else GOLD)
		text("战场记录",x,594,19)
		var y=632
		for ev in b.events.slice(maxi(0,b.events.size()-3)):
			text("%02d 秒"%ev.time,x,y,14,DIM)
			text(ev.text,x+61,y-1,15,RED if ev.kind=="warn" else WHITE,268)
			hot(x,y,329,29,[],ev.text)
			y+=38
		if b.events.is_empty():text("守军正在拦截敌人…",x,y,17,DIM)
		for i in b.fac.size():text(info.fac[str(int(b.fac[i].type))].name+"   自动",x,765+i*40,17,GREEN)
		return
	btn("商店",x,237,102,46,["pop","shop"],2)
	btn("扩军 %d金"%info.cost if info.cost else "已满",x+113,237,106,46,["expand"] if info.cost and s.gold>=info.cost else [],0,"增加 1 人口，最多 7 人",16)
	btn("军团",x+230,237,100,46,["pop","army"])
	if s.wave>=16:btn("远征工坊  %d / 3"%s.gear.size(),817,238,197,43,["pop","forge"],2,"花费金币，锻造本局生效的军备。",16)
	if selected>=0:
		for u in info.lineup:
			if u.id!=selected:continue
			text(u.name+"   Lv.%d"%u.lv,x,317,23,GOLD)
			btn("返回",1308,312,85,40,["cell",0,0,selected])
			art(sprite(u),x+160,526,157,238)
			text("生命 %d    攻击 %d    间隔 %.2f 秒"%[u.hp,u.atk,u.cd/(1+minf(.5,u.haste))],x,542,17)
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

func fmt(value):
	return ("%.2f"%value).trim_suffix("0").trim_suffix("0").trim_suffix(".")

func soul_meter(points,bonus):
	mid("军团精华   %d"%points+("  +  %d"%bonus if bonus else "")+"     /     "+("战魂满阶" if points+bonus>=10 else "3 点解锁，6 点与 10 点升阶"),283,240,873,20,GOLD)
	for i in 10:
		var x=301+i*85
		box(x,292,76,10,GREEN if i<points else (GOLD if i<points+bonus else LINE))
		if i in [2,5,9]:mid(["I","II","III"][[2,5,9].find(i)],x,306,76,14,GOLD)

func sigil(p,key,c,r):
	draw_circle(p,r*1.2,Color(c,.09))
	draw_arc(p,r,0,TAU,40,c,2,true)
	var points=[]
	match key:
		"refuge":points=[0,-.7,.61,-.46,.46,.28,0,.74,-.46,.28,-.61,-.46,0,-.7,0,.74]
		"volley":points=[-.65,.25,0,-.55,.65,.25,0,-.1,-.65,.25,0,-.1,0,.74]
		_:points=[-.72,-.45,-.3,.3,0,.7,.3,.3,.72,-.45,0,.1,-.72,-.45]
	for i in range(2,points.size(),2):
		draw_line(p+r*Vector2(points[i-2],points[i-1]),p+r*Vector2(points[i],points[i+1]),c,2,true)

func popup():
	shots.clear()
	tip=""
	box(0,0,1440,900,Color("070e18d9"),Color.TRANSPARENT,0)
	box(240,120,960,660,BG,LINE,16)
	var headings={"forge":"远征工坊","souls":"军团战魂","buildings":"城防建筑","gallery":"角色图鉴","pause":"暂停","help":"守夜手册","confirm":"开始新征程","shop":"夜市","army":"军团与设施","fac":"选择城防设施","sac":"献祭 · 永久强化","bag":"随身道具","gamble":"免费重投一颗","engrave":"骰面刻印","item":"使用道具","report":"战报"}
	text(headings[modal],283,153,28,GOLD)
	if modal!="report":btn("返回",1062,151,95,44,["pop",""])
	draw_line(Vector2(282,215),Vector2(1158,215),LINE)
	match modal:
		"buildings":
			for i in 6:
				var x=280+298*(i%3)
				var y=237+259*int(i/3)
				var cfg=info.fac[str(i+1)]
				var hover=hot(x,y,282,240,[],cfg.desc)
				box(x,y,282,240,PLATE,FAC_COLORS[i+1] if hover else LINE)
				fort(i+1,Vector2(x+141,y+174),166,1,1 if hover else .25)
				mid(cfg.name,x,y+187,282,20,FAC_COLORS[i+1])
		"gallery":gallery()
		"help":
			var lines=[
				["01   掷骰","每波掷 5 颗骰子，点选或按 1–5 锁定，再重投其余骰子。右侧点选牌型立即结算。"],
				["02   招募","三条招精英，四条招霸主，葫芦带副将。两对招两人，五同可得专属设施。"],
				["03   射程","悬停看射程，拖动预览新站位。炮手可在战前选榴弹清群、穿甲弹打首领、霜弹减速。"],
				["04   献祭","每波可献祭一组老兵或预备队。精华不封顶，累积 3 / 6 / 10 点激活或升级战魂。"],
				["05   防线","蓝格内点击或拖动换位。盾牧每三击盾震，霜火扩散冻裂，队友牵制首领时刺客可侧击。"],
				["06   守夜","点敌人集火 5 秒，默认冷却 12 秒。每 5 波迎战首领，第 16 波开启远征工坊。"],
				["操作","空格投骰、开战或暂停，Esc 返回，F11 全屏。战斗中退出会回到开战前。"]]
			for i in lines.size():
				text(lines[i][0],287,253+i*70,18,GOLD)
				paragraph(lines[i][1],417,253+i*70,721,18,WHITE,2)
		"pause","confirm":
			art(15,720,511,255)
			mid("新开局将替换当前存档" if modal=="confirm" else "进度已保存，战斗中退出将返回本波布阵",270,548,900,21)
			btn("确认开局" if modal=="confirm" else "返回主菜单",550,633,340,64,["fresh" if modal=="confirm" else "home"],1)
		"forge":
			text("锻造后持续至战役结束，每件军备限购一次。",286,238,18,DIM)
			text("余额   %d 金"%s.gold,933,238,18,GOLD)
			var i=0
			for key in ["shield","signal","breach"]:
				var cfg=info.forge[key]
				var y=296+i*127
				var owned=key in s.gear
				var unlocked=s.wave>=cfg.unlock
				box(282,y,875,112,PLATE,GREEN if owned else LINE,10)
				art([1,8,6][i],337,y+94,79,86)
				text(cfg.name,398,y+12,20,GOLD)
				paragraph(cfg.desc,398,y+47,531,16,WHITE,2)
				var label="已锻造" if owned else ("锻造  %d 金"%cfg.cost if unlocked else "第 %d 波解锁"%cfg.unlock)
				btn(label,956,y+30,180,53,["forge",key] if unlocked and not owned and s.gold>=cfg.cost else [],2)
				i+=1
			btn("前往夜市",522,691,396,51,["pop","shop"])
		"shop":shop()
		"army":
			text("设施    ·    第 11 波开放第二槽位" if s.total>10 else "设施    ·    短战役开放一座",285,239,19,GOLD)
			if not info.facs: text("累计 4 次高阶充能或掷出五同后选择设施",285,285,18,DIM)
			for i in info.facs.size():
				var f=info.facs[i]
				var cfg=info.fac[str(int(f.type))]
				fort(f.type,Vector2(309,315+i*44),44,f.lv)
				text(cfg.name+"  Lv.%d"%f.lv,341,280+i*44,16)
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
			if s.wave>15:text("远征   攻击与治疗 +%d%%    生命 +%d%%"%[s.legacy.power*10,s.legacy.armor*16],565,591,17,GREEN)
			for i in s.badges.size():
				var item=info.items[s.badges[i]]
				emblem(s.badges[i],285+213*(i%4),634+int(i/4)*52,40)
				btn(item.name,328+213*(i%4),634+int(i/4)*52,158,42,["pop","army"],0,item.desc,16)
			if not s.badges:text("暂无纹章",285,638,17,DIM)
		"souls":
			var r=info.ritual
			soul_meter(r.points,0)
			for i in 3:
				var key=["volley","refuge","reaper"][i]
				var cfg=info.souls[key]
				var color=Color(cfg.color)
				var x=286+i*295
				var active=r.rank>0 and r.soul==key
				box(x,346,273,329,Color(color,.105),color if active else LINE,12)
				sigil(Vector2(x+136,399),key,color,30)
				mid(cfg.name,x,441,273,24,color)
				var power=cfg.values[maxi(0,r.rank-1)]
				var desc=["每第 4 次普攻对目标附近另一名敌人追加 %d%% 攻击伤害。","每名守军首次即将降到半血时，获得最大生命 %d%% 的护盾。","守军对生命不超过 40%% 的敌人造成的伤害提高 %d%%。"][i]
				paragraph(desc%power,x+20,488,233,17,WHITE,3)
				mid("三阶效果   %d / %d / %d%%"%cfg.values,x,565,273,15,DIM)
				btn("已启用" if active else ("切换战魂" if r.rank else "3 点解锁"),x+23,605,227,47,["setSoul",key] if r.rank and not active else [],2 if not active else 0)
			mid("每波献祭一组，普通部队 1 点，高阶 2 点。每点费用为前 4 点 3 金、5–8 点 4 金、之后 2 金。",276,703,891,17,DIM)
		"sac":
			var q=info.reserve
			var names=[]
			if selected>=0:
				for u in info.lineup:
					if u.id==selected:
						q=u.sac
						names.append(u.name)
			else:
				for u in s.reserve.units:names.append(info.roles[str(int(u.role))].name)
			soul_meter(info.ritual.points,q.points)
			mid("献祭 "+"、".join(names)+(" 及副将" if q.get("groupSize",1)>1 else "")+"   ·   消耗 %d 金   ·   获得 %d 点精华"%[q.cost,q.points],280,355,880,21,GOLD)
			mid("选择下方一项立即献祭，部队将离队，增益持续到本局结束。",280,403,880,17,DIM)
			var count=q.choices.size()
			for i in count:
				var k=q.choices[i]
				var color=Color(info.ess[k].color)
				var w=872.0/count
				var x=289+w*i
				box(x,458,w-10,187,Color(color,.08),color)
				mid(info.ess[k].name+"  ·  "+info.ess[k].label,x,475,w-10,16,color)
				var before=info.ritual.pcts[k]
				mid("+%s%%  →  +%s%%"%[fmt(before),fmt(before+q.gains[k])],x,516,w-10,19)
				btn("献祭   +%s%%"%fmt(q.gains[k]),x+14,571,w-38,51,["sacrifice",selected,k] if selected>=0 else ["sacrificeReserve",k],2)
			mid("精华无上限，第 9 点起每点仅需 2 金。单项超过 8 点后收益递减。每波限一组。",280,690,880,17,DIM)
		"fac":
			for i in s.facOffer.choices.size():
				var k=int(s.facOffer.choices[i])
				var cfg=info.fac.get(str(k),{"name":"换取 4 金","desc":"放弃本次设施"})
				var y=247+97*i
				if k:
					fort(k,Vector2(322,y+69),78,1)
					hot(280,y-7,84,79,["chooseFacility",k,0],cfg.desc)
				btn(cfg.name,369,y,145,66,["chooseFacility",k,0],1 if k else 0)
				paragraph(cfg.desc,527,y,460,16,DIM,3)
				if info.facs.size()==2 and k:btn("替换二号",1012,y,130,63,["chooseFacility",k,1])
		"bag","gamble","item","engrave":inventory()
		"report":
			var r=s.result
			mid(("守夜成功" if s.phase=="end" else "防守成功") if r.won else "城堡失守",280,245,880,40,GOLD if r.won else RED)
			mid("第 %d / %d 波    ·    %s    ·    %.1f 秒"%[s.wave,s.total,info.wave.name,r.time],280,325,880,20)
			for i in 4:
				var x=295+217*i
				box(x,391,196,110,PLATE)
				mid(["击杀","伤害","治疗","城防损失"][i],x,408,196,17,DIM)
				mid("%d"%[r.kills,r.damage,r.healing,r.baseLoss][i],x,441,196,27)
			mid("收入  +%d 金     利息  +%d     额外奖励  +%d     修复  +%d"%[r.income,r.interest,r.bonus,r.repair],280,530,880,18,GREEN)
			if r.mvp:mid("最佳守军   "+r.mvp[0].name+"     伤害 %d   治疗 %d"%[r.mvp[0].damage,r.mvp[0].heal],280,578,880,18,DIM)
			if r.counters.get("fired",0)>0:
				mid("炮击 %d 发     /     最佳单发 %d 人     /     溅射 %d 人次"%[r.counters.fired,r.counters.get("bestBlast",0),r.counters.get("splash",0)],280,614,880,16,BLUE)
			if s.phase=="result" and s.wave>=15 and int(s.wave)%5==0:
				mid("远征补给   ·   选择一项进入下一波",279,646,882,17,GOLD)
				for i in 3:
					btn(["全军攻击与治疗 +10%","全军生命 +16%","城防 +6   金币 +10"][i],285+294*i,681,279,57,["nextWave",["power","armor","repair"][i]],2)
				return
			btn("下一波" if s.phase=="result" else "返回主菜单",550,657,340,67,["nextWave"] if s.phase=="result" else ["home"],1)

func emblem(key,x,y,size):
	if icons.has(key):draw_texture_rect(icons[key],Rect2(x,y,size,size),false)

func shop():
	if s.wave>=16:btn("远征工坊",743,151,142,44,["pop","forge"],2)
	text("余额  %d 金"%s.gold,427,160,19,GOLD)
	text("补货券 ×%d"%s.orderVouchers,617,163,16,DIM)
	btn("背包  %d/3"%s.inventory.size(),902,151,141,44,["pop","bag"])
	for i in 3:
		var id=s.shop[i]
		var x=282+i*297
		box(x,236,280,264,PLATE,LINE)
		if not id:
			mid("已售出",x,344,280,20,DIM)
			continue
		var it=info.items[id]
		var accent={"单次":GREEN,"刻印":BLUE,"纹章":GOLD}[it.type]
		emblem(id,x+15,252,62)
		text(it.rar+"   /   "+it.type,x+90,253,15,accent)
		text(it.name,x+90,278,20,WHITE,177)
		paragraph(it.desc,x+18,325,244,16,DIM,4)
		var action=["pop","engrave",i] if it.type=="刻印" else ["buy",i]
		var reason="还差 %d 金"%(info.prices[i]-s.gold) if s.gold<info.prices[i] else ""
		if it.type=="单次" and s.inventory.size()>=3:reason="背包已满"
		var discount=it.cost-info.prices[i]
		var label=("选择骰面" if it.type=="刻印" else "购买")+"   %d 金"%info.prices[i]
		if discount>0:label+="  ·  省 %d"%discount
		btn(label if not reason else reason,x+15,437,250,46,action if not reason else [],1,it.desc,17)
	for i in info.orders.size():
		var q=info.orders[i]
		btn(q.name+" %d 金"%q.cost,282+i*223,519,206,48,["refreshShop",false,q.id] if q.ok else [],0,"综合补货更换全部商品，分类补货只更换一个货位。",16)
	text("战场补给",282,593,20,WHITE)
	text("第 2 波解锁" if s.wave<2 else ("本波已购入" if s.supplyBought else "本波限购一件"),405,597,16,DIM)
	text("携带  %d / 2"%s.supplies.size(),1038,598,16,DIM)
	var j=0
	for key in ["ward","heal","bomb"]:
		var p=info.sup[key]
		var x=282+j*297
		var can_buy=not s.supplyBought and s.wave>=2 and s.gold>=p.cost and s.supplies.size()<2
		var hover=hot(x,640,280,97,["buySupply",key] if can_buy else [],p.desc)
		box(x,640,280,97,PLATE if can_buy else INK,GOLD if hover else LINE)
		emblem(key,x+13,662,50)
		text(p.name,x+76,653,17,WHITE if can_buy else DIM)
		text("%d 金"%p.cost,x+218,653,17,GOLD)
		paragraph(p.desc,x+76,682,194,14,DIM,2)
		j+=1

func inventory():
	if modal=="bag":
		if not s.inventory:mid("背包是空的",283,363,870,23,DIM)
		for i in s.inventory.size():
			var q=info.items[s.inventory[i]]
			var y=260+i*130
			emblem(s.inventory[i],285,y,58)
			text(q.name,365,y,21,GOLD)
			paragraph(q.desc,365,y+40,422,17,DIM)
			btn("使用",820,y,140,52,["pop","item",i] if s.phase=="roll" and s.rolled else [],2)
			btn("出售",982,y,140,52,["sellItem",i],3)
		btn("前往商店",530,675,380,52,["pop","shop"])
		return
	text("选择骰子",286,253,19,DIM)
	for i in 5:
		btn("第 %d 颗    %d 点"%[i+1,s.dice[i].value],285+i*175,304,159,61,["gamble",i] if modal=="gamble" else ["target",i],2 if i==target else 0)
	if modal=="item":
		emblem(s.inventory[slot],285,395,52)
		text(info.items[s.inventory[slot]].desc,355,410,18)
		var opts=info.targets[slot][target]
		if not opts: text("当前骰子无可用目标",285,515,19,DIM)
		for i in opts.size():
			var q=opts[i]
			btn("使用" if q.value==null else "变为 %d"%q.value,285+i*140,526,131,60,["useItem",slot,target,q.arg],1)
	if modal=="engrave":
		var id=s.shop[slot]
		emblem(id,285,388,53)
		text(info.items[id].desc,357,404,18)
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
		if lesson:training_overlay()
		elif s.phase in ["result","end"]:modal="report"
	if modal!="":popup()
	if clock<until and not test and not lesson:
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
func test_press(action,option=null):
	for item in shots:
		if item[1].size() and item[1][0]==action and (option==null or item[1][1]==option):
			var click=InputEventMouseButton.new()
			click.button_index=1
			click.position=item[0].get_center()
			click.pressed=true
			_input(click)
			return true
	rules.error="Missing action "+action
	return false

func check_lesson():
	act(["home"])
	await capture("continue")
	if not test_press("learn"):return
	await capture("intro")
	if not test_press("roll"):return
	await capture("skip")
	if not test_press("lesson_exit"):return
	if not saved or s.seed!=454 or not s.rolled:
		rules.error="Training exit replaced save"
		return
	await capture("restored")
	if not test_press("learn"):return
	var actions=["roll","lock","lock","roll","hand","deployReserve","battle"]
	for n in actions.size():
		shake=0
		await capture("guide"+str(n))
		if n==6:
			for option in ["ap","frost","he"]:
				if not test_press("setAmmo",option):return
				await capture("ammo-"+option)
				if s.ammo!=option:
					rules.error="Ammo selector failed"
					return
		if objective()!=n or not test_press(actions[n]):
			rules.error="Lesson step "+str(n)
			return
	filming=true
	var count=0
	var record=OS.get_cmdline_user_args().has("--film")
	while not b.is_empty() and count<1400 and rules.error=="":
		if count%2==0:call_game(["step",1])
		if b.is_empty():break
		motion.advance(.025)
		draw_time=b.t+.025*(count%2)
		if record and count<600:await capture("clip/%04d"%count)
		if count%20==0:await capture("practice"+str(count))
		if b.shells.size() and count%5==0:await capture("flight")
		if b.effects.any(func(f):return f.type=="impact" and f.ids.size()>1 and abs(draw_time-f.at-.1)<.01):await capture("blast")
		count+=1
	filming=false
	print("Training frames ",count)
	if not b.is_empty() or not s.result.won or not s.result.counters.get("fired",0):
		rules.error="Training failed"
		return
	await capture("trained")
	if not test_press("lesson_exit"):return
	if not saved or s.seed!=454 or not s.rolled or s.units[0].x!=5:
		rules.error="Lesson save isolation"
		return
	print("PASS lesson mouse input, skip, ammo, artillery and save isolation")
	title=false

func verify():
	saved=false
	await capture("title")
	if OS.get_cmdline_user_args().has("--lesson"):
		for option in ROUTES:
			if not test_press("length",option) or total!=option:
				push_error("Wave selector failed")
				get_tree().quit(1)
				return
			await capture("menu"+str(option))
			if not test_press("begin") or s.total!=option:
				push_error("New game length failed")
				get_tree().quit(1)
				return
			call_game(["init"])
			if s.total!=option:
				push_error("Length persistence failed")
				get_tree().quit(1)
				return
			act(["home"])
			saved=false
			await capture("reset")
		print("PASS all six length buttons, start and reload")
		total=15
	modal="gallery"
	await capture("gallery")
	modal="buildings"
	await capture("buildings")
	modal=""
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
	act(["cell",3,1,1])
	await capture("before-drag")
	var click=InputEventMouseButton.new()
	click.button_index=1
	click.pressed=true
	click.position=world(4,1.5)-Vector2(0,32)
	_input(click)
	click.pressed=false
	click.position=world(6,1.5)-Vector2(0,32)
	_input(click)
	if s.units[0].x!=5 or icons.size()!=23:
		push_error("Drag or icon validation failed")
		get_tree().quit(1)
		return
	rules.close()
	rules=preload("res://rules.gd").new()
	rules.start(true)
	call_game(["init"])
	if s.units[0].x!=5 or not s.rolled or not saved:
		push_error("Save validation failed")
		get_tree().quit(1)
		return
	print("PASS drag, reload, icon count ",icons.size())
	if OS.get_cmdline_user_args().has("--lesson"):
		await check_lesson()
		if rules.error!="":
			printerr(rules.error)
			get_tree().quit(1)
			return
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
	var long_run=OS.get_cmdline_user_args().has("--long")
	var limit=30 if long_run else 15
	call_game(["new",7 if long_run else 4,"smith","standard",limit])
	for wave in range(1,limit+1):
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
		if wave==26:
			modal="forge"
			await capture("forge")
			modal=""
		await capture("prepared")
		call_game(["battle"])
		if wave==10 and OS.get_cmdline_user_args().has("--battle-film"):
			filming=true
			for frame in 480:
				if frame%2==0:call_game(["step",1])
				if b.is_empty():break
				motion.advance(.025)
				draw_time=b.t+.025*(frame%2)
				await capture("clip/%04d"%frame)
			filming=false
		for j in 400:
			if b.is_empty():break
			call_game(["step",12])
			if j==9:await capture("battle"+str(wave))
		if not s.has("result") or not s.result.won or s.result.wave!=wave:
			rules.error="failed wave "+str(wave)
			break
		print("PASS wave ",wave," hp ",s.base)
		if wave==15 and long_run:await capture("reward")
		if wave<limit:act(["nextWave","power"])
	if s.phase!="end" or s.wave!=limit:rules.error="campaign length failed"
	await capture("win")
