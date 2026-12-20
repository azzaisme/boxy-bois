"""Create a static OpenGame export without copying skills, archives, or QA files."""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parents[1]
target=root/'dist'
target.mkdir(exist_ok=True)
files='index.html style.css main.js audio.js entities.js math.js physics.js renderer.js scene.js meshes.js waves.js upgrades.js progression.js missions.js missionArt.js interface.js boss.js bossArt.js cinema.js jobs.js crew.js yard.js saga.js tour.js'.split()
files+=['cast.js','foley.js','loops.js']+[p.name for p in sorted(root.glob('voice[0-9]*.js'))]
tracks=['home','menu','victory','defeat']+[f'{prefix}{i}' for prefix,count in [('film',51),('district',20),('boss',26)] for i in range(count)]
files+=['ost-'+key+'.mp3' for key in tracks]
for name in files:
    shutil.copyfile(root/name,target/name)
