import { PrismaClient, Role } from '@prisma/client'
import * as bcrypt from 'bcryptjs'
import { ALL_GOVERNMENT_SCHEMES } from '../src/lib/data/governmentSchemesData'
import { SEED_FARMING_FACTS, SEED_EMPTY_CROP_CARDS } from '../src/lib/data/farmingFactsData'
import { rematchAllFarmersAndSchemes } from '../src/lib/schemes'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding AgroBalance pilot data with Government Schemes and Pilot Farmers...')

  // System settings (all configurable values)
  const settings = [
    { key: 'default_label', value: 'fresh, locally grown, traceable', description: 'Default produce label', category: 'labels' },
    { key: 'delivery_time_default', value: '', description: 'Default delivery time (decided per area)', category: 'delivery' },
    { key: 'season_duration_months', value: '4', description: 'Typical season duration in months', category: 'general' },
    { key: 'pilot_target_suggestion_pct', value: '', description: 'Target: % farmers following suggestions', category: 'pilot' },
    { key: 'pilot_target_demand_ratio_pct', value: '', description: 'Target: demand vs actual ratio %', category: 'pilot' },
    { key: 'pilot_target_active_consumers', value: '', description: 'Target: active consumer count', category: 'pilot' },
    { key: 'pilot_target_scheme_alert_pct', value: '', description: 'Target: % farmers receiving scheme alerts', category: 'pilot' },
    { key: 'notification_timing', value: '', description: 'Default notification send time', category: 'general' },
    { key: 'weekly_farming_facts_notification', value: 'false', description: 'Enable weekly Did You Know farming fact notification to consumers (Default: OFF. Channel isolated from harvest alerts)', category: 'notifications' },
    { key: 'farming_facts_notification_frequency', value: 'weekly', description: 'Frequency of Did You Know facts notifications (e.g. weekly)', category: 'notifications' },
  ]

  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    })
  }

  // Pilot village cluster
  const cluster = await prisma.villageCluster.upsert({
    where: { id: 'pilot-cluster-1' },
    update: {},
    create: {
      id: 'pilot-cluster-1',
      name: 'Moinabad Cluster 1',
      mandal: 'Moinabad',
      villages: ['Moinabad', 'Chilkur', 'Kismatpur'],
      latitude: 17.32,
      longitude: 78.29,
    },
  })

  // Pilot apartment societies
  const society1 = await prisma.apartmentSociety.upsert({
    where: { id: 'pilot-society-1' },
    update: {},
    create: {
      id: 'pilot-society-1',
      name: 'Green Valley Residency',
      area: 'Narsingi',
      address: 'Narsingi, Hyderabad',
      totalUnits: 120,
      contactPersonName: 'Society Manager',
      contactPhone: '9000000001',
    },
  })

  const society2 = await prisma.apartmentSociety.upsert({
    where: { id: 'pilot-society-2' },
    update: {},
    create: {
      id: 'pilot-society-2',
      name: 'Lakeside Towers',
      area: 'Kokapet',
      address: 'Kokapet, Hyderabad',
      totalUnits: 80,
      contactPersonName: 'Secretary',
      contactPhone: '9000000002',
    },
  })

  // Admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { phone: '9999999999' },
    update: {},
    create: {
      phone: '9999999999',
      password: adminPassword,
      name: 'Admin',
      role: Role.ADMIN,
      language: 'en',
    },
  })

  // Pilot coordinator
  const coordPassword = await bcrypt.hash('coord123', 10)
  const coordUser = await prisma.user.upsert({
    where: { phone: '9000000010' },
    update: {},
    create: {
      phone: '9000000010',
      password: coordPassword,
      name: 'Pilot Coordinator (Ravi Kumar)',
      role: Role.COORDINATOR,
      language: 'te',
    },
  })

  const coordinator = await prisma.coordinator.upsert({
    where: { userId: coordUser.id },
    update: {},
    create: {
      userId: coordUser.id,
      clusterId: cluster.id,
      isFarmerFamily: true,
    },
  })

  // Pilot crops (common vegetables)
  const crops = [
    { id: 'crop-tomato', nameEn: 'Tomato', nameTe: 'టమాటా', category: 'fruit_vegetable', typicalYieldPerAcre: 8000, typicalGrowingDays: 75 },
    { id: 'crop-onion', nameEn: 'Onion', nameTe: 'ఉల్లిపాయ', category: 'root', typicalYieldPerAcre: 10000, typicalGrowingDays: 120 },
    { id: 'crop-leafy', nameEn: 'Leafy Greens (Palak)', nameTe: 'పాలకూర', category: 'leafy', typicalYieldPerAcre: 4000, typicalGrowingDays: 40 },
    { id: 'crop-brinjal', nameEn: 'Brinjal', nameTe: 'వంకాయ', category: 'fruit_vegetable', typicalYieldPerAcre: 12000, typicalGrowingDays: 80 },
    { id: 'crop-beans', nameEn: 'French Beans', nameTe: 'చిక్కుడుకాయ', category: 'legume', typicalYieldPerAcre: 5000, typicalGrowingDays: 55 },
    { id: 'crop-ridgegourd', nameEn: 'Ridge Gourd', nameTe: 'బీరకాయ', category: 'gourd', typicalYieldPerAcre: 6000, typicalGrowingDays: 60 },
    { id: 'crop-bottlegourd', nameEn: 'Bottle Gourd', nameTe: 'సొరకాయ', category: 'gourd', typicalYieldPerAcre: 8000, typicalGrowingDays: 65 },
    { id: 'crop-okra', nameEn: 'Okra (Lady Finger)', nameTe: 'బెండకాయ', category: 'fruit_vegetable', typicalYieldPerAcre: 5000, typicalGrowingDays: 50 },
  ]

  for (const c of crops) {
    await prisma.crop.upsert({
      where: { id: c.id },
      update: {},
      create: c,
    })
  }

  // Pilot season
  await prisma.season.upsert({
    where: { id: 'pilot-season-1' },
    update: {},
    create: {
      id: 'pilot-season-1',
      name: 'Rabi 2026-27',
      startDate: new Date('2026-10-15'),
      endDate: new Date('2027-02-15'),
      status: 'PLANNING',
    },
  })

  // Link cluster to societies for pilot season
  for (const soc of [society1, society2]) {
    await prisma.clusterSocietyLink.upsert({
      where: {
        clusterId_societyId_seasonId: {
          clusterId: cluster.id,
          societyId: soc.id,
          seasonId: 'pilot-season-1',
        },
      },
      update: {},
      create: {
        clusterId: cluster.id,
        societyId: soc.id,
        seasonId: 'pilot-season-1',
      },
    })
  }

  // Seed 3 Pilot Farmers (Smallholder, Small, Medium)
  const defaultFarmerPassword = await bcrypt.hash('farmer123', 10)

  // Farmer 1: Smallholder (2.5 acres, red soil, borewell)
  const farmerUser1 = await prisma.user.upsert({
    where: { phone: '9848011111' },
    update: {},
    create: {
      phone: '9848011111',
      password: defaultFarmerPassword,
      name: 'Rama Rao (రామారావు)',
      role: Role.FARMER,
      language: 'te',
    },
  })

  await prisma.farmer.upsert({
    where: { userId: farmerUser1.id },
    update: {
      totalLandAcres: 2.5,
      soilType: 'red',
      waterAvailability: 'borewell',
    },
    create: {
      id: 'pilot-farmer-1',
      userId: farmerUser1.id,
      village: 'Chilkur',
      mandal: 'Moinabad',
      clusterId: cluster.id,
      coordinatorId: coordinator.id,
      totalLandAcres: 2.5,
      soilType: 'red',
      waterAvailability: 'borewell',
      lastSeasonCropId: 'crop-tomato',
      notes: 'Practicing natural methods on 1 acre, has working borewell',
      consentName: true,
      consentPhoto: true,
      consentLocation: true,
    },
  })

  // Farmer 2: Small farmer (4.0 acres, black soil, rainfed)
  const farmerUser2 = await prisma.user.upsert({
    where: { phone: '9848022222' },
    update: {},
    create: {
      phone: '9848022222',
      password: defaultFarmerPassword,
      name: 'Laxman Goud (లక్ష్మణ్ గౌడ్)',
      role: Role.FARMER,
      language: 'te',
    },
  })

  await prisma.farmer.upsert({
    where: { userId: farmerUser2.id },
    update: {
      totalLandAcres: 4.0,
      soilType: 'black',
      waterAvailability: 'rainfed',
    },
    create: {
      id: 'pilot-farmer-2',
      userId: farmerUser2.id,
      village: 'Moinabad',
      mandal: 'Moinabad',
      clusterId: cluster.id,
      coordinatorId: coordinator.id,
      totalLandAcres: 4.0,
      soilType: 'black',
      waterAvailability: 'rainfed',
      lastSeasonCropId: 'crop-onion',
      notes: 'Rainfed parcel with black cotton soil suitable for pulses and vegetables',
      consentName: true,
      consentPhoto: false,
      consentLocation: true,
    },
  })

  // Farmer 3: Medium farmer (7.5 acres, alluvial/black, canal)
  const farmerUser3 = await prisma.user.upsert({
    where: { phone: '9848033333' },
    update: {},
    create: {
      phone: '9848033333',
      password: defaultFarmerPassword,
      name: 'Sita Ramaiah (సీతారామయ్య)',
      role: Role.FARMER,
      language: 'te',
    },
  })

  await prisma.farmer.upsert({
    where: { userId: farmerUser3.id },
    update: {
      totalLandAcres: 7.5,
      soilType: 'alluvial',
      waterAvailability: 'canal',
    },
    create: {
      id: 'pilot-farmer-3',
      userId: farmerUser3.id,
      village: 'Kismatpur',
      mandal: 'Moinabad',
      clusterId: cluster.id,
      coordinatorId: coordinator.id,
      totalLandAcres: 7.5,
      soilType: 'alluvial',
      waterAvailability: 'canal',
      lastSeasonCropId: 'crop-brinjal',
      notes: 'Canal irrigated farm, plans to install polyhouse and micro-irrigation',
      consentName: true,
      consentPhoto: true,
      consentLocation: true,
    },
  })

  // Seed All Government Schemes with Full Details
  console.log(`Seeding ${ALL_GOVERNMENT_SCHEMES.length} comprehensive government schemes...`)

  for (const s of ALL_GOVERNMENT_SCHEMES) {
    const eligibilityMetadata = {
      rules: s.eligibilityRules,
      category: s.category,
      categoryTe: s.categoryTe,
      department: s.department,
      benefitSummary: s.benefitSummary,
      benefitSummaryTe: s.benefitSummaryTe,
      conditions: s.eligibilityConditions,
      conditionsTe: s.eligibilityConditionsTe,
      dataFieldsTe: s.dataFieldsTe,
      howToApply: s.howToApply,
      howToApplyTe: s.howToApplyTe,
    }

    await prisma.governmentScheme.upsert({
      where: { id: s.id },
      update: {
        name: s.name,
        description: s.description,
        eligibilityRules: eligibilityMetadata as any,
        dataFields: s.dataFields as any,
        isActive: true,
      },
      create: {
        id: s.id,
        name: s.name,
        description: s.description,
        eligibilityRules: eligibilityMetadata as any,
        dataFields: s.dataFields as any,
        isActive: true,
      },
    })
  }

  // Seed "Did You Know" Farming Facts (Draft entries with status "pending review")
  console.log(`Seeding ${SEED_FARMING_FACTS.length} "Did You Know" farming facts (status: pending review)...`)
  for (const fact of SEED_FARMING_FACTS) {
    await prisma.cropInfo.upsert({
      where: { id: fact.id },
      update: {
        title: fact.title,
        titleTe: fact.titleTe,
        body: fact.body,
        bodyTe: fact.bodyTe,
        category: fact.category,
        sourceName: fact.sourceName,
        sourceLink: fact.sourceLink,
        reviewNotes: fact.reviewNotes,
        reviewStatus: fact.reviewStatus as any,
        teluguReviewed: fact.teluguReviewed,
      },
      create: {
        id: fact.id,
        title: fact.title,
        titleTe: fact.titleTe,
        body: fact.body,
        bodyTe: fact.bodyTe,
        category: fact.category,
        sourceName: fact.sourceName,
        sourceLink: fact.sourceLink,
        reviewNotes: fact.reviewNotes,
        reviewStatus: fact.reviewStatus as any,
        teluguReviewed: fact.teluguReviewed,
        enteredById: admin.id,
      },
    })
  }

  // Seed Empty Draft Vegetable Crop Cards (Tomato, Onion, Leafy Greens, Gourds, French Beans)
  console.log(`Seeding ${SEED_EMPTY_CROP_CARDS.length} empty draft vegetable crop cards (awaiting user source material)...`)
  for (const card of SEED_EMPTY_CROP_CARDS) {
    await prisma.cropInfo.upsert({
      where: { id: card.id },
      update: {
        title: card.title,
        titleTe: card.titleTe,
        category: card.category,
        cropId: card.cropId,
        sourceName: card.sourceName,
        sourceLink: card.sourceLink,
        reviewNotes: card.reviewNotes,
        reviewStatus: card.reviewStatus as any,
        teluguReviewed: card.teluguReviewed,
      },
      create: {
        id: card.id,
        title: card.title,
        titleTe: card.titleTe,
        category: card.category,
        cropId: card.cropId,
        sourceName: card.sourceName,
        sourceLink: card.sourceLink,
        reviewNotes: card.reviewNotes,
        reviewStatus: card.reviewStatus as any,
        teluguReviewed: card.teluguReviewed,
        enteredById: admin.id,
      },
    })
  }

  // Automatically evaluate and match all farmers with all schemes
  console.log('Evaluating farmer eligibility and creating scheme matches & notifications...')
  const matchResult = await rematchAllFarmersAndSchemes()
  console.log(
    `Eligibility evaluation complete: ${matchResult.matchesCreated} matches created for ${matchResult.farmerCount} farmers across ${matchResult.schemeCount} schemes.`
  )

  console.log('\n--- Seeding Complete ---')
  console.log('Admin login:       phone=9999999999 password=admin123')
  console.log('Coordinator login: phone=9000000010 password=coord123')
  console.log('Farmer 1 (2.5 ac): phone=9848011111 password=farmer123')
  console.log('Farmer 2 (4.0 ac): phone=9848022222 password=farmer123')
  console.log('Farmer 3 (7.5 ac): phone=9848033333 password=farmer123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
