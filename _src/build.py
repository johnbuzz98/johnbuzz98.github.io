"""Regenerate static profile sections, citation metadata and bilingual CVs."""
import argparse
from datetime import datetime
from html import escape as h
from itertools import groupby
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

SRC = Path(__file__).resolve().parent
SITE = SRC.parent


def read(name):
    return json.loads((SRC / (name + '.json')).read_text())


profile = read('profile')
projects = read('projects')
honors = read('awards')
papers = read('publications')
people = {'Hankyeol Kim': 'https://uye01.github.io/'}


def tex(value):
    return ''.join(('\\' if c in '&%_#$' else '') + c for c in value)


def href(url, label):
    return r'\href{' + url + '}{' + tex(label) + '}'


def author(name, web=False):
    plain = name.rstrip('*†')
    marks = name[len(plain):]
    if web:
        if plain == 'Woojun Lee':
            return '<strong>' + h(name) + '</strong>'
        label = h(plain)
        if plain in people:
            label = f'<a href="{people[plain]}">{label}</a>'
        return label + marks.replace('†', '<sup>†</sup>')
    label = r'\me' if plain == 'Woojun Lee' else tex(plain)
    if plain in people:
        label = href(people[plain], plain)
    return label + marks.replace('*', r'\equal').replace('†', r'\corresponding')


def venue(p, lang):
    b = p['bib']
    name = b.get('journal') or b.get('booktitle') or b.get('note', 'Preprint')
    if name.startswith('Under review at '):
        journal = name.removeprefix('Under review at ')
        if lang == 'web':
            return journal + ' · Under review'
        if lang == 'ko':
            name = journal + ' 심사 중'
    if lang == 'web':
        return p.get('short', name) + ' · ' + str(b['year'])
    if 'conference' in p:
        name += ' (' + p['conference'] + ')'
    if 'eprint' in b:
        name += ', arXiv:' + b['eprint']
    return tex(name) + ', ' + str(b['year']) + ('년' if lang == 'ko' else '')


def paper(p, lang):
    web = lang == 'web'
    authors = ', '.join(author(x, web) for x in p['authors'])
    links = p['links']
    label = venue(p, lang)
    if not web:
        title = href(links['Paper'], p['title']) if 'Paper' in links else tex(p['title'])
        for key, url in links.items():
            if key != 'Paper':
                label += r' \quad ' + href(url, key)
        return rf'\paper{{{title}}}' + '\n{' + authors + '}\n{' + label + '}'
    rank = f' data-selected="{p["selected"]}"' if 'selected' in p else ''
    tags = ''.join(f'<span>{h(x)}</span>' for x in p['topics'])
    urls = ''.join(f'<a href="{h(url)}">{h(k)} ↗</a>' for k, url in links.items())
    actions = f'\n      <div class="links">{urls}</div>' if urls else ''
    return f'''  <article id="{p['id']}" data-cite="{p['key']}"{rank}>
    <div><span class="venue">{h(label)}</span> <span class="topics">{tags}</span>
      <h4 class="paper-title {p['animation']}">{p['icon']}<span class="title-text">{h(p['title'])}</span></h4>
      <p class="authors">{authors}</p>
      <p class="tldr"><strong>TL;DR</strong> {h(p['summary'])}</p>{actions}
    </div>
  </article>'''


def publications(lang):
    result = []
    for published, title in [(True, 'Published &amp; accepted'), (False, 'Preprints &amp; manuscripts under review')]:
        if lang == 'web':
            result.append(f'  <h3 class="publication-group">{title}</h3>')
        elif not published:
            result.append(r'\heading{Preprint 및 원고}' if lang == 'ko' else r'\heading{Preprints and Manuscripts}')
        for p in papers:
            if (p['bib']['type'] in ('article', 'inproceedings')) == published:
                result.append(paper(p, lang))
    return '\n'.join(result)


def period(item, lang, compact=False):
    start, end = item['period']
    if lang == 'ko':
        def korean(s):
            if s == 'Present':
                return '현재'
            date = datetime.strptime(s, '%b %Y')
            return f'{date.year}년 {date.month}월'
        return korean(start) + ' -- ' + korean(end)
    if compact:
        if end == 'Present':
            return start + '–present'
        return start[-4:] + ('–' + end[-2:] if start[-4:] != end[-4:] else '')
    return start + (' – ' if lang == 'web' else ' -- ') + end


def project(p, lang):
    if lang == 'web':
        w = p['web']
        role = p['en']['role'].split(' · ')[-1].capitalize().replace(' and ', ' & ')
        return f'''  <div class="row"><img class="partner" src="{w['logo']}" alt="{h(w['partner'])}"><div><h3>{h(w['title'])}</h3><small>{period(p, lang, True)}</small><p><strong>{h(role)}.</strong> {h(w['summary'])}</p></div></div>'''
    d = p[lang]
    return r'\project' + '\n'.join('{' + tex(x) + '}' for x in [d['title'], d['role'], period(p, lang), *d['points']])


def logo(file, size):
    attrs = f'width="{size}" height="{44 if size == 44 else 35}" alt=""'
    if file == 'ku.png':
        return f'<img class="for-light" src="assets/ku.png" {attrs}><img class="for-dark" src="assets/ku-white.png" {attrs}>'
    return f'<img src="assets/{file}" {attrs}>'


def row(icon, label, detail, date):
    return f'    <li>{icon}<div><strong>{h(label)}</strong><br>{detail}</div><small>{date}</small></li>'


def awards(lang):
    lines = []
    for group, items in honors.items():
        scholarship = group == 'scholarships'
        if lang == 'web':
            heading = 'Scholarships &amp; fellowships' if scholarship else 'Awards'
            lines.append(f'  <h3>{heading}</h3><ul>')
        elif scholarship:
            lines.append(r'\heading{장학금 및 연구 장려금}' if lang == 'ko' else r'\heading{Scholarships and Fellowships}')
        for a in items:
            d = a['en' if lang == 'web' else lang]
            detail = d['detail']
            if lang == 'web':
                label, _, event = d['label'].partition(', ')
                desc = h(a.get('event', event or detail))
                if not scholarship and 'event' not in a:
                    desc += '<br><em>' + h(detail) + '</em>'
                lines.append(row(logo(a['logo'], 52), label, desc, a.get('compact', d['date'])))
            else:
                lines.append(r'\entry{' + tex(d['label']) + '}{' + tex(d['date']) + '}')
                if detail:
                    text = tex(detail)
                    if lang == 'en' and not scholarship and 'event' not in a:
                        text = r'\textit{' + text + '}'
                    lines.append(text + r'\par')
        if lang == 'web':
            lines.append('  </ul>')
    return '\n'.join(lines)


def background(lang, work=False):
    lines = []
    previous = None
    for item in ([profile['experience']] if work else profile['education']):
        key = 'en' if lang == 'web' else lang
        name, role = (item['company'], item[key]) if work else item[key]
        dates = period(item, lang)
        if lang == 'web':
            if not work:
                dates = ' – '.join(x.split()[-1] for x in item['period'])
            icon = logo('tikitaka.svg' if work else item['logo'] + '.png', 44)
            lines.append(row(icon, name, h(role), dates))
        else:
            if name != previous:
                location = '대한민국 서울' if lang == 'ko' else 'Seoul, Republic of Korea'
                lines.append(r'\entry{' + tex(name) + '}{' + location + '}')
            previous = name
            label = tex(role)
            if item.get('advisor'):
                label += r'\quad 지도교수: 강필성' if lang == 'ko' else ', advised by Pilsung Kang'
            if work and lang == 'en':
                label = r'\textit{' + label + '}'
            lines.append(label + r' \hfill ' + dates + r'\par')
    result = '\n'.join(lines)
    return '  <ul>\n' + result + '\n  </ul>' if lang == 'web' else result


def news():
    items = sorted(read('news'), key=lambda x: x['month'], reverse=True)

    def listing(rows):
        lines = ['  <ul>']
        for item in rows:
            month = item['month']
            date = datetime.strptime(month, '%Y-%m').strftime('%b %Y')
            lines.append(f'    <li><time datetime="{month}">{date}</time><span>{item["html"]}</span></li>')
        return '\n'.join(lines + ['  </ul>'])

    lines = [listing(items[:5])]
    if len(items) > 5:
        lines.extend(['  <details class="archive">', '    <summary><span>Show all news</span><span>Show less</span></summary>'])
        for year, rows in groupby(items[5:], lambda item: item['month'][:4]):
            lines.extend([f'    <h3>{year}</h3>', listing(rows)])
        lines.append('  </details>')
    return '\n'.join(lines)


def sections(lang):
    return dict(papers=publications(lang), education=background(lang), experience=background(lang, True),
                awards=awards(lang), projects='\n'.join(project(p, lang) for p in projects if lang != 'web' or 'web' in p))


def generate(pdf):
    html = (SITE / 'index.html').read_text()
    for key, content in dict(sections('web'), news=news()).items():
        begin = f'  <!-- generate:{key} -->\n'
        end = f'  <!-- end:{key} -->'
        i = html.index(begin) + len(begin)
        html = html[:i] + content + '\n' + html[html.index(end, i):]
    records = {}
    for p in papers:
        record = p['bib'].copy()
        if p['links'].get('Paper', '').startswith('https://arxiv.org/') and 'doi' not in record:
            record['url'] = p['links']['Paper']
        records[p['key']] = record
    js = (SITE / 'citations.js').read_text()
    i = js.index('const records = ') + len('const records = ')
    js = js[:i] + json.dumps(records, indent=2, ensure_ascii=False).replace('\n', '\n  ') + js[js.index(';\n', i):]
    month = datetime.strptime(profile['updated'], '%Y-%m')
    with tempfile.TemporaryDirectory() as tmp:
        outputs = {}
        for lang, filename, target in [('en', 'resume.tex', 'Woojun-Lee-CV.pdf'), ('ko', 'resume-ko.tex', 'Woojun-Lee-CV-KO.pdf')]:
            rendered = (SRC / filename).read_text()
            stamp = f'{month.year % 100:02}년 {month.month}월' if lang == 'ko' else month.strftime('%b %Y')
            for key, text in dict(sections(lang), month=stamp).items():
                rendered = rendered.replace('@@' + key + '@@', text)
            path = Path(tmp) / filename
            path.write_text(rendered)
            outputs[path] = SITE.parent / filename
            if pdf:
                cmd = [os.environ.get('TECTONIC', 'tectonic')]
                if os.getenv('TEX_OFFLINE'):
                    cmd.append('--only-cached')
                subprocess.run(cmd + [filename], cwd=tmp, check=True)
                outputs[path.with_suffix('.pdf')] = SITE / target
        for source, destination in outputs.items():
            shutil.copyfile(source, destination)
        (SITE / 'index.html').write_text(html)
        (SITE / 'citations.js').write_text(js)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pdf', action='store_true', help='also compile PDFs via Tectonic')
    generate(parser.parse_args().pdf)
