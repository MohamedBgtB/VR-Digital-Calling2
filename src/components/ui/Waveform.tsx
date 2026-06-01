'use client'
import { useEffect, useState } from 'react'

interface WaveformProps {
  active?: boolean
  bars?: number
  color?: string
  height?: number
}

export function Waveform({ active = true, bars = 8, color = '#6366f1', height = 32 }: WaveformProps) {
  if (!active) {
    return (
      <div className="flex items-center gap-[2px]" style={{ height }}>
        {Array(bars).fill(0).map((_, i) => (
          <div key={i} style={{ width: 3, height: 4, background: color, borderRadius: 2, opacity: 0.4 }} />
        ))}
      </div>
    )
  }
  return (
    <div className="flex items-center gap-[2px]" style={{ height }}>
      {Array(bars).fill(0).map((_, i) => (
        <div
          key={i}
          className="wave-bar"
          style={{
            width: 3,
            height: height * 0.8,
            background: color,
            borderRadius: 2,
            transformOrigin: 'bottom',
            animationDelay: `${(i % 5) * 0.1}s`,
          }}
        />
      ))}
    </div>
  )
}
