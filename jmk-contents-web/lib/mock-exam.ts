import manifest from '@/data/mock-exams.json'

type MockExam =
  | { questions: number; minutes: number; edition: string; bytes: number; sha256: string; scope?: string }
  | { notice: string }

export function getMockExam(slug: string): MockExam | undefined {
  if (!Object.hasOwn(manifest, slug)) return undefined
  return manifest[slug as keyof typeof manifest]
}
