'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

const CHECKLIST_ITEMS = [
    'Life Jackets (correct qty/size)',
    'Emergency Flag',
    'First Aid Kit',
    'Fire Extinguisher',
    'Anchor & Line',
    'Fuel Level (Full/Sufficient)'
]

export default function CheckoutPage() {
    const router = useRouter()
    const params = useParams()
    const boatId = params.boatId

    const canvasRef = useRef<HTMLCanvasElement>(null)
    const isDrawingRef = useRef(false)

    const [boat, setBoat] = useState<any>(null)
    const [customerName, setCustomerName] = useState('')
    const [customerPhone, setCustomerPhone] = useState('')
    const [expectedReturn, setExpectedReturn] = useState('')
    const [preCheckNotes, setPreCheckNotes] = useState('')
    const [checklist, setChecklist] = useState<Record<string, boolean>>(
        CHECKLIST_ITEMS.reduce((acc, item) => ({ ...acc, [item]: false }), {})
    )
    const [submitting, setSubmitting] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [hasInitialed, setHasInitialed] = useState(false)

    useEffect(() => {
        // Default to current time + 2 hours
        const now = new Date()
        now.setHours(now.getHours() + 2)

        // Format for time input: HH:mm
        const hours = String(now.getHours()).padStart(2, '0')
        const minutes = String(now.getMinutes()).padStart(2, '0')

        setExpectedReturn(`${hours}:${minutes}`)
    }, [])

    useEffect(() => {
        async function fetchBoat() {
            try {
                const res = await fetch('/api/boats')
                if (!res.ok) {
                    throw new Error(`Failed to fetch boat: ${res.statusText}`)
                }
                const boats = await res.json()
                if (Array.isArray(boats)) {
                    const found = boats.find((b: any) => b.id === Number(boatId))
                    setBoat(found)
                    setError(null)
                } else {
                    throw new Error('Received invalid data format from server')
                }
            } catch (error) {
                console.error('Error fetching boat:', error)
                setError(error instanceof Error ? error.message : 'An unknown error occurred')
            } finally {
                setLoading(false)
            }
        }
        fetchBoat()
    }, [boatId])

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        ctx.strokeStyle = '#2dd4bf'
        ctx.lineWidth = 2
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'

        const startDrawing = (e: any) => {
            isDrawingRef.current = true
            const rect = canvas.getBoundingClientRect()
            const scaleX = canvas.width / rect.width
            const scaleY = canvas.height / rect.height
            const x = ((e.clientX || (e.touches && e.touches[0].clientX)) - rect.left) * scaleX
            const y = ((e.clientY || (e.touches && e.touches[0].clientY)) - rect.top) * scaleY
            ctx.beginPath()
            ctx.moveTo(x, y)
        }

        const draw = (e: any) => {
            if (!isDrawingRef.current) return
            e.preventDefault()
            const rect = canvas.getBoundingClientRect()
            const scaleX = canvas.width / rect.width
            const scaleY = canvas.height / rect.height
            const x = ((e.clientX || (e.touches && e.touches[0].clientX)) - rect.left) * scaleX
            const y = ((e.clientY || (e.touches && e.touches[0].clientY)) - rect.top) * scaleY
            ctx.lineTo(x, y)
            ctx.stroke()
            setHasInitialed(true)
        }

        const stopDrawing = () => {
            isDrawingRef.current = false
        }

        canvas.addEventListener('mousedown', startDrawing)
        canvas.addEventListener('mousemove', draw)
        canvas.addEventListener('mouseup', stopDrawing)
        canvas.addEventListener('mouseleave', stopDrawing)

        canvas.addEventListener('touchstart', startDrawing)
        canvas.addEventListener('touchmove', draw)
        canvas.addEventListener('touchend', stopDrawing)

        return () => {
            canvas.removeEventListener('mousedown', startDrawing)
            canvas.removeEventListener('mousemove', draw)
            canvas.removeEventListener('mouseup', stopDrawing)
            canvas.removeEventListener('mouseleave', stopDrawing)
            canvas.removeEventListener('touchstart', startDrawing)
            canvas.removeEventListener('touchmove', draw)
            canvas.removeEventListener('touchend', stopDrawing)
        }
    }, [loading])

    const handleChecklistChange = (item: string) => {
        setChecklist(prev => ({ ...prev, [item]: !prev[item] }))
    }

    const clearCanvas = () => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        setHasInitialed(false)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!hasInitialed) {
            alert('Please provide your initials to agree to the terms.')
            return
        }

        // Validate checklist
        const unchecked = Object.entries(checklist).filter(([_, checked]) => !checked)
        if (unchecked.length > 0) {
            if (!confirm(`Warning: The following safety items are not checked: \n${unchecked.map(([k]) => `- ${k}`).join('\n')}\n\nProceed anyway?`)) {
                return
            }
        }

        setSubmitting(true)

        // Capture signature from canvas
        const signature = canvasRef.current?.toDataURL('image/png')

        // Format notes to include checklist status
        const checklistSummary = Object.entries(checklist)
            .map(([item, checked]) => `${checked ? '[✓]' : '[ ]'} ${item}`)
            .join('\n')

        const finalNotes = `--- SAFETY CHECKLIST ---\n${checklistSummary}\n\n--- ADDITIONAL NOTES ---\n${preCheckNotes}`

        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    boatId: Number(boatId),
                    customerName,
                    customerPhone,
                    preCheckNotes: finalNotes,
                    expectedReturn: expectedReturn ? (() => {
                        const [hours, minutes] = expectedReturn.split(':').map(Number)
                        const d = new Date()
                        d.setHours(hours, minutes, 0, 0)
                        return d.toISOString()
                    })() : null,
                    signature: signature
                }),
            })

            if (res.ok) {
                router.push('/')
                router.refresh()
            } else {
                const err = await res.json()
                alert(`Error: ${err.error}`)
            }
        } catch (error) {
            alert('Failed to checkout boat')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <main><p>Loading boat details...</p></main>

    if (error) {
        return (
            <main>
                <Link href="/" className="back-link">
                    ← Back to Fleet
                </Link>
                <div className="card" style={{ border: '1px solid var(--status-busy)', padding: '2rem', textAlign: 'center', marginTop: '1rem' }}>
                    <h3 style={{ marginBottom: '0.5rem' }}>Connection Error</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
                    <button onClick={() => window.location.reload()} className="btn btn-primary">Try Again</button>
                </div>
            </main>
        )
    }

    if (!boat) return <main><p>Boat not found</p></main>

    return (
        <main className="animate-fade-in">
            <Link href="/" className="back-link">
                ← Back to Fleet
            </Link>

            <h2 style={{ marginBottom: '0.25rem' }}>Checkout: {boat.name}</h2>
            <p style={{ color: '#94a3b8', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                Perform a pre-check and assign to customer.
            </p>

            <form className="form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="customer">Customer Name</label>
                    <input
                        id="customer"
                        type="text"
                        className="input"
                        placeholder="e.g. John Smith"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="phone">Customer Phone (Optional)</label>
                    <input
                        id="phone"
                        type="tel"
                        className="input"
                        placeholder="e.g. 555-0123"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="return">Expected Return Time (HH:MM)</label>
                    <input
                        id="return"
                        type="time"
                        className="input"
                        required
                        value={expectedReturn}
                        onChange={(e) => setExpectedReturn(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label>Safety Checklist</label>
                    <div className="checklist">
                        {CHECKLIST_ITEMS.map((item) => (
                            <label key={item} className="checklist-item">
                                <input
                                    type="checkbox"
                                    checked={checklist[item]}
                                    onChange={() => handleChecklistChange(item)}
                                />
                                <span>{item}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="notes">Additional Pre-check Notes / Damages</label>
                    <textarea
                        id="notes"
                        className="input"
                        placeholder="e.g. Scratches on left hull..."
                        value={preCheckNotes}
                        onChange={(e) => setPreCheckNotes(e.target.value)}
                    />
                </div>

                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <label>Rental Agreement & Initial</label>
                        <Link
                            href="/rental-agreement"
                            target="_blank"
                            style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'underline', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                        >
                            <span className="material-icons" style={{ fontSize: '1rem' }}>open_in_new</span>
                            View Agreement
                        </Link>
                    </div>
                    <div style={{ position: 'relative', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '0.75rem', overflow: 'hidden' }}>
                        <canvas
                            ref={canvasRef}
                            width={400}
                            height={100}
                            style={{
                                width: '100%',
                                height: '100px',
                                cursor: 'crosshair',
                                touchAction: 'none'
                            }}
                        />
                        <button
                            type="button"
                            onClick={clearCanvas}
                            style={{
                                position: 'absolute',
                                top: '0.5rem',
                                right: '0.5rem',
                                padding: '0.25rem 0.5rem',
                                fontSize: '0.7rem',
                                background: 'rgba(255,255,255,0.1)',
                                border: 'none',
                                color: 'white',
                                borderRadius: '0.4rem',
                                cursor: 'pointer'
                            }}
                        >
                            Clear
                        </button>
                        {!hasInitialed && (
                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.3, pointerEvents: 'none', fontSize: '0.8rem' }}>
                                Sign Initials Here
                            </div>
                        )}
                    </div>
                </div>

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                    style={{ gap: '0.5rem' }}
                >
                    <span className="material-icons">schedule</span>
                    {submitting ? 'Processing...' : 'Confirm Checkout & Start Time'}
                </button>
            </form>
        </main>
    )
}
