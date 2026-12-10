export const metadata = { title: '문의하기 - JMK Contents', alternates: { canonical: '/contact' } }

export default function ContactPage() {
  return (
    <div className="max-w-3xl text-[15px]">
      <h1 className="mb-4 border-b border-foreground pb-2 text-lg font-bold">문의하기</h1>
      <p>앱 이용과 학습 콘텐츠에 관한 문의를 이메일로 보내 주세요.</p>
      <a href="mailto:bombezzang100@gmail.com" className="my-4 inline-block underline">bombezzang100@gmail.com</a>
      <p className="text-sm text-muted-foreground">운영 시간은 평일 오전 9시부터 오후 6시(한국 시간)입니다.</p>
    </div>
  )
}
