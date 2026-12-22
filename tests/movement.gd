extends SceneTree
var model=preload("res://motion.gd").new()
func _init():
	for fps in [30,60,120]:
		for speed in [1,2,4]:
			model.reset()
			var actors=[{"id":1,"role":2,"x":2.0,"y":2.0},{"id":2,"role":2,"x":2.0,"y":2.0}]
			var dt=float(speed)/fps
			var tick=-1
			var prev=Vector2.ZERO
			var peak=0.0
			for i in range(fps*4):
				var now=i*dt
				if floori(now*20)>tick:
					tick=floori(now*20)
					for u in actors:u.x=2+minf(4.0,tick*.05*1.6)
					model.snapshot({"actors":actors,"effects":[],"t":now})
				model.advance(minf(.095,dt))
				var pos=model.tracks[1].pos
				if i>0:peak=maxf(peak,pos.distance_to(prev)/dt)
				prev=pos
			if peak>246 or prev.distance_to(model.tracks[2].pos)<49 or abs(prev.x-497)>12:
				printerr("Motion check failed ",fps," ",speed," ",prev," ",peak)
				quit(1)
				return
	print("PASS two overlapping actors moving then stopping at 30/60/120 fps and 1/2/4x")
	model.reset()
	var crowd=[{"id":"boss","kind":"boss","boss":true,"x":9.0,"y":1.6}]
	for i in 5:
		crowd.append({"id":i,"role":float([1,1,6,6,8][i]),"x":8.5,"y":1.6,"aim":"boss"})
	for tick in 40:
		model.snapshot({"actors":crowd,"effects":[],"t":tick*.05})
		for j in 3:model.advance(1.0/60)
	for i in model.order.size():
		for j in i:
			var gap=(model.order[i].pos-model.order[j].pos).abs()
			if gap.x<39 and gap.y<48:
				printerr("Crowded melee ",i," ",j)
				quit(1)
				return
	for i in 5:
		if model.tracks[i].pos.distance_to(model.tracks["boss"].pos)>112:
			printerr("Melee outside reach ",i)
			quit(1)
			return
	print("PASS five attackers with JSON numeric roles surrounding one boss")
	quit()
