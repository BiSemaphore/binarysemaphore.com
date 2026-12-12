"""Stitch a chapter from a template and real files, so the code and its
output in the chapter are exactly what ran.

  python3 run.py <chapter dir> [python]      # writes <name>.out for each <name>.py
  python3 assemble.py <chapter dir> <out.mdx>   # <out.mdx> relative to where you run it

In <chapter dir>/template.mdx, {{file:name.py}} becomes that file's text and
{{out:name.out}} becomes the output run.py saved. A missing file stops it.
"""
import os
import re
import sys

d = os.path.abspath(sys.argv[1])
t = open(os.path.join(d, "template.mdx")).read()


def put(m):
    p = os.path.join(d, m.group(2))
    if not os.path.exists(p):
        sys.exit(f"missing {m.group(2)}: run run.py first" if m.group(1) == "out" else f"missing {m.group(2)}")
    return open(p).read().rstrip("\n")


t = re.sub(r"\{\{(file|out):([\w.]+)\}\}", put, t)
out = os.path.abspath(sys.argv[2])
open(out, "w").write(t)
print("assembled", len(t.split()), "words to", out)
