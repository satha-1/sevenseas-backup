"use client"

import { AgreementFormEdit } from '@/components/agreement-form-edit'
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { agreement_api } from "@/lib/swr-config"
import type { DiscountRequest, DiscountRequestsResponse } from "@/types/DiscountRequest"
import type { Lot } from "@/types/Lot"
import { CheckCircle, FileText, Loader2, XCircle, Search, Plus } from "lucide-react"
import { useEffect, useState, useMemo } from 'react'
import { toast } from "react-hot-toast"
import Link from "next/link"
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { RoleGuard } from "@/components/role-guard"

export default function DiscountRequestsPage() {
    const [discountRequests, setDiscountRequests] = useState<DiscountRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedRequest, setSelectedRequest] = useState<DiscountRequest | null>(null)
    const [showAgreementForm, setShowAgreementForm] = useState(false)
    const [showRejectDialog, setShowRejectDialog] = useState(false)
    const [maxDiscount, setMaxDiscount] = useState('')
    const [rejectReason, setRejectReason] = useState('')
    const [updating, setUpdating] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState('pending')
    const [currentPage, setCurrentPage] = useState(1)
    const [searchQuery, setSearchQuery] = useState('')
    const itemsPerPage = 5

    const [loadingLots, setLoadingLots] = useState(false)

    // Filtered requests based on search query
    const filteredRequests = useMemo(() => {
        if (!searchQuery.trim()) {
            return discountRequests
        }

        const query = searchQuery.toLowerCase()
        return discountRequests.filter(request => {
            const buyerName = request.buyerId?.fullName?.toLowerCase() || ''
            const buyerEmail = request.buyerId?.email?.toLowerCase() || ''
            const buyerNic = request.buyerId?.mobile?.toLowerCase() || '' // Using mobile as identifier since NIC might not be available
            const siteName = request.siteId?.name?.toLowerCase() || ''
            const requestId = request._id.toLowerCase()

            return buyerName.includes(query) ||
                   buyerEmail.includes(query) ||
                   buyerNic.includes(query) ||
                   siteName.includes(query) ||
                   requestId.includes(query)
        })
    }, [discountRequests, searchQuery])

    useEffect(() => {
        fetchDiscountRequests()
    }, [])

    const fetchDiscountRequests = async () => {
        try {
            const response = await agreement_api.get('/discount-requests')
            const data: DiscountRequestsResponse = response.data
            console.log(data);
            
            if (data.success) {
                setDiscountRequests(data.data)
            }
        } catch (error) {
            console.error('Error fetching discount requests:', error)
            toast.error('Failed to fetch discount requests')
        } finally {
            setLoading(false)
        }
    }

    const handleApprove = async (requestId: string) => {
        setUpdating(requestId)
        try {
            const response = await agreement_api.put(`/discount-requests/${requestId}`, {
                status: 'Approved'
            })

            if (response.status === 200) {
                toast.success('Discount request approved successfully')
                fetchDiscountRequests()
            } else {
                toast.error('Failed to approve discount request')
            }
        } catch (error) {
            console.error('Error approving discount request:', error)
            toast.error('Failed to approve discount request')
        } finally {
            setUpdating(null)
        }
    }

    const handleReject = async () => {
        if (!selectedRequest) return

        setUpdating(selectedRequest._id)
        try {

            console.log(maxDiscount, "maxDiscount");
            
            const response = await agreement_api.put(`/discount-requests/${selectedRequest._id}`, {
                status: 'Rejected',
                maxDiscount: maxDiscount ? Number.parseFloat(maxDiscount) : 0,
                rejectReason: rejectReason
            })

            if (response.status === 200) {
                toast.success('Discount request rejected')
                setShowRejectDialog(false)
                setMaxDiscount('')
                setRejectReason('')
                setSelectedRequest(null)
                fetchDiscountRequests()
            } else {
                toast.error('Failed to reject discount request')
            }
        } catch (error) {
            console.error('Error rejecting discount request:', error)
            toast.error('Failed to reject discount request')
        } finally {
            setUpdating(null)
        }
    }

    const handleOpenAgreementForm = async (request: DiscountRequest) => {

        setSelectedRequest(request)
        setShowAgreementForm(true)


    }

    const getFilteredRequests = (status: string) => {
        return filteredRequests.filter(request => request.status.toLowerCase() === status.toLowerCase())
    }

    const getPaginatedRequests = (status: string) => {
        const filtered = getFilteredRequests(status)
        const startIndex = (currentPage - 1) * itemsPerPage
        const endIndex = startIndex + itemsPerPage
        return filtered.slice(startIndex, endIndex)
    }

    const getTotalPages = (status: string) => {
        const filtered = getFilteredRequests(status)
        return Math.ceil(filtered.length / itemsPerPage)
    }

    const handlePageChange = (page: number) => {
        setCurrentPage(page)
    }

    const handleTabChange = (tab: string) => {
        setActiveTab(tab)
        setCurrentPage(1) // Reset to first page when changing tabs
        setSearchQuery('') // Clear search when changing tabs
    }

    const shouldShowAgreementButton = (request: DiscountRequest) => {
        console.log("request" , request);
        
      
        if (request.status === 'Rejected' && request.paymentType === 'customPlan' && request.agreementId.status === "Waiting" ) {
            return true
        }
        return false
    }



    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Approved':
                return <Badge className="bg-green-100 text-green-800">Approved</Badge>
            case 'Rejected':
                return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
            default:
                return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
        }
    }

    const DiscountRequestCard = ({ request }: { request: DiscountRequest }) => (
        <Card key={request._id} className="w-full">
            <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                    <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg leading-tight">
                            {request.siteId.name} - Lot Agreement
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1 break-words">
                            Buyer: {request.buyerId.fullName} ({request.buyerId.email})
                        </p>
                    </div>
                    <div className="flex-shrink-0 sm:ml-4">
                        {getStatusBadge(request.status)}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                    <div className="space-y-1">
                        <Label className="text-sm font-medium text-gray-700">Requested Amount</Label>
                        <p className="text-lg font-semibold text-green-600">Rs. {request.ammount.toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-sm font-medium text-gray-700">Payment Type</Label>
                        <p className="capitalize text-gray-900 font-medium">{request.paymentType}</p>
                    </div>
                    <div className="space-y-1 sm:col-span-2 lg:col-span-1">
                        <Label className="text-sm font-medium text-gray-700">Created</Label>
                        <p className="text-sm text-gray-600">{new Date(request.createdAt).toLocaleDateString()}</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
                    {request.status === 'Pending' && (
                        <>
                        <RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Property Management", action: "approve" }
                  ]}
                >
                        
                            <Button
                                onClick={() => handleApprove(request._id)}
                                disabled={updating === request._id}
                                className="bg-green-600 hover:bg-green-700 flex-1 sm:flex-none"
                                size="sm"
                            >
                                {updating === request._id ? (
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                ) : (
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                )}
                                Approve
                            </Button>
                            </RoleGuard>

                            <Dialog open={showRejectDialog && selectedRequest?._id === request._id} onOpenChange={setShowRejectDialog}>
                                <DialogTrigger asChild>
                                <RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Property Management", action: "approve" }
                  ]}
                >
                                    <Button
                                        variant="destructive"
                                        onClick={() => {
                                            setSelectedRequest(request)
                                            setShowRejectDialog(true)
                                        }}
                                        className="flex-1 sm:flex-none"
                                        size="sm"
                                    >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Reject
                                    </Button></RoleGuard>
                                </DialogTrigger>
                                <DialogContent className="mx-4 max-w-md">
                                    <DialogHeader>
                                        <DialogTitle>Reject Discount Request</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                        <div>
                                            <Label htmlFor="maxDiscount">Maximum Possible Discount (Optional)</Label>
                                            <Input
                                                id="maxDiscount"
                                                type="number"
                                                placeholder="Enter maximum discount amount"
                                                value={maxDiscount}
                                                onChange={(e) => setMaxDiscount(e.target.value)}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="rejectReason">Reason for Rejection</Label>
                                            <Textarea
                                                id="rejectReason"
                                                placeholder="Enter reason for rejection"
                                                value={rejectReason}
                                                onChange={(e) => setRejectReason(e.target.value)}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div className="flex flex-col sm:flex-row gap-2 sm:justify-end pt-2">
                                            <Button
                                                variant="outline"
                                                onClick={() => {
                                                    setShowRejectDialog(false)
                                                    setMaxDiscount('')
                                                    setRejectReason('')
                                                    setSelectedRequest(null)
                                                }}
                                                className="sm:flex-none"
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                onClick={handleReject}
                                                disabled={updating === request._id}
                                                variant="destructive"
                                                className="sm:flex-none"
                                            >
                                                {updating === request._id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                                ) : null}
                                                Reject Request
                                            </Button>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </>
                    )}
<RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Property Management", action: "view" }
                  ]}
                >
                    {shouldShowAgreementButton(request) && (
                        <Button
                            variant="outline"
                            onClick={() => handleOpenAgreementForm(request)}
                            className="flex-1 sm:flex-none"
                            size="sm"
                        >
                            <FileText className="h-4 w-4 mr-2" />
                            View Agreement
                        </Button>
                    )}
                    </RoleGuard>
                </div>
            </CardContent>
        </Card>
    )

    const PaginationControls = ({ status }: { status: string }) => {
        const totalPages = getTotalPages(status)
        const totalItems = getFilteredRequests(status).length

        if (totalPages <= 1) return null

        return (
            <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mt-6 pt-6 border-t">
                <div className="text-sm text-gray-600 text-center sm:text-left">
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} requests
                </div>
                <div className="flex items-center justify-center sm:justify-end gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="px-3"
                    >
                        Previous
                    </Button>

                    {/* Page numbers - responsive */}
                    <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter(page => {
                                // On mobile, show fewer pages
                                const isMobile = typeof window !== 'undefined' && window.innerWidth < 640
                                if (isMobile) {
                                    return page === 1 ||
                                           page === totalPages ||
                                           (page >= currentPage - 1 && page <= currentPage + 1)
                                }
                                // Show first page, last page, current page, and pages around current
                                return page === 1 ||
                                       page === totalPages ||
                                       (page >= currentPage - 1 && page <= currentPage + 1)
                            })
                            .map((page, index, array) => (
                                <div key={page} className="flex items-center">
                                    {index > 0 && array[index - 1] !== page - 1 && (
                                        <span className="px-2 text-gray-400 text-sm">...</span>
                                    )}
                                    <Button
                                        variant={currentPage === page ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => handlePageChange(page)}
                                        className="min-w-[40px] h-9"
                                    >
                                        {page}
                                    </Button>
                                </div>
                            ))}
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="px-3"
                    >
                        Next
                    </Button>
                </div>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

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
                            <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search requests..."
                                    className="w-full pl-8"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <UserNav />
                        </div>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto">
                    <div className="container py-6 md:py-8">
                        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Discount Requests</h2>
                                <p className="text-muted-foreground">Manage discount requests for agreements</p>
                            </div>
                        </div>

                        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="pending">
                        Pending ({getFilteredRequests('pending').length})
                    </TabsTrigger>
                    <TabsTrigger value="approved">
                        Approved ({getFilteredRequests('approved').length})
                    </TabsTrigger>
                    <TabsTrigger value="rejected">
                        Rejected ({getFilteredRequests('rejected').length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="mt-6">
                    <div className="grid gap-4 sm:gap-6">
                        {getPaginatedRequests('pending').map((request) => (
                            <DiscountRequestCard key={request._id} request={request} />
                        ))}
                    </div>
                    {getFilteredRequests('pending').length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No pending discount requests</p>
                        </div>
                    )}
                    {getFilteredRequests('pending').length > 0 && (
                        <PaginationControls status="pending" />
                    )}
                </TabsContent>

                <TabsContent value="approved" className="mt-6">
                    <div className="grid gap-4 sm:gap-6">
                        {getPaginatedRequests('approved').map((request) => (
                            <DiscountRequestCard key={request._id} request={request} />
                        ))}
                    </div>
                    {getFilteredRequests('approved').length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No approved discount requests</p>
                        </div>
                    )}
                    {getFilteredRequests('approved').length > 0 && (
                        <PaginationControls status="approved" />
                    )}
                </TabsContent>

                <TabsContent value="rejected" className="mt-6">
                    <div className="grid gap-4 sm:gap-6">
                        {getPaginatedRequests('rejected').map((request) => (
                            <DiscountRequestCard key={request._id} request={request} />
                        ))}
                    </div>
                    {getFilteredRequests('rejected').length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No rejected discount requests</p>
                        </div>
                    )}
                    {getFilteredRequests('rejected').length > 0 && (
                        <PaginationControls status="rejected" />
                    )}
                </TabsContent>
            </Tabs>

            {/* Agreement Form Dialog */}
            <Dialog open={showAgreementForm} onOpenChange={setShowAgreementForm}>
                <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Update Agreement</DialogTitle>
                    </DialogHeader>
                    {selectedRequest && loadingLots && (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin mr-2" />
                            <span>Loading lot details...</span>
                        </div>
                    )}
                    <RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Property Management", action: "update" }
                  ]}
                >
                    {selectedRequest && !loadingLots && (
                        <AgreementFormEdit




                            onClose={() => setShowAgreementForm(false)}

                            agreement={selectedRequest.agreementId as any}

                            selectedUser

                        />
                    )}
                    </RoleGuard>
                </DialogContent>
            </Dialog>
                    </div>
                </main>
            </div>
        </div>
    )
}