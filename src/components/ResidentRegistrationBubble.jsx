import React from 'react'
import styles from './GTABoardingPassBubble.module.css'

export default function ResidentRegistrationBubble({ paused = false }) {
  return (
    <a className={`${styles.bubble} ${styles.resident}`} href={`${import.meta.env.BASE_URL}resident-registration/`}
      aria-label="Vault 76 Resident Registration — create your resident ID" data-paused={paused}>
      <span className={styles.vaultLabel}>VAULT</span>
      <span className={styles.vaultNumber}>76</span>
      <span className={styles.residentLabel}>RESIDENT ID</span>
    </a>
  )
}
