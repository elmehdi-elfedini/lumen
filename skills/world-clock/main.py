from datetime import datetime, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
import sys

cities = {"Rabat":"Africa/Casablanca","Paris":"Europe/Paris","London":"Europe/London",
          "New York":"America/New_York","Tokyo":"Asia/Tokyo"}
now = datetime.now(timezone.utc)
for label in sys.argv[1:] or cities:
    region = next((v for k,v in cities.items() if k.casefold()==label.casefold()), label)
    try:
        print(label, now.astimezone(ZoneInfo(region)).strftime("%a %d %b · %H:%M %Z"))
    except (ZoneInfoNotFoundError, ValueError):
        sys.exit("Unknown time zone. Try Europe/Rome or Africa/Casablanca.")
