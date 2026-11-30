"""章ファイル内の figure (aria-label で特定) の svg を、別ファイルの svg に差し替える。

使い方: python swapfig.py <章ファイル> <aria-label> <svgファイル> [<旧キャプション> <新キャプション>]
"""
import sys

path, label, svgfile = sys.argv[1:4]
s = open(path, encoding='utf-8').read()
a = s.index(f'aria-label="{label}"')
b = s.index('<svg', a)
c = s.index('</svg>', b) + len('</svg>')
s = s[:b] + open(svgfile, encoding='utf-8').read().strip() + s[c:]
if len(sys.argv) == 6:
    assert sys.argv[4] in s, sys.argv[4]
    s = s.replace(sys.argv[4], sys.argv[5])
open(path, 'w', encoding='utf-8').write(s)
print('swapped', label)
