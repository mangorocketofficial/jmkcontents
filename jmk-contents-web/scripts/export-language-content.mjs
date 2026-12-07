// 어학시험 앱(JLPT·GEPT)의 문제 파일에서 사이트 데이터(data/cert/<slug>.json, data/exams/<slug>.json)를 만든다.
//
//   node scripts/export-language-content.mjs <원본 폴더>
//
// 원본 폴더 구조 (cert-apps 저장소의 출시 브랜치에서 꺼낸다. 플레이북 참고):
//   jlpt/n3-set01.json                      ← origin/jlpt-2.0:jlpt/app/assets/exam/n3-set01.json
//   gept/blueprint.json                     ← origin/gept-9.2:gept/content_src/blueprint.json
//   gept/<elementary|intermediate>/setNN/reading.json ← origin/gept-9.2:gept/content_src/...
//
// 올리는 것: 글로 풀 수 있는 문항(JLPT 문자·어휘, 문법, 독해 / GEPT 읽기)과 해설.
// 올리지 않는 것: 듣기(음성·그림이 있어야 풀 수 있다).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const srcDir = process.argv[2]
if (!srcDir || !existsSync(srcDir)) {
  console.error('사용법: node scripts/export-language-content.mjs <원본 폴더>')
  process.exit(1)
}

const outDir = path.join(process.cwd(), 'data', 'cert')
const examsDir = path.join(process.cwd(), 'data', 'exams')
mkdirSync(outDir, { recursive: true })
mkdirSync(examsDir, { recursive: true })
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))

function writeCert(data, app) {
  writeFileSync(path.join(outDir, `${data.slug}.json`), `${JSON.stringify(data, null, 1)}\n`)
  const total = data.units.reduce((sum, unit) => sum + unit.questions.length, 0)
  console.log(`${data.slug}: 단원 ${data.units.length}개, 문항 ${total}개`)

  // 종목 기록. 파일이 있으면 앱 정보만 덮어쓴다(export-cert-content.mjs와 같은 방식).
  const examFile = path.join(examsDir, `${data.slug}.json`)
  const stamp = '2026-12-07T00:00:00.000Z'
  const stored = existsSync(examFile)
    ? readJson(examFile)
    : {
        app: {
          bundle_id: data.slug,
          app_category: data.category,
          status: 'published',
          is_featured: false,
          rating: 0,
          review_count: 0,
          download_count: 0,
          categories: data.subjects.length > 1 ? data.subjects : [],
          marketing_url: `https://jmkcontents.com/exams/${data.slug}`,
          created_at: stamp,
        },
        concepts: [],
      }
  Object.assign(stored.app, {
    app_name: data.name,
    app_name_full: data.name,
    description: app.description,
    description_full: [
      app.description_full,
      '',
      'Terms of Use (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
      'Privacy Policy: https://jmkcontents.com/privacy',
    ].join('\n'),
    icon_url: app.icon,
    app_store_url: data.ios_url,
    updated_at: stamp,
  })
  writeFileSync(examFile, `${JSON.stringify(stored, null, 2)}\n`)
}

// ---------- JLPT N3 ----------
{
  const exam = readJson(path.join(srcDir, 'jlpt', 'n3-set01.json'))
  const SECTIONS = [
    { key: 'vocab', id: 'u1', name: '문자·어휘', subject: '언어지식(문자·어휘)' },
    { key: 'grammar', id: 'u2', name: '문법', subject: '언어지식(문법)·독해' },
    { key: 'reading', id: 'u3', name: '독해', subject: '언어지식(문법)·독해' },
  ]
  const TYPE_NAMES = {
    kanji_reading: '한자 읽기', orthography: '표기', context_vocab: '문맥 규정', paraphrase: '유의 표현', usage: '용법',
    grammar_form: '문법 형식 판단', sentence_order: '문장 만들기', text_grammar: '글의 문법',
    short: '내용 이해(단문)', mid: '내용 이해(중문)', long: '내용 이해(장문)', info_search: '정보 검색',
  }
  const units = SECTIONS.map((section) => {
    const groups = exam[section.key]
    const types = [...new Set(groups.map((group) => group.type))]
    const subunits = types.map((type, index) => ({ id: `${section.id}-${index + 1}`, name: TYPE_NAMES[type] || type }))
    const subunitOf = new Map(types.map((type, index) => [type, `${section.id}-${index + 1}`]))
    const questions = []
    for (const group of groups) {
      const passage = group.passage
        ? `${group.passage.title ? `【${group.passage.title}】\n` : ''}${group.passage.text}\n\n`
        : ''
      for (const item of group.items) {
        const numbers = Object.keys(item.options).sort()
        const explanation = item.explanation || {}
        questions.push({
          id: item.id,
          unit_id: subunitOf.get(group.type),
          difficulty: 0,
          stem: `${passage}${item.stem}`,
          choices: numbers.map((number) => item.options[number]),
          answer: numbers.indexOf(String(item.answer)) + 1,
          basis: [explanation.translation ? `해석: ${explanation.translation}` : '', explanation.answer_reason || '']
            .filter(Boolean)
            .join('\n\n'),
          wrong: Object.fromEntries(
            Object.entries(explanation.distractors || {}).map(([number, reason]) => [String(numbers.indexOf(number) + 1), reason])
          ),
          point: item.point || '',
        })
      }
    }
    return { id: section.id, name: section.name, subject: section.subject, weight: questions.length, subunits, questions }
  })
  const total = units.reduce((sum, unit) => sum + unit.questions.length, 0)
  writeCert(
    {
      slug: 'jlpt-n3',
      cert: 'jlpt',
      name: 'JLPT N3',
      category: '어학시험',
      exam_label: '',
      authority: { name: 'JLPT 일본어능력시험 (한국 시행: jlpt.or.kr)', url: 'https://www.jlpt.or.kr' },
      exam: { question_count: total, time_limit_min: 140, pass_count: 0 },
      question_count_text: `객관식. 이 페이지는 앱의 N3 모의고사 1회에서 글로 풀 수 있는 ${total}문항(문자·어휘, 문법, 독해)을 올렸습니다. 청해는 앱에서 음성으로 풉니다.`,
      time_text: '언어지식(문자·어휘) 30분, 언어지식(문법)·독해 70분, 청해 40분',
      pass_text: '180점 만점에 95점 이상, 그리고 언어지식(문자·어휘·문법)·독해·청해가 각각 60점 만점에 19점 이상',
      pass_rule: 'total',
      weights_are_question_counts: false,
      ios_url: 'https://apps.apple.com/kr/app/id6763704119',
      subjects: [...new Set(units.map((unit) => unit.subject))],
      outline: units.map(({ id, name, subject, weight }) => ({ id, name, subject, weight })),
      units,
    },
    {
      icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/d5/3e/82/d53e8236-1cf9-ea69-6a80-acd5e33a3392/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
      description: 'JLPT N3 모의고사 문자·어휘, 문법, 독해 문항과 한국어 해설을 정리했습니다.',
      description_full: 'JLPT N3를 모의고사 문항과 한국어 해설로 준비할 수 있습니다. 청해(음성) 문항과 실전 모의고사는 앱에서 쓸 수 있습니다.',
    }
  )
}

// ---------- GEPT 초급·중급 ----------
{
  const blueprint = readJson(path.join(srcDir, 'gept', 'blueprint.json'))
  const LEVELS = [
    { key: 'elementary', slug: 'gept-elementary', name: 'GEPT 초급 (全民英檢 初級)' },
    { key: 'intermediate', slug: 'gept-intermediate', name: 'GEPT 중급 (全民英檢 中級)' },
  ]
  const PART_NAMES = { 1: '어휘 (詞彙)', 2: '단락 빈칸 채우기 (段落填空)', 3: '독해 (閱讀理解)' }
  for (const level of LEVELS) {
    const levelDir = path.join(srcDir, 'gept', level.key)
    const sets = readdirSync(levelDir).filter((name) => /^set\d+$/.test(name)).sort()
    const byPart = new Map([1, 2, 3].map((part) => [part, []]))
    for (const set of sets) {
      const reading = readJson(path.join(levelDir, set, 'reading.json'))
      for (const group of reading.groups) {
        const passage = (group.passages || [])
          .map((entry) => `${entry.title ? `【${entry.title}】\n` : ''}${entry.text}`)
          .join('\n\n')
        for (const item of group.items) {
          const letters = Object.keys(item.options).sort()
          const explanation = item.explanation || {}
          const vocab = (explanation.key_vocab || []).map((word) => `${word.en} ${word.pos || ''} ${word.zh || ''}`.replace(/\s+/g, ' ').trim())
          byPart.get(group.part).push({
            id: item.id,
            unit_id: `u${group.part}`,
            difficulty: item.difficulty || 0,
            stem: [passage, item.question_text || ''].filter(Boolean).join('\n\n'),
            choices: letters.map((letter) => item.options[letter]),
            answer: letters.indexOf(item.answer) + 1,
            basis: explanation.answer_reason || '',
            wrong: Object.fromEntries(
              Object.entries(explanation.distractors || {}).map(([letter, reason]) => [String(letters.indexOf(letter) + 1), reason])
            ),
            point: vocab.join(' · '),
          })
        }
      }
    }
    const units = [1, 2, 3].map((part) => ({
      id: `u${part}`,
      name: PART_NAMES[part],
      subject: '읽기',
      weight: byPart.get(part).length,
      subunits: [],
      questions: byPart.get(part),
    }))
    const levelInfo = blueprint.levels[level.key]
    const count = (section) => levelInfo[section].parts.reduce((sum, part) => sum + part.count, 0)
    const total = units.reduce((sum, unit) => sum + unit.questions.length, 0)
    writeCert(
      {
        slug: level.slug,
        cert: 'gept',
        name: level.name,
        category: '어학시험',
        exam_label: '',
        authority: { name: '財團法人語言訓練測驗中心 (LTTC)', url: 'https://www.gept.org.tw' },
        exam: { question_count: count('listening') + count('reading'), time_limit_min: levelInfo.listening.minutes + levelInfo.reading.minutes, pass_count: 0 },
        question_count_text: `1차(듣기·읽기) 객관식, 듣기 ${count('listening')}문항 · 읽기 ${count('reading')}문항. 이 페이지는 앱 모의고사 ${sets.length}회의 읽기 ${total}문항을 올렸습니다(해설은 중국어 번체).`,
        time_text: `듣기 약 ${levelInfo.listening.minutes}분, 읽기 ${levelInfo.reading.minutes}분`,
        pass_text: `듣기·읽기 각 ${blueprint.scoring.scale_per_skill}점 만점, 합계 ${blueprint.scoring.pass_total}점 이상이면서 영역별 ${blueprint.scoring.pass_min_per_skill}점 이상`,
        pass_rule: 'total',
        weights_are_question_counts: false,
        ios_url: 'https://apps.apple.com/kr/app/id6761038938',
        subjects: ['읽기'],
        outline: units.map(({ id, name, subject, weight }) => ({ id, name, subject, weight })),
        units,
      },
      {
        icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/ff/4d/6c/ff4d6c58-dc17-5e1a-8ba8-182f464c30d8/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
        description: `${level.name} 읽기 모의고사 문항과 해설을 정리했습니다.`,
        description_full: `${level.name} 1차 시험을 모의고사로 준비할 수 있습니다. 듣기 문항과 실전 모의고사는 앱에서 쓸 수 있습니다.`,
      }
    )
  }
}
