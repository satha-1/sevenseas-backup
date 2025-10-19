'use client'
import { LandDevelopmentForm, LandDevelopmentResultsDisplay } from '@/components/reports'
import { LandDevelopmentInputs, useLandDevelopmentCalculations } from '@/hooks/use-land-development-calculations'
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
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
    <div className="flex h-screen overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center">
                <MobileNav />
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <UserNav />
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Realtime Analysis</h2>
                <p className="text-muted-foreground">Analyze land development costs and projections in real-time</p>
              </div>
            </div>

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
        </main>
      </div>
    </div>
  )
}

export default page