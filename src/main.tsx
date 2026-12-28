import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, Code2, Copy, Eye, ListCollapse, Moon, MousePointer2, RotateCcw, SlidersHorizontal, SquareCheck, Sun, ToggleRight } from 'lucide-react'
import { Button, Checkbox, Disclosure, Switch, type Props } from './components'
import './style.css'

const catalog = {
  Button: { title: 'Botón', icon: MousePointer2, label: 'Continuar' },
  Switch: { title: 'Interruptor', icon: ToggleRight, label: 'Modo lectura' },
  Checkbox: { title: 'Casilla', icon: SquareCheck, label: 'Mostrar guías' },
  Disclosure: { title: 'Desplegable', icon: ListCollapse, label: '¿Qué es Forma?' },
}
type Name = keyof typeof catalog
const description = 'Una biblioteca de componentes accesibles para React.'
const tones = { orange: 'Naranja', blue: 'Azul', green: 'Verde' }
const sizes = { sm: 'Pequeño', md: 'Mediano', lg: 'Grande' }

function Snippet({ name, props }: { name: Name; props: Props }) {
  const [feedback, setFeedback] = useState('')
  const attrs = Object.entries(props).filter(([, value]) => value)
    .map(([key, value]) => value === true ? key : `${key}={${JSON.stringify(value)}}`)
  if (name === 'Button') attrs.push('onClick={() => console.log("Activated")}')
  const end = name === 'Disclosure' ? `>\n  ${description}\n</Disclosure>` : '/>'
  const code = `<${name}\n  ${attrs.join('\n  ')}\n${end}`
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setFeedback('Copiado')
    } catch {
      setFeedback('Selecciona el código para copiarlo')
    }
  }
  return <section className="code">
    <div className="bar"><h2><Code2 />Código JSX</h2>
      <button onClick={copy}><Copy /><span role="status">{feedback || 'Copiar'}</span></button>
    </div>
    <pre><code>{code.split(/("(?:[^"\\]|\\.)*"|<\/?\w+)/g).map((part, i) =>
      <span key={i} className={i % 2 ? part.startsWith('<') ? 'tag' : 'string' : ''}>{part}</span>)}</code></pre>
  </section>
}

function Editor({ name }: { name: Name }) {
  const initial = catalog[name].label
  const [label, setLabel] = useState(initial)
  const [size, setSize] = useState<keyof typeof sizes>('md')
  const [tone, setTone] = useState<keyof typeof tones>('orange')
  const [disabled, setDisabled] = useState(false)
  const [dark, setDark] = useState(false)
  const [count, setCount] = useState(0)
  const [revision, setRevision] = useState(0)
  const props = { label: label.trim() || initial, size, tone, disabled }
  function reset() {
    setLabel(initial)
    setSize('md')
    setTone('orange')
    setDisabled(false)
    setDark(false)
    setCount(0)
    setRevision(revision + 1)
  }
  return <div className="workspace">
    <section className="preview">
      <div className="bar"><h2><Eye />Vista previa</h2>
        <button aria-label="Fondo oscuro" aria-pressed={dark} onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</button>
      </div>
      <div key={revision} className={dark ? 'canvas dark' : 'canvas'}>
        {name === 'Button' && <Button {...props} onClick={() => setCount(c => c + 1)} />}
        {name === 'Switch' && <Switch {...props} />}
        {name === 'Checkbox' && <Checkbox {...props} />}
        {name === 'Disclosure' && <Disclosure {...props}>{description}</Disclosure>}
        <small role="status">{count > 0 && `Activaciones: ${count}`}</small>
      </div>
    </section>
    <section className="settings">
      <div className="bar"><h2><SlidersHorizontal />Propiedades</h2>
        <button onClick={reset} aria-label="Restablecer propiedades" title="Restablecer"><RotateCcw /></button>
      </div>
      <div className="fields">
        <label>Texto<input type="text" maxLength={48} value={label} placeholder={initial} onChange={e => setLabel(e.target.value)} /></label>
        <fieldset><legend>Tamaño</legend><div className="sizes">
          {(Object.keys(sizes) as (keyof typeof sizes)[]).map(key => <label key={key}>
            <input type="radio" name="size" checked={key === size} onChange={() => setSize(key)} />{sizes[key]}
          </label>)}
        </div></fieldset>
        <fieldset><legend>Color</legend><div className="tones">
          {(Object.keys(tones) as (keyof typeof tones)[]).map(key => <label key={key} title={tones[key]} className={key}>
            <input type="radio" name="tone" aria-label={tones[key]} checked={key === tone} onChange={() => setTone(key)} />{tone === key && <Check />}
          </label>)}
        </div></fieldset>
        {name !== 'Disclosure' && <label className="disabled">Deshabilitado<input type="checkbox" checked={disabled} onChange={e => setDisabled(e.target.checked)} /></label>}
      </div>
    </section>
    <Snippet key={JSON.stringify(props)} name={name} props={props} />
  </div>
}

export function App() {
  const [name, setName] = useState<Name>('Button')
  return <>
    <header><div><strong><i aria-hidden />Forma</strong><span>Biblioteca React</span></div></header>
    <main>
      <h1>Componentes<b>.</b></h1>
      <p>Elige un componente y modifica sus propiedades en tiempo real.</p>
      <div className="picker" role="group" aria-label="Componentes">
        {(Object.keys(catalog) as Name[]).map(key => {
          const Icon = catalog[key].icon
          return <button key={key} aria-pressed={name === key} onClick={() => setName(key)}><Icon />{catalog[key].title}</button>
        })}
      </div>
      <Editor key={name} name={name} />
    </main>
  </>
}

if (!import.meta.env.SSR) createRoot(document.getElementById('root')!).render(<App />)
