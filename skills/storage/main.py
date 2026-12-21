from pathlib import Path
from shutil import disk_usage

total, used, free = disk_usage(Path.home())
for name, amount in [("Available",free),("Used",used),("Capacity",total)]:
    print(f"{name}: {amount / 1e9:.1f} GB")
