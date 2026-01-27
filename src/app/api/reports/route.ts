import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
    try {
        const rentals = await prisma.rental.findMany({
            include: {
                boat: true,
            },
            orderBy: {
                startTime: 'desc',
            },
        })
        return NextResponse.json(rentals)
    } catch (error) {
        console.error('Error fetching reports:', error)
        return NextResponse.json({ error: 'Failed to fetch rental history' }, { status: 500 })
    }
}
