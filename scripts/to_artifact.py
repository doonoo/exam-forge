"""Turn the repo's legacy/netplus-classic/index.html into the Claude artifact's index.html."""
import sys, re
src, dst = sys.argv[1], sys.argv[2]
h = open(src, encoding="utf-8").read()
def rep(old, new, count=1):
    global h
    assert h.count(old) == count, (old, h.count(old))
    h = h.replace(old, new)
h = h.replace("url(../../assets/fonts/", "url(assets/fonts/")
for l in ['<link rel="manifest" href="../../manifest.webmanifest">\n', '<link rel="icon" href="../../assets/icons/icon-192.png">\n', '<link rel="apple-touch-icon" href="../../assets/icons/apple-touch-icon.png">\n']:
    rep(l, "")
rep('<a class="lhome" href="../../index.html" title="All exams">', '<a class="lhome" href="https://doonoo.github.io/exam-forge/" target="_blank" rel="noopener" title="All exams (website)">')
h, n = re.subn(r' · <a href="\.\./\.\./index\.html">All exams</a> · Free &amp; open source · v[0-9.]+</div>',
    ' · Free &amp; open source · Website &amp; Android app: <a href="https://doonoo.github.io/exam-forge/" target="_blank" rel="noopener">doonoo.github.io/exam-forge</a></div>', h)
assert n == 1
h, n = re.subn(r'if\("serviceWorker"in navigator[^\n]*\n', '', h); assert n == 1
assert "../../" not in h, "leftover relative path"
open(dst, "w", encoding="utf-8").write(h)
