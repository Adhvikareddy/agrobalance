'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/ui/FormField'

interface Option {
  value: string
  label: string
}

interface UserFormClientProps {
  locale: string
  clusters: Option[]
  coordinators: Option[]
  societies: Option[]
}

export default function UserFormClient({
  locale,
  clusters,
  coordinators,
  societies,
}: UserFormClientProps) {
  const router = useRouter()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('FARMER')
  const [language, setLanguage] = useState(locale)

  // Farmer
  const [village, setVillage] = useState('')
  const [mandal, setMandal] = useState('Moinabad')
  const [clusterId, setClusterId] = useState(clusters[0]?.value || '')
  const [coordinatorId, setCoordinatorId] = useState(coordinators[0]?.value || '')
  const [totalLandAcres, setTotalLandAcres] = useState('')
  const [soilType, setSoilType] = useState('Red Soil')
  const [waterAvailability, setWaterAvailability] = useState('Borewell')
  const [consentName, setConsentName] = useState(false)
  const [consentPhoto, setConsentPhoto] = useState(false)
  const [consentLocation, setConsentLocation] = useState(false)

  // Consumer
  const [societyId, setSocietyId] = useState(societies[0]?.value || '')
  const [unitNumber, setUnitNumber] = useState('')
  const [consentShareDetails, setConsentShareDetails] = useState(false)

  // Coordinator
  const [isFarmerFamily, setIsFarmerFamily] = useState(true)

  // Intern
  const [university, setUniversity] = useState('Professor Jayashankar Telangana State Agricultural University')
  const [facultyAdvisor, setFacultyAdvisor] = useState('')

  // Reviewer
  const [designation, setDesignation] = useState('Agricultural Officer')
  const [organization, setOrganization] = useState('Department of Agriculture, Telangana')

  // Government Partner
  const [department, setDepartment] = useState('Agriculture & Cooperation')
  const [jurisdiction, setJurisdiction] = useState('Ranga Reddy District')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const payload: any = {
      name,
      phone,
      password,
      role,
      language,
    }

    if (role === 'FARMER') {
      payload.village = village
      payload.mandal = mandal
      payload.clusterId = clusterId
      payload.coordinatorId = coordinatorId
      payload.totalLandAcres = parseFloat(totalLandAcres) || 0
      payload.soilType = soilType
      payload.waterAvailability = waterAvailability
      payload.consentName = consentName
      payload.consentPhoto = consentPhoto
      payload.consentLocation = consentLocation
    } else if (role === 'CONSUMER') {
      payload.societyId = societyId
      payload.unitNumber = unitNumber
      payload.consentShareDetails = consentShareDetails
    } else if (role === 'COORDINATOR') {
      payload.clusterId = clusterId
      payload.isFarmerFamily = isFarmerFamily
    } else if (role === 'INTERN') {
      payload.university = university
      payload.facultyAdvisor = facultyAdvisor
    } else if (role === 'REVIEWER') {
      payload.designation = designation
      payload.organization = organization
    } else if (role === 'GOVERNMENT_PARTNER') {
      payload.designation = designation
      payload.department = department
      payload.jurisdiction = jurisdiction
    }

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to create user')
        setLoading(false)
        return
      }

      router.push(`/${locale}/dashboard/admin/users`)
      router.refresh()
    } catch {
      setError('Connection error occurred.')
      setLoading(false)
    }
  }

  const roleOptions: Option[] = [
    { value: 'FARMER', label: locale === 'te' ? 'రైతు (Farmer)' : 'Farmer' },
    { value: 'COORDINATOR', label: locale === 'te' ? 'సమన్వయకర్త (Coordinator)' : 'Coordinator' },
    { value: 'CONSUMER', label: locale === 'te' ? 'వినియోగదారు (Consumer)' : 'Consumer' },
    { value: 'INTERN', label: locale === 'te' ? 'ఇంటర్న్ (Intern)' : 'Intern' },
    { value: 'REVIEWER', label: locale === 'te' ? 'సమీక్షకుడు (Reviewer)' : 'Reviewer' },
    { value: 'GOVERNMENT_PARTNER', label: locale === 'te' ? 'ప్రభుత్వ భాగస్వామి (Gov Partner)' : 'Government Partner' },
    { value: 'ADMIN', label: locale === 'te' ? 'అడ్మిన్ (Admin)' : 'Admin' },
  ]

  const soilOptions: Option[] = [
    { value: 'Red Soil', label: locale === 'te' ? 'ఎర్ర నేల (Red Soil)' : 'Red Soil' },
    { value: 'Black Cotton Soil', label: locale === 'te' ? 'నల్ల రేగడి నేల (Black Soil)' : 'Black Cotton Soil' },
    { value: 'Alluvial Soil', label: locale === 'te' ? 'ఒండ్రు నేల (Alluvial Soil)' : 'Alluvial Soil' },
    { value: 'Sandy Loam', label: locale === 'te' ? 'ఇసుక నేల (Sandy Loam)' : 'Sandy Loam' },
    { value: 'Clay Soil', label: locale === 'te' ? 'బంక నేల (Clay Soil)' : 'Clay Soil' },
  ]

  const waterOptions: Option[] = [
    { value: 'Borewell', label: locale === 'te' ? 'బోరుబావి (Borewell)' : 'Borewell' },
    { value: 'Canal Irrigated', label: locale === 'te' ? 'కాలువ సేద్యం (Canal)' : 'Canal Irrigated' },
    { value: 'Tank Irrigated', label: locale === 'te' ? 'చెరువు సేద్యం (Tank)' : 'Tank Irrigated' },
    { value: 'Drip Irrigation', label: locale === 'te' ? 'బిందు సేద్యం (Drip)' : 'Drip Irrigation' },
    { value: 'Rain-fed', label: locale === 'te' ? 'వర్షాధారం (Rainfed)' : 'Rain-fed' },
  ]

  return (
    <form onSubmit={handleSubmit} className="card max-w-3xl mx-auto space-y-6">
      {error && (
        <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl font-medium">
          {error}
        </div>
      )}

      {/* Basic Account Credentials */}
      <div className="border-b border-gray-200 pb-6 space-y-4">
        <h2 className="text-xl font-bold text-gray-900">
          {locale === 'te' ? 'ఖాతా వివరాలు' : 'Account Information'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label={locale === 'te' ? 'పూర్తి పేరు' : 'Full Name'}
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. Ramesh Kumar"
          />

          <FormField
            label={locale === 'te' ? 'ఫోన్ నంబర్' : 'Phone Number'}
            name="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            placeholder="10-digit mobile number"
          />

          <FormField
            label={locale === 'te' ? 'పాస్‌వర్డ్' : 'Password'}
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Minimum 6 characters"
          />

          <FormField
            label={locale === 'te' ? 'పాత్ర (Role)' : 'Role'}
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            options={roleOptions}
            required
          />
        </div>
      </div>

      {/* Role-Specific Profile Sections */}
      {role === 'FARMER' && (
        <div className="border-b border-gray-200 pb-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">
            {locale === 'te' ? 'రైతు ప్రొఫైల్ వివరాలు' : 'Farmer Profile Details'}
          </h2>
          <p className="text-sm text-gray-600">
            {locale === 'te'
              ? 'కోఆర్డినేటర్ రైతు తరపున వివరాలను నమోదు చేస్తారు.'
              : 'Coordinators enter farmer details on their behalf.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'గ్రామ క్లస్టర్' : 'Village Cluster'}
              name="clusterId"
              value={clusterId}
              onChange={(e) => setClusterId(e.target.value)}
              options={clusters}
              required
            />

            <FormField
              label={locale === 'te' ? 'కేటాయించిన సమన్వయకర్త' : 'Assigned Coordinator'}
              name="coordinatorId"
              value={coordinatorId}
              onChange={(e) => setCoordinatorId(e.target.value)}
              options={coordinators}
              required
            />

            <FormField
              label={locale === 'te' ? 'గ్రామం' : 'Village'}
              name="village"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="e.g. Chilkur"
            />

            <FormField
              label={locale === 'te' ? 'మండలం' : 'Mandal'}
              name="mandal"
              value={mandal}
              onChange={(e) => setMandal(e.target.value)}
              placeholder="e.g. Moinabad"
            />

            <FormField
              label={locale === 'te' ? 'మొత్తం భూమి (ఎకరాలు)' : 'Total Land (Acres)'}
              name="totalLandAcres"
              type="number"
              value={totalLandAcres}
              onChange={(e) => setTotalLandAcres(e.target.value)}
              required
              placeholder="e.g. 2.5"
            />

            <FormField
              label={locale === 'te' ? 'నేల రకం' : 'Soil Type'}
              name="soilType"
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              options={soilOptions}
            />

            <FormField
              label={locale === 'te' ? 'నీటి లభ్యత' : 'Water Availability'}
              name="waterAvailability"
              value={waterAvailability}
              onChange={(e) => setWaterAvailability(e.target.value)}
              options={waterOptions}
            />
          </div>

          {/* Consent Flags according to strict rule:
              "Show a farmer’s name, photo or exact location only with their recorded consent, and let them withdraw it." */}
          <div className="bg-green-50 p-4 rounded-xl border border-green-200 space-y-3 mt-4">
            <h3 className="font-bold text-green-900 text-lg">
              {locale === 'te' ? 'రైతు సమ్మతి రికార్డు' : 'Farmer Recorded Consent'}
            </h3>
            <p className="text-sm text-green-800">
              {locale === 'te'
                ? 'రైతు అనుమతించిన వివరాలు మాత్రమే వినియోగదారుల వైపు ప్రదర్శించబడతాయి. దీనిని ఎప్పుడైనా ఉపసంహరించుకోవచ్చు.'
                : 'Only permitted details will be visible to consumer communities. Consent can be updated or withdrawn at any time.'}
            </p>

            <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={consentName}
                onChange={(e) => setConsentName(e.target.checked)}
                className="w-5 h-5 accent-green-700"
              />
              <span>{locale === 'te' ? 'వినియోగదారులకు రైతు పేరు చూపించడానికి సమ్మతి' : 'Consent to display farmer name to consumers'}</span>
            </label>

            <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={consentPhoto}
                onChange={(e) => setConsentPhoto(e.target.checked)}
                className="w-5 h-5 accent-green-700"
              />
              <span>{locale === 'te' ? 'వినియోగదారులకు ఫోటో చూపించడానికి సమ్మతి' : 'Consent to display photo to consumers'}</span>
            </label>

            <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={consentLocation}
                onChange={(e) => setConsentLocation(e.target.checked)}
                className="w-5 h-5 accent-green-700"
              />
              <span>{locale === 'te' ? 'వినియోగదారులకు ఖచ్చితమైన గ్రామం/ప్రదేశం చూపించడానికి సమ్మతి' : 'Consent to display exact village/location to consumers'}</span>
            </label>
          </div>
        </div>
      )}

      {role === 'CONSUMER' && (
        <div className="border-b border-gray-200 pb-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">
            {locale === 'te' ? 'వినియోగదారు వివరాలు' : 'Consumer Society Assignment'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'అపార్ట్‌మెంట్ సొసైటీ' : 'Apartment Society'}
              name="societyId"
              value={societyId}
              onChange={(e) => setSocietyId(e.target.value)}
              options={societies}
              required
            />
            <FormField
              label={locale === 'te' ? 'ఫ్లాట్ / యూనిట్ నంబర్' : 'Flat / Unit Number'}
              name="unitNumber"
              value={unitNumber}
              onChange={(e) => setUnitNumber(e.target.value)}
              placeholder="e.g. Tower B - 402"
            />
          </div>

          <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={consentShareDetails}
              onChange={(e) => setConsentShareDetails(e.target.checked)}
              className="w-5 h-5 accent-green-700"
            />
            <span>{locale === 'te' ? 'రైతులకు ఇంటి సమాచారం పంచుకోవడానికి సమ్మతి' : 'Consent to share household details with supplying farmers'}</span>
          </label>
        </div>
      )}

      {role === 'COORDINATOR' && (
        <div className="border-b border-gray-200 pb-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">
            {locale === 'te' ? 'సమన్వయకర్త కేటాయింపు' : 'Coordinator Assignment'}
          </h2>
          <FormField
            label={locale === 'te' ? 'బాధ్యత గల గ్రామ క్లస్టర్' : 'Assigned Village Cluster'}
            name="clusterId"
            value={clusterId}
            onChange={(e) => setClusterId(e.target.value)}
            options={clusters}
            required
          />
          <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={isFarmerFamily}
              onChange={(e) => setIsFarmerFamily(e.target.checked)}
              className="w-5 h-5 accent-green-700"
            />
            <span>{locale === 'te' ? 'రైతు కుటుంబానికి చెందిన వ్యక్తి (ఉపాధి మద్దతు)' : 'From a farmer’s family (local employment support)'}</span>
          </label>
        </div>
      )}

      {role === 'INTERN' && (
        <div className="border-b border-gray-200 pb-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">
            {locale === 'te' ? 'వ్యవసాయ విద్యార్థి ఇంటర్న్ వివరాలు' : 'Agricultural Student Intern Profile'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'విశ్వవిద్యాలయం / కళాశాల' : 'Agricultural University / College'}
              name="university"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              required
            />
            <FormField
              label={locale === 'te' ? 'అధ్యాపక సలహాదారు' : 'Faculty Advisor'}
              name="facultyAdvisor"
              value={facultyAdvisor}
              onChange={(e) => setFacultyAdvisor(e.target.value)}
              placeholder="e.g. Dr. K. Rao"
            />
          </div>
        </div>
      )}

      {role === 'REVIEWER' && (
        <div className="border-b border-gray-200 pb-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">
            {locale === 'te' ? 'సమీక్షకుడు (అధ్యాపకులు / అధికారి)' : 'Reviewer (Faculty / Agri Officer)'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'హోదా (Designation)' : 'Designation'}
              name="designation"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              required
            />
            <FormField
              label={locale === 'te' ? 'సంస్థ / విభాగం' : 'Organization / University'}
              name="organization"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              required
            />
          </div>
        </div>
      )}

      {role === 'GOVERNMENT_PARTNER' && (
        <div className="border-b border-gray-200 pb-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">
            {locale === 'te' ? 'ప్రభుత్వ భాగస్వామి వివరాలు' : 'Government Partner Details'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'హోదా (Designation)' : 'Designation'}
              name="designation"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              required
            />
            <FormField
              label={locale === 'te' ? 'విభాగం (Department)' : 'Department'}
              name="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            />
            <FormField
              label={locale === 'te' ? 'పరిధి (Jurisdiction)' : 'Jurisdiction'}
              name="jurisdiction"
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
              required
            />
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
        >
          {locale === 'te' ? 'రద్దు' : 'Cancel'}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading ? (locale === 'te' ? 'సేవ్ అవుతోంది...' : 'Saving...') : (locale === 'te' ? 'ఖాతాను సృష్టించండి' : 'Create User Account')}
        </button>
      </div>
    </form>
  )
}

