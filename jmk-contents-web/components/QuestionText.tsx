import type { ReactNode } from 'react'

// 문제·해설 문장.
// - ```언어 … ``` 로 감싼 부분(ADsP의 R 코드 등)은 코드 상자로 보여 준다.
// - <u>…</u> 는 밑줄, {漢字|かな} 는 후리가나(JLPT)로 보여 준다.
// 나머지는 글 그대로(줄바꿈은 부모의 whitespace-pre-wrap이 살린다).
const FENCE = /```[a-zA-Z0-9_+-]*\n([\s\S]*?)\n?```/g
const INLINE = /<u>([\s\S]*?)<\/u>|\{([^{}|]+)\|([^{}]+)\}/g

function inline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  let index = 0
  for (const match of text.matchAll(INLINE)) {
    const start = match.index ?? 0
    if (start > last) nodes.push(text.slice(last, start))
    const key = `${keyPrefix}-${index++}`
    if (match[1] !== undefined) {
      nodes.push(
        <u key={key} className="underline-offset-4">
          {inline(match[1], key)}
        </u>
      )
    } else {
      nodes.push(
        <ruby key={key}>
          {match[2]}
          <rt className="text-[0.6em]">{match[3]}</rt>
        </ruby>
      )
    }
    last = start + match[0].length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

export function QuestionText({ text }: { text: string }) {
  const parts: { code: boolean; body: string }[] = []
  let last = 0
  for (const match of text.matchAll(FENCE)) {
    const start = match.index ?? 0
    if (start > last) parts.push({ code: false, body: text.slice(last, start) })
    parts.push({ code: true, body: match[1] })
    last = start + match[0].length
  }
  if (last < text.length) parts.push({ code: false, body: text.slice(last) })
  const hasCode = parts.some((part) => part.code)

  return (
    <>
      {parts.map((part, index) =>
        part.code ? (
          <pre
            key={index}
            className="my-2 overflow-x-auto rounded border bg-muted/60 px-3 py-2 font-mono text-[13px] font-normal leading-snug whitespace-pre"
          >
            <code>{part.body}</code>
          </pre>
        ) : (
          <span key={index}>{inline(hasCode ? part.body.replace(/^\n+|\n+$/g, '') : part.body, `t${index}`)}</span>
        )
      )}
    </>
  )
}
