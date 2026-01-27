'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Rental {
  id: number
  customerName: string
  customerPhone?: string | null
  startTime: string
  expectedReturn: string | null
  endTime: string | null
}

interface Boat {
  id: number
  name: string
  serialNumber?: string | null
  type?: string
  imageUrl?: string | null
  status: 'AVAILABLE' | 'CHECKED_OUT'
  rentals: Rental[]
}

type SortOption = 'name' | 'status'

export default function Dashboard() {
  const [boats, setBoats] = useState<Boat[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortOption>('name')

  useEffect(() => {
    fetchBoats()
  }, [])

  const fetchBoats = async () => {
    try {
      const res = await fetch('/api/boats')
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

  const sortedBoats = [...boats].sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name)
    } else {
      // Status: Checked Out first (busy), then Available
      if (a.status === b.status) return a.name.localeCompare(b.name)
      return a.status === 'CHECKED_OUT' ? -1 : 1
    }
  })

  if (loading) {
    return <main><p style={{ textAlign: 'center', marginTop: '2rem' }}>Loading boats...</p></main>
  }

  if (error) {
    return (
      <main>
        <div className="card" style={{ border: '1px solid var(--status-busy)', padding: '2rem', textAlign: 'center' }}>
          <span className="material-icons" style={{ fontSize: '3rem', color: 'var(--status-busy)', marginBottom: '1rem' }}>error_outline</span>
          <h3 style={{ marginBottom: '0.5rem' }}>Connection Error</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
          <button onClick={fetchBoats} className="btn btn-primary">Try Again</button>
        </div>
      </main>
    )
  }

  return (
    <main>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem' }}>Fleet Status</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Sort by:</span>
          <button
            onClick={() => setSortBy(prev => prev === 'name' ? 'status' : 'name')}
            className="btn"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              color: 'var(--text-primary)',
              padding: '0.4rem 0.8rem',
              fontSize: '0.875rem',
              border: '1px solid var(--border-color)',
              width: 'auto'
            }}
          >
            {sortBy === 'name' ? 'Name' : 'Status (Busy First)'}
          </button>
        </div>
      </div>

      {sortedBoats.map((boat, index) => (
        <div
          key={boat.id}
          className="card animate-fade-in"
          style={{ animationDelay: `${index * 0.1}s`, overflow: 'hidden' } as any}
        >
          <div className="card-header" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.75rem' }}>
            {boat.imageUrl && (
              <img
                src={boat.imageUrl}
                alt={boat.name}
                style={{ width: '80px', height: '80px', borderRadius: '0.5rem', objectFit: 'cover', flexShrink: 0 }}
              />
            )}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{boat.name}</h2>
                {(boat.serialNumber || boat.type) && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    {boat.serialNumber ? `#${boat.serialNumber}` : ''}
                    {boat.serialNumber && boat.type ? ' - ' : ''}
                    {boat.type || ''}
                  </p>
                )}
              </div>
              <span className={`status-badge ${boat.status === 'AVAILABLE' ? 'status-available' : 'status-checked-out'}`}>
                {boat.status === 'AVAILABLE' ? 'Available' : 'Checked Out'}
              </span>
            </div>
          </div>

          {boat.status === 'CHECKED_OUT' && boat.rentals?.[0] && (
            <div className="customer-name">
              Currently with: <strong>{boat.rentals[0].customerName}</strong>
              {boat.rentals[0].customerPhone && <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', opacity: 0.8 }}>({boat.rentals[0].customerPhone})</span>}
              <br />
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem' }}>
                <small>Since: {new Date(boat.rentals[0].startTime).toLocaleTimeString()}</small>
                {boat.rentals[0].expectedReturn && (
                  <small style={{ color: 'var(--status-warning)' }}>
                    Expected Return: {new Date(boat.rentals[0].expectedReturn).toLocaleTimeString()}
                  </small>
                )}
              </div>
            </div>
          )}

          {boat.status === 'AVAILABLE' ? (
            <Link href={`/checkout/${boat.id}`} className="btn btn-primary" style={{ gap: '0.5rem' }}>
              <span className="material-icons">add_circle</span>
              Checkout Boat
            </Link>
          ) : (
            <Link href={`/checkin/${boat.id}`} className="btn btn-secondary" style={{ gap: '0.5rem', border: '1px solid var(--status-warning)' }}>
              <span className="material-icons">login</span>
              Process Return
            </Link>
          )}
        </div>
      ))
      }

      {
        boats.length === 0 && (
          <p style={{ textAlign: 'center', color: '#94a3b8' }}>No boats found in the fleet.</p>
        )
      }
    </main >
  )
}
