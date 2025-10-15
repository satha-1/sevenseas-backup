import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { ProjectFeasibilityInputs, ProjectFeasibilityResults } from '@/types/ProjectFeasibility'
import React from 'react'
interface ResultsDisplayProps {
  inputs: ProjectFeasibilityInputs
  results: ProjectFeasibilityResults
}
const CommonResultsDisplay = ({ inputs, results }: ResultsDisplayProps) => {
  return (
    <div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Project Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex justify-between">
            <span className="font-medium">Name of the Project:</span>
            <span>{inputs.projectName || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Location of Land:</span>
            <span>{inputs.projectLocation || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Category:</span>
            <span>{inputs.category || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Land Perch Purchasing Price:</span>
            <span>{formatCurrency(results.landPerchPurchasingPrice)}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Total Land Purchasing Value:</span>
            <span>{formatCurrency(inputs.totalLandPurchasingValue)}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Total Land Extent:</span>
            <span>{inputs.landExtent} perch</span>
          </div>
        </CardContent>
      </Card>

      {/* Area Analysis Results */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Area Analysis</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex justify-between">
            <span className="font-medium">Non-Saleable Extent:</span>
            <span>{results.nonSaleableExtent.toFixed(2)} perch</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Common Reserve Area Extent:</span>
            <span>{results.commonReserveArea.toFixed(2)} perch</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Sellable Extent:</span>
            <span>{results.sellableExtent.toFixed(2)} perch</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default CommonResultsDisplay