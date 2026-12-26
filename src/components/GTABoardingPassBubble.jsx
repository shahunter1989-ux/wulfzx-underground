import React from 'react'
import CreatorStudioShortcut from './CreatorStudioShortcut'
import ResidentRegistrationBubble from './ResidentRegistrationBubble'
import styles from './GTABoardingPassBubble.module.css'

// Build-time toggle; the standalone application remains available when false.
export const GTA_BOARDING_PASS_BUBBLE_ENABLED = import.meta.env.VITE_GTA_BOARDING_PASS_BUBBLE !== 'false'

export default function GTABoardingPassBubble({ paused = false }) {
  return (
    <div className={styles.space}>
      <nav className={styles.shortcuts} aria-label="Featured shortcuts">
        <CreatorStudioShortcut paused={paused} />
        <a className={`${styles.bubble} ${styles.skins}`} href="/card-skin-studio/"
          aria-label="WZXU Card Skin Studio" title="Open Card Skin Studio" data-paused={paused}>
          <img src="/assets/card-skin-studio.svg" width="70" height="58" alt="" />
          <span>CARD SKINS</span>
        </a>
        <a className={`${styles.bubble} ${styles.office}`} href={`${import.meta.env.BASE_URL}office/`}
          aria-label="WZXU Office" data-paused={paused}>
          <img src={`${import.meta.env.BASE_URL}assets/office-icon.svg`} width="55" height="55" alt="" />
          <span>OFFICE</span>
        </a>
        <ResidentRegistrationBubble paused={paused} />
        {GTA_BOARDING_PASS_BUBBLE_ENABLED && <a className={styles.bubble} href={`${import.meta.env.BASE_URL}gta-vi-boarding-pass/`}
          aria-label="GTA VI Boarding Pass — create your boarding pass" data-paused={paused}>
          <svg className={styles.scenery} viewBox="0 0 112 112" aria-hidden="true">
            <circle cx="76" cy="32" r="24" fill="#ffd0a0" />
            <path d="M46 40h58M45 46h60M47 52h55M52 58h44" stroke="#ff4fa3" strokeWidth="3" />
            <g fill="#21132f">
              <path d="M10 106Q22 66 19 29h4q7 44-3 78ZM21 31Q1 32-6 48q6-23 25-23Q2 13-7 23 3 4 22 22q-3-22 7-27-4 15-2 27Q43 5 55 17 36 16 27 28q24-1 29 19-15-14-30-15Z" />
              <path d="M103 112Q88 83 94 61h-3q-7 27 3 51ZM93 63q-14-4-21 7 3-15 19-12-13-12-23-5 10-14 25 2-1-17 8-20-5 12-3 21 12-12 23-3-15-2-22 9 17-1 22 14-14-10-23-10Z" />
            </g>
          </svg>
          <span className={styles.title}>GTA <span className={styles.numeral}>VI</span></span>
          <span className={styles.subtitle}>BOARDING<br />PASS</span>
        </a>}
        <a className={`${styles.bubble} ${styles.network}`} href="/network-interface/"
          aria-label="WZXU Speed Test" data-paused={paused}>
          <img src="/network-interface/network-icon.svg" width="48" height="48" alt="" />
          <span>SPEED TEST</span>
        </a>
      </nav>
    </div>
  )
}
