"use client"

import type React from "react"
import { useState, useEffect, useMemo, useCallback } from "react"
import { Download, Search, FileText, BarChart3, DollarSign, TrendingUp, MapPin, Activity, PieChart, Building2, Calculator, RefreshCw, Users, Edit3, Save, X } from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import { useMediaQuery } from "@/hooks/use-media-query"
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"

import { useSites } from "@/hooks/use-sites"
import { useSiteCosts } from "@/hooks/use-costs"
import type { AdvancedSite, Cost } from "@/types/Site"
import type { SiteCost } from "@/types/Cost"

interface EditableSiteData {
  landExtent: number
  nonSaleable: number
  totalLandPurchasingValue: number
  ownership: number
  avgSalePricePerPerch: number
  discountPercentage: number
}

interface CalculatedValues {
  commonReserveArea: number
  nonSaleableExtent: number
  sellableExtent: number
  totalLandPurchasingValue: number
  totalLandDevelopmentExpenses: number
  totalLandCost: number
  sellingPriceTotal: number
  afterDiscountSaleIncome: number
  totalNetProfit: number
  returnOnInvestment: number
  profitMargin: number
  costPerPerchDeveloped: number
}

// sellable extent should be fixed
const calculateProjectValues = (site: AdvancedSite): CalculatedValues => {
  // Common Reserve Area = (Land Extent > 160perch)? Yes=If Yes(Land Extent * 100%)=If No (No Need to Common Area Reserve)
  const commonReserveArea = site.landExtent > 160 ? site.landExtent : 0

  // Non-Saleable Extent =Land Extent – (Land Extent * Non-Saleable Percentage)
  // const nonSaleableExtent = site.landExtent - site.landExtent * (site.nonSaleable / 100)
  const nonSaleableExtent = site.nonSaleable

  // Sellable Extent =Land Extent – (Non-Saleable Extent + Common ReserveArea)
  // const sellableExtent = site.landExtent - (nonSaleableExtent + commonReserveArea)
  const sellableExtent = site.landExtent - nonSaleableExtent

  // Total Land Purchasing Value (from site data)
  const totalLandPurchasingValue = site.totalLandPurchasingValue

  // Total Land Development Expenses = Construction Development+Utilities Payments+Sales & Marketing Cost+ Planning & Approvals Cost + Admin & Operational + Common Area Development + Government Tax & Levy)
  // Assuming developmentCost array contains all these types.
  const totalLandDevelopmentExpenses = site.developmentCost.reduce((sum, cost: Cost) => sum + cost.amount, 0)

  // Total Land Cost = Total Land Development Expenses + Total Land Purchasing Value
  const totalLandCost = totalLandDevelopmentExpenses + totalLandPurchasingValue

  // Selling Price Total = Sellable Extent * Average Sale Price Per Perch
  const sellingPriceTotal = sellableExtent * site.avgSalePricePerPerch 

  // After Discount Sale Income = Selling Price Total – (Selling Price Total * Discount Percentage)
  const afterDiscountSaleIncome = sellingPriceTotal - sellingPriceTotal * (site.discountPercentage / 100)

  // Total Net Profit = After Discount Sale Income –(Total Land Purchasing Value + Total Land Development Expenses)
  const totalNetProfit = afterDiscountSaleIncome - (totalLandPurchasingValue + totalLandDevelopmentExpenses)

  // Return on Investment (ROI) = (Total Net Profit /( Total Land Purchasing Value + Total Land Development Expenses) * 100%
  const returnOnInvestment = (totalNetProfit / (totalLandPurchasingValue + totalLandDevelopmentExpenses)) * 100

  // Profit Margin = (Total Net Profit / After Discount Sale Income) * 100%
  const profitMargin = (totalNetProfit / afterDiscountSaleIncome) * 100

  // Cost per Perch Developed = Total Land Cost / Sellable Extent
  const costPerPerchDeveloped = totalLandCost / sellableExtent

  return {
    commonReserveArea,
    nonSaleableExtent,
    sellableExtent,
    totalLandPurchasingValue,
    totalLandDevelopmentExpenses,
    totalLandCost,
    sellingPriceTotal,
    afterDiscountSaleIncome,
    totalNetProfit,
    returnOnInvestment,
    profitMargin,
    costPerPerchDeveloped,
  }
}

const calculateProjectValuesWithDynamicCosts = (siteData: EditableSiteData, developmentCosts: SiteCost[]): CalculatedValues => {
  // Common Reserve Area = (Land Extent > 160perch)? Yes=If Yes(Land Extent * 100%)=If No (No Need to Common Area Reserve)
  const commonReserveArea = siteData.landExtent > 160 ? siteData.landExtent : 0

  // Non-Saleable Extent =Land Extent – (Land Extent * Non-Saleable Percentage)
  // const nonSaleableExtent = siteData.landExtent - siteData.landExtent * (siteData.nonSaleable / 100)
  const nonSaleableExtent = siteData.nonSaleable

  // Sellable Extent =Land Extent – (Non-Saleable Extent + Common ReserveArea)
  // const sellableExtent = siteData.landExtent - (nonSaleableExtent + commonReserveArea)
  const sellableExtent = siteData.landExtent - nonSaleableExtent

  // Total Land Purchasing Value (from site data)
  const totalLandPurchasingValue = siteData.totalLandPurchasingValue

  // Total Land Development Expenses = Sum of all costs from database
  const totalLandDevelopmentExpenses = developmentCosts.reduce((sum, cost) => sum + cost.amount, 0)

  // Total Land Cost = Total Land Development Expenses + Total Land Purchasing Value
  const totalLandCost = totalLandDevelopmentExpenses + totalLandPurchasingValue

  // Selling Price Total = Sellable Extent * Average Sale Price Per Perch
  const sellingPriceTotal = sellableExtent * siteData.avgSalePricePerPerch

  // After Discount Sale Income = Selling Price Total – (Selling Price Total * Discount Percentage)
  const afterDiscountSaleIncome = sellingPriceTotal - sellingPriceTotal * (siteData.discountPercentage / 100)

  // Total Net Profit = After Discount Sale Income –(Total Land Purchasing Value + Total Land Development Expenses)
  const totalNetProfit = afterDiscountSaleIncome - (totalLandPurchasingValue + totalLandDevelopmentExpenses)

  // Return on Investment (ROI) = (Total Net Profit /( Total Land Purchasing Value + Total Land Development Expenses) * 100%
  const returnOnInvestment = (totalNetProfit / (totalLandPurchasingValue + totalLandDevelopmentExpenses)) * 100

  // Profit Margin = (Total Net Profit / After Discount Sale Income) * 100%
  const profitMargin = (totalNetProfit / afterDiscountSaleIncome) * 100

  // Cost per Perch Developed = Total Land Cost / Sellable Extent
  const costPerPerchDeveloped = totalLandCost / sellableExtent

  return {
    commonReserveArea,
    nonSaleableExtent,
    sellableExtent,
    totalLandPurchasingValue,
    totalLandDevelopmentExpenses,
    totalLandCost,
    sellingPriceTotal,
    afterDiscountSaleIncome,
    totalNetProfit,
    returnOnInvestment,
    profitMargin,
    costPerPerchDeveloped,
  }
}

const MetricCard = ({
  title,
  value,
  icon,
  format = "currency",
  description,
}: {
  title: string
  value: number
  icon: React.ReactNode
  format?: "currency" | "percentage" | "number" | "perch"
  description?: string
}) => {
  const formatValue = (val: number) => {
    if (isNaN(val) || !isFinite(val)) return "N/A"

    switch (format) {
      case "currency":
        return `LKR ${val.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      case "percentage":
        return `${val.toFixed(2)}%`
      case "perch":
        return `${val.toFixed(2)} perch`
      case "number":
        return val.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      default:
        return val.toString()
    }
  }

  return (
    <Card className="overflow-hidden border-l-4" style={{ borderLeftColor: "var(--primary)" }}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatValue(value)}</div>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  )
}

const EditableField = ({
  label,
  value,
  onChange,
  type = "number",
  suffix,
  disabled = false,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  type?: "number"
  suffix?: string
  disabled?: boolean
}) => {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="relative">
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          disabled={disabled}
          className="pr-12"
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}

const SiteDetailsCard = ({ site }: { site: AdvancedSite }) => {
  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{site.name}</CardTitle>
            <CardDescription className="flex items-center mt-1">
              <MapPin className="h-4 w-4 mr-1" />
              {site.city}
            </CardDescription>
          </div>
          <Badge variant={site.status === "active" ? "default" : "secondary"} className="capitalize">
            {site.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Land Extent:</span>
              <span className="font-medium">{site.landExtent} perch</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Lots:</span>
              <span className="font-medium">{site.totalLots}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Available Lots:</span>
              <span className="font-medium">{site.availableLots}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Avg Price/Perch:</span>
              <span className="font-medium">LKR {site.avgSalePricePerPerch?.toLocaleString() ?? "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Discount:</span>
              <span className="font-medium">{site.discountPercentage}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Non-Saleable:</span>
              <span className="font-medium">{site.nonSaleable}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Manager:</span>
              <span className="font-medium">{site.manager}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Deed Number:</span>
              <span className="font-medium">{site.deedNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Plan Number:</span>
              <span className="font-medium">{site.planNumber}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const EditableSiteDetailsCard = ({ 
  site, 
  editableData, 
  onDataChange, 
  isEditing, 
  onToggleEdit, 
  onSave, 
  onCancel,
  isSaving 
}: { 
  site: AdvancedSite
  editableData: EditableSiteData
  onDataChange: (data: EditableSiteData) => void
  isEditing: boolean
  onToggleEdit: () => void
  onSave: () => void
  onCancel: () => void
  isSaving: boolean
}) => {
  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{site.name}</CardTitle>
            <CardDescription className="flex items-center mt-1">
              <MapPin className="h-4 w-4 mr-1" />
              {site.city}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={site.status === "active" ? "default" : "secondary"} className="capitalize">
              {site.status}
            </Badge>
            {isEditing ? (
              <div className="flex gap-1">
                <Button size="sm" onClick={onSave} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-1" />
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={onCancel} disabled={isSaving}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="outline" onClick={onToggleEdit}>
                <Edit3 className="h-4 w-4 mr-1" />
                Edit
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-4">
            <EditableField
              label="Land Extent"
              value={editableData.landExtent}
              onChange={(value) => onDataChange({ ...editableData, landExtent: value })}
              suffix="perch"
              disabled={!isEditing}
            />
            <EditableField
              label="Non-Saleable"
              value={editableData.nonSaleable}
              onChange={(value) => onDataChange({ ...editableData, nonSaleable: value })}
              suffix="%"
              disabled={!isEditing}
            />
          </div>
          <div className="space-y-4">
            <EditableField
              label="Total Land Purchasing Value"
              value={editableData.totalLandPurchasingValue}
              onChange={(value) => onDataChange({ ...editableData, totalLandPurchasingValue: value })}
              suffix="LKR"
              disabled={!isEditing}
            />
            <EditableField
              label="Avg Price/Perch"
              value={editableData.avgSalePricePerPerch}
              onChange={(value) => onDataChange({ ...editableData, avgSalePricePerPerch: value })}
              suffix="LKR"
              disabled={!isEditing}
            />
          </div>
          <div className="space-y-4">
            <EditableField
              label="Ownership"
              value={editableData.ownership}
              onChange={(value) => onDataChange({ ...editableData, ownership: value })}
              suffix="%"
              disabled={!isEditing}
            />
            <EditableField
              label="Discount"
              value={editableData.discountPercentage}
              onChange={(value) => onDataChange({ ...editableData, discountPercentage: value })}
              suffix="%"
              disabled={!isEditing}
            />
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Lots:</span>
                <span className="font-medium">{site.totalLots}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Available Lots:</span>
                <span className="font-medium">{site.availableLots}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Manager:</span>
                <span className="font-medium">{site.manager}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Deed Number:</span>
                <span className="font-medium">{site.deedNumber}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plan Number:</span>
                <span className="font-medium">{site.planNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plan Date:</span>
                <span className="font-medium">{new Date(site.planDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const ProjectInitializationReport = ({ site }: { site: AdvancedSite }) => {
  const calculations = useMemo(() => {
    if (!site) return null // Ensure site is not null
    return calculateProjectValues(site)
  }, [site])

  if (!calculations) {
    return (
      <Card className="h-[400px] flex items-center justify-center">
        <CardContent className="text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Site Data</h3>
          <p className="text-muted-foreground">Please select a site to view its project initialization report.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <SiteDetailsCard site={site} />

      {/* Land Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Activity className="h-5 w-5 mr-2 text-primary" />
          Land Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Common Reserve Area"
            value={calculations.commonReserveArea}
            icon={<PieChart className="h-4 w-4 text-primary" />}
            format="perch"
            description={site.landExtent > 160 ? "Required for large sites" : "No common area reserve needed"}
          />
          <MetricCard
            title="Non-Saleable Extent"
            value={calculations.nonSaleableExtent}
            icon={<BarChart3 className="h-4 w-4 text-primary" />}
            format="perch"
            description={`${site.nonSaleable} perch from the total land`}
          />
          <MetricCard
            title="Sellable Extent"
            value={calculations.sellableExtent}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="perch"
            description="Available for development"
          />
        </div>
      </div>

      {/* Financial Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <DollarSign className="h-5 w-5 mr-2 text-primary" />
          Financial Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Total Land Purchasing Value"
            value={calculations.totalLandPurchasingValue}
            icon={<Building2 className="h-4 w-4 text-primary" />}
            format="currency"
            description="Initial land acquisition cost"
          />
          <MetricCard
            title="Total Land Development Expenses"
            value={calculations.totalLandDevelopmentExpenses}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description="All development costs combined"
          />
          <MetricCard
            title="Total Land Cost"
            value={calculations.totalLandCost}
            icon={<FileText className="h-4 w-4 text-primary" />}
            format="currency"
            description="Purchase + Development costs"
          />
        </div>
      </div>

      {/* Revenue Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-primary" />
          Revenue Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Selling Price Total"
            value={calculations.sellingPriceTotal}
            icon={<DollarSign className="h-4 w-4 text-primary" />}
            format="currency"
            description="Before discount"
          />
          <MetricCard
            title="After Discount Sale Income"
            value={calculations.afterDiscountSaleIncome}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description={`After ${site.discountPercentage}% discount`}
          />
          <MetricCard
            title="Total Net Profit"
            value={calculations.totalNetProfit}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="currency"
            description="Final profit after all costs"
          />
        </div>
      </div>

      {/* Performance Metrics Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 mr-2 text-primary" />
          Performance Metrics
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Return on Investment (ROI)"
            value={calculations.returnOnInvestment}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="percentage"
            description="ROI on total investment"
          />
          <MetricCard
            title="Profit Margin"
            value={calculations.profitMargin}
            icon={<PieChart className="h-4 w-4 text-primary" />}
            format="percentage"
            description="Profit as % of revenue"
          />
          <MetricCard
            title="Cost per Perch Developed"
            value={calculations.costPerPerchDeveloped}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description="Development cost per sellable perch"
          />
        </div>
      </div>

      {/* Development Cost Breakdown */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2 text-primary" />
          Development Cost Breakdown
        </h3>
        {/* <Card>
          <CardContent className="pt-6">         
            <div className="space-y-3">
              <ScrollArea className="h-[400px]">
              {site.developmentCost.map((cost: Cost, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <span className="font-bold">{cost.category}</span>
                  <span className="font-medium">{cost.type}</span>
                  <span className="text-lg font-semibold">
                    LKR {cost.amount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
              </ScrollArea>
              <Separator />
              <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                <span className="font-bold">Total Development Cost</span>
                <span className="text-lg font-bold text-primary">
                  LKR{" "}
                  {calculations.totalLandDevelopmentExpenses.toLocaleString("en-LK", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </CardContent>
        </Card> */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <ScrollArea className="h-[400px]">
                {Object.entries(
                  site.developmentCost.reduce((acc: any, cost: Cost) => {
                    if (!acc[cost.category]) acc[cost.category] = []
                    acc[cost.category].push(cost)
                    return acc
                  }, {})
                ).map(([category, costs]) => (
                  <div key={category} className="mb-4">
                    <h3 className="font-bold text-base mb-2">{category}</h3>
                    <div className="space-y-2">
                      {(costs as Cost[]).map((cost, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-muted/30 rounded-lg"
                        >
                          <span className="font-medium">{cost.type}</span>
                          <span className="text-lg font-semibold">
                            LKR{" "}
                            {cost.amount.toLocaleString("en-LK", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </ScrollArea>

              <Separator />

              <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                <span className="font-bold">Total Development Cost</span>
                <span className="text-lg font-bold text-primary">
                  LKR{" "}
                  {calculations.totalLandDevelopmentExpenses.toLocaleString("en-LK", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

const ProjectFeasibilityReport = ({ 
  site, 
  costs, 
  isLoadingCosts 
}: { 
  site: AdvancedSite
  costs: SiteCost[]
  isLoadingCosts: boolean
}) => {
  const { updateSite } = useSites()
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editableData, setEditableData] = useState<EditableSiteData>({
    landExtent: site.landExtent || 0,
    nonSaleable: site.nonSaleable || 0,
    totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
    ownership: site.ownership || 100,
    avgSalePricePerPerch: site.avgSalePricePerPerch || 0,
    discountPercentage: site.discountPercentage || 0,
  })

  const calculations = useMemo(() => {
    if (!editableData || isLoadingCosts) return null
    return calculateProjectValuesWithDynamicCosts(editableData, costs)
  }, [editableData, costs, isLoadingCosts])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await updateSite(site.id, {
        landExtent: editableData.landExtent,
        nonSaleable: editableData.nonSaleable,
        totalLandPurchasingValue: editableData.totalLandPurchasingValue,
        ownership: editableData.ownership,
        avgSalePricePerPerch: editableData.avgSalePricePerPerch,
        discountPercentage: editableData.discountPercentage,
      })
      
      setIsEditing(false)
      toast({
        id: "updated",
        title: "Site Updated",
        description: "Site data has been successfully updated.",
      })
    } catch (error) {
      toast({
        id: "failed",
        variant: "destructive",
        title: "Update Failed",
        description: "Failed to update site data. Please try again.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setEditableData({
      landExtent: site.landExtent || 0,
      nonSaleable: site.nonSaleable || 0,
      totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
      ownership: site.ownership || 100,
      avgSalePricePerPerch: site.avgSalePricePerPerch || 0,
      discountPercentage: site.discountPercentage || 0,
    })
    setIsEditing(false)
  }

  if (!calculations) {
    return (
      <Card className="h-[400px] flex items-center justify-center">
        <CardContent className="text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            {isLoadingCosts ? "Loading..." : "No Data Available"}
          </h3>
          <p className="text-muted-foreground">
            {isLoadingCosts ? "Loading site costs..." : "Please ensure site data is complete."}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <EditableSiteDetailsCard 
        site={site}
        editableData={editableData}
        onDataChange={setEditableData}
        isEditing={isEditing}
        onToggleEdit={() => setIsEditing(true)}
        onSave={handleSave}
        onCancel={handleCancel}
        isSaving={isSaving}
      />

      {/* Land Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Activity className="h-5 w-5 mr-2 text-primary" />
          Land Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Common Reserve Area"
            value={calculations.commonReserveArea}
            icon={<PieChart className="h-4 w-4 text-primary" />}
            format="perch"
            description={editableData.landExtent > 160 ? "Required for large sites" : "No common area reserve needed"}
          />
          <MetricCard
            title="Non-Saleable Extent"
            value={calculations.nonSaleableExtent}
            icon={<BarChart3 className="h-4 w-4 text-primary" />}
            format="perch"
            description={`${editableData.nonSaleable} perch from the total land`}
          />
          <MetricCard
            title="Sellable Extent"
            value={calculations.sellableExtent}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="perch"
            description="Available for development"
          />
        </div>
      </div>

      {/* Financial Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <DollarSign className="h-5 w-5 mr-2 text-primary" />
          Financial Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Total Land Purchasing Value"
            value={calculations.totalLandPurchasingValue}
            icon={<Building2 className="h-4 w-4 text-primary" />}
            format="currency"
            description="Initial land acquisition cost"
          />
          <MetricCard
            title="Total Land Development Expenses"
            value={calculations.totalLandDevelopmentExpenses}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description="All development costs from database"
          />
          <MetricCard
            title="Total Land Cost"
            value={calculations.totalLandCost}
            icon={<FileText className="h-4 w-4 text-primary" />}
            format="currency"
            description="Purchase + Development costs"
          />
        </div>
      </div>

      {/* Revenue Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-primary" />
          Revenue Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Selling Price Total"
            value={calculations.sellingPriceTotal}
            icon={<DollarSign className="h-4 w-4 text-primary" />}
            format="currency"
            description="Before discount"
          />
          <MetricCard
            title="After Discount Sale Income"
            value={calculations.afterDiscountSaleIncome}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description={`After ${editableData.discountPercentage}% discount`}
          />
          <MetricCard
            title="Total Net Profit"
            value={calculations.totalNetProfit}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="currency"
            description="Final profit after all costs"
          />
        </div>
      </div>

      {/* Performance Metrics Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 mr-2 text-primary" />
          Performance Metrics
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Return on Investment (ROI)"
            value={calculations.returnOnInvestment}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="percentage"
            description="ROI on total investment"
          />
          <MetricCard
            title="Profit Margin"
            value={calculations.profitMargin}
            icon={<PieChart className="h-4 w-4 text-primary" />}
            format="percentage"
            description="Profit as % of revenue"
          />
          <MetricCard
            title="Cost per Perch Developed"
            value={calculations.costPerPerchDeveloped}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description="Development cost per sellable perch"
          />
        </div>
      </div>

      {/* Development Cost Breakdown */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2 text-primary" />
          Development Cost Breakdown
        </h3>
        <Card>
          <CardContent className="pt-6">
            {isLoadingCosts ? (
              <div className="text-center py-8">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Loading costs...</p>
              </div>
            ) : costs.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No costs found for this site</p>
              </div>
            ) : (
              <div className="space-y-3">
                {costs.map((cost) => (
                  <div key={cost._id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <span className="font-medium">{cost.costType}</span>
                      <p className="text-sm text-muted-foreground">{cost.costCategory}</p>
                      {cost.description && (
                        <p className="text-xs text-muted-foreground mt-1">{cost.description}</p>
                      )}
                    </div>
                    <span className="text-lg font-semibold">
                      LKR {cost.amount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
                <Separator />
                <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                  <span className="font-bold">Total Development Cost</span>
                  <span className="text-lg font-bold text-primary">
                    LKR{" "}
                    {calculations.totalLandDevelopmentExpenses.toLocaleString("en-LK", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function ReportsPage() {
  const { sites, isLoading, isError, error, refresh } = useSites()
  const { toast } = useToast()
  const isMobile = useMediaQuery("(max-width: 768px)")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSite, setSelectedSite] = useState<AdvancedSite | null>(null)
  const [selectedFeasibilitySite, setSelectedFeasibilitySite] = useState<AdvancedSite | null>(null)
  const [filteredSites, setFilteredSites] = useState<AdvancedSite[]>([])

  // Fetch costs for the selected feasibility site
  const { costs, isLoading: isLoadingCosts } = useSiteCosts({
    siteId: selectedFeasibilitySite?.id,
  })

  useEffect(() => {
    if (!sites) {
      setFilteredSites([])
      return
    }

    let result: AdvancedSite[] = [...sites] as AdvancedSite[] // Cast to AdvancedSite[]

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter(
        (site) =>
          site.name.toLowerCase().includes(term) ||
          site.city.toLowerCase().includes(term),
          // site.address.toLowerCase().includes(term),
      )
    }

    // Only update if the filtered results actually changed
    setFilteredSites((prevFiltered: AdvancedSite[]) => {
      if (prevFiltered.length !== result.length) return result
      const hasChanged = result.some((site, index) => site.id !== prevFiltered[index]?.id)
      return hasChanged ? result : prevFiltered
    })
  }, [sites, searchTerm])

  const handleSiteSelect = useCallback(
    (siteId: string) => {
      const site = sites?.find((s) => s.id === siteId) as AdvancedSite | undefined // Cast to AdvancedSite
      if (site && site.id !== selectedSite?.id) {
        setSelectedSite(site)
      }
    },
    [sites, selectedSite?.id],
  )

  const handleFeasibilitySiteSelect = useCallback(
    (siteId: string) => {
      const site = sites?.find((s) => s.id === siteId) as AdvancedSite | undefined
      if (site && site.id !== selectedFeasibilitySite?.id) {
        setSelectedFeasibilitySite(site)
      }
    },
    [sites, selectedFeasibilitySite?.id],
  )

  const handleExportReport = () => {
    if (!selectedSite && !selectedFeasibilitySite) {
      toast({
        id: "no-site-selected",
        variant: "destructive",
        title: "No Site Selected",
        description: "Please select a site to export the report.",
      })
      return
    }

    const siteToExport = selectedSite || selectedFeasibilitySite
    toast({
      id: "export-started",
      title: "Export Started",
      description: `Exporting report for ${siteToExport?.name}...`,
    })
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center">
                <MobileNav />
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search sites..."
                  className="w-full pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button size="sm" onClick={handleExportReport} disabled={!selectedSite && !selectedFeasibilitySite}>
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
              <UserNav />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Project Reports</h2>
                <p className="text-muted-foreground">Analyze project initialization and feasibility metrics</p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={refresh} disabled={isLoading}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>
            </div>

            <Tabs defaultValue="initialization" className="mb-6">
              <TabsList>
                <TabsTrigger value="initialization">Project Initialization</TabsTrigger>
                <TabsTrigger value="feasibility">Project Feasibility</TabsTrigger>
              </TabsList>

              <TabsContent value="initialization" className="mt-6">
                <div className="grid gap-6 lg:grid-cols-4">
                  {/* Site Selection Sidebar */}
                  <div className="lg:col-span-1">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Select Site</CardTitle>
                        <CardDescription>Choose a site to analyze</CardDescription>
                      </CardHeader>
                      <CardContent className="p-0">
                        <ScrollArea className="h-[400px]">
                          {isLoading ? (
                            <div className="p-4 text-center text-muted-foreground">Loading sites...</div>
                          ) : isError ? (
                            <div className="p-4 text-center">
                              <p className="text-destructive mb-2">Failed to load sites</p>
                              <Button variant="outline" size="sm" onClick={refresh}>
                                Try again
                              </Button>
                            </div>
                          ) : filteredSites.length === 0 ? (
                            <div className="p-4 text-center text-muted-foreground">No sites found</div>
                          ) : (
                            <div className="space-y-1 p-2">
                              {filteredSites.map((site) => (
                                <button
                                  key={site.id}
                                  onClick={() => handleSiteSelect(site.id)}
                                  className={`w-full text-left p-3 rounded-lg transition-colors hover:bg-muted/50 ${
                                    selectedSite?.id === site.id ? "bg-primary/10 border border-primary/20" : ""
                                  }`}
                                >
                                  <div className="font-medium text-sm">{site.name}</div>
                                  <div className="text-xs text-muted-foreground">{site.city}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {site.landExtent} perch • {site.totalLots} lots
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Report Content */}
                  <div className="lg:col-span-3">
                    {selectedSite ? (
                      <ProjectInitializationReport site={selectedSite} />
                    ) : (
                      <Card className="h-[400px] flex items-center justify-center">
                        <CardContent className="text-center">
                          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">Select a Site</h3>
                          <p className="text-muted-foreground">
                            Choose a site from the list to view its project initialization report
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="feasibility" className="mt-6">
                <div className="grid gap-6 lg:grid-cols-4">
                  {/* Site Selection Sidebar */}
                  <div className="lg:col-span-1">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Select Site</CardTitle>
                        <CardDescription>Choose a site to analyze feasibility</CardDescription>
                      </CardHeader>
                      <CardContent className="p-0">
                        <ScrollArea className="h-[400px]">
                          {isLoading ? (
                            <div className="p-4 text-center text-muted-foreground">Loading sites...</div>
                          ) : isError ? (
                            <div className="p-4 text-center">
                              <p className="text-destructive mb-2">Failed to load sites</p>
                              <Button variant="outline" size="sm" onClick={refresh}>
                                Try again
                              </Button>
                            </div>
                          ) : filteredSites.length === 0 ? (
                            <div className="p-4 text-center text-muted-foreground">No sites found</div>
                          ) : (
                            <div className="space-y-1 p-2">
                              {filteredSites.map((site) => (
                                <button
                                  key={site.id}
                                  onClick={() => handleFeasibilitySiteSelect(site.id)}
                                  className={`w-full text-left p-3 rounded-lg transition-colors hover:bg-muted/50 ${
                                    selectedFeasibilitySite?.id === site.id ? "bg-primary/10 border border-primary/20" : ""
                                  }`}
                                >
                                  <div className="font-medium text-sm">{site.name}</div>
                                  <div className="text-xs text-muted-foreground">{site.city}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {site.landExtent || 0} perch • {site.totalLots} lots
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Report Content */}
                  <div className="lg:col-span-3">
                    {selectedFeasibilitySite ? (
                      <ProjectFeasibilityReport 
                        site={selectedFeasibilitySite} 
                        costs={costs}
                        isLoadingCosts={isLoadingCosts}
                      />
                    ) : (
                      <Card className="h-[400px] flex items-center justify-center">
                        <CardContent className="text-center">
                          <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">Select a Site</h3>
                          <p className="text-muted-foreground">
                            Choose a site from the list to view and edit its project feasibility analysis
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
