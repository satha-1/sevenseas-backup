"use client"
import useSWR from "swr"
import { agreement_api as api } from "@/lib/swr-config"

// Define the total summary data structure based on the API response
export interface TotalSummaryData {
  totalProjects: number
  totalLots: number
  totalPurchases: number
  totalSales: number
  allProjectNames: string[]
}

export interface TotalSummaryResponse {
  success: boolean
  data: TotalSummaryData
}

// Cache key
const CACHE_KEY = "/agreements/total-summary"

// Custom hook for total summary
export const useTotalSummary = () => {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR(
    CACHE_KEY,
    async (url: string) => {
      try {
        console.log('Fetching total summary from:', url)
        const response = await api.get(url)
        console.log('Total summary response:', response.data)
        return response.data
      } catch (err) {
        console.error('Error fetching total summary:', err)
        throw err
      }
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 300000, // 5 minutes
      onError: (error) => {
        console.error('SWR error for total summary:', error)
      }
    }
  )

  return {
    data: data?.data || null,
    totalProjects: data?.data?.totalProjects || 0,
    totalLots: data?.data?.totalLots || 0,
    totalPurchases: data?.data?.totalPurchases || 0,
    totalSales: data?.data?.totalSales || 0,
    projectNames: data?.data?.allProjectNames || [],
    error,
    isLoading,
    mutate,
    isError: !!error,
  }
}