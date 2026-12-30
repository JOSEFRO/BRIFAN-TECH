import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Orbit, type LucideIcon } from 'lucide-react'

type Props = {
  categories: { name: string, icon: LucideIcon, tone: string }[]
  onSelect: (name: string) => void
}

export default function Categories({ categories, onSelect }: Props) {
  const list = useRef<HTMLDivElement>(null)
  const [start, setStart] = useState(true)
  const [end, setEnd] = useState(false)
  useEffect(() => {
    const row = list.current!
    const update = () => {
      setStart(row.scrollLeft < 2)
      setEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 2)
    }
    const observer = new ResizeObserver(update)
    observer.observe(row)
    row.addEventListener('scroll', update)
    return () => {
      observer.disconnect()
      row.removeEventListener('scroll', update)
    }
  }, [])

  function slide(direction: number) {
    const row = list.current!
    row.scrollBy({ left: direction * row.clientWidth * .9 })
  }
  return (
    <section id="categorias" className="wrap categories" aria-labelledby="categories-title">
      <div className="categories-title">
        <h2 id="categories-title">Explora por categoría</h2>
        <a href="#panorama"><Orbit size={17}/> Mapa interactivo</a>
        <button className="round-button" aria-label="Categorías anteriores" disabled={start} onClick={() => slide(-1)}><ArrowLeft size={18}/></button>
        <button className="round-button" aria-label="Más categorías" disabled={end} onClick={() => slide(1)}><ArrowRight size={18}/></button>
      </div>
      <div className="topic-list" ref={list}>
        {categories.map(({name, icon: Icon, tone}) => (
          <a key={name} className={'topic ' + tone} href="#explorar" onClick={() => onSelect(name)}>
            <Icon size={28} strokeWidth={1.6}/>
            <span>{name}</span><ArrowUpRight size={17}/>
          </a>
        ))}
      </div>
      <a className="map-mobile" href="#panorama"><Orbit size={17}/> Mapa interactivo</a>
    </section>
  )
}
