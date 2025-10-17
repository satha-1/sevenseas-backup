"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Building2,
  DollarSign,
  TrendingUp,
  Target,
  Percent,
  ArrowUpRight
} from "lucide-react"

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount || 0)

const formatNumber = (num: number) => new Intl.NumberFormat("en-LK").format(num || 0)

interface MetricCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  trend?: "up" | "down"
  trendValue?: string
}

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue
}: MetricCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        {trend && trendValue && (
          <div
            className={`flex items-center gap-1 mt-2 text-xs ${
              trend === "up" ? "text-green-600" : "text-red-600"
            }`}
          >
            <ArrowUpRight className="h-3 w-3" />
            <span>{trendValue}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function AdministrativeDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [financeRes, siteRes, lotRes] = await Promise.all([
          fetch("/api/finance/dashboard"),
          fetch("/api/site/dashboard"),
          fetch("/api/lot/dashboard")
        ])

        const [financeData, siteData, lotData] = await Promise.all([
          financeRes.json(),
          siteRes.json(),
          lotRes.json()
        ])

        setData({
          financial: financeData,
          projects: siteData.projects,
          projectStatus: lotData.projectStatus,
          discounts: financeData.discounts,
          commissionPayouts: financeData.commissions
        })
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading || !data) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Loading dashboard data...
      </div>
    )
  }

  const { financial, projects, projectStatus, discounts, commissionPayouts } = data

  return (
    <div className="space-y-6 p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Administrative Dashboard</h2>
          <p className="text-muted-foreground">
            Overall business performance and metrics
          </p>
        </div>
        <Select defaultValue="ytd">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="mtd">Month to Date</SelectItem>
            <SelectItem value="qtd">Quarter to Date</SelectItem>
            <SelectItem value="ytd">Year to Date</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Business Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={formatCurrency(financial.totalRevenue)}
          subtitle="Year to Date"
          icon={DollarSign}
          trend="up"
          trendValue="12.5% YoY"
        />
        <MetricCard
          title="Net Profit"
          value={formatCurrency(financial.netProfit)}
          subtitle={`${financial.profitMargin?.toFixed(2)}% Margin`}
          icon={TrendingUp}
          trend="up"
          trendValue="8.3% increase"
        />
        <MetricCard
          title="ROI"
          value={`${financial.roi?.toFixed(2)}%`}
          subtitle="Return on Investment"
          icon={Target}
          trend="up"
          trendValue="Strong performance"
        />
        <MetricCard
          title="Active Projects"
          value={projects.active}
          subtitle={`${projects.completed} Completed`}
          icon={Building2}
        />
      </div>

      {/* Project Overview */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Projects Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Active Projects</span>
                <Badge>{projects.active}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Completed Projects</span>
                <Badge variant="secondary">{projects.completed}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Upcoming Projects</span>
                <Badge variant="outline">{projects.upcoming}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Land Inventory</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Perches</p>
                <p className="text-3xl font-bold">
                  {formatNumber(projects.totalInventory.perches)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Plots</p>
                <p className="text-3xl font-bold">
                  {formatNumber(projects.totalInventory.plots)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Average Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Avg Price per Perch</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(projects.avgPricePerPerch)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Plot Size</p>
                <p className="text-2xl font-bold">
                  {projects.avgPlotSize} Perches
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Breakdown</CardTitle>
          <CardDescription>Detailed revenue analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(financial.totalRevenue)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Received Revenue</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(financial.receivedRevenue)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">To Receive</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(financial.toReceiveRevenue)}
                </p>
              </div>
            </div>
            <Progress
              value={(financial.receivedRevenue / financial.totalRevenue) * 100}
              className="h-2"
            />
          </div>
        </CardContent>
      </Card>

      {/* Profit Analysis */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profit Analysis</CardTitle>
            <CardDescription>Gross and net profit breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between border-b pb-3">
                <span>Gross Profit</span>
                <span className="font-bold">
                  {formatCurrency(financial.grossProfit)}
                </span>
              </div>
              <div className="flex justify-between border-b pb-3">
                <span>Net Profit</span>
                <span className="font-bold">
                  {formatCurrency(financial.netProfit)}
                </span>
              </div>
              <div className="flex justify-between border-b pb-3">
                <span>Received Net Profit</span>
                <span className="font-bold text-green-600">
                  {formatCurrency(financial.receivedNetProfit)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>To Receive Net Profit</span>
                <span className="font-bold text-orange-600">
                  {formatCurrency(financial.toReceiveNetProfit)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Completion</CardTitle>
            <CardDescription>Reserved vs remaining inventory</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span>Plots Reserved</span>
                  <span>
                    {projectStatus.soldLandPlots.count +
                      projectStatus.paymentPlanPlots.count}{" "}
                    / {projectStatus.totalLandPlots.count}
                  </span>
                </div>
                <Progress
                  value={
                    ((projectStatus.soldLandPlots.count +
                      projectStatus.paymentPlanPlots.count) /
                      projectStatus.totalLandPlots.count) *
                    100
                  }
                  className="h-3"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {(
                    ((projectStatus.soldLandPlots.count +
                      projectStatus.paymentPlanPlots.count) /
                      projectStatus.totalLandPlots.count) *
                    100
                  ).toFixed(2)}
                  % Complete
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Reserved Plots</p>
                  <p className="text-2xl font-bold">
                    {projectStatus.soldLandPlots.count +
                      projectStatus.paymentPlanPlots.count}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Remaining Plots</p>
                  <p className="text-2xl font-bold">
                    {projectStatus.remainingPlots.count}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Discounts */}
      <Card>
        <CardHeader>
          <CardTitle>Discount Scheme Overview</CardTitle>
          <CardDescription>Marketing impact and discount utilization</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Reserved Discount</p>
              <p className="text-2xl font-bold">{formatCurrency(discounts.reserved)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Used Discount</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(discounts.used)}
              </p>
              <p className="text-xs text-muted-foreground">
                {((discounts.used / discounts.reserved) * 100).toFixed(2)}% Utilized
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Remaining Discount</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(discounts.remaining)}
              </p>
              <p className="text-xs text-muted-foreground">
                {((discounts.remaining / discounts.reserved) * 100).toFixed(2)}% Available
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Land Plot Status */}
      <Card>
        <CardHeader>
          <CardTitle>Land Plot Status - Sales</CardTitle>
          <CardDescription>Complete breakdown of land plot inventory</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            {[
              ["Total Land Plots", projectStatus.totalLandPlots],
              ["Sold Land Plots", projectStatus.soldLandPlots],
              ["Payment Plan Plots", projectStatus.paymentPlanPlots],
              ["Remaining Land Plots", projectStatus.remainingPlots]
            ].map(([label, value]: any, i) => (
              <div
                key={i}
                className={`border rounded-lg p-4 ${
                  i === 0
                    ? "bg-blue-50"
                    : i === 1
                    ? "bg-green-50"
                    : i === 2
                    ? "bg-orange-50"
                    : "bg-red-50"
                }`}
              >
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="text-2xl font-bold mt-2">{value.count}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatNumber(value.perches)} Perches
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Commissions */}
      <Card>
        <CardHeader>
          <CardTitle>Commission Payouts</CardTitle>
          <CardDescription>Sales and Recovery Commission Breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="border rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Sales Commission</p>
              <p className="text-2xl font-bold mt-2">
                {formatCurrency(commissionPayouts.sales)}
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Recovery Commission</p>
              <p className="text-2xl font-bold mt-2">
                {formatCurrency(commissionPayouts.recovery)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}