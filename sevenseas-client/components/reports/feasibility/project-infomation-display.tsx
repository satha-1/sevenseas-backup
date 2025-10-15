import { Card, CardContent, CardHeader, CardTitle  } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { useSiteCosts } from '@/hooks/use-site-costs'
import { formatCurrency } from '@/lib/utils'
import { ProjectFeasibilityInputs } from '@/types/ProjectFeasibility'
import { Site } from '@/types/Site'
import React from 'react'

interface ProjectInformationDisplayProps {
    site: Site
    inputs: ProjectFeasibilityInputs
    mode: 'feasibility' | 'estimation' | 'comparison'
}
const ProjectInformationDisplay: React.FC<ProjectInformationDisplayProps> = ({ site, inputs , mode }) => {

    const { costs, loading: costsLoading } = useSiteCosts(site.id);
  return (
    <div>

<Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Project Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Name of the Project</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.projectName || 'N/A'}</p>
                            </div>
                            <div>
                                <Label>Initialized Date</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.implementedDate || 'N/A'}</p>
                            </div>
                            <div>
                                <Label>Project Location</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.projectLocation || 'N/A'}</p>
                            </div>
                            <div>
                                <Label>Land Extent (Perch)</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.landExtent}</p>
                            </div>
                            <div>
                                <Label>Non-Saleable (%)</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.nonSaleable}</p>
                            </div>
                            <div>
                                <Label>Ownership of Company (%)</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.ownershipOfCompany}</p>
                            </div>
                            <div>
                                <Label>Total Land Purchasing Value </Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.totalLandPurchasingValue}</p>
                            </div>
                        </CardContent>
                    </Card>



                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Sale Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Average Sale Price Per Perch</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{formatCurrency(inputs.averageSalePricePerPerch)}</p>
                            </div>
                            <div>
                                <Label>Discount Percentage (%)</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.discountPercentage}%</p>
                            </div>
                        </CardContent>
                    </Card>





                    {/* Cost Breakdown */}
                    {(mode === "feasibility" || mode === "comparison") && <div>
                        {costsLoading ? (
                            <p>Loading cost breakdown...</p>
                        ) : (
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold">Cost Breakdown - Actual Land Development Costs</h3>
                                {costs.length > 0 ? (
                                    costs.map((cost, index) => (
                                        <Card key={index} className="border border-muted-foreground/10">
                                            <CardHeader>
                                                <CardTitle className="text-base">{cost.costCategory} - {cost.costType}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-1">
                                                <div className="flex gap-x-2">
                                                    <span className="font-medium">Amount:</span>
                                                    <span>{formatCurrency(cost.amount)}</span>
                                                </div>

                                            </CardContent>
                                        </Card>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground">No costs available for this site.</p>
                                )}
                            </div>
                        )}
                    </div>}

                      {(mode === "estimation" || mode === "comparison") && <div>
                                            <h3 className="text-lg font-semibold">Cost Breakdown - Land Development Estimation Costs </h3>
                    
                                            {/* Ensure developmentCost is always an array for type safety */}
                                            {Array.isArray(site.developmentCost) && site.developmentCost.length > 0 ? (
                                                <div className="space-y-4">
                                                    {site.developmentCost.map((cost, index) => (
                                                        <Card key={index} className="border border-muted-foreground/10">
                                                            <CardHeader>
                                                                <CardTitle className="text-base">{cost.category} - {cost.type}</CardTitle>
                                                            </CardHeader>
                                                            <CardContent className="space-y-1">
                                                                <div className="flex gap-x-2">
                                                                    <span className="font-medium">Amount:</span>
                                                                    <span>{formatCurrency(cost.amount)}</span>
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-muted-foreground">No costs available for this site.</p>
                                            )}
                                        </div>}
                    

    </div>
  )
}

export default ProjectInformationDisplay