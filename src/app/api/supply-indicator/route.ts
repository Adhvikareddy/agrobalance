import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const clusterId = searchParams.get('clusterId')
    const cropId = searchParams.get('cropId')
    const seasonId = searchParams.get('seasonId')

    if (!clusterId || !cropId || !seasonId) {
      return NextResponse.json(
        { error: 'clusterId, cropId, and seasonId are required' },
        { status: 400 }
      )
    }

    // 1. Calculate cluster expected supply
    const cropPlans = await prisma.farmerCropPlan.findMany({
      where: {
        seasonId,
        cropId,
        farmer: { clusterId },
        status: { in: ['PROPOSED', 'PLANTED', 'GROWING', 'HARVESTED'] },
      },
      include: { crop: true },
    })

    const expectedSupplyKg = cropPlans.reduce((sum, plan) => {
      if (plan.expectedYieldKg) return sum + plan.expectedYieldKg
      const fallbackYield = plan.crop.typicalYieldPerAcre || 5000
      return sum + plan.acres * fallbackYield
    }, 0)

    // 2. Find societies linked to this cluster for this season
    const links = await prisma.clusterSocietyLink.findMany({
      where: { clusterId, seasonId },
      select: { societyId: true },
    })
    const societyIds = links.map((l) => l.societyId)

    // 3. Calculate notified demand
    const needs = await prisma.consumerNeed.findMany({
      where: {
        seasonId,
        cropId,
        isActive: true,
        consumer: { societyId: { in: societyIds } },
      },
    })

    // Season weeks reference (approx 16 weeks)
    const totalWeeks = 16
    const notifiedDemandKg = needs.reduce((sum, need) => {
      const perWeek = need.quantityKgPerWeek || 2 // default 2 kg/week if unspecified
      return sum + perWeek * totalWeeks
    }, 0)

    let indicator = 'NO_DEMAND'
    let ratio = 0
    let messageEn = 'No consumer demand recorded yet for this crop.'
    let messageTe = 'ఈ పంట కోసం ఇంకా వినియోగదారుల డిమాండ్ నమోదు కాలేదు.'
    let allowRecommendation = true

    if (notifiedDemandKg > 0) {
      ratio = expectedSupplyKg / notifiedDemandKg
      if (ratio >= 1.0) {
        indicator = 'ENOUGH_SUPPLY'
        allowRecommendation = false
        messageEn = `Expected supply in this cluster (${Math.round(expectedSupplyKg)} kg) meets or exceeds notified demand (${Math.round(notifiedDemandKg)} kg). More supply would cause a glut. Alternatives recommended.`
        messageTe = `ఈ క్లస్టర్‌లో అంచనా సరఫరా (${Math.round(expectedSupplyKg)} కేజీ) వినియోగదారుల డిమాండ్‌ను (${Math.round(notifiedDemandKg)} కేజీ) చేరుకుంది. అధిక సరఫరా మార్కెట్ పతనానికి దారితీస్తుంది. ప్రత్యామ్నాయాలు సిఫార్సు చేయబడ్డాయి.`
      } else if (ratio >= 0.5) {
        indicator = 'BALANCED'
        allowRecommendation = true
        messageEn = `Supply is moderate (${Math.round(expectedSupplyKg)} kg planned vs ${Math.round(notifiedDemandKg)} kg demand). Balanced sowing recommended.`
        messageTe = `సరఫరా మధ్యస్థంగా ఉంది (${Math.round(expectedSupplyKg)} కేజీ ప్రణాళిక vs ${Math.round(notifiedDemandKg)} కేజీ డిమాండ్). సమతుల్య విత్తనం సిఫార్సు చేయబడింది.`
      } else {
        indicator = 'HIGH_DEMAND'
        allowRecommendation = true
        messageEn = `High unfulfilled demand! Only ${Math.round(expectedSupplyKg)} kg planned against ${Math.round(notifiedDemandKg)} kg demand.`
        messageTe = `అధిక డిమాండ్ ఉంది! ${Math.round(notifiedDemandKg)} కేజీల డిమాండ్‌కు కేవలం ${Math.round(expectedSupplyKg)} కేజీ మాత్రమే ప్రణాళికలో ఉంది.`
      }
    }

    return NextResponse.json({
      success: true,
      clusterId,
      cropId,
      seasonId,
      expectedSupplyKg: Math.round(expectedSupplyKg),
      notifiedDemandKg: Math.round(notifiedDemandKg),
      ratio: Math.round(ratio * 100) / 100,
      indicator,
      allowRecommendation,
      messageEn,
      messageTe,
    })
  } catch (error) {
    console.error('Supply indicator error:', error)
    return NextResponse.json({ error: 'Failed to calculate supply indicator' }, { status: 500 })
  }
}

