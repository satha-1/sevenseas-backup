'use client'
import React from 'react'
import AnnualReportTable from './annual-report-table'
import { useAnnualReport, AnnualReportRecord } from '@/hooks/use-annual-report'

const AnnualReportDashboard = () => {
        const { 
            data: annualReportData, 
            isLoading, 
            error, 
            filterData, 
            filtersLoading 
        } = useAnnualReport()

        // Calculate current year monthly totals
        const currentYear = new Date().getFullYear()
        const currentYearData = annualReportData.filter((record: AnnualReportRecord) => record.year === currentYear)
        
        const monthlyTotals = {
            january: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.jannary, 0),
            february: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.february, 0),
            march: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.march, 0),
            april: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.april, 0),
            may: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.may, 0),
            june: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.june, 0),
            july: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.july, 0),
            august: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.august, 0),
            september: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.september, 0),
            october: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.october, 0),
            november: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.november, 0),
            december: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.december, 0),
        }
        
        const yearlyTotal = Object.values(monthlyTotals).reduce((sum, month) => sum + month, 0)

  if (isLoading) {
    return (
      <div className='bg-[#e2f7f0] p-4 flex items-center justify-center h-64'>
        <div className="text-lg">Loading annual report...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className='bg-[#e2f7f0] p-4 flex items-center justify-center h-64'>
        <div className="text-lg text-red-500">Error loading data: {error.message}</div>
      </div>
    )
  }

  return (
    <div className=' bg-[#e2f7f0] p-4 flex flex-col'>
        
        <AnnualReportTable 
            data={annualReportData}
            filterData={filterData}
            isLoading={isLoading}
            error={error}
            filtersLoading={filtersLoading}
        />
        
        <div className='bg-white rounded-xl shadow-lg p-4 mt-4'>
          <h3 className='text-lg font-semibold mb-4 text-center'>Monthly Income  Totals for {currentYear} (LKR)</h3>
          <div className='grid grid-cols-4 lg:grid-cols-8 xl:grid-cols-12 text-sm gap-y-4'>
<div>
    <div>January</div>
    <div>{monthlyTotals.january.toLocaleString()}</div>
</div>

<div>
    <div>February</div>
    <div>{monthlyTotals.february.toLocaleString()}</div>
</div>

<div>
    <div>March</div>
    <div>{monthlyTotals.march.toLocaleString()}</div>
</div>

<div>
    <div>April</div>
    <div>{monthlyTotals.april.toLocaleString()}</div>
</div>

<div>
    <div>May</div>
    <div>{monthlyTotals.may.toLocaleString()}</div>
</div>

<div>
    <div>June</div>
    <div>{monthlyTotals.june.toLocaleString()}</div>
</div>

<div>
    <div>July</div>
    <div>{monthlyTotals.july.toLocaleString()}</div>
</div>

<div>
    <div>August</div>
    <div>{monthlyTotals.august.toLocaleString()}</div>
</div>

<div>
    <div>September</div>
    <div>{monthlyTotals.september.toLocaleString()}</div>
</div>

<div>
    <div>October</div>
    <div>{monthlyTotals.october.toLocaleString()}</div>
</div>

<div>
    <div>November</div>
    <div>{monthlyTotals.november.toLocaleString()}</div>
</div>

<div>
    <div>December</div>
    <div>{monthlyTotals.december.toLocaleString()}</div>
</div>

<div>
    <div>Total ({currentYear})</div>
    <div>{yearlyTotal.toLocaleString()}</div>
</div>
          </div>
        </div>
        
        </div>
  )
}

export default AnnualReportDashboard