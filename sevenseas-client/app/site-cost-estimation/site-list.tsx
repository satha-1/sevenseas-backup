import { useSites } from '@/hooks/use-sites'
import { Site } from '@/types/Site';
import React from 'react'

interface  SiteProps {
    setSelectedSite: (site: Site | null) => void;
    selectedSite: Site | null;
}

const SiteList = ({ setSelectedSite, selectedSite }: SiteProps) => {
      const { sites, isLoading, isError, refresh } = useSites({
    refreshInterval: 60000,
  })


  return (

    <div>

 <div className='w-full'>


            {
              isLoading ? (
                <div>Loading...</div>
              ) : isError ? (
                <div>Error loading sites.</div>
              ) : (
                <div>
                  {sites.map((site) => (
                    <div key={site.id} className={`mb-4 p-4 border rounded-lg bg-white shadow  ${selectedSite?.id === site.id ? 'ring-2 ring-blue-500' : ''}`} onClick={() => { setSelectedSite(site) }}>
                      <h2 className="text-xl font-semibold mb-2">{site.name}</h2>
                      <p className="text-gray-600">Location: {site.name}</p>
                      <p className="text-gray-600">Size: {site.size} sq ft</p>
                      <p className="text-gray-600">Estimated Cost: LKR {site.name}</p>
                    </div>
                  ))}
                </div>
              )
            }

          </div>

    </div>
  )
}

export default SiteList