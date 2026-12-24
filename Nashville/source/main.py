from pathlib import Path
import sys
sys.dont_write_bytecode=True
here=Path(__file__).resolve().parent
for module in ('kit','objects','city' if not any(x.startswith('room=') for x in sys.argv) else 'rooms'):
    file=here/(module+'.py')
    exec(compile(file.read_text(encoding='utf-8-sig'),str(file),'exec'))

