from pathlib import Path
for stem in ['collisions','inspect_views']:
 fn=Path(__file__).with_name(stem+'.py')
 ns={'__file__':str(fn)}
 exec(compile(fn.read_text(encoding='utf-8-sig'),str(fn),'exec'),ns)
