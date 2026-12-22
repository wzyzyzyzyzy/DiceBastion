extends RefCounted
var proc={}
var pipe:FileAccess
var error=""
func start(test=false):
	var root=ProjectSettings.globalize_path("res://") if OS.has_feature("editor") else OS.get_executable_path().get_base_dir()
	var node=root.path_join("bin/node.exe")
	if not FileAccess.file_exists(node): node="node"
	var save=ProjectSettings.globalize_path("user://check.json" if test else "user://watch79.json")
	proc=OS.execute_with_pipe(node,[root.path_join("bridge.mjs"),save],true)
	if proc.is_empty():
		error="请安装 Node.js 22+ 或使用完整的 Windows 试玩包。"
	else: pipe=proc.stdio
func send(args):
	if not pipe or error!="":return {}
	pipe.store_line(JSON.stringify(args))
	pipe.flush()
	var n=pipe.get_32()
	if n<2 or n>16777216:
		error="无法连接规则引擎，请检查 Node.js 和 bridge.mjs。"
		return {}
	var raw=pipe.get_buffer(n)
	var data=JSON.parse_string(raw.get_string_from_utf8())
	if not data is Dictionary or data.has("error"):
		error=str(data)
		return {}
	return data
func close():
	if pipe:pipe.close()
	if proc.has("pid") and OS.is_process_running(proc.pid):OS.kill(proc.pid)