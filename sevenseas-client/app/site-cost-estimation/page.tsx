'use client'
import AddDevelopmentCosts from '@/components/sites/add-development-costs'
import { useSites } from '@/hooks/use-sites'
import React, { useEffect, useState } from 'react'
import SiteList from './site-list'
import { Button } from '@/components/ui/button'
import { Site } from '@/types/Site'

const page = () => {
  const { updateSite } = useSites()
  const [selectedSite, setSelectedSite] = useState<Site | null>(null)
  const [developmentCosts, setDevelopmentCosts] = useState<any[]>([])

  useEffect(() => {
    if (selectedSite && selectedSite.developmentCost) {
      setDevelopmentCosts(selectedSite.developmentCost)
    } else {
      setDevelopmentCosts([])
    }
  }, [selectedSite])

  async function handleClick() {
    try {

      
      

      if (selectedSite) {

        

        selectedSite.developmentCost = developmentCosts;

        
        console.log(selectedSite);
        

       const site =  await updateSite(selectedSite.id, selectedSite)


        console.log("Site updated successfully:", site);

        setSelectedSite(null);
        setDevelopmentCosts([]);


      }

    } catch (err) {

      console.error("Error updating site:", err);

    }

  }





  return (
    <div className='w-full p-5 pt-[50px]'>
      <h1 className='text-3xl  font-bold mb-5 text-center'>Site Cost Estimation</h1>
      <div className='flex w-full gap-x-5'>
        <div className='flex-[1] max-h-[calc(100vh-150px)]  overflow-y-auto p-3'>

          <SiteList setSelectedSite={setSelectedSite} selectedSite={selectedSite}/>
        </div>
        <div className='flex-[2] '>
          <AddDevelopmentCosts
          selectedSite={selectedSite}
            developmentCosts={developmentCosts}
            setDevelopmentCosts={setDevelopmentCosts}
          />
          <div className='mt-5'>
            <Button onClick={handleClick}>Update Costs </Button>
          </div>
        </div>

      </div>
    </div>
  )
}

export default page