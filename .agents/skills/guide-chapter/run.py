"""Run every .py file in a chapter folder and save its output next to it,
for assemble.py to put into the chapter.

  python3 run.py <chapter dir> [python]

<python> defaults to this interpreter; give it a venv with numpy when the
chapter needs it. Never a local language model: stand-ins in plain Python or
NumPy only (Shahid's rule). Exits non-zero if any file fails, and then writes
no output for it, so a broken example can never be assembled.
"""
import os
import subprocess
import sys

d = os.path.abspath(sys.argv[1])
py = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else sys.executable
failed = []
for name in sorted(f for f in os.listdir(d) if f.endswith(".py")):
    r = subprocess.run([py, name], cwd=d, capture_output=True, text=True, timeout=600)
    out = os.path.join(d, name[:-3] + ".out")
    if r.returncode != 0:
        failed.append(name)
        if os.path.exists(out):
            os.remove(out)
        print(f"FAIL {name}\n{r.stderr[-2000:]}")
        continue
    with open(out, "w") as f:
        f.write(r.stdout)
    print(f"ok   {name} -> {os.path.basename(out)} ({len(r.stdout.splitlines())} lines)")
sys.exit(1 if failed else 0)
