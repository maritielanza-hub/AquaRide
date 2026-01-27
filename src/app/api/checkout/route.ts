import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
    try {
        const requestBody = await request.json()
        const { boatId, customerName, preCheckNotes, expectedReturn, signature } = requestBody

        if (!boatId || !customerName) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const rental = await prisma.$transaction(async (tx) => {
            // 1. Check if boat is already checked out
            const boat = await tx.boat.findUnique({ where: { id: boatId } })
            if (!boat || boat.status !== 'AVAILABLE') {
                throw new Error('Boat is not available')
            }

            // 2. Create rental
            const newRental = await tx.rental.create({
                data: {
                    boatId,
                    customerName,
                    customerPhone: requestBody.customerPhone,
                    preCheckNotes,
                    startTime: new Date(),
                    expectedReturn: expectedReturn ? new Date(expectedReturn) : null,
                    signature: signature || null,
                },
            })

            // 3. Update boat status
            await tx.boat.update({
                where: { id: boatId },
                data: { status: 'CHECKED_OUT' },
            })

            return newRental
        })

        return NextResponse.json(rental)
    } catch (error: any) {
        console.error('Error checking out boat:', error)
        return NextResponse.json({ error: error.message || 'Failed to checkout boat' }, { status: 500 })
    }
}
