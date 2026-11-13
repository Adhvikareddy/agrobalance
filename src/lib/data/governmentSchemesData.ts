export interface GovernmentSchemeSeed {
  id: string
  name: string
  nameTe: string
  category: string
  categoryTe: string
  department: string
  benefitSummary: string
  benefitSummaryTe: string
  description: string
  descriptionTe: string
  eligibilityConditions: string[]
  eligibilityConditionsTe: string[]
  eligibilityRules: Array<{
    field: 'maxAcres' | 'minAcres' | 'soilType' | 'waterAvailability' | 'general'
    operator?: 'lte' | 'gte' | 'eq' | 'in'
    value?: any
    label?: string
  }>
  dataFields: string[]
  dataFieldsTe: string[]
  howToApply: string
  howToApplyTe: string
}

export const ALL_GOVERNMENT_SCHEMES: GovernmentSchemeSeed[] = [
  {
    id: 'scheme-pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    nameTe: 'పీఎం-కిసాన్ (ప్రధాన మంత్రి కిసాన్ సమ్మాన్ నిధి)',
    category: 'Income Support / DBT',
    categoryTe: 'ప్రత్యక్ష నగదు బదిలీ (DBT)',
    department: 'Ministry of Agriculture & Farmers Welfare, Govt. of India',
    benefitSummary: '₹6,000 per year directly to bank account in 3 equal installments of ₹2,000 every 4 months.',
    benefitSummaryTe: 'సంవత్సరానికి ₹6,000 నేరుగా బ్యాంక్ ఖాతాలో 3 విడతల్లో (ప్రతి 4 నెలలకు ₹2,000).',
    description:
      'Central Sector scheme providing income support to all landholding farmer families across the country to assist them in meeting their agricultural and household domestic needs.',
    descriptionTe:
      'దేశవ్యాప్తంగా భూమి ఉన్న రైతు కుటుంబాలకు వ్యవసాయ మరియు గృహ అవసరాల కోసం ఆర్థిక సహాయం అందించే కేంద్ర ప్రభుత్వ పథకం.',
    eligibilityConditions: [
      'Farmer families owning cultivable land in their names with valid Pattadar Passbook / RoR 1B record.',
      'Bank account must be Aadhaar-seeded with active e-KYC completed.',
      'Excludes institutional landholders, constitutional post holders, serving/retired government employees, and income-tax payers.',
    ],
    eligibilityConditionsTe: [
      'వ్యవసాయ భూమి పట్టాదారు పాస్‌బుక్ / 1B రికార్డు కలిగి ఉన్న రైతు కుటుంబాలు.',
      'బ్యాంక్ ఖాతా ఆధార్‌తో అనుసంధానం చేయబడి, ఇ-కెవైసి (e-KYC) పూర్తయి ఉండాలి.',
      'సంస్థాగత భూస్వాములు, ప్రభుత్వ ఉద్యోగులు మరియు ఆదాయపు పన్ను చెల్లింపుదారులు మినహాయింపు.',
    ],
    eligibilityRules: [
      { field: 'general', label: 'Landowning farmer families with valid land records' },
    ],
    dataFields: [
      'Aadhaar Card',
      'Pattadar Passbook / RoR 1B Land Record',
      'Aadhaar-seeded Bank Account Passbook',
      'Active Mobile Number for OTP authentication',
    ],
    dataFieldsTe: [
      'ఆధార్ కార్డు',
      'పట్టాదారు పాస్‌బుక్ / 1B భూమి రికార్డు',
      'ఆధార్ లింక్ చేయబడిన బ్యాంక్ ఖాతా పాస్‌బుక్',
      'ఓటీపీ ధృవీకరణ కోసం మొబైల్ నంబర్',
    ],
    howToApply: 'Register online at pmkisan.gov.in or through your Village Cluster Coordinator / local CSC MeeSeva center.',
    howToApplyTe: 'pmkisan.gov.in వెబ్‌సైట్‌లో లేదా మీ గ్రామ సమన్వయకర్త / మీసేవ కేంద్రం ద్వారా నమోదు చేసుకోండి.',
  },
  {
    id: 'scheme-rythu-bandhu',
    name: 'Rythu Bandhu / Rythu Bharosa (Farmer Investment Support)',
    nameTe: 'రైతు బంధు / రైతు భరోసా (రైతు పెట్టుబడి సహాయ పథకం)',
    category: 'Direct Crop Investment Support',
    categoryTe: 'ప్రత్యక్ష పంట పెట్టుబడి సహాయం',
    department: 'Department of Agriculture, State Government',
    benefitSummary: '₹10,000 to ₹15,000 per acre per year (paid ₹5,000 to ₹7,500 per acre per season for Kharif & Rabi).',
    benefitSummaryTe: 'ఎకరానికి సంవత్సరానికి ₹10,000 నుండి ₹15,000 (ఖరీఫ్ మరియు రబీ సీజన్లలో ఎకరానికి ₹5,000 - ₹7,500).',
    description:
      'Direct investment support scheme to take care of initial crop production expenses like procurement of seeds, fertilizers, organic nutrients, field preparation, and labor wages.',
    descriptionTe:
      'విత్తనాలు, ఎరువులు, భూమి తయారీ మరియు కూలీల ఖర్చుల కోసం రైతుల ఖాతాల్లోకి నేరుగా అందించే పెట్టుబడి సహాయ పథకం.',
    eligibilityConditions: [
      'Farmer must be a resident cultivator possessing land recorded in the state digital land title system (Dharani / Webland).',
      'Applicable for both small/marginal and other landholding farmers.',
      'Tenant farmers covered under state-specific notified guidelines.',
    ],
    eligibilityConditionsTe: [
      'రాష్ట్ర డిజిటల్ భూ రికార్డుల్లో (ధరణి / వెబ్‌ల్యాండ్) పట్టాదారు పాస్‌బుక్ ఉన్న రైతులు.',
      'చిన్న, సన్నకారు మరియు ఇతర వ్యవసాయ భూమి కలిగిన రైతులందరికీ వర్తిస్తుంది.',
      'కౌలు రైతులు ప్రభుత్వం నిర్దేశించిన మార్గదర్శకాల ప్రకారం అర్హులు.',
    ],
    eligibilityRules: [
      { field: 'general', label: 'All resident cultivators with valid digital land record' },
    ],
    dataFields: [
      'Digital Pattadar Passbook (Pattadar / RoR)',
      'Aadhaar Card',
      'Bank Account Passbook (IFSC & Account number)',
      'Village survey number details',
    ],
    dataFieldsTe: [
      'డిజిటల్ పట్టాదారు పాస్‌బుక్',
      'ఆధార్ కార్డు',
      'బ్యాంక్ ఖాతా పాస్‌బుక్',
      'గ్రామ సర్వే నంబర్ వివరాలు',
    ],
    howToApply: 'Contact Village Agriculture Officer (AEO) or submit documents through the Village Coordinator.',
    howToApplyTe: 'గ్రామ వ్యవసాయ అధికారి (AEO) లేదా గ్రామ సమన్వయకర్త ద్వారా వివరాలు సమర్పించండి.',
  },
  {
    id: 'scheme-pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY) — Crop Insurance',
    nameTe: 'ప్రధాన మంత్రి ఫసల్ బీమా యోజన (పీఎంఎఫ్‌బీవై) — పంటల బీమా',
    category: 'Risk Mitigation & Crop Insurance',
    categoryTe: 'పంటల బీమా & నష్టపరిహారం',
    department: 'Ministry of Agriculture & Farmers Welfare & State Agriculture Dept.',
    benefitSummary: 'Comprehensive insurance cover against yield loss with nominal premium (1.5% Rabi, 2% Kharif, 5% Horticulture).',
    benefitSummaryTe: 'స్వల్ప ప్రీమియంతో (రబీకి 1.5%, ఖరీఫ్‌కు 2%, ఉద్యాన పంటలకు 5%) ప్రకృతి వైపరీత్యాల నుండి పూర్తి రక్షణ.',
    description:
      'National crop insurance scheme providing financial support and risk cover from pre-sowing drought/unseasonal rains up to localized post-harvest losses.',
    descriptionTe:
      'వర్షాభావం, తెగుళ్లు, అకాల వర్షాలు, తుఫానుల వంటి ప్రకృతి వైపరీత్యాల వల్ల పంట నష్టపోయినప్పుడు రైతులకు పూర్తి పరిహారం అందించే బీమా పథకం.',
    eligibilityConditions: [
      'All farmers cultivating notified crops in notified village cluster areas.',
      'Covers sharecroppers and tenant farmers with village revenue certification.',
      'Crop must be insured within the notified cutoff dates for the season.',
    ],
    eligibilityConditionsTe: [
      'నోటిఫై చేయబడిన గ్రామాలలో నిర్దేశిత పంటలు సాగు చేసే రైతులందరూ అర్హులు.',
      'గ్రామ రెవెన్యూ ధృవీకరణ ఉన్న కౌలు రైతులు మరియు వాటాదారులు కూడా అర్హులు.',
      'సీజన్ గడువు తేదీలలోగా బీమా నమోదు చేసుకోవాలి.',
    ],
    eligibilityRules: [
      { field: 'general', label: 'Farmers cultivating notified food grains, oilseeds, or commercial crops' },
    ],
    dataFields: [
      'Crop Sowing Certificate / VRO Declaration',
      'Pattadar Passbook or Tenancy Agreement',
      'Aadhaar Card',
      'Bank Passbook with active crop loan / savings account',
    ],
    dataFieldsTe: [
      'పంట సాగు ధృవీకరణ పత్రం / వీఆర్వో డిక్లరేషన్',
      'పట్టాదారు పాస్‌బుక్ లేదా కౌలు ఒప్పందం',
      'ఆధార్ కార్డు',
      'బ్యాంక్ ఖాతా పాస్‌బుక్',
    ],
    howToApply: 'Enroll at nearest cooperative bank, commercial bank branch, or via National Crop Insurance Portal (pmfby.gov.in).',
    howToApplyTe: 'సమీప సహకార బ్యాంక్, కమర్షియల్ బ్యాంక్ లేదా pmfby.gov.in పోర్టల్ ద్వారా నమోదు చేసుకోండి.',
  },
  {
    id: 'scheme-pmksy-micro-irrigation',
    name: 'PMKSY — Per Drop More Crop (Drip & Sprinkler Micro-Irrigation)',
    nameTe: 'పీఎంకేఎస్‌వై — బిందు & తుంపర సేద్యం (మైక్రో ఇరిగేషన్ సబ్సిడీ)',
    category: 'Water Conservation & Irrigation',
    categoryTe: 'నీటి సంరక్షణ & సూక్ష్మ సేద్యం',
    department: 'State Horticulture & Agriculture Departments',
    benefitSummary: '55% to 90% subsidy on installation of Drip & Sprinkler irrigation systems.',
    benefitSummaryTe: 'డ్రిప్ మరియు స్ప్రింక్లర్ పరికరాల ఏర్పాటుపై 55% నుండి 90% వరకు ప్రభుత్వ సబ్సిడీ.',
    description:
      'Provides high subsidies for precision micro-irrigation systems to improve water-use efficiency, conserve water by 40-50%, reduce electricity usage, and boost crop productivity.',
    descriptionTe:
      'నీటి కొరతను అధిగమించడానికి, తక్కువ నీటితో అధిక దిగుబడులు సాధించడానికి డ్రిప్ మరియు స్ప్రింక్లర్ వ్యవస్థలపై భారీ సబ్సిడీ అందించే పథకం.',
    eligibilityConditions: [
      'Farmer must have cultivable land with an assured water source (borewell, open well, or farm pond).',
      'Higher subsidy (80%-90%) provided to Small & Marginal farmers, SC/ST, and women farmers.',
      'Subsidy available once every 7 to 10 years for a given land parcel.',
    ],
    eligibilityConditionsTe: [
      'బోరుబావి, బావి లేదా వ్యవసాయ కుంట వంటి నీటి వనరు ఉన్న రైతులు.',
      'చిన్న, సన్నకారు, ఎస్సీ/ఎస్టీ మరియు మహిళా రైతులకు గరిష్టంగా 90% సబ్సిడీ.',
      'ఒకే భూమికి 7-10 సంవత్సరాలకు ఒకసారి సబ్సిడీ వర్తిస్తుంది.',
    ],
    eligibilityRules: [
      { field: 'waterAvailability', operator: 'in', value: ['borewell', 'canal', 'open_well', 'assured'], label: 'Requires assured water source' },
    ],
    dataFields: [
      'Pattadar Passbook / Land Document',
      'Water Source Proof (Electricity bill / Borewell certificate)',
      'Soil and Water Test Report',
      'Aadhaar Card and Caste Certificate (for enhanced subsidy)',
      'Bank Account Details',
    ],
    dataFieldsTe: [
      'పట్టాదారు పాస్‌బుక్ / రిజిస్ట్రేషన్ పత్రాలు',
      'నీటి వనరు ఆధారం (విద్యుత్ బిల్లు లేదా బోరుబావి ధృవీకరణ)',
      'నేల మరియు నీటి పరీక్ష నివేదిక',
      'ఆధార్ కార్డు మరియు కుల ధృవీకరణ పత్రం',
      'బ్యాంక్ ఖాతా వివరాలు',
    ],
    howToApply: 'Apply via State Micro Irrigation Project portal (MIP) or visit local Mandal Horticulture Officer (MHO).',
    howToApplyTe: 'రాష్ట్ర మైక్రో ఇరిగేషన్ పోర్టల్ ద్వారా లేదా మండల హార్టికల్చర్ అధికారి (MHO) ద్వారా దరఖాస్తు చేసుకోండి.',
  },
  {
    id: 'scheme-soil-health-card',
    name: 'Soil Health Card Scheme (SHC)',
    nameTe: 'సాయిల్ హెల్త్ కార్డ్ పథకం (భూసార పరీక్ష పత్రం)',
    category: 'Soil Nutrient Management',
    categoryTe: 'భూసార నిర్వహణ & పరీక్షలు',
    department: 'Department of Agriculture & Farmers Welfare',
    benefitSummary: 'Free laboratory testing of soil (12 chemical & physical parameters) with tailored fertilizer recommendations.',
    benefitSummaryTe: 'ఉచిత భూసార పరీక్ష (12 రసాయన & పోషక విలువలు) మరియు పంటల వారీగా ఖచ్చితమైన ఎరువుల మోతాదు సిఫార్సు.',
    description:
      'Issues soil health cards to farmers every 2-3 years, assessing Nitrogen, Phosphorus, Potassium, Sulphur, Zinc, Iron, Copper, Manganese, Boron, pH, EC, and Organic Carbon to lower input costs.',
    descriptionTe:
      'ప్రతి 2-3 సంవత్సరాలకు రైతుల భూమిలోని 12 రకాల పోషక విలువలను ప్రయోగశాలలో ఉచితంగా పరీక్షించి, అనవసర ఎరువుల ఖర్చు తగ్గించేలా సలహా పత్రం అందిస్తారు.',
    eligibilityConditions: [
      'All farmers cultivating agricultural land in the cluster.',
      'Covers all soil types: Red, Black cotton, Alluvial, Sandy loam, Clay.',
    ],
    eligibilityConditionsTe: [
      'గ్రామంలో సాగు భూమి ఉన్న రైతులందరూ అర్హులు.',
      'ఎర్ర నేలలు, నల్లరేగడి, ఒండ్రు, ఇసుక నేలలు అన్నింటికీ వర్తిస్తుంది.',
    ],
    eligibilityRules: [
      { field: 'general', label: 'All farmers across all soil types' },
    ],
    dataFields: [
      'Survey Number & Sub-division',
      'GPS Location / Field boundaries',
      'Farmer Aadhaar Card',
      'Previous crop history and proposed next season crop',
    ],
    dataFieldsTe: [
      'సర్వే నంబర్ మరియు సబ్-డివిజన్ వివరాలు',
      'పొలం జీపీఎస్ లొకేషన్',
      'రైతు ఆధార్ కార్డు',
      'గతంలో సాగు చేసిన పంట మరియు తదుపరి ప్రణాళిక',
    ],
    howToApply: 'Soil samples are collected by the Village Coordinator or Agriculture Extension Officer (AEO) during off-season.',
    howToApplyTe: 'గ్రామ సమన్వయకర్త లేదా ఏఈవో ద్వారా మట్టి నమూనాలు సేకరించి పంపబడతాయి.',
  },
  {
    id: 'scheme-kisan-credit-card',
    name: 'Kisan Credit Card (KCC) — Subsidized Crop Loans',
    nameTe: 'కిసాన్ క్రెడిట్ కార్డ్ (కేసీసీ) — రాయితీ పంట రుణాలు',
    category: 'Institutional Credit',
    categoryTe: 'రాయితీ వ్యవసాయ రుణాలు',
    department: 'NABARD, Reserve Bank of India & Ministry of Finance',
    benefitSummary: 'Crop loans up to ₹3,00,000 at an effective 4% interest rate per annum (with 3% prompt repayment incentive).',
    benefitSummaryTe: 'సమయానికి చెల్లిస్తే కేవలం 4% వార్షిక వడ్డీతో ₹3,00,000 వరకు సులభతర పంట రుణం.',
    description:
      'Provides adequate and timely institutional credit for crop cultivation, post-harvest expenses, farm asset maintenance, and consumption needs without usurious private moneylenders.',
    descriptionTe:
      'రైతులు వడ్డీ వ్యాపారుల వద్దకు వెళ్లకుండా, బ్యాంకుల ద్వారా అతి తక్కువ వడ్డీకే సకాలంలో పంట రుణాలు మరియు ఏటీఎం ద్వారా డ్రా చేసుకునే సౌకర్యం.',
    eligibilityConditions: [
      'All farmers—individuals, joint borrowers, tenant farmers, oral lessees, and sharecroppers.',
      'No collateral required for crop loans up to ₹1,60,000.',
      'Flexible revolving credit valid for 5 years with annual review.',
    ],
    eligibilityConditionsTe: [
      'సొంత భూమి ఉన్న రైతులు, కౌలు రైతులు, వాటాదారులు మరియు రైతు సంఘాలు.',
      '₹1,60,000 వరకు ఎలాంటి తనఖా (తాకట్టు) లేకుండా రుణం లభిస్తుంది.',
      'వార్షిక సమీక్షతో 5 సంవత్సరాల వరకు కార్డు చెల్లుబాటు అవుతుంది.',
    ],
    eligibilityRules: [
      { field: 'general', label: 'All farmers engaged in agriculture and allied activities' },
    ],
    dataFields: [
      'Land Title Deeds / Pattadar Passbook',
      'Aadhaar Card and PAN Card / Form 60',
      'Two passport size photographs',
      'Crop cultivation declaration signed by farmer',
    ],
    dataFieldsTe: [
      'భూమి రికార్డులు / పట్టాదారు పాస్‌బుక్',
      'ఆధార్ కార్డు మరియు పాన్ కార్డు',
      'రెండు పాస్‌పోర్ట్ సైజు ఫోటోలు',
      'పంట సాగు డిక్లరేషన్ ఫారం',
    ],
    howToApply: 'Apply at your local bank branch, Primary Agricultural Cooperative Society (PACS), or via pmkisan.gov.in KCC portal.',
    howToApplyTe: 'స్థానిక బ్యాంకు శాఖ, పీఏసీఎస్ (PACS) లేదా ఆన్‌లైన్ ద్వారా దరఖాస్తు చేసుకోండి.',
  },
  {
    id: 'scheme-pkvy-organic',
    name: 'Paramparagat Krishi Vikas Yojana (PKVY) — Organic Farming',
    nameTe: 'పరంపరాగత్ కృషి వికాస్ యోజన (పీకేవీవై) — సేంద్రియ వ్యవసాయం',
    category: 'Organic & Natural Farming',
    categoryTe: 'సేంద్రియ & ప్రకృతి వ్యవసాయం',
    department: 'National Mission for Sustainable Agriculture (NMSA)',
    benefitSummary: '₹50,000 per hectare financial assistance over 3 years (₹31,000 for organic inputs, balance for certification & packaging).',
    benefitSummaryTe: '3 సంవత్సరాలలో హెక్టారుకు ₹50,000 సహాయం (సేంద్రియ ఎరువుల కొనుగోలుకు ₹31,000, మిగిలినది సర్టిఫికేషన్ & ప్యాకింగ్ కోసం).',
    description:
      'Promotes certified chemical-free organic farming through cluster approach (20-50 farmers per cluster), PGS-India certification, bio-input production, and premium marketing.',
    descriptionTe:
      'రసాయనాలు లేని సేంద్రియ వ్యవసాయాన్ని ప్రోత్సహించడం, రైతులకు ఉచిత సర్టిఫికేషన్ మరియు అధిక ధరకు ఉత్పత్తులను అమ్ముకునేలా సహాయం చేయడం.',
    eligibilityConditions: [
      'Farmers willing to adopt organic farming practices and form clusters of 20 to 50 members.',
      'Land committed to zero-chemical transition for minimum 3 consecutive years.',
    ],
    eligibilityConditionsTe: [
      'రసాయనాలు వాడకుండా సేంద్రియ పద్ధతులు పాటించడానికి సిద్ధంగా ఉన్న రైతు బృందాలు.',
      'కనీసం 3 సంవత్సరాలు పూర్తిగా సేంద్రియ విధానం అమలు చేయాలి.',
    ],
    eligibilityRules: [
      { field: 'general', label: 'Farmers committed to non-chemical farming' },
    ],
    dataFields: [
      'Aadhaar Card',
      'Pattadar Passbook / Land Holding Details',
      'Cluster Group Agreement Form',
      'Self-declaration pledging non-use of synthetic chemicals',
    ],
    dataFieldsTe: [
      'ఆధార్ కార్డు',
      'పట్టాదారు పాస్‌బుక్ వివరాలు',
      'రైతు గ్రూప్ సభ్యత్వ ఫారం',
      'రసాయనాలు వాడబోమని ఇచ్చే స్వీయ ధృవీకరణ పత్రం',
    ],
    howToApply: 'Apply through your Village Cluster Coordinator or State Organic Farming Cell.',
    howToApplyTe: 'గ్రామ క్లస్టర్ సమన్వయకర్త లేదా జిల్లా వ్యవసాయ శాఖ ద్వారా నమోదు చేసుకోండి.',
  },
  {
    id: 'scheme-smam-mechanization',
    name: 'SMAM — Sub-Mission on Agricultural Mechanization (Machinery Subsidy)',
    nameTe: 'వ్యవసాయ యాంత్రీకరణ సబ్సిడీ పథకం (ఎస్ఎంఏఎం)',
    category: 'Farm Mechanization',
    categoryTe: 'వ్యవసాయ యంత్రాలు & పరికరాల సబ్సిడీ',
    department: 'Department of Agriculture & Farmers Welfare',
    benefitSummary: '40% to 50% subsidy for individual farmers on tractors, rotavators, power weeders, threshers & drones (up to 80% for CHCs).',
    benefitSummaryTe: 'ట్రాక్టర్లు, రోటవేటర్లు, పవర్ వీడర్లు, డ్రోన్లు వంటి పరికరాలపై 40% నుండి 50% సబ్సిడీ (కస్టమ్ హైరింగ్ కేంద్రాలకు 80%).',
    description:
      'Aims to reach farm mechanization tools to small and marginal farmers, offsetting labor shortages, reducing cultivation duration, and improving timeliness of field operations.',
    descriptionTe:
      'కూలీల కొరతను నివారించడానికి మరియు సాగు ఖర్చు తగ్గించడానికి ఆధునిక వ్యవసాయ యంత్రాలు, డ్రోన్లు మరియు పరికరాలపై ప్రభుత్వం ఇచ్చే సబ్సిడీ.',
    eligibilityConditions: [
      'Priority for Small & Marginal farmers (landholding up to 5 acres), women farmers, and SC/ST farmers.',
      'Only one machine of a specific category permitted per farmer family within a 3-5 year interval.',
    ],
    eligibilityConditionsTe: [
      'చిన్న, సన్నకారు రైతులు (5 ఎకరాల లోపు), మహిళా రైతులు మరియు ఎస్సీ/ఎస్టీలకు ప్రాధాన్యత.',
      'ఒక కుటుంబానికి 3-5 ఏళ్లలో ఒకే యంత్రంపై సబ్సిడీ వర్తిస్తుంది.',
    ],
    eligibilityRules: [
      { field: 'maxAcres', operator: 'lte', value: '10', label: 'Priority for small, marginal & medium farmers' },
    ],
    dataFields: [
      'Pattadar Passbook / Land Records',
      'Aadhaar Card',
      'Bank Account Passbook',
      'Quotation from empanelled agricultural machinery manufacturer/dealer',
      'Caste certificate (if claiming SC/ST higher subsidy)',
    ],
    dataFieldsTe: [
      'పట్టాదారు పాస్‌బుక్',
      'ఆధార్ కార్డు',
      'బ్యాంక్ ఖాతా వివరాలు',
      'అధికారిక డీలర్ నుండి కొటేషన్ ఇన్వాయిస్',
      'కుల ధృవీకరణ పత్రం (ఎస్సీ/ఎస్టీలకు వర్తించినప్పుడు)',
    ],
    howToApply: 'Apply on agrimachinery.nic.in or submit application to Mandal Agriculture Officer (MAO).',
    howToApplyTe: 'agrimachinery.nic.in వెబ్‌సైట్‌లో లేదా మండల వ్యవసాయ అధికారి (MAO) కార్యాలయంలో దరఖాస్తు చేయండి.',
  },
  {
    id: 'scheme-nhm-horticulture',
    name: 'National Horticulture Mission (NHM / MIDH) — High Value Vegetables & Polyhouses',
    nameTe: 'జాతీయ ఉద్యానవన మిషన్ (ఎన్‌హెచ్‌ఎం) — కూరగాయలు & పాలిహౌస్ సబ్సిడీ',
    category: 'Horticulture Development',
    categoryTe: 'ఉద్యానవన పంటలు & పాలిహౌస్ సాగు',
    department: 'State Horticulture Mission & MIDH',
    benefitSummary: '50% subsidy for shade net houses, polyhouses, high-density vegetable cultivation, and post-harvest pack-houses.',
    benefitSummaryTe: 'షేడ్‌నెట్లు, పాలిహౌస్‌లు, నాణ్యమైన కూరగాయల సాగు మరియు ప్యాకింగ్ గదుల నిర్మాణంపై 50% సబ్సిడీ.',
    description:
      'Supports high-value crop diversification including tomatoes, cucumbers, capsicum, leafy vegetables, high-yield hybrid seed kits, and solar cold storage.',
    descriptionTe:
      'టమాటా, క్యాప్సికమ్, దోసకాయ, ఆకుకూరలు వంటి అధిక ఆదాయాన్నిచ్చే ఉద్యాన పంటల సాగు కోసం, పాలిహౌస్ మరియు కోల్డ్ స్టోరేజీల ఏర్పాటుకు సబ్సిడీ.',
    eligibilityConditions: [
      'Farmers with minimum 0.5 to 1 acre cultivable land and assured irrigation.',
      'Willingness to grow vegetables, fruits, flowers, or medicinal crops.',
    ],
    eligibilityConditionsTe: [
      'కనీసం 0.5 నుండి 1 ఎకరం సాగుభూమి మరియు నీటి సౌకర్యం ఉన్న రైతులు.',
      'కూరగాయలు, పూలు, పండ్ల తోటలు సాగు చేయడానికి ఆసక్తి ఉన్నవారు.',
    ],
    eligibilityRules: [
      { field: 'waterAvailability', operator: 'in', value: ['borewell', 'canal', 'open_well', 'assured'], label: 'Requires assured irrigation' },
    ],
    dataFields: [
      'Land Records (Pattadar Passbook)',
      'Water Source Certificate',
      'Aadhaar Card',
      'Bank Account Passbook',
      'Estimate / DPR for polyhouse or nursery structure',
    ],
    dataFieldsTe: [
      'పట్టాదారు పాస్‌బుక్',
      'నీటి వనరు ధృవీకరణ',
      'ఆధార్ కార్డు',
      'బ్యాంక్ ఖాతా వివరాలు',
      'పాలిహౌస్ నిర్మాణ అంచనా పత్రం',
    ],
    howToApply: 'Contact District Horticulture Officer (DHO) or submit details via the Horticulture Department Portal.',
    howToApplyTe: 'జిల్లా హార్టికల్చర్ అధికారి (DHO) లేదా ఉద్యాన శాఖ పోర్టల్ ద్వారా దరఖాస్తు చేయండి.',
  },
  {
    id: 'scheme-pm-kmy-pension',
    name: 'PM Kisan Maandhan Yojana (PM-KMY) — Old Age Pension for Farmers',
    nameTe: 'పీఎం కిసాన్ మాన్‌ధన్ యోజన (పీఎం-కేఎంవై) — రైతు పింఛను పథకం',
    category: 'Social Security & Pension',
    categoryTe: 'సామాజిక భద్రత & రైతు పింఛను',
    department: 'Ministry of Agriculture & Farmers Welfare with LIC of India',
    benefitSummary: 'Assured minimum monthly pension of ₹3,00,0 (₹3,000/month) after reaching 60 years of age with equal Govt co-contribution.',
    benefitSummaryTe: '60 ఏళ్లు నిండిన తర్వాత నెలకు ₹3,000 ఖచ్చితమైన పింఛను. ప్రభుత్వం అంతే మొత్తాన్ని జమ చేస్తుంది.',
    description:
      'Voluntary and contributory pension scheme for small and marginal farmers providing financial independence and social security in their old age.',
    descriptionTe:
      'చిన్న, సన్నకారు రైతులకు వృద్ధాప్యంలో గౌరవప్రదమైన జీవనం కోసం నెలకు ₹3,000 గ్యారంటీ పింఛను అందించే కేంద్ర ప్రభుత్వ పథకం.',
    eligibilityConditions: [
      'Small and marginal farmers owning cultivable land up to 5 acres (2 hectares).',
      'Entry age between 18 and 40 years.',
      'Monthly contribution between ₹55 and ₹200 based on entry age (matched 100% by Central Government).',
    ],
    eligibilityConditionsTe: [
      '5 ఎకరాలలోపు (2 హెక్టార్లు) వ్యవసాయ భూమి ఉన్న చిన్న, సన్నకారు రైతులు.',
      'చేరే సమయానికి వయస్సు 18 నుండి 40 సంవత్సరాల మధ్య ఉండాలి.',
      'వయస్సును బట్టి నెలకు ₹55 నుండి ₹200 చెల్లించాలి (ప్రభుత్వం అంతే సమాన వాటా జమ చేస్తుంది).',
    ],
    eligibilityRules: [
      { field: 'maxAcres', operator: 'lte', value: '5', label: 'Landholding up to 5 acres (small/marginal farmers)' },
    ],
    dataFields: [
      'Aadhaar Card',
      'Pattadar Passbook / Land Revenue Record',
      'Savings Bank Account / Jan Dhan Account with auto-debit consent',
      'Nominee details & relationship proof',
    ],
    dataFieldsTe: [
      'ఆధార్ కార్డు',
      'పట్టాదారు పాస్‌బుక్',
      'ఆటో-డెబిట్ సదుపాయం ఉన్న సేవింగ్స్ బ్యాంక్ ఖాతా',
      'నామినీ వివరాలు',
    ],
    howToApply: 'Enroll at your Village CSC MeeSeva Center or through your Village Cluster Coordinator.',
    howToApplyTe: 'సమీప మీసేవ / సిఎస్సి కేంద్రం ద్వారా లేదా గ్రామ సమన్వయకర్త ద్వారా నమోదు చేసుకోండి.',
  },
  {
    id: 'scheme-pm-kusum-solar-pumps',
    name: 'PM-KUSUM — Solar Agriculture Water Pumps',
    nameTe: 'పీఎం-కుసుమ్ — సౌర వ్యవసాయ పంపుసెట్లు (సోలార్ పంపులు)',
    category: 'Renewable Energy & Irrigation',
    categoryTe: 'సౌర శక్తి & ఉచిత పగటిపూట సాగునీరు',
    department: 'Ministry of New & Renewable Energy (MNRE) & State Nodal Agency (REDCO)',
    benefitSummary: '60% overall subsidy (30% Central + 30% State) for standalone solar water pumping systems (3 HP to 10 HP).',
    benefitSummaryTe: 'డీజిల్ మరియు కరెంట్ ఖర్చు లేకుండా సోలార్ పంపుల ఏర్పాటుపై 60% ప్రభుత్వ సబ్సిడీ (కేంద్రం 30% + రాష్ట్రం 30%).',
    description:
      'Provides standalone solar photovoltaic pump sets to replace costly diesel pump sets and solarizes existing grid-connected electric pumps for reliable daytime irrigation.',
    descriptionTe:
      'రాత్రిపూట కాకుండా పగటిపూట నిరంతరాయంగా పంటలకు సాగునీరు అందించడానికి, డీజిల్ ఖర్చులను పూర్తిగా తొలగించడానికి సోలార్ పంపుల ఏర్పాటు.',
    eligibilityConditions: [
      'Farmers with cultivable land lacking reliable electrical connection or relying on diesel pumps.',
      'Must possess functional open well or borewell with adequate groundwater yield.',
    ],
    eligibilityConditionsTe: [
      'సాగు భూమి ఉండి విద్యుత్ కనెక్షన్ లేని లేదా డీజిల్ మోటార్లు వాడుతున్న రైతులు.',
      'నీటి ఊట ఉన్న బోరుబావి లేదా బావి తప్పనిసరిగా ఉండాలి.',
    ],
    eligibilityRules: [
      { field: 'waterAvailability', operator: 'in', value: ['borewell', 'open_well', 'canal', 'assured'], label: 'Requires water source for pumping' },
    ],
    dataFields: [
      'Pattadar Passbook / Land Ownership Record',
      'Groundwater / Borewell source verification',
      'Aadhaar Card',
      'Bank Account Passbook',
      'Electricity service certificate (if seeking grid solarization)',
    ],
    dataFieldsTe: [
      'పట్టాదారు పాస్‌బుక్',
      'భూగర్భ జల వనరు / బోరుబావి ధృవీకరణ',
      'ఆధార్ కార్డు',
      'బ్యాంక్ ఖాతా పాస్‌బుక్',
    ],
    howToApply: 'Apply through State Renewable Energy Agency portal (e.g. TSREDCO / NREDCAP) or via District Agriculture Office.',
    howToApplyTe: 'రాష్ట్ర పునరుత్పాదక ఇంధన సంస్థ పోర్టల్ ద్వారా లేదా జిల్లా వ్యవసాయ శాఖ ద్వారా దరఖాస్తు చేయండి.',
  },
  {
    id: 'scheme-rythu-bima',
    name: 'Rythu Bima (Farmers Group Life Insurance Scheme)',
    nameTe: 'రైతు బీమా (రైతుల సమగ్ర జీవిత బీమా పథకం)',
    category: 'Social Security & Life Insurance',
    categoryTe: 'రైతు కుటుంబ జీవిత బీమా',
    department: 'Department of Agriculture, State Government with LIC',
    benefitSummary: '₹5,00,000 financial relief paid to nominee within 10 days of farmer demise with 100% premium paid by Government.',
    benefitSummaryTe: 'రైతు మరణిస్తే వారి కుటుంబానికి 10 రోజుల్లో ₹5,00,000 ఆర్థిక సహాయం. ప్రీమియం మొత్తం 100% ప్రభుత్వమే చెల్లిస్తుంది.',
    description:
      'Provides prompt financial protection to bereaved farmer families upon death of a farmer from natural, accidental, or health-related causes without requiring any premium payment from the farmer.',
    descriptionTe:
      'రైతు ఏ కారణం చేతనైనా మరణిస్తే, వారి కుటుంబం రోడ్డున పడకుండా 10 రోజుల్లోనే నామినీ ఖాతాలో ₹5 లక్షల రూపాయలు జమ చేసే ప్రభుత్వ సంక్షేమ పథకం.',
    eligibilityConditions: [
      'Age between 18 and 59 years with valid Pattadar Passbook recorded in state digital registry.',
      'Zero financial contribution from farmer; state pays 100% of insurance premium.',
    ],
    eligibilityConditionsTe: [
      '18 నుండి 59 సంవత్సరాల వయస్సు ఉండి పట్టాదారు పాస్‌బుక్ ఉన్న రైతులందరూ అర్హులు.',
      'రైతు ఒక్క రూపాయి కూడా చెల్లించనక్కర్లేదు, ప్రీమియం మొత్తం ప్రభుత్వమే భరిస్తుంది.',
    ],
    eligibilityRules: [
      { field: 'general', label: 'Landowning farmers between 18 and 59 years of age' },
    ],
    dataFields: [
      'Pattadar Passbook Number',
      'Farmer Aadhaar Card',
      'Designated Nominee Aadhaar Card & Active Bank Account Details',
    ],
    dataFieldsTe: [
      'పట్టాదారు పాస్‌బుక్ నంబర్',
      'రైతు ఆధార్ కార్డు',
      'నామినీ ఆధార్ కార్డు మరియు బ్యాంక్ ఖాతా వివరాలు',
    ],
    howToApply: 'Enrolled automatically via Agriculture Extension Officer (AEO) during annual Rythu Bima enrollment drives.',
    howToApplyTe: 'ఏఈవో (AEO) ద్వారా పాస్‌బుక్ ఆధారంగా స్వయంచాలకంగా నమోదు చేయబడుతుంది.',
  },
  {
    id: 'scheme-nmnf-natural-farming',
    name: 'National Mission on Natural Farming (NMNF) / Prakritik Krishi',
    nameTe: 'జాతీయ సహజ వ్యవసాయ మిషన్ (ఎన్‌ఎంఎన్‌ఎఫ్) — ప్రకృతి వ్యవసాయం',
    category: 'Natural & Ecological Farming',
    categoryTe: 'గో ఆధారిత ప్రకృతి వ్యవసాయం',
    department: 'Ministry of Agriculture & Farmers Welfare',
    benefitSummary: 'Direct incentive of ₹4,000 per acre (up to 5 acres) for indigenous cow input units (Jeevamrutham, Beejamrutham).',
    benefitSummaryTe: 'జీవామృతం, బీజామృతం తయారీకి మరియు దేశీ ఆవుల సంరక్షణ కోసం ఎకరానికి ₹4,000 చొప్పున గరిష్టంగా 5 ఎకరాలకు ప్రోత్సాహకం.',
    description:
      'Encourages farmers to adopt zero-budget natural farming practices using local cow dung, urine, jaggery, pulse flour, and botanical extracts to restore soil biology and food safety.',
    descriptionTe:
      'రసాయన ఎరువులు లేకుండా దేశీ ఆవు పేడ, మూత్రంతో జీవామృతం, ఘనజీవామృతం, కషాయాలు తయారు చేసుకుని ఖర్చులేని వ్యవసాయం చేయడానికి ప్రభుత్వం ఇచ్చే ప్రోత్సాహకం.',
    eligibilityConditions: [
      'Farmers committed to stop chemical fertilizers and pesticides completely.',
      'Farmers owning or having access to indigenous (Desi) cows.',
    ],
    eligibilityConditionsTe: [
      'రసాయనాలు పూర్తిగా మాని ప్రకృతి వ్యవసాయం చేయడానికి ముందుకు వచ్చే రైతులు.',
      'దేశీ ఆవు లేదా స్థానికంగా ఆవుల మూత్రం, పేడ లభ్యత ఉన్న రైతులు.',
    ],
    eligibilityRules: [
      { field: 'general', label: 'All farmers practicing natural farming' },
    ],
    dataFields: [
      'Pattadar Passbook',
      'Aadhaar Card',
      'Bank Account Passbook',
      'Training attendance / cluster registration certificate',
    ],
    dataFieldsTe: [
      'పట్టాదారు పాస్‌బుక్',
      'ఆధార్ కార్డు',
      'బ్యాంక్ ఖాతా పాస్‌బుక్',
      'సహజ వ్యవసాయ శిక్షణ వివరాలు',
    ],
    howToApply: 'Register at Village Natural Farming Community Resource Person (CRP) or Cluster Coordinator.',
    howToApplyTe: 'గ్రామ సహజ వ్యవసాయ సీఆర్పీ (CRP) లేదా సమన్వయకర్త ద్వారా పేరు నమోదు చేసుకోండి.',
  },
  {
    id: 'scheme-farm-ponds-panta-sanjeevani',
    name: 'Mission Amrit Sarovar & Farm Ponds (Panta Sanjeevani)',
    nameTe: 'మిషన్ అమృత్ సరోవర్ & వ్యవసాయ కుంటలు (పంట సంజీవని)',
    category: 'Rainwater Harvesting & Drought Proofing',
    categoryTe: 'వర్షపు నీటి నిల్వ & వ్యవసాయ కుంటలు',
    department: 'Department of Rural Development & Agriculture',
    benefitSummary: '100% financial assistance / MGNREGS convergence to excavate farm ponds with geo-membrane plastic lining.',
    benefitSummaryTe: 'పొలంలో వర్షపు నీటి నిల్వ కోసం వ్యవసాయ కుంట తవ్వకం మరియు ప్లాస్టిక్ లైనింగ్‌కు 100% ఉచిత ప్రభుత్వ సహాయం.',
    description:
      'Constructs on-farm rainwater harvesting ponds (10m x 10m x 2.5m) to catch surface runoff, recharge groundwater aquifers, and provide emergency life-saving irrigation to crops.',
    descriptionTe:
      'వర్షపు నీరు వృథాగా పోకుండా పొలంలోనే కుంటలు తవ్వి నిల్వ చేసుకోవడం ద్వారా కరువు పరిస్థితుల్లో పంటలను కాపాడుకోవడానికి 100% సాయం.',
    eligibilityConditions: [
      'Farmers with minimum 2 acres of cultivable land in rainfed/dryland areas.',
      'Suitable site topography capable of collecting natural surface runoff.',
    ],
    eligibilityConditionsTe: [
      'మెట్ట / వర్షాధార ప్రాంతాల్లో కనీసం 2 ఎకరాల సాగుభూమి ఉన్న రైతులు.',
      'వర్షపు నీరు వచ్చి చేరే అనువైన స్థలం ఉన్న పొలాలు.',
    ],
    eligibilityRules: [
      { field: 'minAcres', operator: 'gte', value: '2', label: 'Minimum 2 acres landholding for farm pond installation' },
    ],
    dataFields: [
      'Pattadar Passbook / Land Document',
      'Aadhaar Card and MGNREGS Job Card',
      'Field Sketch showing pond coordinates',
      'Bank Account Passbook',
    ],
    dataFieldsTe: [
      'పట్టాదారు పాస్‌బుక్',
      'ఆధార్ కార్డు మరియు ఉపాధి హామీ జాబ్ కార్డు',
      'పొలం నక్షా / కుంట ఏర్పాటు చేసే స్థలం వివరాలు',
      'బ్యాంక్ ఖాతా వివరాలు',
    ],
    howToApply: 'Submit application to Gram Panchayat Secretary, Village Technical Assistant (TA), or Cluster Coordinator.',
    howToApplyTe: 'గ్రామ పంచాయతీ కార్యదర్శి, ఉపాధి హామీ టెక్నికల్ అసిస్టెంట్ లేదా సమన్వయకర్తకు దరఖాస్తు చేయండి.',
  },
]

