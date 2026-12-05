import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui'
import { CLASSROOM_MUSIC } from '@/content/music'
import './MusicToggle.css'

const timeLabel = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** 강사 전용 플레이리스트. play()는 사용자가 재생 버튼을 눌렀을 때만 호출한다. */
export function MusicToggle() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const playRequest = useRef(0)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(CLASSROOM_MUSIC[0])
  const [playing, setPlaying] = useState(false)
  const [busy, setBusy] = useState(false)
  const [volume, setVolume] = useState(25)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    const audio = audioRef.current
    if (audio) audio.volume = 0.25
    return () => { playRequest.current++; audio?.pause() }
  }, [])

  useEffect(() => {
    if (open) dialogRef.current?.showModal()
    else if (dialogRef.current?.open) dialogRef.current.close()
  }, [open])

  function close() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  function pause() {
    playRequest.current++
    audioRef.current?.pause()
    setBusy(false)
    setPlaying(false)
  }

  function select(track: typeof selected) {
    if (track.id === selected.id) return
    pause()
    setSelected(track)
    setPosition(0)
    setDuration(0)
    setError('')
  }

  async function play() {
    const audio = audioRef.current
    if (!audio) return
    const request = ++playRequest.current
    setBusy(true)
    setError('')
    try {
      if (audio.error) audio.load()
      await audio.play()
    } catch {
      if (request === playRequest.current) setError('음악을 재생하지 못했습니다. 연결을 확인한 뒤 다시 재생해 주세요.')
    } finally {
      if (request === playRequest.current) setBusy(false)
    }
  }

  function stop() {
    pause()
    if (audioRef.current) audioRef.current.currentTime = 0
    setPosition(0)
  }

  return (
    <>
      <button ref={triggerRef} type="button" className="btn-secondary" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        ♫ 음악 플레이리스트{playing ? ' · 재생 중' : ''}
      </button>
      {playing || busy ? <Button variant="secondary" onClick={pause}>음악 일시정지</Button> : null}
      <audio
        ref={audioRef} src={selected.src} preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setBusy(false) }}
        onTimeUpdate={e => setPosition(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onError={() => { setPlaying(false); setBusy(false); setError('음악 파일을 불러오지 못했습니다. 연결을 확인한 뒤 다시 재생해 주세요.') }}
      />
      {createPortal(
        <dialog ref={dialogRef} className="music-dialog" aria-labelledby="music-title" onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }}>
          <div className="music-panel">
            <div className="flex items-center gap-md">
              <h2 id="music-title" className="text-card-title" style={{ flex: 1, margin: 0 }}>수업 음악 플레이리스트</h2>
              <Button variant="secondary" onClick={close}>닫기</Button>
            </div>
            <p className="text-body-sm" style={{ margin: '12px 0 20px' }}>곡을 고른 뒤 재생을 누르세요. 다음 곡은 자동으로 재생되지 않습니다.</p>
            <div className="music-player">
              <p className="caption" style={{ margin: 0 }}>{playing ? '재생 중' : '선택한 곡'}</p>
              <p className="text-card-title" style={{ margin: '6px 0 16px' }}>{selected.title}</p>
              <div className="flex flex-wrap items-center gap-xs">
                <Button disabled={busy} onClick={() => playing ? pause() : void play()}>{busy ? '불러오는 중…' : playing ? '일시정지' : '재생'}</Button>
                <Button variant="secondary" onClick={stop}>정지</Button>
                <span className="caption">{timeLabel(position)} / {duration ? timeLabel(duration) : '4:00'}</span>
              </div>
              <label className="music-slider">재생 위치
                <input type="range" aria-label="재생 위치" min={0} max={duration || 240} step={1} value={Math.min(position, duration || 240)} disabled={!duration} onChange={e => { const value = Number(e.target.value); if (audioRef.current) audioRef.current.currentTime = value; setPosition(value) }} />
              </label>
              <label className="music-slider">음량 {volume}%
                <input type="range" aria-label="음량" min={0} max={100} value={volume} onChange={e => { const value = Number(e.target.value); setVolume(value); if (audioRef.current) audioRef.current.volume = value / 100 }} />
              </label>
              {error ? <p role="alert" className="text-body-sm">{error}</p> : null}
              <p className="caption" style={{ margin: '12px 0 0' }}>창을 닫아도 재생은 계속됩니다. 상단의 일시정지 버튼으로 멈출 수 있습니다.</p>
            </div>
            <ol className="music-track-list" aria-label="수업 음악 10곡">
              {CLASSROOM_MUSIC.map((track, index) => (
                <li key={track.id}>
                  <button type="button" className="music-track" aria-pressed={selected.id === track.id} onClick={() => select(track)}>
                    <span className="music-track-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    <span><strong>{track.title}</strong><small>{track.mood} · 4:00{selected.id === track.id ? ' · 선택됨' : ''}</small></span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </dialog>, document.body,
      )}
    </>
  )
}
