import { InputError, textField } from './http.mjs'
const text = 'text', long = 'textarea', list = 'list', flag = 'checkbox', url = 'url'
export const sections = {
  contacts: { collection: 'contact_submissions', label: '문의함', title: 'subject', fields: { status: ['처리 상태', ['pending','in_progress','resolved']] } },
  apps: { collection: 'apps', label: '앱', title: 'app_name', fields: {
    app_name: ['앱 이름', text, true], app_name_full: ['전체 이름', text], description: ['설명', long], description_full: ['상세 설명', long],
    app_category: ['종목 분류', ['','기능사','산업기사','기사','컴퓨터자격증','기타전문자격증','공무원 시험']], categories: ['과목 (쉼표로 구분)', list],
    status: ['공개 상태', ['draft','published','archived']], is_featured: ['추천 앱', flag],
    app_store_url: ['App Store 주소', url], google_play_url: ['Google Play 주소', url], toss_miniapp_url: ['토스 주소', url], icon_url: ['아이콘 주소', url],
  } },
  concepts: { collection: 'concepts', label: '개념', title: 'title', fields: {
    title: ['제목', text, true], app_id: ['앱 ID', text, true], category: ['과목', text], content: ['본문', long, true],
    importance: ['중요도', 'number', true, 1, 5], keywords: ['키워드', text], study_note: ['학습 노트', long],
  } },
  lectures: { collection: 'lectures', label: '강의', title: 'title', fields: {
    title: ['제목', text, true], app_id: ['앱 ID', text, true], category: ['과목', text], description: ['설명', long],
    audio_url: ['오디오 주소', url], youtube_video_id: ['YouTube 영상 ID', text], duration_seconds: ['재생 시간 (초)', 'number', false, 0, 86400], transcript: ['대본', long],
  } },
  'affiliate-ads': { collection: 'affiliate_ads', label: '제휴 광고', title: 'title', fields: {
    title: ['제목', text, true], type: ['유형', ['banner','interstitial']], imageUrl: ['이미지 주소', url, true], linkUrl: ['연결 주소', url, true],
    appIds: ['대상 앱 ID (쉼표로 구분)', list, true], isActive: ['광고 활성화', flag], priority: ['우선순위', 'number', true, 1, 100],
    experimentGroup: ['실험 그룹', text], startDate: ['시작 시각 (ISO 8601)', 'dateText'], endDate: ['종료 시각 (ISO 8601)', 'dateText'],
  } },
}
export function readFields(fields, form) {
  const data = {}
  for (const [field, [,type,required,min,max]] of Object.entries(fields)) {
    const raw = textField(form.get(field) ?? '', required ? 1 : 0, type === long ? 60000 : 2000)
    if (Array.isArray(type) && !type.includes(raw)) throw new InputError()
    if (type === url && raw && !/^https?:\/\//i.test(raw)) throw new InputError()
    if (field === 'app_id' && !/^[a-zA-Z0-9_.-]{1,180}$/.test(raw)) throw new InputError()
    if (type === 'number') {
      const n = Number(raw)
      if (!Number.isSafeInteger(n) || n < min || n > max) throw new InputError()
      data[field] = n
    } else if (type === list) data[field] = raw.split(',').map(s => s.trim()).filter(Boolean)
    else if (type === flag) data[field] = raw === 'on'
    else if (type === 'dateText') {
      if (raw && !Number.isFinite(Date.parse(raw))) throw new InputError()
      data[field] = raw ? new Date(raw).toISOString() : null
    } else data[field] = raw
  }
  return data
}
