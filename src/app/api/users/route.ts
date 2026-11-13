import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')

    const where: any = {}
    if (role) {
      where.role = role
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        farmer: {
          include: {
            cluster: true,
            coordinator: { include: { user: true } },
          },
        },
        consumer: {
          include: { society: true },
        },
        coordinator: {
          include: { cluster: true },
        },
        intern: true,
        reviewer: true,
        governmentPartner: true,
      },
    })

    return NextResponse.json({ success: true, users })
  } catch (error) {
    console.error('Fetch users error:', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      phone,
      password,
      name,
      role,
      language = 'te',
      // Farmer fields
      village,
      mandal,
      clusterId,
      coordinatorId,
      totalLandAcres,
      soilType,
      waterAvailability,
      consentName,
      consentPhoto,
      consentLocation,
      // Consumer fields
      societyId,
      unitNumber,
      consentShareDetails,
      // Coordinator fields
      isFarmerFamily,
      // Intern fields
      university,
      facultyAdvisor,
      // Reviewer fields
      designation,
      organization,
      // Government partner fields
      department,
      jurisdiction,
    } = body

    if (!phone || !password || !name || !role) {
      return NextResponse.json(
        { error: 'Phone, password, name, and role are required' },
        { status: 400 }
      )
    }

    // Check if phone already registered
    const existing = await prisma.user.findUnique({ where: { phone } })
    if (existing) {
      return NextResponse.json(
        { error: 'A user with this phone number already exists' },
        { status: 409 }
      )
    }

    const hashedPassword = await hashPassword(password)

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          phone,
          password: hashedPassword,
          name,
          role,
          language,
        },
      })

      if (role === 'FARMER') {
        if (!clusterId || !coordinatorId || totalLandAcres === undefined) {
          throw new Error('Cluster, coordinator, and total land acres are required for a farmer')
        }
        await tx.farmer.create({
          data: {
            userId: user.id,
            village: village || '',
            mandal: mandal || '',
            clusterId,
            coordinatorId,
            totalLandAcres: parseFloat(totalLandAcres) || 0,
            soilType: soilType || null,
            waterAvailability: waterAvailability || null,
            consentName: Boolean(consentName),
            consentPhoto: Boolean(consentPhoto),
            consentLocation: Boolean(consentLocation),
          },
        })
      } else if (role === 'CONSUMER') {
        if (!societyId) {
          throw new Error('Apartment society is required for a consumer')
        }
        await tx.consumer.create({
          data: {
            userId: user.id,
            societyId,
            unitNumber: unitNumber || null,
            consentShareDetails: Boolean(consentShareDetails),
          },
        })
      } else if (role === 'COORDINATOR') {
        if (!clusterId) {
          throw new Error('Village cluster is required for a coordinator')
        }
        await tx.coordinator.create({
          data: {
            userId: user.id,
            clusterId,
            isFarmerFamily: Boolean(isFarmerFamily),
          },
        })
      } else if (role === 'INTERN') {
        if (!university) {
          throw new Error('University is required for an intern')
        }
        await tx.intern.create({
          data: {
            userId: user.id,
            university,
            facultyAdvisor: facultyAdvisor || null,
          },
        })
      } else if (role === 'REVIEWER') {
        if (!designation || !organization) {
          throw new Error('Designation and organization are required for a reviewer')
        }
        await tx.reviewer.create({
          data: {
            userId: user.id,
            designation,
            organization,
          },
        })
      } else if (role === 'GOVERNMENT_PARTNER') {
        if (!designation || !department) {
          throw new Error('Designation and department are required for a government partner')
        }
        await tx.governmentPartner.create({
          data: {
            userId: user.id,
            designation,
            department,
            jurisdiction: jurisdiction || 'Mandal',
          },
        })
      }

      return user
    })

    if (result.role === 'FARMER') {
      try {
        const { matchFarmerToAllSchemes } = await import('@/lib/schemes')
        const createdFarmer = await prisma.farmer.findUnique({
          where: { userId: result.id },
        })
        if (createdFarmer) {
          await matchFarmerToAllSchemes(createdFarmer.id)
        }
      } catch (err) {
        console.error('Auto match schemes error:', err)
      }
    }

    return NextResponse.json({ success: true, user: result })
  } catch (error: any) {
    console.error('Create user error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create user' },
      { status: 500 }
    )
  }
}

