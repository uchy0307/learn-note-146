import { useEffect, useMemo, useRef, useState } from 'react'

const APP_NUM = '146'
const SLUG = 'phys-pre'
const TITLE = '物理問題プレ'
const KIND = 'DRILL'
const KEY = (k) => `LN_${APP_NUM}_${SLUG}_${k}`

function pingMeta() {
  try {
    const k = KEY('meta')
    const cur = JSON.parse(localStorage.getItem(k) || '{}')
    const now = new Date().toISOString()
    const next = {
      app: APP_NUM,
      slug: SLUG,
      title: TITLE,
      kind: KIND,
      firstUsed: cur.firstUsed || now,
      lastUsed: now,
      count: (cur.count || 0) + 1,
    }
    localStorage.setItem(k, JSON.stringify(next))
  } catch {}
}

function useLocalState(name, initial) {
  const k = KEY(name)
  const [v, setV] = useState(() => {
    try {
      const r = localStorage.getItem(k)
      return r ? JSON.parse(r) : initial
    } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(k, JSON.stringify(v)) } catch {}
  }, [k, v])
  return [v, setV]
}

function exportData() {
  const out = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(`LN_${APP_NUM}_${SLUG}_`)) {
      try { out[k] = JSON.parse(localStorage.getItem(k)) } catch { out[k] = localStorage.getItem(k) }
    }
  }
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `learn-note-${APP_NUM}-${SLUG}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const styles = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #2d1b69 100%)', color: '#fff', fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif', padding: '20px 16px 80px' },
  wrap: { maxWidth: 720, margin: '0 auto' },
  h: { fontSize: 24, fontWeight: 800, margin: '8px 0 4px', letterSpacing: 0.5 },
  sub: { fontSize: 12, color: '#c4b5fd', marginBottom: 18 },
  card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 16, marginBottom: 14, backdropFilter: 'blur(8px)' },
  btn: { background: 'linear-gradient(90deg,#7c3aed,#ec4899)', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: 14 },
  btnAlt: { background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13 },
  input: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' },
  ta: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', minHeight: 80, resize: 'vertical', boxSizing: 'border-box' },
  row: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  badge: { display: 'inline-block', padding: '2px 8px', background: 'rgba(124,58,237,0.3)', borderRadius: 6, fontSize: 11, marginRight: 6 },
  small: { fontSize: 11, color: '#a78bfa', marginTop: 4 },
}

function gen() { const items = [
  {q:'F=ma で m=2kg, a=3m/s^2 のとき F = ?', a:'6 N'},
  {q:'v = v0 + at で v0=0, a=2, t=5 のとき v = ?', a:'10 m/s'},
  {q:'運動エネルギー K = (1/2)mv^2, m=4, v=3 のとき K = ?', a:'18 J'},
  {q:'位置エネルギー U=mgh, m=2, g=10, h=5 のとき U = ?', a:'100 J'},
]
return items[Math.floor(Math.random()*items.length)] }
function Widget() {
  const [q, setQ] = useState(() => gen())
  const [a, setA] = useState('')
  const [score, setScore] = useLocalState('score', {ok:0,ng:0})
  const [hist, setHist] = useLocalState('hist', [])
  const submit = () => {
    const ok = String(a).trim() === String(q.a).trim()
    setScore(s => ({...s, ok: s.ok+(ok?1:0), ng: s.ng+(ok?0:1)}))
    setHist(h => [{q:q.q, ans:a, correct:q.a, ok, at:new Date().toISOString()}, ...h].slice(0,50))
    setA(''); setQ(gen())
  }
  return (
    <div>
      <div style={styles.card}>
        <div style={{fontSize:11, color:'#a78bfa'}}>問題</div>
        <div style={{fontSize:24, fontWeight:700, minHeight:50, marginTop:6}}>{q.q}</div>
        <input style={styles.input} value={a} onChange={e=>setA(e.target.value)} placeholder="答え" onKeyDown={e=>{if(e.key==='Enter')submit()}} />
        <div style={{height:8}} />
        <button style={styles.btn} onClick={submit}>送信</button>
        <button style={{...styles.btnAlt, marginLeft:8}} onClick={()=>{setA('');setQ(gen())}}>スキップ</button>
      </div>
      <div style={styles.card}>
        <div>正解 {score.ok}｜誤答 {score.ng}</div>
        {hist.slice(0,8).map((h,i)=>(
          <div key={i} style={{fontSize:12, padding:'4px 0', color: h.ok?'#86efac':'#fca5a5'}}>{h.ok?'○':'×'} {h.q} = {h.correct} (あなた: {h.ans||'—'})</div>
        ))}
      </div>
    </div>
  )
}

function App() {
  useEffect(() => { pingMeta() }, [])
  return (
    <div style={styles.page}>
      <div style={styles.wrap}>
        <div style={{...styles.row, justifyContent: 'space-between'}}>
          <span style={styles.badge}>app146</span>
          <span style={styles.badge}>{KIND}</span>
        </div>
        <h1 style={styles.h}>{TITLE}</h1>
        <div style={styles.sub}>学習Note 200本｜APIゼロ・永久動作｜happyhappy</div>
        <Widget />
        <div style={{...styles.card, marginTop: 24}}>
          <div style={{fontSize: 13, marginBottom: 8}}>📤 データをエクスポート（app000で集計に使えます）</div>
          <button style={styles.btnAlt} onClick={exportData}>JSONダウンロード</button>
        </div>
        <div style={styles.small}>このアプリのデータは端末内（localStorage）にのみ保存されます。</div>
      </div>
    </div>
  )
}

export default App
