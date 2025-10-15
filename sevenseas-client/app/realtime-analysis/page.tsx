'use client'
import { LandDevelopmentForm, LandDevelopmentResultsDisplay } from '@/components/reports'
import { LandDevelopmentInputs, useLandDevelopmentCalculations } from '@/hooks/use-land-development-calculations'
import React, { useState } from 'react'
const initialInputs: LandDevelopmentInputs = {
  projectLocation: '',
  landExtent: 0,
  nonSaleablePercentage: 0,
  totalLandPurchasingValue: 0,
  ownershipOfCompany: 0,
  constructionDevelopment: 0,
  utilitiesPayments: 0,
  salesMarketingCost: 0,
  planningApprovalsCost: 0,
  adminOperational: 0,
  commonAreaDevelopment: 0,
  governmentTaxLevy: 0,
  averageSalePricePerPerch: 0,
  discountPercentage: 0,
}
const page = () => {
 const handleCalculate = () => {
    setShowResults(true)
  }

    const [showResults, setShowResults] = useState(false)
      const handleInputChange = (field: keyof LandDevelopmentInputs, value: string | number) => {
        setInputs(prev => ({ ...prev, [field]: value }))
        // Hide results when inputs change so user needs to recalculate
        if (showResults) {
          setShowResults(false)
        }
      }
      const [inputs, setInputs] = useState<LandDevelopmentInputs>(initialInputs)
         const results = useLandDevelopmentCalculations(inputs)
  return (
    <div className='p-5'>

        <div className="space-y-8">
                    <div className="text-center space-y-2">
                      <h1 className="text-3xl font-bold mt-5">Land Development Calculator</h1>
                      <p className="text-muted-foreground">
                        Calculate profitability metrics for your land development project
                      </p>
                    </div>
                    <LandDevelopmentForm
                      inputs={inputs}
                      onInputChange={handleInputChange}
                      onCalculate={handleCalculate}
                    />
                    {showResults && (
                      <LandDevelopmentResultsDisplay
                        results={results}
                        projectLocation={inputs.projectLocation}
                        onDownloadReport={() => {}}
                      />
                    )}
                  </div>
    </div>
  )
}

export default page