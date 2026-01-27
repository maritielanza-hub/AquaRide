'use client'

import { useState } from 'react'
import Link from 'next/link'
import LiveClock from './LiveClock'

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    return (
        <div style={{ position: 'sticky', top: 0, zIndex: 100 }}>
            <header>
                <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="material-icons" style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>sailing</span>
                    <h1 className="desktop-title">Boat Rental and Operations Pro</h1>
                    <h1 className="mobile-title">B.R.O. Pro</h1>
                </Link>

                <div className="clock-container">
                    <LiveClock />
                </div>

                <div className="nav-container">
                    <nav className="desktop-only">
                        <Link href="/reports" className="nav-link">Reports</Link>
                        <Link href="/manage" className="nav-link">Fleet</Link>
                    </nav>
                    <button
                        className="mobile-only menu-button"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label="Toggle menu"
                    >
                        <span className="material-icons">{isMenuOpen ? 'close' : 'menu'}</span>
                    </button>
                </div>
            </header>

            {isMenuOpen && (
                <div className="mobile-menu-dropdown animate-fade-in">
                    <Link href="/reports" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                        <span className="material-icons">assessment</span>
                        Reports
                    </Link>
                    <Link href="/manage" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                        <span className="material-icons">directions_boat</span>
                        Fleet
                    </Link>
                </div>
            )}
        </div>
    )
}
