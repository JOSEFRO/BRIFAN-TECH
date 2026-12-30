import { useState } from 'react'
import { Check, FlaskConical, Laptop, Network, Router, Server, X } from 'lucide-react'

function NetworkLab() {
  const [linked, setLinked] = useState(true)
  const [route, setRoute] = useState(false)
  const last = !linked ? 1 : route ? 3 : 2
  return <>
    <p>Conecta Finanzas (VLAN 20) con el servidor (VLAN 10). Cambia el enlace y el enrutamiento para aislar un fallo.</p>
    <div className="packet-map">
      {[Laptop, Network, Router, Server].map((Icon, i) =>
        <div key={i} className={i <= last ? 'reached' : ''}>
          <Icon aria-hidden="true"/>{['Equipo', 'Switch', 'Router', 'Servidor'][i]}
        </div>)}
    </div>
    <div className="lab-switches">
      <label><input type="checkbox" checked={linked} onChange={() => setLinked(!linked)}/> Troncal activo</label>
      <label><input type="checkbox" checked={route} onChange={() => setRoute(!route)}/> Ruta entre VLAN</label>
    </div>
    <output>{!linked ? 'El paquete se detiene en el switch. Sin el troncal no alcanza el router.' : route
      ? 'Entrega correcta. Ambas redes tienen ruta y el tráfico está permitido en este ejemplo.'
      : 'El paquete llega al router, pero falta una ruta hacia la VLAN 10.'}</output>
  </>
}

function RecoveryLab() {
  const [backup, setBackup] = useState(45)
  const [restore, setRestore] = useState(40)
  return <>
    <p>Una tienda acepta perder hasta 30 minutos de datos (RPO) y puede estar sin servicio 60 minutos (RTO). Simula una caída al mediodía.</p>
    <Meter label="Antigüedad de la copia" value={backup} set={setBackup} max={90} unit=" min"/>
    <Meter label="Tiempo de recuperación" value={restore} set={setRestore} max={120} unit=" min"/>
    <output>RPO {backup <= 30 ? 'cumplido' : 'excedido'} · RTO {restore <= 60 ? 'cumplido' : 'excedido'}.
      {' '}Se perderían hasta {backup} minutos de cambios. La tienda volvería a las {12 + Math.floor(restore / 60)}:{String(restore % 60).padStart(2, '0')}.</output>
  </>
}

function Meter({label,value,set,max,unit=''}: {label:string, value:number, set:(n:number)=>void, max:number, unit?:string}) {
  return <label className="lab-meter">{label} <b>{value}{unit}</b>
    <input type="range" min={0} max={max} value={value} onChange={e=>set(Number(e.target.value))}/>
  </label>
}

function Choices({labels, value, set}: {labels:string[], value:number, set:(n:number)=>void}) {
  return <div className="lab-switches">{labels.map((label,i) =>
    <button key={label} aria-pressed={value === i} onClick={() => set(i)}>{label}</button>)}</div>
}

function WebLab() {
  const [view,set] = useState(0)
  return <>
    <p>Simula la petición del catálogo. Compara el estado HTTP, el cuerpo de la respuesta y lo que ve la persona que visita la tienda.</p>
    <Choices labels={['Con datos', 'Vacío', 'Sin permiso', 'Fallo temporal']} value={view} set={set}/>
    <pre>{'GET /productos\nHTTP ' + ['200 OK','200 OK','403 Forbidden','503 Service Unavailable'][view] + '\n' +
      ['[{"nombre":"Bolso","precio":25}]','[]','{"error":"Acceso denegado"}','{"error":"No disponible"}'][view]}</pre>
    <output>{['Muestra la tarjeta «Bolso · $25» en la cuadrícula.', 'Muestra «Sin resultados» y permite limpiar filtros. La petición fue correcta.', 'Explica que falta autorización. Repetir sin cambiar los permisos no lo solucionará.', 'Conserva los filtros y ofrece volver a intentarlo más tarde.'][view]}</output>
  </>
}

function VisionLab() {
  const [hits, setHits] = useState(3)
  const [extra, setExtra] = useState(0)
  return <>
    <p>La referencia tiene cuatro coches. ¿Qué ocurre si el detector encuentra todos pero además confunde dos sombras con vehículos?</p>
    <Meter label="Coches detectados" value={hits} set={setHits} max={4}/>
    <Meter label="Falsas detecciones" value={extra} set={setExtra} max={4}/>
    <div className="vision-grid" aria-hidden="true">
      {Array.from({length:4+extra},(_,i)=><span key={i} className={i>=4?'false-hit':i<hits?'hit':''}>{i>=4?<X/>:i<hits?<Check/>:'?'}</span>)}
    </div>
    <output>Precisión {hits+extra ? Math.round(hits/(hits+extra)*100)+' %' : 'sin definir'} · Cobertura {hits*25} %.
      {' '}De {hits+extra} detecciones, {hits} son correctas. Faltan {4-hits} coches reales.</output>
  </>
}

function LinuxLab() {
  const [mode,set] = useState(644)
  const groups = ['Propietario','Grupo','Otros']
  const digits = String(mode).padStart(3,'0').split('').map(Number)
  const symbolic = digits.map(n=>[4,2,1].map((v,i)=>n & v ? 'rwx'[i] : '-').join('')).join('')
  return <>
    <p>Haz que el propietario pueda leer y escribir, el grupo solo leer y los demás no tengan acceso. Cambia las casillas del archivo de ejemplo.</p>
    <table className="lab-table"><thead><tr><th>Acceso</th><th>Leer</th><th>Escribir</th><th>Ejecutar</th></tr></thead>
      <tbody>{groups.map((label,i)=><tr key={label}><th>{label}</th>{[4,2,1].map((v,j)=>
        <td key={v}><input type="checkbox" aria-label={label+' · '+['Leer','Escribir','Ejecutar'][j]} checked={!!(digits[i]&v)}
          onChange={()=>set(mode + ((digits[i]^v) - digits[i]) * 10**(2-i))}/></td>)}</tr>)}</tbody>
    </table>
    <pre>{'-'+symbolic+'   informe-demo.txt\nModo octal  '+digits.join('')}</pre>
    <output>{mode===640?'¡Objetivo cumplido! El grupo puede consultar el informe sin modificarlo.':'Cada columna suma un valor por fila. Leer vale 4, escribir 2 y ejecutar 1.'}</output>
  </>
}

function DataLab() {
  const [view,set] = useState(0)
  return <>
    <p>Ana tiene los tickets 41 y 42. Leo todavía no ha abierto ninguno. Cambia la consulta y fíjate en la fila que falta.</p>
    <Choices labels={['INNER JOIN','LEFT JOIN','Agrupar']} value={view} set={set}/>
    <pre>{'SELECT u.nombre, '+(view===2?'COUNT(t.id) AS total':'t.id')+'\nFROM usuarios u\n'+(view?'LEFT':'INNER')+' JOIN tickets t ON u.id = t.requester_id'+(view===2?'\nGROUP BY u.id, u.nombre':'')+';'}</pre>
    <table className="lab-table"><thead><tr><th>Nombre</th><th>{view===2?'Total':'Ticket'}</th></tr></thead>
      <tbody><tr><td>Ana</td><td>{view===2 ? 2 : 41}</td></tr>
        {view!==2 && <tr><td>Ana</td><td>42</td></tr>}
        {view!==0 && <tr><td>Leo</td><td>{view===2 ? 0 : 'NULL'}</td></tr>}
      </tbody></table>
    <output>{['Solo se ven las coincidencias. Leo queda fuera.','La unión conserva a Leo, pero no hay un identificador de ticket para él.','La agrupación devuelve una fila por persona y omite los identificadores nulos al contar.'][view]}</output>
  </>
}

function CloudLab() {
  const [nodes,set] = useState([true,true,true])
  const count = nodes.filter(Boolean).length
  return <>
    <p>Un balanceador recibe 240 solicitudes por segundo. Cada réplica admite 100. Pulsa una réplica para apagarla o volver a encenderla.</p>
    <div className="lab-switches">{nodes.map((on,i)=>
      <button key={i} onClick={()=>set(nodes.map((v,j)=>i===j?!v:v))} aria-pressed={on}>
        <Server size={16}/>{String.fromCharCode(65+i)} · {on?'Activa':'Apagada'}
      </button>)}</div>
    <output>{count ? 'Carga por réplica: '+240/count+' solicitudes/s. ' : 'No quedan réplicas disponibles. '}
      {count===3?'Quedan 60 solicitudes/s de capacidad total.': 'Falta capacidad para '+(240-100*count)+' solicitudes/s. Para tolerar la pérdida de una réplica necesitas al menos cuatro al inicio.'}</output>
  </>
}

function HardwareLab() {
  const [view,set] = useState(1)
  const metrics = [[19,42,8],[44,97,94],[42,63,16]][view]
  return <>
    <p>Compara tres mediciones simuladas de un portátil. La última se tomó tras cerrar una aplicación que consumía mucha memoria.</p>
    <Choices labels={['Inicio','Minuto 10','Tras cerrar']} value={view} set={set}/>
    {metrics.map((n,i)=><div key={i} className="meter-row">{['CPU','RAM','Disco activo'][i]} <progress max="100" value={n}/> {n}%</div>)}
    <output>{['Usa esta medición como referencia inicial.', 'RAM y disco rozan el límite mientras la CPU tiene margen. Revisa paginación y consumo por proceso.', 'La actividad de disco también ha bajado. Repite la prueba para confirmar si la presión de memoria era la causa.'][view]}</output>
  </>
}

function SupportLab() {
  const [impact,setImpact] = useState(1)
  const [urgent,setUrgent] = useState(1)
  const priority = 4 - impact - urgent
  return <>
    <p>Clasifica un incidente de impresión. Esta matriz de ejemplo combina alcance y urgencia. En un caso real manda la política del servicio.</p>
    <Choices labels={['Una persona','Un equipo','Toda la sede']} set={setImpact} value={impact}/>
    <Choices labels={['Hay alternativa','Bloqueo urgente']} set={setUrgent} value={urgent}/>
    <table className="lab-table"><thead><tr><th>Alcance</th><th>Alternativa</th><th>Urgente</th></tr></thead>
      <tbody>{['Persona','Equipo','Sede'].map((name,i)=><tr key={i}><th>{name}</th>{[0,1].map(j=>
        <td key={j} className={i===impact && j===urgent ? 'chosen':''}>P{4-i-j}</td>)}</tr>)}</tbody>
    </table>
    <output>P{priority} · {['Activa la escalada de incidentes críticos y asigna un responsable de comunicaciones.', 'Avisa al equipo de guardia y acuerda una próxima actualización.', 'Registra el caso y confirma el plazo aplicable.', 'Programa la revisión y documenta la alternativa.'][priority-1]}</output>
  </>
}

function PlanLab() {
  const [hours,setHours] = useState(4)
  return <>
    <p>¿Cuántas horas puedes reservar por semana? Organiza cuatro semanas de práctica sin perder la revisión final.</p>
    <Meter label="Horas por semana" set={setHours} value={hours} max={12}/>
    {['Fundamentos','Laboratorio','Diagnóstico','Presentación'].map((task,i)=>
      <div className="plan-line" key={task}><span>S{i+1} · {task}</span>
        <div style={{width:hours/12*100+'%'}}><i style={{width:[60,20,20,35][i]+'%'}}/></div></div>)}
    <output>{hours?hours*4+' horas en total. En azul, estudio y preparación. En verde, práctica y revisión. Para el laboratorio reserva '+hours*48+' minutos de trabajo práctico.':'Elige al menos una hora para empezar el plan.'}</output>
  </>
}

const labs = [
  ['Encuentra el corte', NetworkLab], ['¿Se cumple el plan de recuperación?', RecoveryLab],
  ['Una petición, cuatro resultados', WebLab], ['Precisión y cobertura', VisionLab],
  ['Construye los permisos', LinuxLab], ['¿Dónde está Leo?', DataLab],
  ['Prueba la capacidad del servicio', CloudLab], ['Lee el rendimiento', HardwareLab],
  ['Decide la prioridad', SupportLab], ['Organiza tus cuatro semanas', PlanLab],
] as const

export default function GuideLab({tile}: {tile: number}) {
  const [title,Lab] = labs[tile]
  return <section className="lesson-block lab" aria-label={title}>
    <span className="lesson-tag"><FlaskConical/> Simulador</span>
    <h4>{title}</h4>
    <Lab/>
  </section>
}
