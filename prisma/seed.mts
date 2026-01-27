import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Clear existing data
  await prisma.rental.deleteMany()
  await prisma.boat.deleteMany()

  // Seed Boats
  const boat_1 = await prisma.boat.create({
    data: {
  "name": "Speed Boat 1 (Red)",
  "serialNumber": "SN-EM5KO",
  "type": "FAST AS F**K",
  "status": "AVAILABLE",
  "imageUrl": "/uploads/1769461557592_speedboat.png",
  "active": true
}
  })

  // Rentals for Speed Boat 1 (Red)
  await prisma.rental.create({
    data: {
  "boatId": boat_1.id,
  "customerName": "mom",
  "customerPhone": null,
  "startTime": new Date("2026-01-20T18:40:06.143Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-20T18:50:43.722Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\nno issues",
  "postCheckNotes": "--- RETURN STATUS ---\n!!! NEW DAMAGES REPORTED !!!\n\n--- RETURN CHECKLIST ---\n[ ] Life Jackets (correct qty/size)\n[ ] Emergency Flag\n[ ] First Aid Kit\n[ ] Fire Extinguisher\n[ ] Anchor & Line\n[ ] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": null,
  "checkinImage": null
}
  })

  const boat_2 = await prisma.boat.create({
    data: {
  "name": "Fan Boat",
  "serialNumber": "SN-5CVGF",
  "type": "gator hunter",
  "status": "AVAILABLE",
  "imageUrl": "/uploads/1769461671308_air_boat.png",
  "active": true
}
  })

  const boat_3 = await prisma.boat.create({
    data: {
  "name": "Pontoon A",
  "serialNumber": "SN-H57S8",
  "type": "all the ladies lose their shirts here, careful",
  "status": "AVAILABLE",
  "imageUrl": "/uploads/1769461386501_pontoon.png",
  "active": true
}
  })

  // Rentals for Pontoon A
  await prisma.rental.create({
    data: {
  "boatId": boat_3.id,
  "customerName": "dad",
  "customerPhone": null,
  "startTime": new Date("2026-01-20T18:39:44.961Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-20T18:50:28.487Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\nlooks good",
  "postCheckNotes": "--- RETURN STATUS ---\nNo new damages reported.\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_3.id,
  "customerName": "Gfdd",
  "customerPhone": null,
  "startTime": new Date("2026-01-20T21:43:08.870Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-20T21:58:39.295Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\n!!! NEW DAMAGES REPORTED !!!\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[ ] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_3.id,
  "customerName": "billy the kid",
  "customerPhone": "03947590",
  "startTime": new Date("2026-01-26T20:28:49.863Z"),
  "expectedReturn": new Date("2026-01-26T22:28:00.000Z"),
  "endTime": new Date("2026-01-26T20:29:12.144Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\nNo new damages reported.\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": "data:image/png;base64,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",
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_3.id,
  "customerName": "dad",
  "customerPhone": "8012100587",
  "startTime": new Date("2026-01-26T20:56:55.770Z"),
  "expectedReturn": new Date("2026-01-26T22:56:00.000Z"),
  "endTime": new Date("2026-01-26T20:57:13.428Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\r\nNo new damages reported.\r\n\r\n--- RETURN CHECKLIST ---\r\n[✓] Life Jackets (correct qty/size)\r\n[✓] Emergency Flag\r\n[✓] First Aid Kit\r\n[✓] Fire Extinguisher\r\n[✓] Anchor & Line\r\n[✓] Fuel Level (Accounted for)\r\n\r\n--- ADDITIONAL NOTES ---\r\n",
  "signature": "data:image/png;base64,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",
  "checkinImage": null
}
  })

  const boat_4 = await prisma.boat.create({
    data: {
  "name": "Battleship",
  "serialNumber": "SN-S6OMI",
  "type": "for serious warriors only",
  "status": "AVAILABLE",
  "imageUrl": "/uploads/1769461317642_battleship.png",
  "active": true
}
  })

  // Rentals for Battleship
  await prisma.rental.create({
    data: {
  "boatId": boat_4.id,
  "customerName": "mom",
  "customerPhone": null,
  "startTime": new Date("2026-01-20T18:35:37.266Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-20T18:36:04.151Z"),
  "preCheckNotes": "looks good",
  "postCheckNotes": "",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_4.id,
  "customerName": "sally",
  "customerPhone": null,
  "startTime": new Date("2026-01-20T20:44:18.626Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-20T20:44:36.350Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\nNo new damages reported.\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\nlooks good",
  "signature": null,
  "checkinImage": null
}
  })

  const boat_5 = await prisma.boat.create({
    data: {
  "name": "Fishing Boat X",
  "serialNumber": "SN-HU94Y",
  "type": "when you need some alone time",
  "status": "AVAILABLE",
  "imageUrl": "/uploads/1769456370123_fishing.png",
  "active": true
}
  })

  // Rentals for Fishing Boat X
  await prisma.rental.create({
    data: {
  "boatId": boat_5.id,
  "customerName": "john",
  "customerPhone": null,
  "startTime": new Date("2026-01-20T18:31:25.697Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-20T18:31:45.929Z"),
  "preCheckNotes": "looks good",
  "postCheckNotes": "boat is back with minor scratch",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_5.id,
  "customerName": "dad",
  "customerPhone": null,
  "startTime": new Date("2026-01-20T18:35:28.436Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-20T18:36:00.317Z"),
  "preCheckNotes": "full tank",
  "postCheckNotes": "",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_5.id,
  "customerName": "the guy with the huge beard",
  "customerPhone": "8019999999",
  "startTime": new Date("2026-01-26T20:04:41.969Z"),
  "expectedReturn": new Date("2026-01-26T22:03:00.000Z"),
  "endTime": new Date("2026-01-26T20:05:20.028Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\nNo new damages reported.\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": null,
  "checkinImage": null
}
  })

  const boat_6 = await prisma.boat.create({
    data: {
  "name": "Boaty McBoatFace",
  "serialNumber": "5318008",
  "type": "requires most respect from the fleet",
  "status": "AVAILABLE",
  "imageUrl": "/uploads/1769454205076_sailboat1.png",
  "active": true
}
  })

  // Rentals for Boaty McBoatFace
  await prisma.rental.create({
    data: {
  "boatId": boat_6.id,
  "customerName": "john",
  "customerPhone": null,
  "startTime": new Date("2026-01-20T21:59:02.485Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-20T21:59:11.475Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\nNo new damages reported.\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[ ] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_6.id,
  "customerName": "Dad",
  "customerPhone": null,
  "startTime": new Date("2026-01-20T22:03:28.819Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-20T22:04:02.312Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\nNo new damages reported.\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_6.id,
  "customerName": "Dad",
  "customerPhone": null,
  "startTime": new Date("2026-01-21T20:08:20.583Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-21T20:08:46.984Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\nNo new damages reported.\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\nLooks good ",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_6.id,
  "customerName": "dad",
  "customerPhone": "8012100587",
  "startTime": new Date("2026-01-26T19:09:27.085Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-26T19:27:54.247Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\nNo new damages reported.\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_6.id,
  "customerName": "dad",
  "customerPhone": "8012100587",
  "startTime": new Date("2026-01-26T20:23:58.352Z"),
  "expectedReturn": new Date("2026-01-26T22:23:00.000Z"),
  "endTime": new Date("2026-01-26T20:24:23.132Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\nna",
  "postCheckNotes": "--- RETURN STATUS ---\nNo new damages reported.\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": null,
  "checkinImage": null
}
  })

  await prisma.rental.create({
    data: {
  "boatId": boat_6.id,
  "customerName": "dad",
  "customerPhone": "8012100587",
  "startTime": new Date("2026-01-26T20:38:20.476Z"),
  "expectedReturn": new Date("2026-01-26T22:38:00.000Z"),
  "endTime": new Date("2026-01-26T20:38:43.039Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\r\nNo new damages reported.\r\n\r\n--- RETURN CHECKLIST ---\r\n[✓] Life Jackets (correct qty/size)\r\n[✓] Emergency Flag\r\n[✓] First Aid Kit\r\n[✓] Fire Extinguisher\r\n[✓] Anchor & Line\r\n[✓] Fuel Level (Accounted for)\r\n\r\n--- ADDITIONAL NOTES ---\r\n",
  "signature": "data:image/png;base64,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",
  "checkinImage": null
}
  })

  const boat_10 = await prisma.boat.create({
    data: {
  "name": "new boat",
  "serialNumber": "SN-O6KK5",
  "type": "small boat",
  "status": "AVAILABLE",
  "imageUrl": "/uploads/1769453853446_cruise.png",
  "active": false
}
  })

  // Rentals for new boat
  await prisma.rental.create({
    data: {
  "boatId": boat_10.id,
  "customerName": "mom",
  "customerPhone": "801097",
  "startTime": new Date("2026-01-26T19:19:50.190Z"),
  "expectedReturn": null,
  "endTime": new Date("2026-01-26T19:35:58.824Z"),
  "preCheckNotes": "--- SAFETY CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Full/Sufficient)\n\n--- ADDITIONAL NOTES ---\n",
  "postCheckNotes": "--- RETURN STATUS ---\n!!! NEW DAMAGES REPORTED !!!\n\n--- RETURN CHECKLIST ---\n[✓] Life Jackets (correct qty/size)\n[✓] Emergency Flag\n[✓] First Aid Kit\n[✓] Fire Extinguisher\n[✓] Anchor & Line\n[✓] Fuel Level (Accounted for)\n\n--- ADDITIONAL NOTES ---\n",
  "signature": null,
  "checkinImage": null
}
  })

}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
