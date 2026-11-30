import React from 'react'
import styles from './CreatorStudioShortcut.module.css'

export default function CreatorStudioShortcut({ paused = false }) {
  return (
    <a className={styles.shortcut} href={`${import.meta.env.BASE_URL}creator-studio/`}
      aria-label="WZXU Creator Studio" data-paused={paused}>
      <span className={styles.face}>
        <span className={styles.brand} aria-hidden="true">WZXU <span>✦</span></span>
        <span>Creator<br />Studio</span>
        <span className={styles.arrow} aria-hidden="true">↗</span>
      </span>
    </a>
  )
}
