'use client'

export default function RentalAgreement() {
    return (
        <main style={{ maxWidth: '800px', margin: '0 auto', background: 'white', color: 'black', padding: '2rem', fontFamily: 'serif', lineHeight: '1.6' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'black' }}>BRO PRO RENTAL AGREEMENT</h1>
                <p>Safety First, Fun Always</p>
            </div>

            <section style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', borderBottom: '1px solid #ccc', paddingBottom: '0.25rem', marginBottom: '0.5rem', color: 'black' }}>1. THE PARTIES</h2>
                <p>This Boat Rental Agreement ("Agreement") is made between the Boat Owner/Rental Company and the Renter specified in the rental record.</p>
            </section>

            <section style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', borderBottom: '1px solid #ccc', paddingBottom: '0.25rem', marginBottom: '0.5rem', color: 'black' }}>2. RENTAL TERM & EQUIPMENT</h2>
                <p>The Owner agrees to rent the specified watercraft and safety equipment to the Renter for the duration specified in the checkout record. Safety equipment includes but is not limited to: Life Jackets, Emergency Flag, First Aid Kit, and Fire Extinguisher.</p>
            </section>

            <section style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', borderBottom: '1px solid #ccc', paddingBottom: '0.25rem', marginBottom: '0.5rem', color: 'black' }}>3. RENTER'S RESPONSIBILITIES</h2>
                <ul style={{ paddingLeft: '1.5rem' }}>
                    <li>Renter must be at least 21 years of age and possess a valid driver's license.</li>
                    <li>Renter agrees to operate the watercraft in a safe and responsible manner.</li>
                    <li>Renter agrees to follow all local, state, and federal boating laws.</li>
                    <li>Renter is responsible for any damage to the watercraft or equipment during the rental term.</li>
                    <li>No alcohol or illegal substances are permitted on the watercraft.</li>
                </ul>
            </section>

            <section style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', borderBottom: '1px solid #ccc', paddingBottom: '0.25rem', marginBottom: '0.5rem', color: 'black' }}>4. SAFETY CHECKLIST</h2>
                <p>Prior to departure, the Renter has inspected the watercraft and confirmed that all safety equipment is present and in good working order as indicated on the digital Pre-Check List.</p>
            </section>

            <section style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', borderBottom: '1px solid #ccc', paddingBottom: '0.25rem', marginBottom: '0.5rem', color: 'black' }}>5. LIABILITY RELEASE</h2>
                <p>The Renter agrees to indemnify and hold harmless the Owner from any and all claims, actions, suits, procedures, costs, expenses, damages, and liabilities, including attorney's fees, brought as a result of Renter's use of the watercraft.</p>
            </section>

            <section style={{ marginTop: '3rem', borderTop: '2px solid black', paddingTop: '1rem' }}>
                <p style={{ fontStyle: 'italic', fontSize: '0.9rem' }}>By initialing the digital checkout form, the Renter acknowledges that they have read, understood, and agreed to the terms of this Boat Rental Agreement.</p>
            </section>

            <div style={{ marginTop: '3rem', textAlign: 'center' }}>
                <button
                    onClick={() => window.print()}
                    style={{
                        padding: '0.5rem 1rem',
                        cursor: 'pointer',
                        background: '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        display: 'print-none'
                    }}
                    className="print-hide"
                >
                    Print Agreement
                </button>
            </div>

            <style jsx>{`
                @media print {
                    .print-hide {
                        display: none !important;
                    }
                }
            `}</style>
        </main>
    )
}
