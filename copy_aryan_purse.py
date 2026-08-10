from pathlib import Path
import shutil

sources = [
    Path(r'd:/avnik/my web site/aryan-purse-app/client/dist'),
    Path(r'd:/avnik/aryan-purse-app/client/dist'),
]
destination = Path(r'd:/avnik/WEB SITE F/aryan-purse')

src = next((p for p in sources if p.exists()), None)
if src is None:
    raise FileNotFoundError(f'No source dist found in {sources}')

if destination.exists():
    shutil.rmtree(destination)

destination.mkdir(parents=True, exist_ok=True)
for item in src.iterdir():
    target = destination / item.name
    if item.is_dir():
        shutil.copytree(item, target)
    else:
        shutil.copy2(item, target)

print('copied from', src)
print('destination contents:')
for p in sorted(destination.iterdir()):
    print(p.name)
