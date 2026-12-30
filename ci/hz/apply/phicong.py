#!/usr/bin/env python3
"""Phi Công: thêm nút "Ứng dụng khác của gaconlonton" (cổng phụ huynh) vào Cài đặt phụ huynh, mở bằng Safari.
Chạy trong thư mục mã nguồn Phi Công: python3 phicong.py <đường dẫn gacondev.js>"""
import json, sys
DEV = open(sys.argv[1], encoding='utf8').read()
old = """ <button class="tbtn" onclick="resetAll()">♻️ ${L('Chơi lại từ đầu','Start over')}</button>
"""
new = """ <button class="tbtn" onclick="resetAll()">♻️ ${L('Chơi lại từ đầu','Start over')}</button>
 <h4>🐣 gaconlonton</h4><button class="tbtn" onclick="gaconDev(true,S.lang==='en')">${L('Ứng dụng khác của gaconlonton','More apps by gaconlonton')}</button>
"""
def rw(p, f):
    s = open(p, encoding='utf8').read(); t = f(s); assert t != s, p; open(p, 'w', encoding='utf8').write(t)
def one(s, a, b):
    assert s.count(a) == 1, a[:60]; return s.replace(a, b)
rw('game_web/src/js/ui/ui.js', lambda s: one(s, old, new))
open('game_web/src/js/ui/gacondev.js', 'w', encoding='utf8').write(DEV)
rw('game_web/src/index.html', lambda s: one(s, '<!--/BUILD:SCRIPTS-->', '<script src="js/ui/gacondev.js"></script>\n<!--/BUILD:SCRIPTS-->'))
pre = '// Tu sinh tu www/index.html cua game - khong sua tay.\nexport default '
def built(s):
    h = json.loads(s[len(pre):].rstrip().rstrip(';'))
    h = one(h, old, new); k = h.rindex('</body>')
    h = h[:k] + '<script>\n' + DEV + '\n</script>\n' + h[k:]
    return pre + json.dumps(h) + ';\n'
rw('ios/game/gameHtml.js', built)
def app(s):
    s = one(s, "import { View, StyleSheet } from 'react-native';", "import { View, StyleSheet, Linking } from 'react-native';")
    s = one(s, "const ORIGIN = 'https://app.phicongtoanhoc.local/';", "const ORIGIN = 'https://app.phicongtoanhoc.local/';\nconst DEV_PAGE = 'https://claude.ai/artifact/87zbrNEGATnQhzbYgBD5jK';")
    return one(s, """        onShouldStartLoadWithRequest={(r) =>
          r.url.startsWith(ORIGIN) || r.url.startsWith('about:') || r.url.startsWith('data:') || r.url.startsWith('blob:')
        }""", """        // Ngoại lệ duy nhất: trang nhà phát triển gaconlonton (sau cổng phụ huynh) mở bằng Safari.
        onShouldStartLoadWithRequest={(r) => {
          if (r.url.startsWith(DEV_PAGE)) { Linking.openURL(r.url); return false; }
          return r.url.startsWith(ORIGIN) || r.url.startsWith('about:') || r.url.startsWith('data:') || r.url.startsWith('blob:');
        }}""")
rw('ios/App.js', app)
rw('ios/app.json', lambda s: one(s, '"version": "1.0.6"', '"version": "1.0.7"'))
print('phicong: OK')
