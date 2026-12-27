"""Publish A4 mock exams from data/cert. Run from the web directory.

Requires reportlab and fonttools. Pass a directory with the Google Fonts
NotoSansKR variable TrueType font and the two optional fallback fonts named below.
Example: python3 scripts/generate-mock-exams.py --fonts /path/to/fonts --edition 2026-12-11
"""
import argparse
from collections import defaultdict
from datetime import date
from fractions import Fraction
from hashlib import sha256
from html import escape
from pathlib import Path
import json
import re
from tempfile import TemporaryDirectory
from unicodedata import normalize

from fontTools.ttLib import TTFont as FontFile
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

SOURCE = Path('data/cert')
DESTINATION = Path('public/mock-exams')
MANIFEST = Path('data/mock-exams.json')
OUR_SITE = 'https://www.jmkcontents.com'
# Some site chapters group two official subjects. Split the existing chapters
# into the Q-Net subjects for the mock exam. Each subject has 20 questions.
SUBJECT_OVERRIDES = {
    'jeongbocheorigisa': {
        'time': 150,
        'groups': [
            ('소프트웨어 설계', ('u1', 'u2', 'u3', 'u4')),
            ('소프트웨어 개발', ('u6', 'u7', 'u8', 'u9')),
            ('데이터베이스 구축', ('u10', 'u11', 'u12', 'u13', 'u14')),
            ('프로그래밍 언어 활용', ('u15', 'u16', 'u17')),
            ('정보시스템 구축관리', ('u5', 'u18', 'u19', 'u20')),
        ],
    },
    'saneobanjeongisa': {
        'time': 180,
        'groups': [
            ('산업재해 예방 및 안전보건교육', ('u1', 'u2', 'u3', 'u4', 'u5')),
            ('인간공학 및 위험성 평가·관리', ('u7', 'u8', 'u9', 'u10', 'u11', 'u12')),
            ('기계·기구 및 설비 안전 관리', ('u13', 'u14', 'u15', 'u16', 'u17')),
            ('전기설비 안전 관리', ('u18', 'u19', 'u20', 'u21', 'u22')),
            ('화학설비 안전 관리', ('u23', 'u24', 'u25', 'u26')),
            ('건설공사 안전 관리', ('u27', 'u28', 'u30', 'u31', 'u32')),
        ],
    },
    'saneobanjeonsaneobgisa': {
        'time': 150,
        'groups': [
            ('산업재해 예방 및 안전보건교육', ('u1', 'u2', 'u3', 'u4', 'u5')),
            ('인간공학 및 위험성 평가·관리', ('u7', 'u8', 'u9', 'u10', 'u11', 'u12')),
            ('기계·기구 및 설비 안전 관리', ('u13', 'u14', 'u15', 'u16', 'u17')),
            ('전기 및 화학설비 안전 관리', ('u24', 'u25', 'u26', 'u27', 'u28', 'u29', 'u30', 'u31')),
            ('건설공사 안전 관리', ('u18', 'u19', 'u21', 'u22', 'u23')),
        ],
    },
}
BLOCKED = {
    'sobangsiseolgwanrisa': '소방 관계 법령 과목의 공개 문항이 없어 전 과목 모의고사를 준비 중입니다.',
    'geonchuggisa': '건축관계법규 문항이 공개되면 전 과목 모의고사를 제공할 예정입니다.',
    'sahoebogjisa1geup': '사회복지법제론의 공개 문항이 시험 분량에 미치지 않아 전 과목 모의고사 준비 중입니다.',
    'sobangseolbigisa-jeongi': '소방관계법규 문항이 공개되면 전 과목 모의고사를 제공할 예정입니다.',
    'sobangseolbisaneobgisa-jeongi': '소방관계법규 문항이 공개되면 전 과목 모의고사를 제공할 예정입니다.',
}
# No PDF yet: Japanese shinjitai kanji (訳, 価, 払 ...) are missing from NotoSansKR.
# Remove these once a Japanese TrueType font (e.g. NotoSansJP) is added to the font folder.
NO_PDF = {'nissho-boki-3kyu', 'nissho-boki-2kyu', 'nissho-boki-1kyu', 'kikenbutsu-otsu4',
          'sonpo-daigaku-houritsu', 'sonpo-daigaku-zeimu', 'sonpo-daigaku-consulting', 'drone-2tou', 'drone-1tou',
          'shoubou-setsubishi-4-kou', 'shoubou-setsubishi-4-otsu',
          'sekai-isan-kentei-4kyu', 'sekai-isan-kentei-3kyu', 'sekai-isan-kentei-2kyu', 'sekai-isan-kentei-jun1kyu', 'sekai-isan-kentei-1kyu',
          'nikkei-test'}

INK = colors.HexColor('#15232d')
ACCENT = colors.HexColor('#17644e')
MUTED = colors.HexColor('#465862')
RULE = colors.HexColor('#c8d2d7')
PALE = colors.HexColor('#eef5f2')
FONT_NAMES = ('NotoKR', 'NotoMath', 'NotoSymbols')
FONT_COVERAGE = {}
SECTION = '정답과 해설'


def configure_fonts(folder, scratch):
    variable = FontFile(folder / 'NotoSansKR.ttf')
    if 'fvar' in variable:
        variable = instantiateVariableFont(variable, {'wght': 400}, inplace=True)
    regular = Path(scratch) / 'noto-kr-regular.ttf'
    variable.save(regular)
    paths = [regular, folder / 'NotoSansMath.ttf', folder / 'NotoSansSymbols2.ttf']
    for name, path in zip(FONT_NAMES, paths):
        if path.is_file():
            FONT_COVERAGE[name] = set(FontFile(path).getBestCmap())
            pdfmetrics.registerFont(TTFont(name, str(path)))


def cleaned(text):
    return normalize('NFC', text).translate(str.maketrans({
        '\u200b': None, '\ufeff': None, '\u2011': '-', '\u2013': '-', '\u2014': '-', '\u202f': ' ',
    })).replace('\r\n', '\n').replace('\r', '\n').expandtabs(4)


def supporting_font(character):
    for name, coverage in FONT_COVERAGE.items():
        if ord(character) in coverage:
            return name
    return None


def supports_text(text):
    return all(c in '\n ' or supporting_font(c) for c in cleaned(text))


def markup(text):
    # Keep the website's underline and code-line layout, preserving literal HTML
    # or comparison operators in question snippets.
    text = re.sub(r'(?m)^```[a-zA-Z0-9_+-]*[ \t]*(?:\n|$)', '', cleaned(text))
    tokens = re.split(r'(<\/?u>|\n| {2,})', text)
    output = []
    for token in tokens:
        if token in ('<u>', '</u>'):
            output.append(token)
        elif token == '\n':
            output.append('<br/>')
        elif token.startswith('  ') and token.strip() == '':
            output.append('&#160;' * len(token))
        else:
            for c in token:
                font = supporting_font(c)
                if font is None:
                    raise ValueError(f'Font missing U+{ord(c):04X}: {c}')
                output.append(escape(c) if font == 'NotoKR' else f'<font name="{font}">{escape(c)}</font>')
    return ''.join(output)


def stem_key(question):
    return re.sub(r'\s+', '', cleaned(question['stem'])).casefold()


def candidate(question, choice_count):
    fields = [question['stem'], *question['choices'], question['basis'], question['point'], *question['wrong'].values()]
    return (len(question['choices']) == choice_count and 1 <= question['answer'] <= choice_count
            and question['basis'].strip() and all(supports_text(field) for field in fields))


def allocate(total, weights, capacity):
    if sum(capacity) < total:
        raise ValueError(f'{total}문항 필요, 기존 적격 문항 {sum(capacity)}개')
    weights = [Fraction(str(weight)) for weight in weights]
    if sum(weights) == 0:
        raise ValueError('출제 비중 자료가 없습니다.')
    ideal = [total * weight / sum(weights) for weight in weights]
    counts = [min(int(quota), limit) for quota, limit in zip(ideal, capacity)]
    # Keep subject totals fixed. Redistribute unavailable questions within their subject.
    for _ in range(total - sum(counts)):
        index = max((i for i, size in enumerate(counts) if size < capacity[i]),
                    key=lambda i: (ideal[i] - counts[i], -i))
        counts[index] += 1
    return counts


def blueprint(cert):
    units = {unit['id']: unit for unit in cert['units']}
    slug = cert['slug']
    if slug in SUBJECT_OVERRIDES:
        spec = SUBJECT_OVERRIDES[slug]
        official_ids = [unit_id for _, ids in spec['groups'] for unit_id in ids]
        if len(set(official_ids)) != len(official_ids) or set(official_ids) != set(units):
            raise ValueError('공식 과목에 배정된 단원과 웹 단원이 일치하지 않습니다.')
        groups = [(subject, 20, [units[unit_id] for unit_id in ids]) for subject, ids in spec['groups']]
        return groups, spec['time']

    by_subject = defaultdict(list)
    for unit in units.values():
        by_subject[unit['subject']].append(unit)
    total = cert['exam']['question_count']
    weights = [sum(unit['weight'] for unit in group) for group in by_subject.values()]
    mock = cert.get('mock_exam')
    if mock:
        if set(mock['counts']) != set(by_subject):
            raise ValueError('모의고사 과목과 공개된 문항의 과목이 일치하지 않습니다.')
        by_subject = {subject: by_subject[subject] for subject in mock['counts']}
        quotas = list(mock['counts'].values())
    elif len(by_subject) == 1:
        quotas = [total]
    elif total == sum(weights):
        quotas = [int(weight) for weight in weights]
    elif slug == 'jeongigisa':
        quotas = [20] * 5
    elif slug == 'barista2geup':
        quotas = allocate(total, weights, [total] * len(weights))
    else:
        raise ValueError('공식 과목별 문항 수를 확인해야 합니다.')
    if sum(quotas) != total:
        raise ValueError('시험 전체 문항 수가 과목별 합계와 일치하지 않습니다.')
    return [(subject, quota, group) for (subject, group), quota in zip(by_subject.items(), quotas)], cert['exam']['time_limit_min']


def choose_questions(cert, groups):
    slug = cert['slug']
    mock = cert.get('mock_exam', {})
    choice_count = mock.get('choiceCount', 5 if slug == 'sahoebogjisa1geup' else 4)
    seen = set()
    selection = []
    for subject, quota, units in groups:
        pools = []
        for unit in units:
            unique = []
            for question in unit['questions']:
                if not candidate(question, choice_count):
                    continue
                key = stem_key(question)
                if key not in seen:
                    seen.add(key)
                    unique.append(question)
            pools.append(unique)
        weights = [unit['weight'] for unit in units]
        capacity = [len(pool) for pool in pools]
        if mock and not any(weights):
            weights = capacity
        quantities = allocate(quota, weights, capacity)
        selected = []
        for unit, pool, count in zip(units, pools, quantities):
            ranked = sorted(pool, key=lambda question: sha256(f'{slug}/form-1/{question["id"]}'.encode()).digest())
            topic_counts = mock.get('topicCounts', {}).get(subject, {})
            if topic_counts:
                if len(units) != 1 or sum(topic_counts.values()) > count:
                    raise ValueError(f'{subject}: 세부 주제 배정이 과목 구성과 일치하지 않습니다.')
                topic_choices = []
                for prefix, quantity in topic_counts.items():
                    matches = [q for q in ranked if q['id'].startswith(prefix)]
                    if len(matches) < quantity:
                        raise ValueError(f'{subject}: {prefix} 적격 문항 {quantity}개가 필요합니다.')
                    topic_choices.extend(matches[:quantity])
                rest = [q for q in ranked if not q['id'].startswith(tuple(topic_counts))]
                remaining = count - len(topic_choices)
                if len(rest) < remaining:
                    raise ValueError(f'{subject}: 나머지 주제에서 적격 문항 {remaining}개가 필요합니다.')
                ranked = topic_choices + rest
            selected.extend((unit['id'], question) for question in ranked[:count])
        selected.sort(key=lambda pair: sha256(f'{slug}/order-1/{pair[1]["id"]}'.encode()).digest())
        selection.append((subject, selected))
    return selection


STYLE = {
    'title': ParagraphStyle('Title', fontName='NotoKR', fontSize=23, leading=33, textColor=INK, spaceAfter=6, wordWrap='CJK'),
    'heading': ParagraphStyle('Heading', fontName='NotoKR', fontSize=13, leading=20, textColor=ACCENT, spaceBefore=13, spaceAfter=3, wordWrap='CJK', keepWithNext=True),
    'question': ParagraphStyle('Question', fontName='NotoKR', fontSize=10.3, leading=15, textColor=INK, wordWrap='CJK', spaceAfter=4),
    'choice': ParagraphStyle('Choice', fontName='NotoKR', fontSize=10, leading=14, textColor=INK, wordWrap='CJK', leftIndent=22, firstLineIndent=-15),
    'explain': ParagraphStyle('Explain', fontName='NotoKR', fontSize=9.7, leading=14, textColor=INK, wordWrap='CJK', spaceAfter=3),
    'small': ParagraphStyle('Small', fontName='NotoKR', fontSize=9, leading=13, textColor=MUTED, wordWrap='CJK', spaceAfter=5),
}


def paragraph(text, style):
    return Paragraph(markup(text), STYLE[style])


def summary_table(groups):
    rows = [[paragraph('시험 과목', 'small'), paragraph('문항 수', 'small')]]
    for subject, quota, _ in groups:
        rows.append([paragraph(subject, 'small'), paragraph(str(quota), 'small')])
    table = Table(rows, colWidths=[365, 70])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), PALE),
        ('LINEBELOW', (0, 0), (-1, 0), 0.5, RULE),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
    ]))
    return table


def render(cert, groups, time_limit, selection, edition, target):
    slug = cert['slug']
    title = cert['name']
    number_total = sum(len(rows) for _, rows in selection)
    mock = cert.get('mock_exam', {})
    time_label = '권장 시간' if mock.get('practiceTime') else '시험 시간'
    sections = [
        paragraph('JMK Contents 문제은행 | 모의고사 제1회', 'small'),
        paragraph(title, 'title'),
        paragraph(f'필기 {number_total}문항 · {time_label} {time_limit}분 · 제작일 {edition}', 'small'),
        paragraph(mock.get('scope', '공부방 예상문제를 시험 과목 배분에 맞춰 편집한 연습 시험지입니다.'), 'small'),
        summary_table(groups),
    ]
    session_starts = {}
    sessions = mock.get('sessions', [])
    if sessions:
        if [subject for session in sessions for subject in session['subjects']] != [subject for subject, _ in selection]:
            raise ValueError('교시별 과목 순서가 모의고사 과목 순서와 일치하지 않습니다.')
        if sum(session['minutes'] for session in sessions) != time_limit:
            raise ValueError('교시별 시험 시간의 합이 전체 시험 시간과 일치하지 않습니다.')
        session_starts = {session['subjects'][0]: session for session in sessions}
    numbered = []
    for subject, questions in selection:
        if subject in session_starts:
            session = session_starts[subject]
            if numbered:
                sections.append(PageBreak())
            sections.append(paragraph(f'{session["heading"]} · {session["minutes"]}분', 'heading'))
        sections.append(paragraph(subject, 'heading'))
        for unit_id, question in questions:
            number = len(numbered) + 1
            numbered.append((unit_id, question))
            items = [paragraph(f'{number}. {question["stem"]}', 'question')]
            items.extend(paragraph(f'{index}) {choice}', 'choice')
                         for index, choice in enumerate(question['choices'], 1))
            sections.append(KeepTogether([*items, Spacer(1, 8)]))

    sections.extend([PageBreak(), paragraph(SECTION, 'title'), paragraph('정답표', 'heading')])
    key = []
    for offset in range(0, len(numbered), 10):
        chunk = numbered[offset:offset + 10]
        key.extend([[str(number) for number in range(offset + 1, offset + 1 + len(chunk))] + [''] * (10 - len(chunk)),
                    [f'{q["answer"]}번' for _, q in chunk] + [''] * (10 - len(chunk))])
    table = Table(key, colWidths=[46] * 10)
    table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (-1, -1), 'NotoKR'), ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'), ('TEXTCOLOR', (0, 0), (-1, -1), INK),
        ('ROWBACKGROUNDS', (0, 0), (-1, -1), [PALE, colors.white]),
        ('GRID', (0, 0), (-1, -1), 0.35, RULE),
    ]))
    if len(key) > 30:
        table.setStyle(TableStyle([('TOPPADDING', (0, 0), (-1, -1), 1.5),
                                   ('BOTTOMPADDING', (0, 0), (-1, -1), 1.5)]))
    sections.extend([table, paragraph('문항별 해설', 'heading')])
    for number, (unit_id, q) in enumerate(numbered, 1):
        url = f'{OUR_SITE}/exams/{slug}/questions/{unit_id}#{q["id"]}'
        link = f'<link href="{escape(url, quote=True)}" color="#17644e">웹에서 문항 보기</link>'
        explanation = [Paragraph(markup(f'{number}. 정답 {q["answer"]}번') + ' · ' + link, STYLE['question']),
                       paragraph(q['basis'], 'explain')]
        if q['wrong']:
            explanation.append(paragraph('오답 해설', 'small'))
            explanation.extend(paragraph(f'{choice}) {reason}', 'explain') for choice, reason in q['wrong'].items())
        if q['point']:
            explanation.append(paragraph(f'암기 포인트 · {q["point"]}', 'explain'))
        sections.append(KeepTogether([*explanation, Spacer(1, 8)]))

    def footer(canvas, doc):
        width, _ = A4
        canvas.setStrokeColor(RULE)
        canvas.line(42, 40, width - 42, 40)
        canvas.setFillColor(MUTED)
        canvas.setFont('NotoKR', 8)
        canvas.drawString(42, 26, f'JMK Contents  |  {title}')
        canvas.drawRightString(width - 42, 26, str(doc.page))

    doc = SimpleDocTemplate(str(target), pagesize=A4, leftMargin=42, rightMargin=42,
                            topMargin=41, bottomMargin=52, title=f'{title} 필기 모의고사 제1회',
                            author='JMK Contents', pageCompression=1, invariant=1)
    doc.build(sections, onFirstPage=footer, onLaterPages=footer)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--fonts', type=Path, required=True)
    parser.add_argument('--edition', type=date.fromisoformat, required=True)
    parser.add_argument('--only', nargs='+', metavar='SLUG')
    args = parser.parse_args()
    sources = {path.stem: path for path in sorted(SOURCE.glob('*.json'))}
    if args.only and (not MANIFEST.exists() or not set(args.only) <= sources.keys()):
        parser.error('--only requires an existing manifest and valid exam slugs')
    with TemporaryDirectory() as scratch:
        configure_fonts(args.fonts, scratch)
        staged = {}
        manifest = json.loads(MANIFEST.read_text()) if args.only else {slug: {'notice': notice} for slug, notice in BLOCKED.items()}
        for name in args.only or sources:
            cert = json.loads(sources[name].read_text())
            slug = cert['slug']
            if slug == 'ganhojomusa':
                cert['mock_exam'] = {
                    'counts': {'기초간호학 개요': 35, '보건간호학 개요': 15, '공중보건학개론': 20, '실기': 35},
                    'choiceCount': 5, 'scope': '기초간호학 개요 35 · 보건간호학 개요 15 · 공중보건학개론 20 · 실기 35',
                }
            if slug in BLOCKED or slug in NO_PDF or cert['category'] == '어학시험':
                continue
            groups, time_limit = blueprint(cert)
            try:
                selected = choose_questions(cert, groups)
            except ValueError as error:
                raise ValueError(f'{slug}: {error}') from error
            questions = [q for _, rows in selected for _, q in rows]
            assert len(questions) == sum(quota for _, quota, _ in groups)
            assert len({q['id'] for q in questions}) == len(questions)
            target = Path(scratch) / (slug + '.pdf')
            render(cert, groups, time_limit, selected, args.edition, target)
            staged[slug] = target
            manifest[slug] = {
                'questions': len(questions), 'minutes': time_limit,
                'edition': str(args.edition), 'bytes': target.stat().st_size,
                'sha256': sha256(target.read_bytes()).hexdigest(),
            }
            if cert.get('mock_exam', {}).get('scope'):
                manifest[slug]['scope'] = cert['mock_exam']['scope']
            print(slug, len(questions), target.stat().st_size, flush=True)
        DESTINATION.mkdir(parents=True, exist_ok=True)
        for slug, target in staged.items():
            (DESTINATION / target.name).write_bytes(target.read_bytes())
        MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2, sort_keys=True) + '\n')


if __name__ == '__main__':
    main()
