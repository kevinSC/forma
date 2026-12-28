import type { ReactNode } from 'react'
import { ArrowRight, Check, ChevronDown } from 'lucide-react'
import './components.css'

export type Props = {
  label: string
  size?: 'sm' | 'md' | 'lg'
  tone?: 'orange' | 'blue' | 'green'
  disabled?: boolean
}

export function Button({ label, size = 'md', tone = 'orange', disabled, onClick }: Props & { onClick?: () => void }) {
  return <button type="button" className="forma action" data-size={size} data-tone={tone}
    disabled={disabled} onClick={onClick}>{label}<ArrowRight aria-hidden size="1.2em" /></button>
}

function Choice({ label, size = 'md', tone = 'orange', disabled, toggle }: Props & { toggle: boolean }) {
  return <label className="forma choice" data-size={size} data-tone={tone}>
    <input type="checkbox" role={toggle ? 'switch' : undefined} disabled={disabled} />
    <span aria-hidden>{!toggle && <Check size="1em" strokeWidth={3} />}</span>{label}
  </label>
}

export function Switch(props: Props) {
  return <Choice {...props} toggle />
}

export function Checkbox(props: Props) {
  return <Choice {...props} toggle={false} />
}

export function Disclosure({ label, size = 'md', tone = 'orange', children }: Omit<Props, 'disabled'> & { children: ReactNode }) {
  return <details className="forma disclosure" data-size={size} data-tone={tone}>
    <summary>{label}<ChevronDown aria-hidden size="1.25em" /></summary>
    <div>{children}</div>
  </details>
}
