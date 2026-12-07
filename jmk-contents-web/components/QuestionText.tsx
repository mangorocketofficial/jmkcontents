// 문제·해설 문장. ```언어 … ``` 로 감싼 부분(ADsP의 R 코드 등)은 코드 상자로, 나머지는 줄바꿈을 살린 글로 보여 준다.
const FENCE = /```[a-zA-Z0-9_+-]*\n([\s\S]*?)\n?```/g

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
  if (!parts.some((part) => part.code)) return <>{text}</>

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
          <span key={index}>{part.body.replace(/^\n+|\n+$/g, '')}</span>
        )
      )}
    </>
  )
}
