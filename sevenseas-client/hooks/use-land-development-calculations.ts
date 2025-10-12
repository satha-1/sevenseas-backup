import { useMemo } from 'react'

export interface LandDevelopmentInputs {
  projectLocation: string
  landExtent: number // in perches
  nonSaleablePercentage: number // percentage
  totalLandPurchasingValue: number
  ownershipOfCompany: number // percentage
  constructionDevelopment: number
  utilitiesPayments: number
  salesMarketingCost: number
  planningApprovalsCost: number
  adminOperational: number
  commonAreaDevelopment: number
  governmentTaxLevy: number
  averageSalePricePerPerch: number
  discountPercentage: number // percentage
}

export interface LandDevelopmentResults {
  commonReserveArea: number
  nonSaleableExtent: number
  sellableExtent: number
  totalLandDevelopmentExpenses: number
  totalLandCost: number
  sellingPriceTotal: number
  afterDiscountSaleIncome: number
  totalNetProfit: number
  returnOnInvestment: number // percentage
  profitMargin: number // percentage
  costPerPerchDeveloped: number
}

export const useLandDevelopmentCalculations = (inputs: LandDevelopmentInputs): LandDevelopmentResults => {
  return useMemo(() => {
    // Common Reserve Area calculation
    const commonReserveArea = inputs.landExtent > 160 ? inputs.landExtent * 1.0 : 0

    // Non-Saleable Extent
    const nonSaleableExtent = inputs.landExtent * (inputs.nonSaleablePercentage / 100)

    // Sellable Extent
    const sellableExtent = inputs.landExtent - (nonSaleableExtent + commonReserveArea)

    // Total Land Development Expenses
    const totalLandDevelopmentExpenses = 
      inputs.constructionDevelopment +
      inputs.utilitiesPayments +
      inputs.salesMarketingCost +
      inputs.planningApprovalsCost +
      inputs.adminOperational +
      inputs.commonAreaDevelopment +
      inputs.governmentTaxLevy

    // Total Land Cost
    const totalLandCost = totalLandDevelopmentExpenses + inputs.totalLandPurchasingValue

    // Selling Price Total
    const sellingPriceTotal = sellableExtent * inputs.averageSalePricePerPerch

    // After Discount Sale Income
    const afterDiscountSaleIncome = sellingPriceTotal - (sellingPriceTotal * (inputs.discountPercentage / 100))

    // Total Net Profit
    const totalNetProfit = afterDiscountSaleIncome - (inputs.totalLandPurchasingValue + totalLandDevelopmentExpenses)

    // Return on Investment (ROI)
    const totalInvestment = inputs.totalLandPurchasingValue + totalLandDevelopmentExpenses
    const returnOnInvestment = totalInvestment > 0 ? (totalNetProfit / totalInvestment) * 100 : 0

    // Profit Margin
    const profitMargin = afterDiscountSaleIncome > 0 ? (totalNetProfit / afterDiscountSaleIncome) * 100 : 0

    // Cost per Perch Developed
    const costPerPerchDeveloped = sellableExtent > 0 ? totalLandCost / sellableExtent : 0

    return {
      commonReserveArea,
      nonSaleableExtent,
      sellableExtent,
      totalLandDevelopmentExpenses,
      totalLandCost,
      sellingPriceTotal,
      afterDiscountSaleIncome,
      totalNetProfit,
      returnOnInvestment,
      profitMargin,
      costPerPerchDeveloped,
    }
  }, [inputs])
}