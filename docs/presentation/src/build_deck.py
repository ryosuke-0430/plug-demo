"""ひな形に章ファイルを差し込み、画像を埋め込んで発表資料の HTML を作る。

使い方: python build_deck.py <template.html> <章フォルダ> <画像フォルダ> <出力 HTML>
"""
import base64, glob, os, re, sys
tpl, deckdir, imgdir, out = sys.argv[1:5]
s = open(tpl, encoding='utf-8').read()
b = ''.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(deckdir, '*.html'))))
def img(m):
    data = base64.b64encode(open(os.path.join(imgdir, m.group(1) + '.png'), 'rb').read()).decode()
    return 'data:image/png;base64,' + data
b = re.sub(r'\{\{IMG:([\w-]+)\}\}', img, b)
assert '{{' not in b, re.findall(r'\{\{[^}]*\}\}', b)[:3]
name = os.path.basename(out)
def sub(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
sub('<title>template.html</title>', f'<title>{name}</title>')
s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="社内共有会の発表資料。MAF・AG-UI・MCP・MCP Apps で、画面・エージェント・機能を切り離し、各チームの機能を受付の部署一覧に1行足すだけで、どのアプリからも使えるようにする形を、デモと仕様から解説する。">', s, count=1)
sub('>テンプレート文書</h1>', '>AIアプリに「総合受付」を</h1>')
sub('>ブラウザ内編集機能のテンプレートです。</p>', '>MAF・AG-UI・MCP Apps で、各チームの機能をどのアプリからも使えるようにする</p>')
# 秘密区分は表示しない (ユーザー指示 2026-11-29)
s, n = re.subn(r'\s*<p class="confidential[^"]*"[^>]*>[^<]*</p>', '', s)
start = s.index('    <!-- ===== 第1章 ===== -->')
end = s.index('    <!-- Draw.io(diagrams.net)ビューア')
s = s[:start] + b + '\n' + s[end:]
assert '秘(' not in s
open(out, 'w', encoding='utf-8', newline='\n').write(s)
print('written', len(s), 'confidential removed', n)
