"use client"

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Download } from "lucide-react"
import type { LandDevelopmentResults } from "@/hooks/use-land-development-calculations"

interface LandDevelopmentResultsProps {
  results: LandDevelopmentResults
  projectLocation?: string
  onDownloadReport?: () => void
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 2,
  }).format(amount)
}

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

const formatPercentage = (percentage: number): string => {
  return `${formatNumber(percentage)}%`
}

export const LandDevelopmentResultsDisplay: React.FC<LandDevelopmentResultsProps> = ({
  results,
  projectLocation,
  onDownloadReport
}) => {
  const getROIColor = (roi: number) => {
    if (roi >= 20) return 'bg-green-500'
    if (roi >= 15) return 'bg-yellow-500'
    if (roi >= 10) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const getProfitMarginColor = (margin: number) => {
    if (margin >= 30) return 'bg-green-500'
    if (margin >= 20) return 'bg-yellow-500'
    if (margin >= 10) return 'bg-orange-500'
    return 'bg-red-500'
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Calculation Results</CardTitle>
            {projectLocation && (
              <CardDescription>
                Results for {projectLocation}
              </CardDescription>
            )}
          </div>
          {onDownloadReport && (
            <Button onClick={onDownloadReport} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download PDF Report
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Land Metrics */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Land Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">Non-Saleable Extent</div>
              <div className="text-2xl font-bold">{formatNumber(results.nonSaleableExtent)} perch</div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">Common Reserve Area</div>
              <div className="text-2xl font-bold">{formatNumber(results.commonReserveArea)} perch</div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">Sellable Extent</div>
              <div className="text-2xl font-bold text-green-600">{formatNumber(results.sellableExtent)} perch</div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Financial Metrics */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Financial Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">Total Land Development Expenses</div>
              <div className="text-xl font-bold">{formatCurrency(results.totalLandDevelopmentExpenses)}</div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">Total Land Cost</div>
              <div className="text-xl font-bold">{formatCurrency(results.totalLandCost)}</div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">Selling Price Total</div>
              <div className="text-xl font-bold">{formatCurrency(results.sellingPriceTotal)}</div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">After Discount Sale Income</div>
              <div className="text-xl font-bold text-blue-600">{formatCurrency(results.afterDiscountSaleIncome)}</div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Profitability Metrics */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Profitability Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">Total Net Profit</div>
              <div className={`text-xl font-bold ${results.totalNetProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(results.totalNetProfit)}
              </div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-sm font-medium text-muted-foreground">Cost per Perch Developed</div>
              <div className="text-xl font-bold">{formatCurrency(results.costPerPerchDeveloped)}</div>
            </div>
          </div>

          {/* Key Performance Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 border rounded-lg text-center">
              <div className="text-sm font-medium text-muted-foreground mb-2">Return on Investment (ROI)</div>
              <div className="flex items-center justify-center gap-2">
                <div className="text-3xl font-bold">{formatPercentage(results.returnOnInvestment)}</div>
                <Badge className={getROIColor(results.returnOnInvestment)}>
                  {results.returnOnInvestment >= 15 ? 'Excellent' : 
                   results.returnOnInvestment >= 10 ? 'Good' : 
                   results.returnOnInvestment >= 5 ? 'Fair' : 'Poor'}
                </Badge>
              </div>
            </div>
            <div className="p-6 border rounded-lg text-center">
              <div className="text-sm font-medium text-muted-foreground mb-2">Profit Margin</div>
              <div className="flex items-center justify-center gap-2">
                <div className="text-3xl font-bold">{formatPercentage(results.profitMargin)}</div>
                <Badge className={getProfitMarginColor(results.profitMargin)}>
                  {results.profitMargin >= 25 ? 'Excellent' : 
                   results.profitMargin >= 15 ? 'Good' : 
                   results.profitMargin >= 10 ? 'Fair' : 'Poor'}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="p-6 bg-muted rounded-lg">
          <h4 className="font-semibold mb-4">Project Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="font-medium">Sellable Land</div>
              <div className="text-muted-foreground">{formatNumber(results.sellableExtent)} perch</div>
            </div>
            <div>
              <div className="font-medium">Total Investment</div>
              <div className="text-muted-foreground">{formatCurrency(results.totalLandCost)}</div>
            </div>
            <div>
              <div className="font-medium">Expected Revenue</div>
              <div className="text-muted-foreground">{formatCurrency(results.afterDiscountSaleIncome)}</div>
            </div>
            <div>
              <div className="font-medium">Net Profit</div>
              <div className={`${results.totalNetProfit >= 0 ? 'text-green-600' : 'text-red-600'} font-medium`}>
                {formatCurrency(results.totalNetProfit)}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}