"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AgreementForm } from "@/components/agreement-form"
import type { DiscountRequest, DiscountRequestsResponse } from "@/types/DiscountRequest"
import type { Lot } from "@/types/Lot"
import { CheckCircle, XCircle, FileText, Loader2 } from "lucide-react"
import { toast } from "react-hot-toast"
import { agreement_api, site_api } from "@/lib/swr-config"
import { AgreementFormEdit } from '@/components/agreement-form-edit'

export default function DiscountRequestsPage() {
    const [discountRequests, setDiscountRequests] = useState<DiscountRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedRequest, setSelectedRequest] = useState<DiscountRequest | null>(null)
    const [showAgreementForm, setShowAgreementForm] = useState(false)
    const [showRejectDialog, setShowRejectDialog] = useState(false)
    const [maxDiscount, setMaxDiscount] = useState('')
    const [rejectReason, setRejectReason] = useState('')
    const [updating, setUpdating] = useState<string | null>(null)
    const [selectedLots, setSelectedLots] = useState<Lot[]>([])
    const [loadingLots, setLoadingLots] = useState(false)

    useEffect(() => {
        fetchDiscountRequests()
    }, [])

    const fetchDiscountRequests = async () => {
        try {
            const response = await agreement_api.get('/discount-requests')
            const data: DiscountRequestsResponse = response.data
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

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    return (
        <div className="container mx-auto p-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold">Discount Requests</h1>
                <p className="text-gray-600">Manage discount requests for agreements</p>
            </div>

            <div className="grid gap-4">
                {discountRequests.map((request) => (
                    <Card key={request._id}>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-lg">
                                        {request.siteId.name} - Lot Agreement
                                    </CardTitle>
                                    <p className="text-sm text-gray-600">
                                        Buyer: {request.buyerId.fullName} ({request.buyerId.email})
                                    </p>
                                </div>
                                {getStatusBadge(request.status)}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div>
                                    <Label className="text-sm font-medium">Requested Amount</Label>
                                    <p className="text-lg font-semibold">Rs. {request.ammount.toLocaleString()}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Payment Type</Label>
                                    <p className="capitalize">{request.paymentType}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Created</Label>
                                    <p className="text-sm">{new Date(request.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                {request.status === 'Pending' && (
                                    <>
                                        <Button
                                            onClick={() => handleApprove(request._id)}
                                            disabled={updating === request._id}
                                            className="bg-green-600 hover:bg-green-700"
                                        >
                                            {updating === request._id ? (
                                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                            ) : (
                                                <CheckCircle className="h-4 w-4 mr-2" />
                                            )}
                                            Approve
                                        </Button>

                                        <Dialog open={showRejectDialog && selectedRequest?._id === request._id} onOpenChange={setShowRejectDialog}>
                                            <DialogTrigger asChild>
                                                <Button
                                                    variant="destructive"
                                                    onClick={() => {
                                                        setSelectedRequest(request)
                                                        setShowRejectDialog(true)
                                                    }}
                                                >
                                                    <XCircle className="h-4 w-4 mr-2" />
                                                    Reject
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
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
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="rejectReason">Reason for Rejection</Label>
                                                        <Textarea
                                                            id="rejectReason"
                                                            placeholder="Enter reason for rejection"
                                                            value={rejectReason}
                                                            onChange={(e) => setRejectReason(e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="flex gap-2 justify-end">
                                                        <Button
                                                            variant="outline"
                                                            onClick={() => {
                                                                setShowRejectDialog(false)
                                                                setMaxDiscount('')
                                                                setRejectReason('')
                                                                setSelectedRequest(null)
                                                            }}
                                                        >
                                                            Cancel
                                                        </Button>
                                                        <Button
                                                            onClick={handleReject}
                                                            disabled={updating === request._id}
                                                            variant="destructive"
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

                                <Button
                                    variant="outline"
                                    onClick={() => handleOpenAgreementForm(request)}
                                >
                                    <FileText className="h-4 w-4 mr-2" />
                                    View Agreement
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {discountRequests.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-gray-500">No discount requests found</p>
                </div>
            )}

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
                    {selectedRequest && !loadingLots && (
                        <AgreementFormEdit




                            onClose={() => setShowAgreementForm(false)}

                            agreement={selectedRequest.agreementId as any}

                            selectedUser

                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}