'use client'
import React from 'react'
import AmountCard from './amount-card'
import MonthlyPaymentTable from './monthly-payment-table'
import { MdOutlineAttachMoney } from 'react-icons/md'
import { useMonthlyPayments } from '@/hooks/use-monthly-payments'

const MonthlyPaymentDashboard = () => {

    
  
  const {  filterData, filtersLoading  , payments, total, received, toReceive, isLoading, isError } = useMonthlyPayments()

  if (isLoading) {
    return (
      <div className="bg-[#e2f7f0] p-4 flex flex-col">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading monthly payments...</div>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="bg-[#e2f7f0] p-4 flex flex-col">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-500">Error loading monthly payments. Please try again.</div>
        </div>
      </div>
    )
  }
  return (
    <div className=' bg-[#e2f7f0] p-4 flex flex-col'>
<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
  <AmountCard
  icon={MdOutlineAttachMoney}
  amount={toReceive}
  topic="To Receive"
  startDate="01-10-2025"
  endDate="31-10-2025"
/>  

    <AmountCard
    icon={MdOutlineAttachMoney}
    amount={received}
    topic="Received"
    startDate="01-10-2025"
    endDate="31-10-2025"
/>

    <AmountCard
      icon={MdOutlineAttachMoney} 
    amount={total}
    topic="Total Amount"
    startDate="01-10-2025"
    endDate="31-10-2025"
/>

</div>

<div className='mt-8'>
  <MonthlyPaymentTable payments={payments} filterData={filterData} filtersLoading={filtersLoading} />
</div>


    </div>
  )
}

export default MonthlyPaymentDashboard
