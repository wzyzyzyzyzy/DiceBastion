extends RefCounted
# Screen-space presentation only. Never feed offsets back into targeting.
var tracks={}
var fallen=[]
var order=[]
var last_time=0.0

func reset():
	tracks.clear()
	fallen.clear()
	order.clear()
	last_time=0.0

func height(u):
	return 98 if u.get("boss",false) else (51 if u.get("sub",false) else (78 if u.get("role",-1)==0 else 70))

func position_of(id,fallback):
	return tracks[id].pos if tracks.has(id) else fallback

func field(u):
	return Vector2(71+71*u.x,clampf(289+87*u.y,243+height(u),620))

func snapshot(b):
	var next={}
	var actors=b.actors.duplicate()
	actors.sort_custom(func(a,c):return str(a.id)<str(c.id))
	for u in actors:
		var dest=field(u)
		var enemy=u.has("kind")
		var t=tracks.get(u.id,{"pos":dest,"raw":dest,"goal":dest,"walk":0.0,"pace":0.0,
			"dir":-1 if enemy else 1,"turn":0.0,"swing":-1.0,"hurt":-1.0,"tilt":0.0})
		t.actor=u
		t.goal=dest+(t.goal-t.raw)*.76
		t.raw=dest
		next[u.id]=t
	fallen=fallen.filter(func(f):return b.t-f.at<.73)
	for key in tracks:
		if not next.has(key) and tracks[key].actor.x>.15:
			var t=tracks[key]
			fallen.append({"at":b.t,"pos":t.pos,"actor":t.actor,"dir":t.dir})
	tracks=next
	order=tracks.values()
	# Fan melee squads out in depth order around their current target.
	var groups={}
	for t in order:
		var aim=t.actor.get("aim")
		if t.actor.get("role") in [1,6,8] and tracks.has(aim):
			if not groups.has(aim):groups[aim]=[]
			groups[aim].append(t)
	for aim in groups:
		var squad=groups[aim]
		if squad.size()<2:continue
		squad.sort_custom(func(a,c):return a.pos.y<c.pos.y)
		var center=tracks[aim].raw
		for j in squad.size():
			var angle=(j-(squad.size()-1)*.5)*minf(.85,3.38/(squad.size()-1))
			var slot=center+Vector2(-82*cos(angle),99*sin(angle))
			squad[j].goal=squad[j].goal.lerp(slot,.52)
	# Elliptical clearance allows closer horizontal than vertical spacing.
	for pass_id in 10:
		for i in order.size():
			var a=order[i]
			for j in range(i+1,order.size()):
				var c=order[j]
				var diff:Vector2=c.goal-a.goal
				if abs(diff.x)>110 or abs(diff.y)>123:continue
				var size=(height(a.actor)+height(c.actor))*.5
				var axes=Vector2(size*.96,size*1.17)
				var v=diff/axes
				var gap=v.length()
				if gap>=1:continue
				if gap<.001:v=Vector2(.04,1)
				var push=v.normalized()*axes*(1-gap)
				var wa=0.0 if a.actor.get("role")==0 else (.33 if a.actor.get("boss",false) else 1.0)
				var wc=0.0 if c.actor.get("role")==0 else (.33 if c.actor.get("boss",false) else 1.0)
				a.goal-=push*wa/maxf(.01,wa+wc)
				c.goal+=push*wc/maxf(.01,wa+wc)
			a.goal=a.raw+(a.goal-a.raw).limit_length(108)
			a.goal.x=clampf(a.goal.x,99,989)
			a.goal.y=clampf(a.goal.y,243+height(a.actor),620)
	for f in b.effects:
		if f.at<=last_time:continue
		if f.type in ["hit","heal"] and tracks.has(f.get("source")):
			var t=tracks[f.source]
			if f.at-t.swing>.16:t.swing=f.at
		if f.type=="damage" and tracks.has(f.get("target")):tracks[f.target].hurt=f.at
	last_time=b.t

func advance(dt,snap=false):
	for t in order:
		var u=t.actor
		var delta:Vector2=t.goal-t.pos
		var v=delta*(1.0-exp(-dt*14.0))
		var old=t.pos
		if snap:t.pos=t.goal
		elif delta.length()>1.0:t.pos+=v.limit_length(245.0*dt)
		var direction=delta.x if abs(delta.x)>13 else 0.0
		if tracks.has(u.get("aim")):direction=tracks[u.aim].pos.x-t.pos.x
		if abs(direction)>7 and sign(direction)!=t.dir:
			t.turn+=dt
			if t.turn>.13:
				t.dir=sign(direction)
				t.turn=0
		else:t.turn=0
		var walking=clampf((old.distance_to(t.pos)/maxf(.001,dt)-9)/69.0,0,1)
		if u.get("role",-1)==0:walking=0
		t.walk=lerpf(t.walk,walking,1-exp(-dt*18))
		t.pace+=old.distance_to(t.pos)*.42
		t.tilt=lerpf(t.tilt,clampf(delta.x/12,-1,1),1-exp(-dt*10))
	order.sort_custom(func(a,c):return a.pos.y<c.pos.y)
