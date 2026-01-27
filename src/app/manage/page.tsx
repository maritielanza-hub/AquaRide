'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Boat {
    id: number
    name: string
    serialNumber?: string | null
    type?: string
    status: 'AVAILABLE' | 'CHECKED_OUT'
    active: boolean
}

export default function ManageBoats() {
    const [boats, setBoats] = useState<Boat[]>([])
    const [newBoatName, setNewBoatName] = useState('')
    const [newSerialNumber, setNewSerialNumber] = useState('')
    const [newBoatType, setNewBoatType] = useState('')
    const [selectedImage, setSelectedImage] = useState<File | null>(null)
    const [editingBoatId, setEditingBoatId] = useState<number | null>(null)
    const [showInactive, setShowInactive] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchBoats()
    }, [])

    const fetchBoats = async () => {
        try {
            const res = await fetch('/api/boats?all=true')
            if (!res.ok) {
                throw new Error(`Failed to fetch boats: ${res.statusText}`)
            }
            const data = await res.json()
            if (Array.isArray(data)) {
                setBoats(data)
                setError(null)
            } else {
                throw new Error('Received invalid data format from server')
            }
        } catch (error) {
            console.error('Failed to fetch boats:', error)
            setError(error instanceof Error ? error.message : 'An unknown error occurred')
        } finally {
            setLoading(false)
        }
    }

    const handleAddBoat = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newBoatName.trim()) return

        setSubmitting(true)
        try {
            const formData = new FormData()
            formData.append('name', newBoatName)
            if (newSerialNumber) formData.append('serialNumber', newSerialNumber)
            if (newBoatType) formData.append('type', newBoatType)
            if (selectedImage) {
                formData.append('image', selectedImage)
            }

            const url = editingBoatId ? `/api/boats/manage/${editingBoatId}` : '/api/boats/manage'
            const method = editingBoatId ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method: method,
                body: formData
            })

            if (res.ok) {
                setNewBoatName('')
                setNewSerialNumber('')
                setNewBoatType('')
                setSelectedImage(null)
                setEditingBoatId(null)
                const fileInput = document.getElementById('boat-image') as HTMLInputElement
                if (fileInput) fileInput.value = ''
                fetchBoats()
            } else {
                const err = await res.json()
                alert(`Error: ${err.error}`)
            }
        } catch (error) {
            alert(editingBoatId ? 'Failed to update boat' : 'Failed to add boat')
        } finally {
            setSubmitting(false)
        }
    }

    const handleEditClick = (boat: Boat) => {
        setEditingBoatId(boat.id)
        setNewBoatName(boat.name)
        setNewSerialNumber(boat.serialNumber || '')
        setNewBoatType(boat.type || '')
        setSelectedImage(null)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleCancelEdit = () => {
        setEditingBoatId(null)
        setNewBoatName('')
        setNewSerialNumber('')
        setNewBoatType('')
        setSelectedImage(null)
    }

    const handleRemoveBoat = async (id: number) => {
        if (!confirm('Are you sure you want to remove this boat from the fleet?')) return

        try {
            const res = await fetch(`/api/boats/manage/${id}`, {
                method: 'DELETE'
            })

            if (res.ok) {
                fetchBoats()
            } else {
                const err = await res.json()
                alert(`Error: ${err.error}`)
            }
        } catch (error) {
            alert('Failed to remove boat')
        }
    }

    const handleRestoreBoat = async (id: number) => {
        try {
            const formData = new FormData()
            formData.append('active', 'true')

            const res = await fetch(`/api/boats/manage/${id}`, {
                method: 'PUT',
                body: formData
            })

            if (res.ok) {
                fetchBoats()
            } else {
                const err = await res.json()
                alert(`Error: ${err.error}`)
            }
        } catch (error) {
            alert('Failed to restore boat')
        }
    }

    if (loading) {
        return <main><p style={{ textAlign: 'center', marginTop: '2rem' }}>Loading fleet data...</p></main>
    }

    if (error) {
        return (
            <main>
                <Link href="/" className="back-link">
                    ← Back to Fleet
                </Link>
                <div className="card" style={{ border: '1px solid var(--status-busy)', padding: '2rem', textAlign: 'center', marginTop: '1rem' }}>
                    <span className="material-icons" style={{ fontSize: '3rem', color: 'var(--status-busy)', marginBottom: '1rem' }}>error_outline</span>
                    <h3 style={{ marginBottom: '0.5rem' }}>Connection Error</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
                    <button onClick={fetchBoats} className="btn btn-primary">Try Again</button>
                </div>
            </main>
        )
    }

    const sortedBoats = [...boats].sort((a, b) => a.name.localeCompare(b.name))
    const activeBoats = sortedBoats.filter(b => b.active)
    const inactiveBoats = sortedBoats.filter(b => !b.active)

    return (
        <main style={{ maxWidth: '600px' }}>
            <Link href="/" className="back-link">
                ← Back to Fleet
            </Link>

            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Fleet Management</h2>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{editingBoatId ? 'Edit Boat' : 'Add New Boat'}</h3>
                    {editingBoatId && (
                        <button
                            onClick={handleCancelEdit}
                            style={{
                                background: 'transparent',
                                border: '1px solid var(--border-color)',
                                color: 'var(--text-secondary)',
                                padding: '0.25rem 0.5rem',
                                borderRadius: '0.5rem',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                            }}
                        >
                            Cancel
                        </button>
                    )}
                </div>
                <form className="form" onSubmit={handleAddBoat}>
                    <div className="form-group">
                        <label htmlFor="boatName" style={{ display: 'block', fontSize: '0.9rem' }}>Boat Name</label>
                        <input
                            id="boatName"
                            type="text"
                            className="input"
                            placeholder="Enter boat name (e.g. Sea Ray 190)"
                            value={newBoatName}
                            onChange={(e) => setNewBoatName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="serialNumber" style={{ display: 'block', fontSize: '0.9rem' }}>Serial Number</label>
                        <input
                            id="serialNumber"
                            type="text"
                            className="input"
                            placeholder="Enter Serial Number"
                            value={newSerialNumber}
                            onChange={(e) => setNewSerialNumber(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="boatType" style={{ display: 'block', fontSize: '0.9rem' }}>Boat Type (Optional)</label>
                        <input
                            id="boatType"
                            type="text"
                            className="input"
                            placeholder="Enter boat type (e.g. Pontoon, Speedboat)"
                            value={newBoatType}
                            onChange={(e) => setNewBoatType(e.target.value)}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.9rem' }}>Boat Image (Optional)</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ position: 'relative', display: 'flex', gap: '0.75rem' }}>
                                {/* Upload Option */}
                                <div style={{ flex: 1, position: 'relative' }}>
                                    <input
                                        type="file"
                                        id="boat-image-upload"
                                        accept="image/*"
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
                                        htmlFor="boat-image-upload"
                                        className="btn btn-secondary"
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            gap: '0.5rem',
                                            border: '1px solid var(--border-color)',
                                            background: 'rgba(255,255,255,0.03)',
                                            padding: '0.5rem'
                                        }}
                                    >
                                        <span className="material-icons" style={{ fontSize: '1.1rem' }}>upload</span>
                                        <span style={{ fontSize: '0.8rem' }}>Upload</span>
                                    </label>
                                </div>

                                {/* Take Photo Option */}
                                <div style={{ flex: 1, position: 'relative' }}>
                                    <input
                                        type="file"
                                        id="boat-image-capture"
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
                                        htmlFor="boat-image-capture"
                                        className="btn btn-secondary"
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            gap: '0.5rem',
                                            border: '1px solid var(--border-color)',
                                            background: 'rgba(255,255,255,0.03)',
                                            padding: '0.5rem'
                                        }}
                                    >
                                        <span className="material-icons" style={{ fontSize: '1.1rem' }}>photo_camera</span>
                                        <span style={{ fontSize: '0.8rem' }}>Take Photo</span>
                                    </label>
                                </div>
                            </div>

                            {selectedImage && (
                                <p style={{ fontSize: '0.75rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'rgba(45, 212, 191, 0.05)', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid rgba(45, 212, 191, 0.1)' }}>
                                    <span className="material-icons" style={{ fontSize: '1rem' }}>check_circle</span>
                                    {selectedImage.name} selected
                                </p>
                            )}
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? (editingBoatId ? 'Updating...' : 'Adding...') : (editingBoatId ? 'Update Boat' : 'Add Boat to Fleet')}
                    </button>
                </form>
            </div>

            <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Active Fleet</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {activeBoats.map((boat) => (
                    <div key={boat.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                        <div>
                            <p style={{ fontWeight: 600 }}>{boat.name} {boat.serialNumber && <span style={{ fontWeight: 400, opacity: 0.6, fontSize: '0.85rem' }}>- #{boat.serialNumber}</span>}</p>
                            {boat.type && <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{boat.type}</p>}
                            <span className={`status-badge ${boat.status === 'AVAILABLE' ? 'status-available' : 'status-checked-out'}`} style={{ fontSize: '0.65rem' }}>
                                {boat.status}
                            </span>
                        </div>
                        {boat.status === 'AVAILABLE' && (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    onClick={() => handleEditClick(boat)}
                                    style={{
                                        background: 'rgba(14, 165, 233, 0.1)',
                                        color: '#0ea5e9',
                                        border: '1px solid rgba(14, 165, 233, 0.2)',
                                        padding: '0.5rem 0.75rem',
                                        borderRadius: '0.5rem',
                                        fontSize: '0.8rem',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleRemoveBoat(boat.id)}
                                    style={{
                                        background: 'rgba(244, 63, 94, 0.1)',
                                        color: 'var(--status-busy)',
                                        border: '1px solid rgba(244, 63, 94, 0.2)',
                                        padding: '0.5rem 0.75rem',
                                        borderRadius: '0.5rem',
                                        fontSize: '0.8rem',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Remove
                                </button>
                            </div>
                        )}
                    </div>
                ))}

                {activeBoats.length === 0 && (
                    <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>No active boats in the fleet.</p>
                )}
            </div>

            {inactiveBoats.length > 0 && (
                <div style={{ marginTop: '2rem' }}>
                    <button
                        onClick={() => setShowInactive(!showInactive)}
                        style={{
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid var(--border-color)',
                            padding: '1rem',
                            borderRadius: '1rem',
                            cursor: 'pointer',
                            color: 'var(--text-secondary)',
                            fontWeight: 600
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span className="material-icons" style={{ fontSize: '1.2rem' }}>
                                {showInactive ? 'expand_more' : 'chevron_right'}
                            </span>
                            Inactive Fleet ({inactiveBoats.length})
                        </div>
                    </button>

                    {showInactive && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                            {inactiveBoats.map((boat) => (
                                <div key={boat.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', opacity: 0.6 }}>
                                    <div>
                                        <p style={{ fontWeight: 600 }}>{boat.name} {boat.serialNumber && <span style={{ fontWeight: 400, opacity: 0.6, fontSize: '0.85rem' }}>- #{boat.serialNumber}</span>}</p>
                                        {boat.type && <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{boat.type}</p>}
                                        <span className="status-badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.65rem' }}>
                                            INACTIVE
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            onClick={() => handleRestoreBoat(boat.id)}
                                            style={{
                                                background: 'rgba(45, 212, 191, 0.1)',
                                                color: 'var(--status-available)',
                                                border: '1px solid rgba(45, 212, 191, 0.2)',
                                                padding: '0.5rem 0.75rem',
                                                borderRadius: '0.5rem',
                                                fontSize: '0.8rem',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Restore to Active
                                        </button>
                                        <button
                                            onClick={() => handleRemoveBoat(boat.id)}
                                            style={{
                                                background: 'rgba(244, 63, 94, 0.1)',
                                                color: 'var(--status-busy)',
                                                border: '1px solid rgba(244, 63, 94, 0.2)',
                                                padding: '0.5rem 0.75rem',
                                                borderRadius: '0.5rem',
                                                fontSize: '0.8rem',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Delete Permanently
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </main>
    )
}
