'use client'

import { useRef } from 'react'
import styles from './step-panel.module.css'

type Props = {
  file: File | null
  onChange: (file: File) => void
  disabled?: boolean
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FilePicker({ file, onChange, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        hidden
        onChange={(event) => {
          const next = event.target.files?.[0]
          if (next) onChange(next)
        }}
      />
      <button
        type="button"
        className={styles.button}
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
      >
        {file ? 'Choose another file' : 'Choose file'}
      </button>
      {file && (
        <span className={styles.fileName}>
          <strong>{file.name}</strong> ({formatSize(file.size)})
        </span>
      )}
    </>
  )
}
