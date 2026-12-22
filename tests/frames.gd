extends SceneTree
func _init():
	var checked=0
	for id in range(1,38):
		var tex=load("res://atlas/%d.png"%id)
		if tex==null or tex.get_size()!=Vector2(1632,1260):
			printerr("Missing sheet ",id)
			quit(1)
			return
		var img=tex.get_image()
		for row in 5:
			var poses={}
			var count=16 if row in [1,2] else 8
			for i in count:
				var scan=row if i<8 else row+4
				var piece=img.get_region(Rect2i(204*(i%8),180*scan,204,180))
				var bounds=piece.get_used_rect()
				if bounds.size.x<12 or bounds.size.y<12 or bounds.position.x<=0 or bounds.position.y<=0 or bounds.end.x>=204 or bounds.end.y>=180:
					printerr("Empty or clipped frame ",id," ",row," ",i," ",bounds)
					quit(1)
					return
				poses[hash(piece.get_data())]=true
				checked+=1
			if poses.size()!=count:
				printerr("Repeated frames ",id," ",row)
				quit(1)
				return
	print("PASS ",checked," frames, nonempty, unique within each action, with margins")
	quit()
