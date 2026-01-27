import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { writeFile } from 'fs/promises'
import path from 'path'

export async function POST(request: Request) {
    try {
        const formData = await request.formData()
        const rentalIdStr = formData.get('rentalId') as string
        const postCheckNotes = formData.get('postCheckNotes') as string
        const imageFile = formData.get('image') as File | null

        const rentalId = rentalIdStr ? Number(rentalIdStr) : null

        if (!rentalId) {
            return NextResponse.json({ error: 'Missing rental ID' }, { status: 400 })
        }

        let checkinImage = null

        if (imageFile) {
            const buffer = Buffer.from(await imageFile.arrayBuffer())
            const filename = `checkin_${Date.now()}_${imageFile.name.replaceAll(' ', '_')}`
            const uploadDir = path.join(process.cwd(), 'public/uploads')
            await writeFile(path.join(uploadDir, filename), buffer)
            checkinImage = `/uploads/${filename}`
        }

        const updatedRental = await prisma.$transaction(async (tx) => {
            // 1. Find the active rental
            const rental = await tx.rental.findUnique({
                where: { id: rentalId },
                include: { boat: true },
            })

            if (!rental || rental.endTime) {
                throw new Error('Rental is not found or already ended')
            }

            // 2. Update rental with end time, notes, and image
            const updated = await tx.rental.update({
                where: { id: rentalId },
                data: {
                    endTime: new Date(),
                    postCheckNotes,
                    checkinImage
                },
            })

            // 3. Update boat status to AVAILABLE
            await tx.boat.update({
                where: { id: rental.boatId },
                data: { status: 'AVAILABLE' },
            })

            return updated
        })

        return NextResponse.json(updatedRental)
    } catch (error: any) {
        console.error('Error checking in boat:', error)
        return NextResponse.json({ error: error.message || 'Failed to checkin boat' }, { status: 500 })
    }
}
