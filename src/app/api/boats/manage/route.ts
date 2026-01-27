import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { writeFile } from 'fs/promises'
import path from 'path'

export async function POST(request: Request) {
    try {
        const formData = await request.formData()
        const name = formData.get('name') as string
        const serialNumber = formData.get('serialNumber') as string | null
        const type = formData.get('type') as string | null
        const imageFile = formData.get('image') as File | null

        if (!name || !serialNumber) {
            return NextResponse.json({ error: 'Boat name and serial number are required' }, { status: 400 })
        }

        let imageUrl = null

        if (imageFile) {
            const buffer = Buffer.from(await imageFile.arrayBuffer())
            const filename = Date.now() + '_' + imageFile.name.replaceAll(' ', '_')

            // Ensure uploads directory exists is handled by the OS/deployment or manually created
            // We just save to public/uploads
            const uploadDir = path.join(process.cwd(), 'public/uploads')

            await writeFile(path.join(uploadDir, filename), buffer)
            imageUrl = `/uploads/${filename}`
        }

        const newBoat = await prisma.boat.create({
            data: {
                name,
                serialNumber,
                type,
                status: 'AVAILABLE',
                imageUrl
            }
        })

        return NextResponse.json(newBoat)
    } catch (error: any) {
        console.error('Error adding boat:', error)
        return NextResponse.json({ error: error.message || 'Failed to add boat' }, { status: 500 })
    }
}
