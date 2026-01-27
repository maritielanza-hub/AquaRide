'use client'

import { useState, useEffect } from 'react'

export default function LiveClock() {
    const [time, setTime] = useState<Date | null>(null)

    useEffect(() => {
        setTime(new Date())
        const timer = setInterval(() => {
            setTime(new Date())
        }, 1000)

        return () => clearInterval(timer)
    }, [])

    if (!time) return null

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: 'var(--text-primary)',
            opacity: 0.9,
            lineHeight: 1.1,
            minWidth: '140px',
            textAlign: 'center'
        }}>
            <div style={{ color: 'var(--primary)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>
                {time.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
            <div>
                {time.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
    )
}
