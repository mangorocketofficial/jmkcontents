import Link from '@/components/SiteLink'

export function Header() {
  return (
    <header className="border-b-2 border-emerald-700">
      <div className="mx-auto flex w-full max-w-[1120px] items-end justify-between px-4 py-3">
        <Link href="/" className="flex shrink-0 items-baseline gap-2">
          <span className="text-xl font-bold">JMK Contents</span>
          <span className="hidden text-xs text-muted-foreground sm:inline">시험 학습센터</span>
        </Link>
        <nav className="flex flex-wrap justify-end gap-x-3 gap-y-1 text-sm">
          <Link href="/guides" className="hover:underline">가이드</Link>
          <Link href="/exams" className="hover:underline">종목 목록</Link>
          <Link href="/concepts" className="hover:underline">핵심개념</Link>
          <Link href="/#analysis" className="hover:underline">오답 분석</Link>
          <Link href="/training" className="hover:underline">학원 찾기</Link>
          <Link href="/support" className="hover:underline">지원</Link>
        </nav>
      </div>
    </header>
  )
}
