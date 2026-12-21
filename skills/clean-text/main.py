import sys
lines = (" ".join(line.split()) for value in sys.argv[1:] for line in value.splitlines())
result = "\n".join(dict.fromkeys(line for line in lines if line))
if not result:
    sys.exit("Enter text to clean.")
print(result)
