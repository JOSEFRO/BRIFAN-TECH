import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Mouse, Pause, Play, Route, Terminal } from 'lucide-react'
import { animateLight } from '../lib/lightStream'

export default function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const core = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setPaused(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => animateLight(canvas.current!, core.current!, paused), [paused])

  return (
    <section id="inicio" className="intro" data-paused={paused} aria-labelledby="intro-title">
      <div className="wrap intro-inner">
        <div className="intro-copy">
          <div className="intro-label"><Terminal size={19} strokeWidth={2.5}/> Comunidad tecnológica</div>
          <h1 id="intro-title">Explora.<br/>Aprende.<br/><span className="gradient-text">Comparte.</span></h1>
          <p>Guías prácticas y rutas de aprendizaje en redes, ciberseguridad, programación e inteligencia artificial.</p>
          <div className="intro-actions">
            <a className="btn-primary" href="#explorar">Explorar biblioteca <ArrowRight size={19}/></a>
            <a className="btn-secondary" href="#aprendizaje"><Route size={19}/> Rutas de aprendizaje</a>
          </div>
        </div>
        <div className="light-scene" aria-hidden="true">
          <canvas ref={canvas}/>
          <div ref={core} className="light-core">
            <img alt="" width="1280" height="1280" fetchPriority="high" src={import.meta.env.BASE_URL + 'brifan-core.webp'}/>
          </div>
        </div>
        <div className="intro-tools">
          <a href="#categorias"><Mouse size={18} strokeWidth={1.6}/> Desliza para explorar</a>
          <button className="round-button" onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Reproducir animación' : 'Pausar animación'}>
            {paused ? <Play size={15} fill="currentColor"/> : <Pause size={15} fill="currentColor"/>}
          </button>
        </div>
      </div>
    </section>
  )
}
