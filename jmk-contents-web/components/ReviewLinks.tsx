'use client'

import { useEffect, useState } from 'react'

export function ReviewLinks() {
  const [marked, setMarked] = useState<{ id: string; number: string }[]>([])

  useEffect(() => {
    const list = document.getElementById('practice-list')
    if (!list) return
    function refresh() {
      const checked = list!.querySelectorAll<HTMLInputElement>('input[data-review]:checked')
      setMarked(Array.from(checked, box => ({ id: box.value, number: box.dataset.review! })))
    }
    refresh()
    list.addEventListener('change', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      list.removeEventListener('change', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])

  return (
    <div className="mt-2">
      <p aria-live="polite" className="font-semibold">다시 풀 문제 {marked.length}개</p>
      <div className="flex flex-wrap gap-2">
        {marked.map(({ id, number }) => (
          <a key={id} className="mt-2 rounded border px-3 py-2 underline" href={'#' + id}>{number}번</a>
        ))}
      </div>
    </div>
  )
}
