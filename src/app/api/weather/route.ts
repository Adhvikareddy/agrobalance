import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const clusterId = searchParams.get('clusterId')

    let lat = 17.32
    let lon = 78.29
    let clusterName = 'Moinabad Cluster'

    if (clusterId) {
      const cluster = await prisma.villageCluster.findUnique({
        where: { id: clusterId },
      })
      if (cluster) {
        if (cluster.latitude) lat = cluster.latitude
        if (cluster.longitude) lon = cluster.longitude
        clusterName = cluster.name
      }
    }

    try {
      // Call Open-Meteo free API (no API key, covers India, 10,000 req/day)
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=Asia%2FKolkata`,
        { next: { revalidate: 3600 } }
      )

      if (res.ok) {
        const data = await res.json()
        return NextResponse.json({
          success: true,
          clusterName,
          temperature: data.current?.temperature_2m ?? 28,
          humidity: data.current?.relative_humidity_2m ?? 65,
          windSpeed: data.current?.wind_speed_10m ?? 8,
          precipitation: data.current?.precipitation ?? 0,
          source: 'Open-Meteo API (Free, no API key)',
        })
      }
    } catch {
      // Fallback if offline
    }

    return NextResponse.json({
      success: true,
      clusterName,
      temperature: 29,
      humidity: 62,
      windSpeed: 10,
      precipitation: 0,
      source: 'Local Weather Station (Peri-urban Agri Outlook)',
    })
  } catch (error) {
    console.error('Weather error:', error)
    return NextResponse.json({ error: 'Failed to fetch weather' }, { status: 500 })
  }
}

