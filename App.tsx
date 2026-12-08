import { useMemo, useState } from 'react'
import { Volume2, Heart, RotateCcw, Settings2, Check, ChevronRight, Languages } from 'lucide-react'

type Lang = 'ru' | 'kk'
type Card = { id: string; emoji: string; ru: string; kk: string }

const emotions: Card[] = [
  { id: 'happy', emoji: '😊', ru: 'Я радуюсь', kk: 'Қуаныштымын' },
  { id: 'calm', emoji: '😌', ru: 'Мне спокойно', kk: 'Маған тыныш' },
  { id: 'worried', emoji: '😟', ru: 'Мне тревожно', kk: 'Мазасызданып тұрмын' },
  { id: 'tired', emoji: '😴', ru: 'Я устал(а)', kk: 'Шаршадым' },
  { id: 'sad', emoji: '😢', ru: 'Мне грустно', kk: 'Көңіл-күйім жоқ' },
  { id: 'uncomfortable', emoji: '😕', ru: 'Мне некомфортно', kk: 'Маған ыңғайсыз' },
]
const needs: Card[] = [
  { id: 'help', emoji: '🤝', ru: 'Помоги мне', kk: 'Маған көмектесші' },
  { id: 'break', emoji: '🌿', ru: 'Хочу перерыв', kk: 'Үзіліс жасағым келеді' },
  { id: 'quiet', emoji: '🔇', ru: 'Мне нужна тишина', kk: 'Маған тыныштық керек' },
  { id: 'water', emoji: '💧', ru: 'Хочу воды', kk: 'Су ішкім келеді' },
  { id: 'explain', emoji: '💬', ru: 'Объясни ещё раз', kk: 'Қайталап түсіндірші' },
  { id: 'company', emoji: '🫶', ru: 'Побудь со мной', kk: 'Қасымда болшы' },
]
const copy = {
  ru: {
    eyebrow: 'ТВОЙ ГОЛОС ИМЕЕТ ЗНАЧЕНИЕ',
    title: 'Как ты себя чувствуешь?',
    subtitle: 'Выбери карточку. Здесь нет неправильных ответов.',
    emotion: 'Моё чувство',
    need: 'Что мне нужно?',
    needHint: 'Можно выбрать то, что поможет тебе сейчас.',
    preview: 'Моё сообщение',
    previewHint: 'Ты можешь изменить выбор в любой момент.',
    empty: 'Сначала выбери чувство или потребность.',
    speak: 'Озвучить сообщение',
    reset: 'Начать заново',
    saved: 'Избранное',
    selected: 'Выбрано',
    childMode: 'Детский режим',
    parent: 'Для взрослых',
    parentText: 'Взрослый может помочь настроить карточки и слова под привычный способ общения ребёнка.',
    noSpeech: 'В этом браузере озвучивание не поддерживается.',
    language: 'Язык',
    note: 'АЙҚЫН не определяет эмоции за тебя. Ты сам выбираешь, что хочешь сообщить.',
    parentTip: 'Подсказка для взрослого',
  },
  kk: {
    eyebrow: 'СЕНІҢ ДАУЫСЫҢ МАҢЫЗДЫ',
    title: 'Өзіңді қалай сезініп тұрсың?',
    subtitle: 'Карточканы таңда. Мұнда қате жауап жоқ.',
    emotion: 'Менің сезімім',
    need: 'Маған не керек?',
    needHint: 'Қазір саған көмектесетін нәрсені таңда.',
    preview: 'Менің хабарламам',
    previewHint: 'Таңдауыңды кез келген уақытта өзгерте аласың.',
    empty: 'Алдымен сезімді немесе қажеттілікті таңда.',
    speak: 'Хабарламаны дыбыстау',
    reset: 'Қайта бастау',
    saved: 'Таңдаулылар',
    selected: 'Таңдалды',
    childMode: 'Бала режимі',
    parent: 'Ересектерге',
    parentText: 'Ересек адам карточкалар мен сөздерді баланың қарым-қатынас тәсіліне бейімдей алады.',
    noSpeech: 'Бұл браузерде дыбыстау қолжетімді емес.',
    language: 'Тіл',
    note: 'АЙҚЫН сенің сезіміңді өзі анықтамайды. Не айтқың келетінін өзің таңдайсың.',
    parentTip: 'Ересектерге кеңес',
  },
}

function App() {
  const [lang, setLang] = useState<Lang>('ru')
  const [emotion, setEmotion] = useState<Card | null>(null)
  const [need, setNeed] = useState<Card | null>(null)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('aiqyn-favorites') || '[]') as string[] } catch { return [] }
  })
  const [showParent, setShowParent] = useState(false)
  const t = copy[lang]

  const message = useMemo(() => {
    const parts = [emotion?.[lang], need?.[lang]].filter(Boolean)
    if (parts.length === 0) return ''
    if (parts.length === 1) return parts[0]!
    return lang === 'ru' ? `${parts[0]}. ${parts[1]}.` : `${parts[0]}. ${parts[1]}.`
  }, [emotion, need, lang])

  const speak = () => {
    if (!message) return
    if (!('speechSynthesis' in window)) {
      window.alert(t.noSpeech)
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(message)
    utterance.lang = lang === 'ru' ? 'ru-RU' : 'kk-KZ'
    utterance.rate = 0.88
    window.speechSynthesis.speak(utterance)
  }

  const reset = () => { setEmotion(null); setNeed(null) }
  const toggleFavorite = () => {
    if (!message) return
    const next = favorites.includes(message) ? favorites.filter(x => x !== message) : [...favorites, message]
    setFavorites(next)
    localStorage.setItem('aiqyn-favorites', JSON.stringify(next))
  }
  const isFavorite = message ? favorites.includes(message) : false

  const renderCards = (items: Card[], selected: Card | null, onSelect: (card: Card) => void) => (
    <div className="card-grid">
      {items.map(card => (
        <button key={card.id} className={`choice-card ${selected?.id === card.id ? 'selected' : ''}`} onClick={() => onSelect(card)} aria-pressed={selected?.id === card.id}>
          <span className="card-emoji" aria-hidden="true">{card.emoji}</span>
          <span className="card-label">{card[lang]}</span>
          {selected?.id === card.id && <span className="check"><Check size={15} /></span>}
        </button>
      ))}
    </div>
  )

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="АЙҚЫН home">
          <span className="brand-mark">а</span>
          <span>АЙҚЫН</span>
        </a>
        <div className="top-actions">
          <div className="language-switch" aria-label={t.language}>
            <Languages size={16} />
            <button className={lang === 'ru' ? 'active' : ''} onClick={() => setLang('ru')}>RU</button>
            <span>/</span>
            <button className={lang === 'kk' ? 'active' : ''} onClick={() => setLang('kk')}>ҚАЗ</button>
          </div>
          <button className="icon-button" onClick={() => setShowParent(v => !v)} aria-label={t.parent} title={t.parent}><Settings2 size={19} /></button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" />{t.eyebrow}</span>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-sun">✳</div>
          <div className="art-bubble bubble-one">♡</div>
          <div className="art-bubble bubble-two">•••</div>
        </div>
      </section>

      <div className="content-layout">
        <section className="selection-column">
          <div className="section-heading">
            <span className="step-number">01</span>
            <div><h2>{t.emotion}</h2><p>{lang === 'ru' ? 'Любое чувство можно выразить' : 'Кез келген сезімді білдіруге болады'}</p></div>
          </div>
          {renderCards(emotions, emotion, setEmotion)}

          <div className="section-heading needs-heading">
            <span className="step-number">02</span>
            <div><h2>{t.need}</h2><p>{t.needHint}</p></div>
          </div>
          {renderCards(needs, need, setNeed)}
        </section>

        <aside className="message-panel">
          <div className="panel-topline"><span className="panel-icon"><Heart size={17} /></span><span>{t.preview}</span></div>
          <div className="message-content">
            {message ? <p className="message-text">{message}</p> : <p className="empty-message">{t.empty}</p>}
            <span className="message-sparkle">✳</span>
          </div>
          <p className="panel-hint">{t.previewHint}</p>
          <div className="panel-actions">
            <button className="speak-button" onClick={speak} disabled={!message}><Volume2 size={19} />{t.speak}</button>
            <div className="secondary-actions">
              <button className={`round-button ${isFavorite ? 'favorited' : ''}`} onClick={toggleFavorite} disabled={!message} title={t.saved} aria-label={t.saved}><Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} /></button>
              <button className="round-button" onClick={reset} title={t.reset} aria-label={t.reset}><RotateCcw size={18} /></button>
            </div>
          </div>
          <div className="panel-footer"><span className="tiny-check"><Check size={13} /></span>{t.note}</div>
          {favorites.length > 0 && <div className="favorites"><strong>{t.saved}</strong>{favorites.slice(-3).map((fav, i) => <div className="favorite-item" key={`${fav}-${i}`}>{fav}</div>)}</div>}
        </aside>
      </div>

      {showParent && (
        <section className="parent-panel">
          <div className="parent-heading"><div><span className="eyebrow">{t.parentTip}</span><h2>{t.parent}</h2></div><button className="close-button" onClick={() => setShowParent(false)}>×</button></div>
          <p>{t.parentText}</p>
          <div className="parent-note">{lang === 'ru' ? 'Важно: ребёнок сам выбирает карточки. Не используйте приложение для постановки диагнозов или оценки поведения.' : 'Маңызды: карточкаларды баланың өзі таңдайды. Қосымшаны диагноз қою немесе мінез-құлықты бағалау үшін қолданбаңыз.'}</div>
        </section>
      )}

      <footer className="footer"><span>АЙҚЫН</span><span>Every child deserves to be heard.</span><span>© 2026</span></footer>
    </main>
  )
}

export default App
