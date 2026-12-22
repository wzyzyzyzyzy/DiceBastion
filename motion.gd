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
		t.raw=dest
		t.goal=dest
		next[u.id]=t
	fallen=fallen.filter(func(f):return b.t-f.at<.73)
	for key in tracks:
		if not next.has(key) and tracks[key].actor.x>.15:
			var t=tracks[key]
			fallen.append({"at":b.t,"pos":t.pos,"actor":t.actor,"dir":t.dir})
	tracks=next
	order=tracks.values()
	# Stable ordering and a bounded offset prevent piles without changing lanes.
	for pass_id in 5:
		for i in order.size():
			var a=order[i]
			for j in range(i+1,order.size()):
				var c=order[j]
				var diff:Vector2=c.goal-a.goal
				if abs(diff.x)>85 or abs(diff.y)>82:continue
				var reach=(height(a.actor)+height(c.actor))*.38
				var gap=diff.length()
				if gap>=reach:continue
				if gap<.1:diff=Vector2(.12,1)
				var push=diff.normalized()*(reach-gap)*.52
				if a.actor.get("role",-1)!=0:a.goal-=push
				if c.actor.get("role",-1)!=0:c.goal+=push
			a.goal=a.raw+(a.goal-a.raw).limit_length(49)
			a.goal.x=clampf(a.goal.x,99,989)
			a.goal.y=clampf(a.goal.y,243+height(a.actor),620)
	for f in b.effects:
		if f.at<=last_time:continue
		if f.type in ["hit","heal"] and tracks.has(f.get("source")):
			var t=tracks[f.source]
			t.swing=f.at
			if f.has("tx") and abs(f.tx-t.actor.x)>.24:t.dir=sign(f.tx-t.actor.x)
		if f.type=="damage" and tracks.has(f.get("target")):tracks[f.target].hurt=f.at
	last_time=b.t

func advance(dt,snap=false):
	for t in order:
		var u=t.actor
		var delta:Vector2=t.goal-t.pos
		var v=delta*(1.0-exp(-dt*16.0))
		if snap:t.pos=t.goal
		elif delta.length()>1.0:t.pos+=v.limit_length(245.0*dt)
		var direction=delta.x
		if tracks.has(u.get("aim")):direction=tracks[u.aim].raw.x-t.raw.x
		if abs(direction)>7 and sign(direction)!=t.dir:
			t.turn+=dt
			if t.turn>.13:
				t.dir=sign(direction)
				t.turn=0
		else:t.turn=0
		var walking=clampf((v.length()/maxf(.001,dt)-9)/69.0,0,1)
		if u.get("role",-1)==0:walking=0
		t.walk=lerpf(t.walk,walking,1-exp(-dt*18))
		t.pace+=minf(v.length(),dt*188)*.139
		t.tilt=lerpf(t.tilt,clampf(delta.x/12,-1,1),1-exp(-dt*10))
	order.sort_custom(func(a,c):return a.pos.y<c.pos.y)
