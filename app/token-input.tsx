'use client'

import { useId, useState } from 'react'
import styles from './step-panel.module.css'

type Props = {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

/** Optional bearer token field; leave empty to fall back to the server config. */
export function TokenInput({ value, onChange, disabled }: Props) {
  const id = useId()
  const [visible, setVisible] = useState(false)

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.fieldLabel}>
        Bearer token (optional)
      </label>
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className={styles.input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="eyJhbGciOi…"
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
      />
      <button
        type="button"
        className={styles.button}
        onClick={() => setVisible((current) => !current)}
        disabled={disabled}
        aria-label={visible ? 'Hide token' : 'Show token'}
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
