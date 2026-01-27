'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

const CHECKLIST_ITEMS = [
    'Life Jackets (correct qty/size)',
    'Emergency Flag',
    'First Aid Kit',
    'Fire Extinguisher',
    'Anchor & Line',
    'Fuel Level (Accounted for)'
]

export default function CheckinPage() {
    const router = useRouter()
    const params = useParams()
    const boatId = params.boatId

    const [boat, setBoat] = useState<any>(null)
    const [postCheckNotes, setPostCheckNotes] = useState('')
    const [hasNewDamage, setHasNewDamage] = useState(false)
    const [checklist, setChecklist] = useState<Record<string, boolean>>(
        CHECKLIST_ITEMS.reduce((acc, item) => ({ ...acc, [item]: false }), {})
    )
    const [selectedImage, setSelectedImage] = useState<File | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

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

    const handleChecklistChange = (item: string) => {
        setChecklist(prev => ({ ...prev, [item]: !prev[item] }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validate checklist
        const unchecked = Object.entries(checklist).filter(([_, checked]) => !checked)
        if (unchecked.length > 0) {
            if (!confirm(`Warning: The following items are NOT accounted for: \n${unchecked.map(([k]) => `- ${k}`).join('\n')}\n\nComplete checkin anyway?`)) {
                return
            }
        }

        setSubmitting(true)

        // Format notes to include checklist and damage status
        const checklistSummary = Object.entries(checklist)
            .map(([item, checked]) => `${checked ? '[✓]' : '[ ]'} ${item}`)
            .join('\n')

        const damageStatus = hasNewDamage ? '!!! NEW DAMAGES REPORTED !!!' : 'No new damages reported.'

        const finalNotes = `--- RETURN STATUS ---\n${damageStatus}\n\n--- RETURN CHECKLIST ---\n${checklistSummary}\n\n--- ADDITIONAL NOTES ---\n${postCheckNotes}`

        try {
            const rentalId = boat.rentals[0]?.id

            const formData = new FormData()
            formData.append('rentalId', String(rentalId))
            formData.append('postCheckNotes', finalNotes)
            if (selectedImage) {
                formData.append('image', selectedImage)
            }

            const res = await fetch('/api/checkin', {
                method: 'POST',
                body: formData
            })

            if (res.ok) {
                router.push('/')
                router.refresh()
            } else {
                const err = await res.json()
                alert(`Error: ${err.error}`)
            }
        } catch (error) {
            alert('Failed to checkin boat')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <main><p>Loading rental details...</p></main>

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

    if (!boat || boat.status !== 'CHECKED_OUT') {
        return (
            <main>
                <p>This boat is not currently checked out.</p>
                <Link href="/" className="btn btn-secondary" style={{ marginTop: '1rem' }}>Return Home</Link>
            </main>
        )
    }

    const activeRental = boat.rentals[0]

    return (
        <main className="animate-fade-in">
            <Link href="/" className="back-link">
                ← Back to Fleet
            </Link>

            <h2 style={{ marginBottom: '0.25rem' }}>Checkin: {boat.name}</h2>
            <p style={{ color: '#94a3b8', marginBottom: '1rem', fontSize: '0.875rem' }}>
                Complete the post-rental inspection.
            </p>

            <div className="card" style={{ background: 'rgba(255,255,255,0.03)', marginBottom: '1.5rem' }}>
                <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Current Renter</p>
                <p style={{ fontWeight: 600 }}>{activeRental.customerName}</p>
                <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: '#94a3b8' }}>Checked out at</p>
                <p style={{ fontWeight: 500 }}>{new Date(activeRental.startTime).toLocaleString()}</p>
            </div>

            <form className="form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Return Checklist</label>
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

                <div className="form-group" style={{ marginTop: '0.5rem' }}>
                    <label className="checklist-item" style={{ padding: '0.75rem', background: hasNewDamage ? 'rgba(244, 63, 94, 0.1)' : 'rgba(255,255,255,0.03)', borderRadius: '0.75rem', border: `1px solid ${hasNewDamage ? 'var(--status-busy)' : 'var(--border-color)'}` }}>
                        <input
                            type="checkbox"
                            checked={hasNewDamage}
                            onChange={() => setHasNewDamage(!hasNewDamage)}
                            style={{ accentColor: 'var(--status-busy)' }}
                        />
                        <span style={{ color: hasNewDamage ? 'var(--status-busy)' : 'var(--text-primary)', fontWeight: hasNewDamage ? 700 : 400 }}>
                            NEW DAMAGES FOUND
                        </span>
                    </label>
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Check-in Photo (Optional)</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="file"
                            id="checkin-image"
                            accept="image/*"
                            capture="environment"
                            onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                    setSelectedImage(e.target.files[0])
                                }
                            }}
                            style={{
                                position: 'absolute',
                                opacity: 0,
                                width: '0.1px',
                                height: '0.1px',
                                overflow: 'hidden',
                                zIndex: -1
                            }}
                        />
                        <label
                            htmlFor="checkin-image"
                            className="btn btn-secondary"
                            style={{
                                width: '100%',
                                display: 'flex',
                                gap: '0.5rem',
                                border: '1px solid var(--border-color)',
                                background: selectedImage ? 'rgba(45, 212, 191, 0.05)' : 'rgba(255,255,255,0.03)',
                                color: selectedImage ? 'var(--primary)' : 'var(--text-primary)'
                            }}
                        >
                            <span className="material-icons" style={{ fontSize: '1.2rem' }}>
                                {selectedImage ? 'photo_camera' : 'add_a_photo'}
                            </span>
                            {selectedImage ? 'Change Photo' : 'Capture Check-in Photo'}
                        </label>
                        {selectedImage && (
                            <p style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <span className="material-icons" style={{ fontSize: '1rem' }}>check_circle</span>
                                Photo captured successfully
                            </p>
                        )}
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="notes">Post-check Notes / Damage Details</label>
                    <textarea
                        id="notes"
                        className="input"
                        placeholder="e.g. Scratches on propeller, hull clean..."
                        value={postCheckNotes}
                        onChange={(e) => setPostCheckNotes(e.target.value)}
                    />
                </div>

                <button
                    type="submit"
                    className={`btn ${hasNewDamage ? 'btn-secondary' : 'btn-primary'}`}
                    style={{
                        gap: '0.5rem',
                        ...(hasNewDamage ? { background: 'var(--status-busy)', color: 'white' } : {})
                    }}
                    disabled={submitting}
                >
                    <span className="material-icons">check</span>
                    {submitting ? 'Processing...' : 'Complete Checkin & End Time'}
                </button>
            </form>
        </main>
    )
}
