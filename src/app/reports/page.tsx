'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Rental {
    id: number
    customerName: string
    customerPhone: string | null
    startTime: string
    endTime: string | null
    preCheckNotes: string
    postCheckNotes: string | null
    signature: string | null
    checkinImage: string | null
    boat: {
        name: string
        serialNumber?: string | null
    }
}

export default function ReportsPage() {
    const [rentals, setRentals] = useState<Rental[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchRentals()
    }, [])

    const fetchRentals = async () => {
        try {
            const res = await fetch('/api/reports')
            const data = await res.json()
            setRentals(data)
        } catch (error) {
            console.error('Failed to fetch rentals:', error)
        } finally {
            setLoading(false)
        }
    }

    const formatDateTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const getStatusDisplay = (rental: Rental) => {
        if (!rental.endTime) return <span className="status-badge status-checked-out">Active</span>

        const notes = rental.postCheckNotes || ''
        const hasDamage = notes.includes('!!! NEW DAMAGES REPORTED !!!')
        const hasMissingItems = notes.includes('[ ]') // Checklist item not checked

        if (hasDamage) {
            return <span className="status-badge status-busy">Damage Reported</span>
        }
        if (hasMissingItems) {
            return <span className="status-badge status-warning">Missing Items</span>
        }

        return <span className="status-badge status-available">Completed</span>
    }

    const downloadCSV = () => {
        if (rentals.length === 0) return

        const headers = [
            'Boat Name',
            'Serial Number',
            'Customer Name',
            'Phone',
            'Start Time',
            'End Time',
            'Pre-Check Notes',
            'Post-Check Notes',
            'Signature (Base64)'
        ]

        const escapeCSV = (val: any) => {
            const str = String(val ?? '')
            return `"${str.replace(/"/g, '""')}"`
        }

        const rows = rentals.map(r => [
            escapeCSV(r.boat.name),
            escapeCSV(r.boat.serialNumber),
            escapeCSV(r.customerName),
            escapeCSV(r.customerPhone),
            escapeCSV(new Date(r.startTime).toLocaleString()),
            escapeCSV(r.endTime ? new Date(r.endTime).toLocaleString() : 'Active'),
            escapeCSV(r.preCheckNotes),
            escapeCSV(r.postCheckNotes),
            escapeCSV(r.signature)
        ])

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.setAttribute('href', url)
        link.setAttribute('download', `boat_rental_reports_${new Date().toISOString().split('T')[0]}.csv`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    if (loading) {
        return <main><p style={{ textAlign: 'center', marginTop: '2rem' }}>Loading reports...</p></main>
    }

    return (
        <main style={{ maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <Link href="/" className="back-link" style={{ marginBottom: 0 }}>
                    ← Back to Fleet
                </Link>

                {rentals.length > 0 && (
                    <button
                        onClick={downloadCSV}
                        className="btn"
                        style={{
                            width: 'auto',
                            padding: '0.5rem 1rem',
                            fontSize: '0.875rem',
                            background: 'rgba(45, 212, 191, 0.1)',
                            color: 'var(--primary)',
                            border: '1px solid rgba(45, 212, 191, 0.2)',
                            display: 'flex',
                            gap: '0.5rem'
                        }}
                    >
                        <span className="material-icons" style={{ fontSize: '1.2rem' }}>download</span>
                        Download CSV
                    </button>
                )}
            </div>

            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Rental Reports</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {rentals.map((rental, index) => (
                    <div
                        key={rental.id}
                        className="card animate-fade-in"
                        style={{ animationDelay: `${index * 0.05}s` } as any}
                    >
                        <div className="card-header" style={{ marginBottom: '0.5rem' }}>
                            <div>
                                <h3 style={{ fontSize: '1.1rem' }}>
                                    {rental.boat.name}
                                    {rental.boat.serialNumber && <span style={{ fontWeight: 400, opacity: 0.6, fontSize: '0.9rem' }}> (#{rental.boat.serialNumber})</span>}
                                    - {rental.customerName}
                                </h3>
                                {rental.customerPhone && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{rental.customerPhone}</p>}
                            </div>
                            {getStatusDisplay(rental)}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.875rem', marginBottom: '1rem' }}>
                            <div>
                                <p style={{ color: 'var(--text-secondary)' }}>Checked Out</p>
                                <p style={{ fontWeight: 500 }}>{formatDateTime(rental.startTime)}</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-secondary)' }}>Checked In</p>
                                <p style={{ fontWeight: 500 }}>{rental.endTime ? formatDateTime(rental.endTime) : '---'}</p>
                            </div>
                        </div>

                        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Pre-Check Notes:</p>
                            <p style={{ marginBottom: '0.75rem', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{rental.preCheckNotes || 'None recorded'}</p>

                            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Post-Check Notes:</p>
                            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.4', marginBottom: rental.signature ? '1rem' : 0 }}>{rental.postCheckNotes || 'None recorded'}</div>

                            {rental.signature && (
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.75rem' }}>Renter Initials (Agreed to Terms):</p>
                                    <img
                                        src={rental.signature}
                                        alt="Renter Initials"
                                        style={{
                                            maxHeight: '60px',
                                            background: 'rgba(255,255,255,0.05)',
                                            borderRadius: '0.4rem',
                                            padding: '0.25rem'
                                        }}
                                    />
                                </div>
                            )}

                            {rental.checkinImage && (
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem', marginTop: '1rem' }}>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.75rem' }}>Check-in Inspection Photo:</p>
                                    <img
                                        src={rental.checkinImage}
                                        alt="Check-in Inspection"
                                        style={{
                                            maxWidth: '100%',
                                            maxHeight: '200px',
                                            background: 'rgba(255,255,255,0.05)',
                                            borderRadius: '0.4rem',
                                            padding: '0.25rem',
                                            display: 'block'
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {rentals.length === 0 && (
                <p style={{ textAlign: 'center', color: '#94a3b8' }}>No rental history found.</p>
            )}
        </main>
    )
}
