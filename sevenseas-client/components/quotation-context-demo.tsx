"use client"

import React from 'react'
import { useQuotation, useQuotationForLots } from '@/contexts/quotation-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Lot } from '@/types/Lot'

// Demo component to show QuotationContext functionality
export function QuotationContextDemo() {
  const { getAllQuotationKeys, clearAllQuotations } = useQuotation()
  
  // Sample lots for demonstration
  const sampleLots: Lot[] = [
    { id: 'lot1', lotNumber: 'A01', listingPrice: 500000, size: 10, pricePerPerch: 50000, status: 'Available' },
    { id: 'lot2', lotNumber: 'A02', listingPrice: 600000, size: 12, pricePerPerch: 50000, status: 'Available' }
  ]
  
  const siteId = 'site123'
  
  const { quotationData, hasQuotation, saveData, clearData } = useQuotationForLots(sampleLots, siteId)
  
  const allKeys = getAllQuotationKeys()
  
  const handleSaveDemo = () => {
    saveData({
      customerName: 'John Doe',
      advancePayment: 50000,
      downPayment: 200000,
      paymentType: 'plan',
      planMonths: 18
    })
  }
  
  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle>QuotationContext Demo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Current Lots: A01, A02</h4>
            <p className="text-sm text-muted-foreground">
              Site ID: {siteId}
            </p>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">Quotation Status</h4>
            <p className="text-sm">
              Has Quotation: <span className={hasQuotation ? 'text-green-600' : 'text-red-600'}>
                {hasQuotation ? 'Yes' : 'No'}
              </span>
            </p>
          </div>
          
          {quotationData && (
            <div>
              <h4 className="font-medium mb-2">Saved Data</h4>
              <pre className="text-xs bg-muted p-2 rounded">
                {JSON.stringify(quotationData, null, 2)}
              </pre>
            </div>
          )}
          
          <div className="flex gap-2">
            <Button onClick={handleSaveDemo} size="sm">
              Save Demo Data
            </Button>
            <Button onClick={clearData} variant="outline" size="sm" disabled={!hasQuotation}>
              Clear This Quotation
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>All Saved Quotations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Total saved quotations: {allKeys.length}
            </p>
            
            {allKeys.length > 0 ? (
              <div>
                <div className="space-y-1 mb-4">
                  {allKeys.map(key => (
                    <div key={key} className="text-xs font-mono bg-muted p-1 rounded">
                      {key}
                    </div>
                  ))}
                </div>
                <Button 
                  onClick={clearAllQuotations} 
                  variant="destructive" 
                  size="sm"
                >
                  Clear All Quotations
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No quotations saved</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}