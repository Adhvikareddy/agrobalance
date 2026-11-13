import prisma from './prisma'

export interface SchemeRule {
  field: 'maxAcres' | 'minAcres' | 'soilType' | 'waterAvailability' | 'general'
  operator?: 'lte' | 'gte' | 'eq' | 'in'
  value?: any
  label?: string
}

export interface SchemeData {
  id?: string
  name: string
  nameTe?: string
  category: string
  department: string
  description: string
  benefitSummary: string
  eligibilityConditions: string[]
  eligibilityRules: SchemeRule[]
  dataFields: string[]
  isActive?: boolean
}

/**
 * Checks if a farmer meets the eligibility criteria of a scheme.
 */
export function isFarmerEligible(
  farmer: {
    totalLandAcres: number
    soilType?: string | null
    waterAvailability?: string | null
  },
  rules: any
): boolean {
  if (!rules) return true

  const ruleList: SchemeRule[] = Array.isArray(rules)
    ? rules
    : Array.isArray(rules.rules)
    ? rules.rules
    : []

  if (ruleList.length === 0) return true

  for (const rule of ruleList) {
    if (rule.field === 'maxAcres' && rule.value !== undefined && rule.value !== '') {
      const max = parseFloat(rule.value)
      if (!isNaN(max) && farmer.totalLandAcres > max) {
        return false
      }
    }

    if (rule.field === 'minAcres' && rule.value !== undefined && rule.value !== '') {
      const min = parseFloat(rule.value)
      if (!isNaN(min) && farmer.totalLandAcres < min) {
        return false
      }
    }

    if (rule.field === 'soilType' && rule.value && farmer.soilType) {
      if (Array.isArray(rule.value)) {
        if (!rule.value.map((v: string) => v.toLowerCase()).includes(farmer.soilType.toLowerCase())) {
          return false
        }
      } else if (farmer.soilType.toLowerCase() !== String(rule.value).toLowerCase()) {
        return false
      }
    }

    if (rule.field === 'waterAvailability' && rule.value && farmer.waterAvailability) {
      if (Array.isArray(rule.value)) {
        if (!rule.value.map((v: string) => v.toLowerCase()).includes(farmer.waterAvailability.toLowerCase())) {
          return false
        }
      } else if (farmer.waterAvailability.toLowerCase() !== String(rule.value).toLowerCase()) {
        return false
      }
    }
  }

  return true
}

/**
 * Matches a specific farmer against all active government schemes.
 */
export async function matchFarmerToAllSchemes(farmerId: string): Promise<number> {
  const farmer = await prisma.farmer.findUnique({
    where: { id: farmerId },
    include: { user: true },
  })

  if (!farmer) return 0

  const schemes = await prisma.governmentScheme.findMany({
    where: { isActive: true },
  })

  let matchedCount = 0

  for (const scheme of schemes) {
    const eligible = isFarmerEligible(farmer, scheme.eligibilityRules)
    if (eligible) {
      const match = await prisma.farmerSchemeMatch.upsert({
        where: {
          farmerId_schemeId: {
            farmerId: farmer.id,
            schemeId: scheme.id,
          },
        },
        update: {},
        create: {
          farmerId: farmer.id,
          schemeId: scheme.id,
          matchStatus: 'APPEARS_ELIGIBLE',
          notifiedAt: new Date(),
        },
      })

      if (match) {
        matchedCount++
        // Create in-app notification if none exists recently
        const existingNotification = await prisma.notification.findFirst({
          where: {
            recipientId: farmer.userId,
            type: 'SCHEME_ALERT',
            title: { contains: scheme.name },
          },
        })

        if (!existingNotification) {
          await prisma.notification.create({
            data: {
              recipientId: farmer.userId,
              type: 'SCHEME_ALERT',
              title: `Eligible for: ${scheme.name}`,
              titleTe: `అర్హత గుర్తించబడింది: ${scheme.name}`,
              message: `Based on your profile, you appear eligible for ${scheme.name}. Contact your coordinator to enroll.`,
              messageTe: `మీ ప్రొఫైల్ ప్రకారం మీరు ${scheme.name} పథకానికి అర్హులుగా ఉన్నారు. నమోదు కోసం మీ సమన్వయకర్తను సంప్రదించండి.`,
            },
          })
        }
      }
    }
  }

  return matchedCount
}

/**
 * Matches a scheme against all existing farmers.
 */
export async function matchSchemeToAllFarmers(schemeId: string): Promise<number> {
  const scheme = await prisma.governmentScheme.findUnique({
    where: { id: schemeId },
  })

  if (!scheme) return 0

  const farmers = await prisma.farmer.findMany({
    include: { user: true },
  })

  let matchedCount = 0

  for (const farmer of farmers) {
    const eligible = isFarmerEligible(farmer, scheme.eligibilityRules)
    if (eligible) {
      await prisma.farmerSchemeMatch.upsert({
        where: {
          farmerId_schemeId: {
            farmerId: farmer.id,
            schemeId: scheme.id,
          },
        },
        update: {},
        create: {
          farmerId: farmer.id,
          schemeId: scheme.id,
          matchStatus: 'APPEARS_ELIGIBLE',
          notifiedAt: new Date(),
        },
      })

      matchedCount++

      // Notification
      const existingNotification = await prisma.notification.findFirst({
        where: {
          recipientId: farmer.userId,
          type: 'SCHEME_ALERT',
          title: { contains: scheme.name },
        },
      })

      if (!existingNotification) {
        await prisma.notification.create({
          data: {
            recipientId: farmer.userId,
            type: 'SCHEME_ALERT',
            title: `New Government Scheme: ${scheme.name}`,
            titleTe: `కొత్త ప్రభుత్వ పథకం: ${scheme.name}`,
            message: `You appear eligible for ${scheme.name}. Contact your coordinator to enroll.`,
            messageTe: `మీరు ${scheme.name} పథకానికి అర్హులుగా గుర్తించబడ్డారు. నమోదు వివరాల కోసం మీ సమన్వయకర్తను సంప్రదించండి.`,
          },
        })
      }
    }
  }

  return matchedCount
}

/**
 * Re-evaluates all farmers against all active schemes.
 */
export async function rematchAllFarmersAndSchemes(): Promise<{
  farmerCount: number
  schemeCount: number
  matchesCreated: number
}> {
  const [farmers, schemes] = await Promise.all([
    prisma.farmer.findMany({ include: { user: true } }),
    prisma.governmentScheme.findMany({ where: { isActive: true } }),
  ])

  let matchesCreated = 0

  for (const f of farmers) {
    for (const s of schemes) {
      if (isFarmerEligible(f, s.eligibilityRules)) {
        await prisma.farmerSchemeMatch.upsert({
          where: {
            farmerId_schemeId: {
              farmerId: f.id,
              schemeId: s.id,
            },
          },
          update: {
            matchStatus: 'APPEARS_ELIGIBLE',
          },
          create: {
            farmerId: f.id,
            schemeId: s.id,
            matchStatus: 'APPEARS_ELIGIBLE',
            notifiedAt: new Date(),
          },
        })
        matchesCreated++

        // Create in-app notification if none exists recently
        const existingNotification = await prisma.notification.findFirst({
          where: {
            recipientId: f.userId,
            type: 'SCHEME_ALERT',
            title: { contains: s.name },
          },
        })

        if (!existingNotification) {
          await prisma.notification.create({
            data: {
              recipientId: f.userId,
              type: 'SCHEME_ALERT',
              title: `Eligible for: ${s.name}`,
              titleTe: `అర్హత గుర్తించబడింది: ${s.name}`,
              message: `Based on your profile, you appear eligible for ${s.name}. Contact your coordinator to enroll.`,
              messageTe: `మీ ప్రొఫైల్ ప్రకారం మీరు ${s.name} పథకానికి అర్హులుగా ఉన్నారు. నమోదు కోసం మీ సమన్వయకర్తను సంప్రదించండి.`,
            },
          })
        }
      }
    }
  }

  return {
    farmerCount: farmers.length,
    schemeCount: schemes.length,
    matchesCreated,
  }
}

