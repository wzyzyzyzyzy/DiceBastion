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
	if tracks.has(id):return tracks[id].pos
	for f in fallen:
		if is_same(f.actor.id,id):return f.pos
	return fallback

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
		if int(t.actor.get("role",0)) in [1,6,8] and tracks.has(aim):
			if not groups.has(aim):groups[aim]=[]
			groups[aim].append(t)
	for aim in groups:
		var squad=groups[aim]
		if squad.size()<2:continue
		squad.sort_custom(func(a,c):return a.pos.y<c.pos.y)
		var center=tracks[aim].goal
		for j in squad.size():
			var angle=(j-(squad.size()-1)*.5)*minf(.94,4.2/(squad.size()-1))
			var slot=center+Vector2(-75*cos(angle),81*sin(angle))
			squad[j].goal=squad[j].goal.lerp(slot,.38)
	# Elliptical clearance allows closer horizontal than vertical spacing.
	for pass_id in 10:
		# Keep a short weapon within reach even when its target is displaced.
		if pass_id<8:
			for a in order:
				var aim=a.actor.get("aim")
				if not tracks.has(aim) or not int(a.actor.get("role",0)) in [1,6,8]:continue
				var victim=tracks[aim]
				var leash:Vector2=a.goal-victim.goal
				var slack=86 if victim.actor.get("boss",false) else 77
				var correction=(leash-leash.limit_length(slack))*.53
				a.goal-=correction*.72
				victim.goal+=correction*.28
		for i in order.size():
			var a=order[i]
			for j in range(i+1,order.size()):
				var c=order[j]
				var diff:Vector2=c.goal-a.goal
				if abs(diff.x)>110 or abs(diff.y)>123:continue
				var size=(height(a.actor)+height(c.actor))*.5
				var axes=Vector2(maxf(63,size*.91),maxf(71,size*1.10))
				var v=diff/axes
				var gap=v.length()
				if gap>=1:continue
				if gap<.001:v=Vector2(.04,1)
				if gap<.3 and abs(diff.x)<2 and (a.goal.y<351 or a.goal.y>580):v.x=.46
				var push=v.normalized()*axes*(1-gap)
				var wa=0.0 if a.actor.get("role")==0 else (.33 if a.actor.get("boss",false) else 1.0)
				var wc=0.0 if c.actor.get("role")==0 else (.33 if c.actor.get("boss",false) else 1.0)
				a.goal-=push*wa/maxf(.01,wa+wc)
				c.goal+=push*wc/maxf(.01,wa+wc)
			a.goal=a.raw+(a.goal-a.raw).limit_length(130)
			a.goal.x=clampf(a.goal.x,99,989)
			a.goal.y=clampf(a.goal.y,243+height(a.actor),620)
	for f in b.effects:
		if f.at<=last_time:continue
		if f.type in ["hit","heal","launch"] and tracks.has(f.get("source")):
			var t=tracks[f.source]
			if f.at-t.swing>.16:
				t.swing=f.at
				t.contact=t.actor.get("aim",f.get("target"))
				t.strike=position_of(t.contact,t.pos+Vector2(t.dir,0))-t.pos
				if abs(t.strike.x)>15:t.dir=sign(t.strike.x)
		if f.type=="impact":
			var center=position_of(f.get("target"),Vector2(71+71*f.x,289+87*f.y))
			for victim in f.ids:
				if not tracks.has(victim):continue
				var struck=tracks[victim]
				struck.shock=f.at
				struck.push=center.direction_to(struck.pos) if center.distance_to(struck.pos)>8 else Vector2(.95,-.31)
		if f.type=="damage" and tracks.has(f.get("target")):tracks[f.target].hurt=f.at
	last_time=b.t

func advance(dt,snap=false):
	for t in order:
		var u=t.actor
		var delta:Vector2=t.goal-t.pos
		var v=delta*(1.0-exp(-dt*14.0))
		var old=t.pos
		if snap:t.pos=t.goal
		elif delta.length()>1.4:
			# Slide past another actor instead of running through their center.
			if delta.length()>12:
				for other in order:
					if other==t:continue
					var away:Vector2=t.pos-other.pos
					if away.length_squared()>3400 or away.dot(v)>=0:continue
					var side=Vector2(-v.y,v.x).normalized()
					var cross=away.dot(side)
					v+=side*(1 if cross>=0 else -1)*minf(v.length()*.78,(59-away.length())*.36)
			t.pos+=v.limit_length(245.0*dt)
		var direction=t.raw.x-old.x if abs(delta.x)>16 else 0.0
		if tracks.has(u.get("aim")):direction=tracks[u.aim].pos.x-t.pos.x
		if last_time-t.swing>.21 and abs(direction)>18 and sign(direction)!=t.dir:
			t.turn+=dt
			if t.turn>.17:
				t.dir=sign(direction)
				t.turn=0
		else:t.turn=0
		var walking=clampf((old.distance_to(t.pos)/maxf(.001,dt)-9)/69.0,0,1)
		if u.get("role",-1)==0:walking=0
		t.walk=lerpf(t.walk,walking,1-exp(-dt*18))
		if not snap:t.pace+=minf(old.distance_to(t.pos)*.38,dt*48.0)
		t.tilt=lerpf(t.tilt,clampf(delta.x/12,-1,1),1-exp(-dt*10))
	order.sort_custom(func(a,c):return a.pos.y<c.pos.y)
