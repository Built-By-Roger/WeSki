"""Write the App Store custom licence agreement (docs/APP_STORE_EULA.txt) from the terms page, public/legal/terms.html.

Run after every change to the terms, then paste the file into App Store Connect: App Information -> License Agreement
(Edit -> Apply a custom EULA). tests/legal.test.js fails when the two drift apart.
"""
import html
import re
from pathlib import Path

HEAD = """SkiWithMe End User License Agreement

This is the licence agreement for the SkiWithMe app. It is the same text as our Terms of Use and End-User Licence Agreement
at https://skiwithme.builtbyroger.app/legal/terms, which you also accept in the app before first use.

"""


def eula(terms_html):
    t = terms_html[terms_html.index('<h1>'):terms_html.index('</main>')]
    t = re.sub(r'\s*\n\s*', ' ', t)   # the HTML wraps lines mid-sentence; blocks are set apart by their tags below
    site = 'https://skiwithme.builtbyroger.app'
    def link(m):
        href = m.group(1)
        if href.startswith('mailto:'):
            return m.group(2)
        return f'{m.group(2)} ({href if href.startswith("http") else site + href})'
    t = re.sub(r'<a href="([^"]+)">([^<]+)</a>', link, t)
    t = re.sub(r'<h1>(.*?)</h1>', r'\1\n', t)
    t = re.sub(r'<h2>(.*?)</h2>', r'\n\1\n', t)
    t = re.sub(r'<h3>(.*?)</h3>', r'\n\1\n', t)
    t = re.sub(r'<br\s*/?>', '\n', t)
    t = t.replace('<li>', '- ')
    t = re.sub(r'</li>|</p>|</div>', '\n', t)
    t = html.unescape(re.sub(r'<[^>]+>', '', t))
    t = re.sub(r'[ \t]*\n[ \t]*', '\n', t)
    t = re.sub(r'\n{3,}', '\n\n', t).strip()
    return HEAD + t + '\n'


if __name__ == '__main__':
    root = Path(__file__).resolve().parent.parent
    out = eula((root / 'public/legal/terms.html').read_text())
    (root / 'docs/APP_STORE_EULA.txt').write_text(out)
    print(f'docs/APP_STORE_EULA.txt: {len(out)} characters')
