from pathlib import Path
path=Path(__file__).with_name('verify.py')
code=path.read_text(encoding='utf-8-sig')
code=code.replace("if 'Year1990' in u.SystemLibrary.get_command_line():","if phase==1:").replace("if k=='Rose':rose=pos","if k==('Queen' if phase==0 else 'Wheel'):rose=pos").replace("a.target=='Rose'","a.target==('Queen' if phase==0 else 'Wheel')")
code=code.replace("global state,start","global state,start,phase").replace("elif state==4 and t>1:raise StopIteration","""elif state==4 and t>1:
   if phase==1:
    tour.log('BOTH PASSED')
    raise StopIteration
   phase=1;start=time.monotonic();state=0""")
phase=0
exec(compile(code,str(path),'exec'),globals())
