import {useId} from 'react'
import {toast as queue, Toaster} from 'sonner'
import {Check, Info, CircleCheck, TriangleAlert, X} from 'lucide-react'
import './alerts.css'

const icons = {info: Info, success: Check, error: TriangleAlert, focus: CircleCheck, task: CircleCheck}
type Kind = keyof typeof icons
type Options = {
  id?: string
  description?: string
  duration?: number
  action?: {label: string; onClick: () => void}
}
type Totals = {minutes: number; today: number}
type NoticeProps = Options & {
  kind: Kind
  title: string
  totals?: Totals
  dismiss: () => void
}

function Sunrise(){
  const id=useId()
  return <svg className="summit" viewBox="0 0 180 132" aria-hidden="true">
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor="var(--sun-top, #fffad6)"/><stop offset="1" stopColor="var(--sun-base, #ffac70)"/>
      </linearGradient>
    </defs>
    <circle cx="110" cy="64" r="39" fill="var(--sun-halo, #ffc489)" opacity=".09"/>
    <circle cx="110" cy="64" r="30" fill="var(--sun-halo, #ffc489)" opacity=".14"/>
    <circle cx="110" cy="64" r="22" fill={`url(#${id})`}/>
    <path fill="var(--tint)" opacity=".74" d="M0 117 44 76 63 89 91 62 117 88 156 53 180 77V132H0Z"/>
    <path fill="#fff" opacity=".74" d="m74 79 17-17 13 13-12-5-4 6-1-5Z"/>
    <path fill="var(--wash)" d="M0 131 56 88 78 101 128 68 150 86 180 62V132H0Z"/>
    <path fill="var(--shade)" d="M0 132Q43 126 77 117T180 83V132Z"/>
    {[32,65,96,149].map((x,i)=><path key={x} fill="white" transform={`translate(${x} ${[54,30,19,39][i]})`} d="M0-5 1-1 5 0 1 1 0 5-1 1-5 0-1-1Z"/>)}
  </svg>
}

export function Notice({kind, title, description, totals, action, dismiss}: NoticeProps) {
  const Icon = icons[kind]
  return (
    <div className={`notice notice-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {(kind==='focus'||kind==='task')&&<Sunrise/>}
      <div className="notice-icon"><Icon aria-hidden="true" /></div>
      <div className="notice-copy">
        <strong>{title}</strong>
        {description && <p>{description}</p>}
        {totals && (
          <dl className="notice-time">
            {totals.minutes > 0 && <div><dt>Session</dt><dd>{totals.minutes} min</dd></div>}
            <div><dt>Today</dt><dd>{totals.today} min</dd></div>
          </dl>
        )}
      </div>
      {action && (
        <button className="notice-action" onClick={() => { dismiss(); action.onClick() }}>
          {action.label}
        </button>
      )}
      <button className="notice-close" aria-label="Dismiss alert" onClick={dismiss}>
        <X aria-hidden="true" />
      </button>
    </div>
  )
}

function notify(kind: Kind, title: string, options: Options & {totals?: Totals} = {}) {
  return queue.custom(id => (
    <Notice {...options} kind={kind} title={title} dismiss={() => queue.dismiss(id)} />
  ), {id: options.id, duration: options.duration ?? (options.action ? 7500 : 3300)})
}

export const toast = Object.assign(
  (title: string, options?: Options) => notify('info', title, options),
  {
    success: (title: string, options?: Options) => notify('success', title, options),
    error: (title: string, options?: Options) => notify('error', title, options),
    task: (name: string, action: Options['action']) =>
      notify('task', 'Skill complete', {id:'skill-run', description:name, action, duration:8500}),
    focus: (totals: Totals, action?: Options['action']) =>
      notify('focus', 'Focus complete', {totals, action, duration: 10500}),
    preview: () => notify('focus', 'Focus complete', {description: 'Preview'})
  }
)

export function Alerts() {
  return <Toaster position="top-right" offset={20} mobileOffset={20} visibleToasts={3} gap={8} theme="dark" />
}
