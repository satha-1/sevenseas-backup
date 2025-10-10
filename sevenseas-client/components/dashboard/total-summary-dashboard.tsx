'use client'
import React from 'react'
import AmountCard from './amount-card'
import { CgFlag } from "react-icons/cg";
import { BsFillHouseDoorFill } from "react-icons/bs";
import { LuLandPlot } from "react-icons/lu";
import { MdOutlineAttachMoney } from 'react-icons/md';
import StaticsCard from './statics-card';
import TotalSummaryTable from './total-summary-table';
import { useTotalSummary } from '@/hooks/use-total-summary';

const TotalSummaryDashboard = () => {
  const { 
    data, 
    totalProjects, 
    totalLots, 
    totalPurchases, 
    totalSales, 
    projectNames, 
    isLoading, 
    isError 
  } = useTotalSummary()

  // Helper function to format numbers
  const formatNumber = (num: number) => {
    return Math.round(num)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#e2f7f0] p-4 flex flex-col">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading total summary...</div>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[#e2f7f0] p-4 flex flex-col">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-500">Error loading total summary. Please try again.</div>
        </div>
      </div>
    )
  }
  return (
    <div className='min-h-screen bg-[#e2f7f0] p-4 flex flex-col'>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
           
           <StaticsCard
                value={totalProjects}
                label="Total Projects"
                icon={CgFlag}
            />

            <StaticsCard
                value={totalLots}
                label="Total Lots"
                icon={BsFillHouseDoorFill}
            />

            
            <StaticsCard
                value={formatNumber(totalPurchases)}
                label="Total Perches"
                icon={LuLandPlot}
            />

            <AmountCard
                amount={totalSales}
                topic="Total Sales Value"
                icon={MdOutlineAttachMoney}
            />
        </div>
        <div className='mt-4'>
            <TotalSummaryTable projectNames={projectNames} />
        </div>




    </div>
  )
}

export default TotalSummaryDashboard