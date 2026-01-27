import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const fetchAll = searchParams.get('all') === 'true'

        const boats = await prisma.boat.findMany({
            where: fetchAll ? {} : {
                active: true,
            },
            include: {
                rentals: {
                    where: {
                        endTime: null,
                    },
                    take: 1,
                },
            },
            orderBy: {
                name: 'asc',
            },
        })
        return NextResponse.json(boats)
    } catch (error) {
        console.error('Error fetching boats:', error)
        return NextResponse.json({ error: 'Failed to fetch boats' }, { status: 500 })
    }
}
