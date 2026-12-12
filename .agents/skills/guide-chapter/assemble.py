"""Stitch a chapter from a template and real files, so the code and its
output in the chapter are exactly what ran.

  python3 assemble.py <chapter dir> <out.mdx>

In <chapter dir>/template.mdx, {{file:name.py}} becomes that file's text and
{{out:name.out}} becomes the output saved by verify.sh.
"""
import re
import sys

d = sys.argv[1].rstrip("/") + "/"
t = open(d + "template.mdx").read()
t = re.sub(r"\{\{file:([\w.]+)\}\}", lambda m: open(d + m.group(1)).read().rstrip("\n"), t)
t = re.sub(r"\{\{out:([\w.]+)\}\}", lambda m: open(d + m.group(1)).read().rstrip("\n"), t)
open(d + sys.argv[2], "w").write(t)
print("assembled", len(t.split()), "words")
