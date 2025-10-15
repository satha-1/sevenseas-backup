import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { ProjectFeasibilityResults } from '@/hooks/use-project-estimation-calculations'
import { formatCurrency } from '@/lib/utils'
import React from 'react'
interface ResultsDisplaySpecificProps {
    results : ProjectFeasibilityResults
    type: 'Feasibility' | 'Estimation'
}
const ResultsDisplaySpecific = ({ results, type }: ResultsDisplaySpecificProps) => {
  return (
    <div>

         <Card> 
                                <CardHeader>
                                    <CardTitle className="text-lg">Cost Breakdown - {type} Calculation</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Cost of Purchase:</span>
                                        <span>{formatCurrency(results.costOfPurchaseAmount)} ({results.costOfPurchasePercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Development Cost:</span>
                                        <span>{formatCurrency(results.developmentCostAmount)} ({results.developmentCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Approval and Survey Cost:</span>
                                        <span>{formatCurrency(results.approvalSurveyCostAmount)} ({results.approvalSurveyCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Utilities Cost:</span>
                                        <span>{formatCurrency(results.utilitiesCostAmount)} ({results.utilitiesCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Travelling Cost:</span>
                                        <span>{formatCurrency(results.travellingCostAmount)} ({results.travellingCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Cost of Sales / Advertising:</span>
                                        <span>{formatCurrency(results.salesAdvertisingCostAmount)} ({results.salesAdvertisingCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Cost of Admin:</span>
                                        <span>{formatCurrency(results.adminCostAmount)} ({results.adminCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Government Tax & Levy Cost:</span>
                                        <span>{formatCurrency(results.governmentTaxLevyCostAmount)} ({results.governmentTaxLevyCostPercentage.toFixed(2)}%)</span>
                                    </div>

                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Total Land Purchasing Price:</span>
                                        <span>{formatCurrency(results.totalLandPurchasingPrice)} ({results.totalLandPurchasingPricePercentage.toFixed(2)}%)</span>
                                    </div>

                                    <div className="flex justify-between p-2 bg-primary/10 rounded font-semibold border-2 border-primary/20 mt-4">
                                        <span>Total Development Cost of Project:</span>
                                        <span>{formatCurrency(results.totalLandDevelopmentExpenses)}</span>
                                    </div>


                                    <div className="flex justify-between p-2 bg-primary/10 rounded font-semibold border-2 border-primary/20 mt-4">
                                        <span>Total Cost of Project:</span>
                                        <span>{formatCurrency(results.totalProjectCost)} (100%)</span>
                                    </div>
                                </CardContent>
                            </Card>

                             <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Financial Analysis - {type} Calculation</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-blue-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Selling Price Total</p>
                                            <p className="text-xl font-bold text-blue-700">{formatCurrency(results.totalSellingPrice)}</p>
                                        </div>
                                        <div className="p-4 bg-indigo-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">After Discount Sale Income</p>
                                            <p className="text-xl font-bold text-indigo-700">{formatCurrency(results.afterDiscountSaleIncome)}</p>
                                        </div>
                                        <div className="p-4 bg-green-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Total Net Profit</p>
                                            <p className="text-xl font-bold text-green-700">{formatCurrency(results.totalNetProfit)}</p>
                                        </div>
                                        <div className="p-4 bg-purple-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Return on Investment (ROI)</p>
                                            <p className="text-xl font-bold text-purple-700">{results.returnOnInvestment.toFixed(2)}%</p>
                                        </div>
                                        <div className="p-4 bg-orange-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Profit Margin</p>
                                            <p className="text-xl font-bold text-orange-700">{results.profitMargin.toFixed(2)}%</p>
                                        </div>
                                        <div className="p-4 bg-teal-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Cost per Perch Developed</p>
                                            <p className="text-xl font-bold text-teal-700">{formatCurrency(results.costPerPerchDeveloped)}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
    </div>
  )
}

export default ResultsDisplaySpecific