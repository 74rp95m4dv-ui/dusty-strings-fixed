from pathlib import Path
file=Path(__file__).with_name('film.py')
source=file.read_text(encoding='utf-8-sig')
begin=source.index('        self.queue=')
end=source.index('        self.out=',begin)
source=source[:begin]+"""        self.queue=[(year,k) for year in ('2025','1990') for k in ('Queen','Ridgeline','Wheel','Agents','Palace','Radio','Stag','Verse','Depot')]
"""+source[end:]
exec(compile(source.replace("'/Game/Visit'","'/Game/VisitLive'"),str(file),'exec'),globals())
