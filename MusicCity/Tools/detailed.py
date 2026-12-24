from pathlib import Path
base=Path(__file__).resolve().parent
for script in ['import_ornament','district','capture']:
    fn=base/(script+'.py')
    exec(compile(fn.read_text(encoding='utf-8-sig'),str(fn),'exec'),globals())
