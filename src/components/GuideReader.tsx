import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, ChartNoAxesColumn, Check, ChevronDown, CircleHelp,
  Clock3, FlaskConical, Focus, List, ListChecks, Route, X,
} from 'lucide-react'
import { practice, type Practice } from '../data/practice'
import GuideMarkdown from './GuideMarkdown'
import GuideLab from './GuideLab'

type Guide = {
  title: string
  category: string
  type: string
  level: string
  time: string
  body: string
  excerpt?: string
  slug?: string
}

export function GuideArt({tile, scene = false, alt}: {tile:number, scene?:boolean, alt?:string}) {
  const image = (scene ? 'scene-' : 'guide-') + (tile < 6 ? 'tech' : 'skills') + '.webp'
  return <span className="lesson-image" role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={!alt}
    style={{ backgroundImage: 'url(' + import.meta.env.BASE_URL + image + ')',
      backgroundPosition: (tile % 2) * 100 + '% ' + Math.floor(tile % 6 / 2) * 50 + '%' }}/>
}

function Flow({example}: {example: Practice}) {
  const [active, setActive] = useState(0)
  const steps = example.steps
  return <section className="lesson-block walkthrough" aria-label={example.flow}>
    <span className="lesson-tag"><Route/> Recorrido interactivo</span>
    <h4>{example.flow}</h4>
    <div className="step-map">
      {steps.map(([Icon,label],i)=>
        <button key={label} onClick={()=>setActive(i)} aria-pressed={i===active} className={i<active?'passed':''}>
          <span><Icon aria-hidden="true"/></span>{label}
        </button>)}
    </div>
    <div className="step-text" aria-live="polite"><b>{active+1} / {steps.length} · {steps[active][1]}</b>
      <p>{steps[active][2]}</p>
    </div>
    <div className="step-tools">
      <button disabled={!active} onClick={()=>setActive(active-1)}><ArrowLeft size={16}/> Atrás</button>
      <button onClick={()=>setActive((active+1)%steps.length)}>{active+1===steps.length?'Volver al inicio':'Siguiente paso'}<ArrowRight size={16}/></button>
    </div>
  </section>
}

function Scene({example}: {example: Practice}) {
  const [point, select] = useState(0)
  const spots = example.spots
  return <figure className="lesson-block photo-case">
    <span className="lesson-tag"><Focus/> Caso visual</span>
    <h4>Explora la escena</h4>
    <p>Toca los puntos numerados para descubrir qué observar.</p>
    <div className="study-scene">
      <GuideArt tile={example.tile} scene alt={example.scene}/>
      {spots.map(([x,y,label],i)=>
        <button key={label} aria-label={(i+1)+'. '+label} aria-pressed={point===i} onClick={()=>select(i)}
          style={{left:x+'%',top:Math.min(87,Math.max(13,y))+'%'}}><span>{i+1}</span></button>)}
    </div>
    <figcaption aria-live="polite"><b>{point+1} · {spots[point][2]}</b><p>{spots[point][3]}</p></figcaption>
  </figure>
}

function Quiz({example}: {example: Practice}) {
  const [answer, choose] = useState(-1)
  const [question, options, solution, explanation] = example.quiz
  return <section className="lesson-block quiz" aria-label="Comprueba lo aprendido">
    <span className="lesson-tag"><CircleHelp/> Prueba rápida</span>
    <h4>{question}</h4>
    {options.map((option,i)=>
      <button key={option} aria-pressed={answer===i} className={answer===i ? i===solution?'correct':'incorrect':''} onClick={()=>choose(i)}>
        <span>{answer===i ? i===solution ? <Check size={18}/> : <X size={18}/> : 'ABC'[i]}</span>{option}
      </button>)}
    <div role="status">{answer!==-1 && <p><strong>{answer===solution?'¡Correcto! ':'Prueba otra opción. '}</strong>{explanation}</p>}</div>
  </section>
}

function Comparison({chart}: {chart: Practice['chart']}) {
  const [current, setCurrent] = useState(0)
  const [label, values, explanation] = chart.snapshots[current]
  // Keep a common scale so the height of each bar can be compared across views.
  const max = Math.max(1, ...chart.snapshots.flatMap(([,series])=>series))
  return <section className="lesson-block comparison" aria-label={chart.title}>
    <span className="lesson-tag"><ChartNoAxesColumn/> Ejemplo resuelto · Datos simulados</span>
    <h4>{chart.title}</h4>
    <p>{chart.metric}</p>
    <div className="lab-switches">
      {chart.snapshots.map(([name],i)=>
        <button key={name} aria-pressed={i===current} onClick={()=>setCurrent(i)}>{name}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div className="result-plot" data-view={current} role="img"
        aria-label={label+' · '+chart.metric+' · '+values.map(n=>n+' '+chart.unit).join(', ')}>
        {values.map((n,i)=><div key={i} style={{height:n/max*100+'%'}}><b>{n}{chart.unit && ' '+chart.unit}</b></div>)}
      </div>
      <p>{explanation}</p>
    </div>
  </section>
}

function PracticeList({example}: {example:Practice}) {
  const key = 'brifan.practice.v1.' + example.tile
  const [done, setDone] = useState<boolean[]>(()=>{
    try {
      const saved = JSON.parse(localStorage.getItem(key)||'[]')
      return example.tasks.map((_,i)=>saved[i]===true)
    } catch { return example.tasks.map(()=>false) }
  })
  const [stored,setStored] = useState(true)
  const completed = done.filter(Boolean).length
  function toggle(index:number) {
    const next = done.map((v,i)=>i===index ? !v : v)
    setDone(next)
    try { localStorage.setItem(key,JSON.stringify(next)) } catch { setStored(false) }
  }
  return <section className="lesson-block assignment" aria-label="Laboratorio">
    <div>
      <div><span className="lesson-tag"><ListChecks/> Laboratorio</span>
        <h4>{completed===done.length?'¡Práctica completada!':'Ponlo en práctica'}</h4>
        <p role="status">{completed} de {done.length} pasos · {stored?'Progreso en este navegador':'Solo en esta sesión'}</p>
      </div>
      <GuideArt tile={completed===done.length?10:11}/>
    </div>
    <progress max={done.length} value={completed} aria-label="Progreso del laboratorio"/>
    {example.tasks.map((task,i)=><label key={task}><input type="checkbox" checked={done[i]} onChange={()=>toggle(i)}/><span>{task}</span></label>)}
  </section>
}

function Conclusion({example, original}: {example:Practice, original:boolean}) {
  return <div className="lesson-end">
    <details>
      <summary><BookOpen size={18}/>{original?'Ver solución del reto':'Ver caso resuelto'}<ChevronDown size={18}/></summary>
      <ol>{example.solution.map(text=><li key={text}>{text}</li>)}</ol>
    </details>
    <a href={example.reference[1]} target="_blank" rel="noreferrer">{example.reference[0]} <ArrowUpRight size={17}/></a>
  </div>
}

// Parse section boundaries only outside fenced code. Each chapter keeps its original Markdown.
function chapters(guide:Guide) {
  const lines = guide.body.replace(/\r/g,'').split('\n')
  if (guide.slug && lines[0]?.startsWith('# ')) lines.shift()
  const parts = [{title:'Introducción', lines:[] as string[]}]
  let fence = ''
  for (const line of lines) {
    const delimiter = line.trim().match(/^(```|''')/)?.[0]
    if (delimiter && (!fence || delimiter===fence)) fence = fence ? '' : delimiter
    const title = !fence && line.match(/^##\s+(.+)/)?.[1]
    if (title) parts.push({title:title.replace(/^\d+\.\s+/,''),lines:[]})
    else parts[parts.length-1].lines.push(line)
  }
  if (parts.length>1 && !parts[0].lines.join('').trim()) parts.shift()
  return parts.map(part=>({title:part.title,content:part.lines.join('\n')}))
}

type Props = { guide: Guide, close:()=>void, children: ReactNode }

export default function GuideReader({guide,close,children}:Props) {
  const container = useRef<HTMLDivElement>(null)
  const [active,setActive] = useState(0)
  const [progress,setProgress] = useState(0)
  const [menu,setMenu] = useState(false)
  const parts = useMemo(()=>chapters(guide),[guide])
  const example = Object.hasOwn(practice,guide.category) ? practice[guide.category] : undefined
  const original = Boolean(guide.slug)
  const activities: [number, ReactNode][] | undefined = example && [
    [1, <Flow example={example}/>],
    [2, <Scene example={example}/>],
    [example.chapters.lab, <GuideLab tile={example.tile}/>],
    [example.chapters.chart, <Comparison chart={example.chart}/>],
    [example.chapters.quiz, <Quiz example={example}/>],
    [example.chapters.tasks, <PracticeList example={example}/>],
    [parts.length, <Conclusion original={original} example={example}/>],
  ]

  useEffect(()=>{
    const root = container.current!
    const sections = Array.from(root.querySelectorAll<HTMLElement>('.lesson-chapter'))
    function update() {
      const position = root.scrollTop
      const limit = root.scrollHeight-root.clientHeight
      setProgress(limit > 0 ? Math.round(100*position/limit) : 100)
      const threshold = root.getBoundingClientRect().top+120
      const current = sections.reduce((last,node,i)=>node.getBoundingClientRect().top<=threshold ? i : last, 0)
      setActive(position >= limit-1 ? sections.length-1 : Math.max(current,0))
    }
    const resize = new ResizeObserver(update)
    resize.observe(root.firstElementChild!)
    root.addEventListener('scroll',update,{passive:true})
    return ()=>{resize.disconnect();root.removeEventListener('scroll',update)}
  },[])

  function jump(index:number | string) {
    setMenu(false)
    const target = typeof index==='string'
      ? container.current?.querySelector<HTMLElement>(index)
      : container.current?.querySelectorAll<HTMLElement>('.lesson-chapter')[index]
    if (target) target.tabIndex = -1
    target?.focus({preventScroll:true})
    target?.scrollIntoView({block:'start'})
  }

  return <div className="modal-backdrop study-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget) close()}}>
    <div ref={container} className="resource-reader guide-reader" role="dialog" aria-modal="true" aria-labelledby="resource-reader-title">
      <div className="lesson-page">
        <div className="lesson-toolbar">
          <button className="modal-close" onClick={close} aria-label="Cerrar guía"><ArrowLeft size={18}/> Biblioteca</button>
          <span>{guide.category}</span>
          <button className="toc-trigger" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-controls="chapter-list"><List size={18}/> Índice</button>
          <small>{progress}%</small>
          <button className="lesson-exit" onClick={close} aria-label="Cerrar"><X size={20}/></button>
          <div style={{width:progress+'%'}}/>
        </div>
        <div className="lesson-hero">
          <div>
            <span className="lesson-tag"><BookOpen/>{guide.type || 'Guía'} · {guide.category}</span>
            <h2 id="resource-reader-title">{guide.title}</h2>
            <p>{original && example ? example.hook : guide.excerpt}</p>
            <div className="lesson-meta"><ChartNoAxesColumn/>{guide.level}<Clock3/>{guide.time}
              {parts.length>1 && <><List/>{parts.length} secciones</>}</div>
            {example && <div className="lesson-shortcuts">
              <button onClick={()=>jump('.photo-case')}><Focus/> Caso visual</button>
              <button onClick={()=>jump('.lab')}><FlaskConical/> Simulador</button>
              <button onClick={()=>jump('.assignment')}><ListChecks/> Práctica</button>
            </div>}
          </div>
          <GuideArt tile={example?.tile ?? 11}/>
        </div>
        <div className="study-body">
          <nav id="chapter-list" className={'lesson-index'+(menu?' open':'')} aria-label="Índice de la guía">
            <strong>Contenido</strong>
            {parts.map((part,i)=><button key={i} onClick={()=>jump(i)} aria-current={active===i?'location':undefined}>
              <span>{String(i+1).padStart(2,'0')}</span>{part.title}
            </button>)}
            {example && !original && <button aria-current={active===parts.length?'location':undefined} onClick={()=>jump(parts.length)}>Taller de la categoría</button>}
          </nav>
          <div className="lesson-article">
            {parts.map((part,i)=><section className="lesson-chapter" tabIndex={-1} key={i}>
              {(parts.length>1 || part.title!=='Introducción') && <h3><span>{String(i+1).padStart(2,'0')}</span>{part.title}</h3>}
              <GuideMarkdown content={part.content}/>
              {original && activities?.map(([chapter,activity],n)=>chapter===i+1 ? <div key={n}>{activity}</div> : null)}
            </section>)}
            {!original && example && <section className="lesson-chapter" tabIndex={-1}>
              <h3>Taller de {guide.category.toLowerCase()}</h3>
              <p>{example.hook}</p>
              {activities?.map(([,activity],i)=><div key={i}>{activity}</div>)}
            </section>}
            {children}
            <button className="lesson-top" onClick={()=>container.current?.scrollTo({top:0})}>Volver al inicio <ArrowUp size={16}/></button>
          </div>
        </div>
      </div>
    </div>
  </div>
}
