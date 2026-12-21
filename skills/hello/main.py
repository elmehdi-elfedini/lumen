import sys
import time

print("Preparing a greeting…", flush=True)
time.sleep(1)
print("Hello, " + (" ".join(sys.argv[1:]) or "friend") + "!")
