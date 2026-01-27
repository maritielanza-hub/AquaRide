import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idParam } = await params
        const id = Number(idParam)

        if (isNaN(id)) {
            return NextResponse.json({ error: 'Invalid boat ID' }, { status: 400 })
        }

        // Check if boat exists and is available
        const boat = await prisma.boat.findUnique({
            where: { id }
        })

        if (!boat) {
            return NextResponse.json({ error: 'Boat not found' }, { status: 404 })
        }

        if (boat.status !== 'AVAILABLE') {
            return NextResponse.json({ error: 'Cannot remove a boat that is currently checked out' }, { status: 400 })
        }

        // Check if boat has rental history
        const rentalCount = await prisma.rental.count({
            where: { boatId: id }
        })

        if (rentalCount > 0) {
            // Soft delete
            await prisma.boat.update({
                where: { id },
                data: { active: false }
            })
            return NextResponse.json({ message: 'Boat moved to inactive fleet' })
        } else {
            // Hard delete
            await prisma.boat.delete({
                where: { id }
            })
            return NextResponse.json({ message: 'Boat removed successfully' })
        }
    } catch (error: any) {
        console.error('Error removing boat:', error)
        return NextResponse.json({ error: error.message || 'Failed to remove boat. It might have rental history.' }, { status: 500 })
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idParam } = await params
        const id = Number(idParam)

        if (isNaN(id)) {
            return NextResponse.json({ error: 'Invalid boat ID' }, { status: 400 })
        }

        const formData = await request.formData()
        const name = formData.get('name') as string | null
        const serialNumber = formData.get('serialNumber') as string | null
        const type = formData.get('type') as string | null
        const activeStr = formData.get('active') as string | null
        const imageFile = formData.get('image') as File | null

        const updateData: any = {}
        if (name !== null) {
            if (!name) return NextResponse.json({ error: 'Boat name is required' }, { status: 400 })
            updateData.name = name
        }
        if (serialNumber !== null) {
            if (!serialNumber) return NextResponse.json({ error: 'Serial number is required' }, { status: 400 })
            updateData.serialNumber = serialNumber
        }
        if (type !== null) updateData.type = type
        if (activeStr !== null) updateData.active = activeStr === 'true'

        let imageUrl = undefined

        if (imageFile) {
            const buffer = Buffer.from(await imageFile.arrayBuffer())
            const filename = Date.now() + '_' + imageFile.name.replaceAll(' ', '_')

            // Note: In a real app we'd verify the upload dir exists or use a storage service
            const path = await import('path')
            const { writeFile } = await import('fs/promises')
            const uploadDir = path.join(process.cwd(), 'public/uploads')

            await writeFile(path.join(uploadDir, filename), buffer)
            imageUrl = `/uploads/${filename}`
            updateData.imageUrl = imageUrl
        }

        const updatedBoat = await prisma.boat.update({
            where: { id },
            data: updateData
        })

        return NextResponse.json(updatedBoat)
    } catch (error: any) {
        console.error('Error updating boat:', error)
        return NextResponse.json({ error: error.message || 'Failed to update boat' }, { status: 500 })
    }
}
