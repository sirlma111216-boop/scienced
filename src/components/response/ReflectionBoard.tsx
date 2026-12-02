import type { ResponseDoc } from '@/lib/types'
import { latestOf, submitted } from '@/components/teach/names'

const PAPER_COLORS = ['#fff1ad', '#dcefdc', '#fce0e6', '#e5e1fa', '#dceef9']

/** 제출된 종강 소감만 표시한다. 학생 화면에는 본인의 문서만 전달한다. */
export function ReflectionBoard({ docs, fieldKey, nameOf, totalExpected, own = false }: {
  docs: ResponseDoc[]
  fieldKey: string
  nameOf: (uid: string) => string
  totalExpected?: number
  own?: boolean
}) {
  const notes = docs.flatMap(doc => {
    const version = latestOf(doc)
    const text = version?.payload[fieldKey]
    return submitted(doc) && typeof text === 'string' && text.trim()
      ? [{ uid: doc.uid, text, time: version?.createdAt ?? 0 }]
      : []
  }).sort((a, b) => a.time - b.time || a.uid.localeCompare(b.uid))

  return (
    <section className="reflection-board" aria-label={own ? '내 소감 포스트잇' : '우리의 소감 포스트잇'}>
      <div className="reflection-board-heading">
        <h3 className="text-card-title" style={{ margin: 0 }}>{own ? '내가 남긴 소감' : '한 학기, 우리가 남긴 이야기'}</h3>
        <span className="reflection-board-count" role="status" aria-live="polite">
          {totalExpected === undefined ? `소감 ${notes.length}개` : `응답 ${notes.length}/${totalExpected}`}
        </span>
      </div>
      <p className="text-body-sm" style={{ margin: '8px 0 24px', color: '#5b5146' }}>
        {own ? '제출하면 이곳에 내 소감이 붙습니다. 본인과 강사가 확인할 수 있습니다.' : '학생들이 제출한 소감이 이곳에 하나씩 붙습니다.'}
      </p>
      {notes.length === 0 ? (
        <p className="reflection-board-empty">{own ? '한 학기를 돌아보며 첫 이야기를 남겨 주세요.' : '아직 붙은 소감이 없습니다. 첫 이야기를 기다리고 있어요.'}</p>
      ) : (
        <div className="reflection-board-grid">
          {notes.map(note => {
            const color = [...note.uid].reduce((sum, c) => sum + c.charCodeAt(0), 0) % PAPER_COLORS.length
            return (
              <article key={note.uid} className="reflection-note" style={{ backgroundColor: PAPER_COLORS[color] }}>
                <span className="reflection-note-tape" aria-hidden="true" />
                <h4 className="text-body-sm" style={{ margin: '0 0 14px', fontWeight: 600 }}>{own ? '나의 소감' : nameOf(note.uid)}</h4>
                <p className="text-body reflection-note-text">{note.text}</p>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
