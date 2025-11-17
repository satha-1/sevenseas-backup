const Payment = require('../models/Payment');
const mongoose = require('mongoose');


const Lot = require('../models/Lot');
const Agreement = require('../models/Agreement');


exports.createPayment = async (req, res) => {


  try {
    const {
      paymentType,
      installmentId,
      agreementId,
      paymentMethod,
      paymentAmount,
      date,
      notes,
      type,
      installmentValue,
      lots,
      reference,
      createdBy
    } = req.body;

    if (!paymentType || !agreementId || !paymentMethod || !paymentAmount || !date) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Auto-approve if payment is cash
    const paymentStatus = paymentMethod === 'cash' ? 'approved' : 'pending';

    const paymentData = {
      paymentType: type,
      installmentId: installmentId || null,
      agreementId,
      paymentMethod,
      lots: lots || null,
      installmentValue: installmentValue || 0,
      paymentAmount,
      referenceNumber: req.body.referenceNumber || null,
      date,
      notes: notes || null,
      filePath: req.file ? `/uploads/${req.file.filename}` : null,
      status: paymentStatus,
      reference: reference || null,
      createdBy
    };

    console.log('Creating payment:', paymentData);

    const payment = await Payment.create(paymentData);

    // If cash payment and linked to an installment, mark it as paid
    if (paymentStatus === 'approved' && installmentId) {
      const agreement = await Agreement.findById(agreementId);
      if (agreement && agreement.installments) {
        const updatedInstallments = agreement.installments.map(inst => 
          String(inst._id) === String(installmentId) ? { ...inst, paid: true } : inst
        );

        await Agreement.findByIdAndUpdate(agreementId, { installments: updatedInstallments }, { new: true, runValidators: true });
        console.log(`Installment ${installmentId} marked as paid for agreement ${agreementId}`);
      }
    }

    res.status(201).json({
      message: 'Payment created successfully',
      data: payment
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 });
    res.status(200).json({
      payments
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updatePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    console.log('Updating payment:', id, 'with data:', updateData);

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid payment ID format' });
    }

    // Validate status if it's being updated
    if (updateData.status && !['pending', 'approved', 'rejected'].includes(updateData.status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Check if payment is being approved
    if (updateData.status === 'approved') {
      console.log(`Processing payment approval for payment type: ${payment.paymentType}...`);

      try {

        const currentAgreement = await Agreement.findById(payment.agreementId);
        // Handle advanced payment specific logic (lot status updates)
        if (payment.paymentType === 'advancedpayment') {
          // Parse lot IDs from the lots string (comma-separated)
          const lotIds = payment.lots ? payment.lots.split(',').map(id => id.trim()) : [];
          console.log('Lot IDs to update:', lotIds);


          await Agreement.findByIdAndUpdate(payment.agreementId,
            { status: 'Reserved' }, { new: true, runValidators: true })


          // Update lot statuses to "reserved" using direct model access
          if (lotIds.length > 0) {




            for (const lotId of lotIds) {
              try {
                const updatedLot = await Lot.findByIdAndUpdate(
                  lotId,
                  { status: 'reserved' },
                  { new: true }
                );
                if (updatedLot) {
                  console.log(`Updated lot ${lotId} status to reserved`);
                } else {
                  console.error(`Lot ${lotId} not found`);
                }
              } catch (lotError) {
                console.error(`Failed to update lot ${lotId}:`, lotError.message);
              }
            }


            const agreementsWithSameLots = await Agreement.find({ lotIds: { $in: lotIds }, _id: { $ne: payment.agreementId } });
            console.log("number of pending agreements for same lots", agreementsWithSameLots.length);

            // Cancel other agreements with the same lots
            for (const otherAgreement of agreementsWithSameLots) {
              try {
                await Agreement.findByIdAndUpdate(
                  otherAgreement._id,
                  { status: 'Cancelled' },
                  { new: true }
                );
                console.log(`Cancelled conflicting agreement ${otherAgreement._id} due to lot reservation.`);
              } catch (agreementError) {
                console.error(`Failed to cancel agreement ${otherAgreement._id}:`, agreementError.message);
              }

            }

          }
        }

        if (payment.paymentType === 'regular') {

          if (currentAgreement && currentAgreement.status === 'Reserved') {
            console.log(`Updating agreement ${payment.agreementId} status to Signed`);
            await Agreement.findByIdAndUpdate(payment.agreementId,
              { status: 'Signed' }, { new: true, runValidators: true })

          }

        }






        let extraPayment = currentAgreement.extraPayment || 0;
        console.log("extra payment at the start ", extraPayment);
        const paymentType = payment.paymentType;


        // Calculate extra payment for ALL payment types (paymentAmount - installmentValue)
        const extraPaymentAmount = (payment.paymentAmount - payment.installmentValue) || 0;
        console.log("extra payment of the current transaction is", extraPaymentAmount);

        if (extraPaymentAmount > 0) {

          extraPayment = currentAgreement.extraPayment + extraPaymentAmount;
          console.log("extra payment updated since it is positive", extraPayment);



        }


        // Update agreement's extraPayment property and handle overdue payment installments for ALL payment types
        if (payment.agreementId) {
          try {



            if (currentAgreement) {
              // Initialize extraPayment if it doesn't exist, then add the new amount



              // Handle overdue payment installment logic
              let currentInstallments = [...(currentAgreement.installments || [])];
              let updatedInstallments = [...currentInstallments];
                updatedInstallments.find(i => String(i._id) === String(payment.installmentId)).paid = true;
              // If new extra payment is negative (overdue), create overdue payment installment
              if (extraPaymentAmount < 0) {

                console.log("extra payment is lessssssssss than 0");


                const nextDuePaymentInstallment = currentInstallments
                  .filter(inst => !inst.paid && String(inst._id) !== String(payment.installmentId))
                  .sort((a, b) => new Date(a.date) - new Date(b.date))[0];





                const nextDuePaymentInstallmentId = nextDuePaymentInstallment ? nextDuePaymentInstallment._id : null;

                console.log("agreementid", payment.agreementId);
                console.log("next payment", nextDuePaymentInstallmentId);
                console.log("current payment", payment.installmentId);
                



                if (nextDuePaymentInstallmentId) {
                  // Try to update the specific installment using the positional operator
                  updatedInstallments.find(inst => String(inst._id) === String(nextDuePaymentInstallmentId)).amount += Math.abs(extraPaymentAmount);



                }


              } else if (extraPaymentAmount > 0) {


                console.log("extra payment is larger than zero");






                updatedInstallments.reverse().forEach(async inst => {




                  if (inst.amount <= extraPayment && !inst.paid && inst.type === paymentType) {
                    console.log("inside else part of installment update");

                    const currentInstallmentId = inst._id;
                    // genarate a payment record for this installment being marked as paid automatically  
                    updatedInstallments.find(i => String(i._id) === String(currentInstallmentId)).paid = true;
                    console.log("extra payment", extraPayment);
                    console.log("installment ", inst);
                    extraPayment -= inst.amount;
                    const paymentRecord = {
                      agreementId: payment.agreementId,
                      installmentId: inst._id,
                      paymentMethod: payment.paymentMethod,
                      lots: payment.lots,
                      installmentValue: inst.amount,
                      paymentAmount: 0,
                      notes: `Auto-generated payment for installment ${inst._id} via extra payment adjustment.`,
                      filePath: null,
                      status: 'approved',
                      date: new Date(),
                      referenceNumber: payment.referenceNumber,
                      paymentType: inst.type,
                      createdBy: payment.createdBy || 'System Auto-Payment'
                    };
                    await Payment.create(paymentRecord);

                  }

                })

                updatedInstallments.reverse();





              }

              // Validate installments before updating
              const validInstallments = updatedInstallments.every(inst =>
                inst.date &&
                typeof inst.amount === 'number' &&
                inst.amount > 0 &&
                inst.type &&
                ['downpayment', 'regular', 'advancedpayment', 'overduepayment'].includes(inst.type)
              );

              if (!validInstallments) {
                console.error('Invalid installment data detected');
                throw new Error('Invalid installment data');
              }


              console.log(updatedInstallments.slice(13),"updatedInstallments");


              

              // Update the agreement
              const updatedAgreement = await Agreement.findByIdAndUpdate(
                payment.agreementId,
                {
                  extraPayment: extraPayment,
                  installments: updatedInstallments
                },
                { new: true}
              );

               console.log(updatedAgreement.installments.slice(13),"updatedInstallments of saved agreement");



              //check if all payments are done
              if (payment.paymentType === 'regular' || payment.paymentType === 'downpayment' || payment.paymentType === 'overduepayment') {
                if (updatedAgreement) {
                  const allInstallments = updatedAgreement.installments || [];
                  const allPaid = allInstallments.every(inst => inst.paid);

                  if (allPaid) {

                    console.log("all paid");
                    
                    console.log(`All installments paid for agreement ${payment.agreementId}`);
                    await Agreement.findByIdAndUpdate(payment.agreementId,
                      { status: 'Completed' }, { new: true, runValidators: true })

                    const lotIds = payment.lots ? payment.lots.split(',').map(id => id.trim()) : [];
                    console.log('Lot IDs to update:', lotIds);





                    // Update lot statuses from "reserved" to "sold" after agreement completion
                    if (lotIds.length > 0) {




                      for (const lotId of lotIds) {
                        try {
                          const updatedLot = await Lot.findByIdAndUpdate(
                            lotId,
                            { status: 'sold' },
                            { new: true }
                          );
                          if (updatedLot) {
                            console.log(`Updated lot ${lotId} status to sold`);
                          } else {
                            console.error(`Lot ${lotId} not found`);
                          }
                        } catch (lotError) {
                          console.error(`Failed to update lot ${lotId}:`, lotError.message);
                        }
                      }
                    }

                  }


                } 
              }

              if (updatedAgreement) {
                console.log(`Updated agreement ${payment.agreementId} `);
              } else {
                console.error('Failed to update agreement - no updated document returned');
              }
            } else {
              console.error(`Agreement ${payment.agreementId} not found`);
            }
          } catch (agreementError) {
            console.error('Failed to update agreement extraPayment:', agreementError.message);
            console.error('Agreement update error details:', agreementError);
            // Don't throw the error to prevent payment update failure
          }
        }
      } catch (serviceError) {
        console.error('Error processing payment approval:', serviceError.message);
        // Continue with payment update even if model operations fail
      }
    } else {

      // handle if payment is being rejected - mark the related agreement installment as unpaid (paid = false)
      try {
        const currentAgreement = await Agreement.findById(payment.agreementId);

        if (currentAgreement) {
          // Try to update the specific installment using the positional operator
          const updateResult = await Agreement.updateOne(
            { _id: payment.agreementId, 'installments._id': payment.installmentId },
            { $set: { 'installments.$.paid': false } }
          );

          // If no document modified, try fallback matching by possible string id field
          if (!updateResult.modifiedCount && !updateResult.nModified) {
            await Agreement.updateOne(
              { _id: payment.agreementId, 'installments.id': payment.installmentId },
              { $set: { 'installments.$.paid': false } }
            );
          }

          // Optionally log and fetch updated agreement for consistency
          const updatedAgreement = await Agreement.findById(payment.agreementId);
          if (updatedAgreement) {
            console.log(`Marked installment ${payment.installmentId} as unpaid on agreement ${payment.agreementId}`);
          }
        } else {
          console.error(`Agreement ${payment.agreementId} not found when rejecting payment ${payment._id}`);
        }
      } catch (err) {
        console.error('Failed to mark installment unpaid on agreement:', err.message);
      }

    }



    // Update the payment
if (updateData.status === 'approved' || updateData.status === 'rejected') {
  // Add who approved or rejected it
  updateData.approvedBy = updateData.approvedBy || 'system';
}

const updatedPayment = await Payment.findByIdAndUpdate(
  id,
  updateData,
  { new: true, runValidators: true }
);

    res.status(200).json({
      message: 'Payment updated successfully',
      data: updatedPayment
    });
  } catch (err) {
    console.error('Payment update error:', err);

    // Handle specific validation errors
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation failed',
        error: err.message,
        details: err.errors
      });
    }

    // Handle cast errors (invalid ObjectId, etc.)
    if (err.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid data format',
        error: err.message
      });
    }

    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


exports.getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.status(200).json({
      data: payment
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getFinancialDashboardReport = async (req, res) => {
  try {
    const { range } = req.query; // 👈 Accepts ?range=mtd|qtd|ytd
    const now = new Date();
    let startDate;

    // --- STEP 1: Determine start date based on range ---
    switch (range) {
      case "mtd": {
        // Month to Date → 1st day of current month
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      }
      case "qtd": {
        // Quarter to Date → first month of the current quarter
        const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
        startDate = new Date(now.getFullYear(), quarterStartMonth, 1);
        break;
      }
      case "ytd":
      default: {
        // Year to Date → January 1st of this year
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      }
    }

    // --- STEP 2: Query database ---
    const payments = await Payment.find({
      status: "approved",
      date: { $gte: startDate, $lte: now },
    });

    const agreements = await Agreement.find();
    const lots = await Lot.find();

    // --- STEP 3: Compute high-level metrics ---

    const totalInflow = payments.reduce((sum, p) => sum + (p.paymentAmount || 0), 0);

    const landOwnerPayments = payments
      .filter(p => p.paymentType === "landowner" || p.paymentType === "contractor")
      .reduce((sum, p) => sum + (p.paymentAmount || 0), 0);

    const developmentExpenses = payments
      .filter(p => p.paymentType === "development" || p.paymentType === "expense")
      .reduce((sum, p) => sum + (p.paymentAmount || 0), 0);

    const totalOutflow = landOwnerPayments + developmentExpenses;
    const netCashFlow = totalInflow - totalOutflow;

    // Agreement-based metrics
    const projectedInflow = agreements
      .filter(a => a.status !== "Completed")
      .reduce((sum, a) => sum + (a.remainingAmount || 0), 0);

    // Landowner metrics
    const totalLandOwnerPayable = 185000000;
    const paidLandOwner = landOwnerPayments;
    const remainingLandOwner = totalLandOwnerPayable - paidLandOwner;

    // Development metrics
    const totalReserved = 95000000;
    const paidDev = developmentExpenses;
    const remainingDev = totalReserved - paidDev;

    // Income breakdown
    const soldLandsIncome = agreements
      .filter(a => a.status === "Completed")
      .reduce((sum, a) => sum + (a.totalAmount || 0), 0);

    const easyPaymentsIncome = payments
      .filter(p => p.paymentType === "regular")
      .reduce((sum, p) => sum + (p.paymentAmount || 0), 0);

    const receivedIncome = soldLandsIncome + easyPaymentsIncome;
    const receivableAmount = projectedInflow;
    const easyPaymentsToReceive = projectedInflow * 0.3;
    const remainingLandsIncome = projectedInflow * 0.7;

    // Discounts (placeholder)
    const discountsReserved = 8500000;
    const discountsUsed = 3200000;
    const discountsRemaining = discountsReserved - discountsUsed;

    // --- STEP 3: Monthly trend analytics ---

    // Helper to format month keys: e.g., "2025-01"
    const formatMonth = (date) => {
      const d = new Date(date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    };

    const monthlyData = {};

    payments.forEach((p) => {
      if (!p.date) return;
      const monthKey = formatMonth(p.date);
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { inflow: 0, outflow: 0 };
      }

      const amt = p.paymentAmount || 0;
      if (["landowner", "contractor", "development", "expense"].includes(p.paymentType)) {
        monthlyData[monthKey].outflow += amt;
      } else {
        monthlyData[monthKey].inflow += amt;
      }
    });

// Build monthly trend array sorted by month
    const monthlyTrend = Object.keys(monthlyData)
      .sort()
      .map((month) => ({
        month,
        inflow: monthlyData[month].inflow,
        outflow: monthlyData[month].outflow,
        netCashFlow: monthlyData[month].inflow - monthlyData[month].outflow,
      }));

    // --- STEP 4: Build structured analytics report ---
    const report = {
      financial: {
        range: range || "ytd",
        dateRange: {
          start: startDate,
          end: now,
        },
        landOwnerPayments: {
          totalAmount: totalLandOwnerPayable,
          paidAmount: paidLandOwner,
          remainingAmount: remainingLandOwner,
        },
        developmentExpenses: {
          totalReserved,
          paidAmount: paidDev,
          remainingAmount: remainingDev,
          breakdown: {
            infrastructure: paidDev * 0.45,
            utilities: paidDev * 0.25,
            landscaping: paidDev * 0.15,
            administration: paidDev * 0.10,
          },
        },
        projectIncome: {
          receivedIncome,
          receivableAmount,
          soldLandsIncome,
          easyPaymentsIncome,
          projectedInstallmentIncome: projectedInflow,
          easyPaymentsToReceive,
          remainingLandsIncome,
        },
        discounts: {
          reserved: discountsReserved,
          used: discountsUsed,
          remaining: discountsRemaining,
        },
        cashFlow: {
          inflow: totalInflow,
          outflow: totalOutflow,
          netCashFlow,
          projectedInflow,
        },
        monthlyTrend,
      },
    };

    // --- STEP 6: Respond ---
    res.status(200).json({
      message: "Financial dashboard analytics generated successfully",
      data: report,
    });
  } catch (err) {
    console.error("Error generating financial dashboard:", err);
    res.status(500).json({
      message: "Failed to generate financial dashboard report",
      error: err.message,
    });
  }
};
