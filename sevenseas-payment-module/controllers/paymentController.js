const Payment = require('../models/Payment');
const mongoose = require('mongoose');


const Lot = require('../models/Lot');
const Agreement = require('../models/Agreement');


exports.createPayment = async (req, res) => {
  console.log(req.body)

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
      lots
    } = req.body;

    if (!paymentType || !installmentId || !agreementId || !paymentMethod || !paymentAmount || !date) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const paymentData = {
      paymentType: type,
      installmentId,
      agreementId,
      paymentMethod,
      lots,

      installmentValue,
      paymentAmount,
      date,
      notes: notes || null,
      filePath: req.file ? `/uploads/${req.file.filename}` : null,
      status: 'pending'
    };

    console.log(paymentData);


    const payment = await Payment.create(paymentData);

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
          }
        }

        if (payment.paymentType === 'regular') {

          if (currentAgreement && currentAgreement.status === 'Reserved') {
            console.log(`Updating agreement ${payment.agreementId} status to Signed`);
            await Agreement.findByIdAndUpdate(payment.agreementId,
              { status: 'Signed' }, { new: true, runValidators: true })

          }

        }








        // Calculate extra payment for ALL payment types (paymentAmount - installmentValue)
        const extraPaymentAmount = payment.paymentType !== "overduepayment" ? payment.paymentAmount - (payment.installmentValue || 0) : payment.paymentAmount;
        console.log(`Extra payment amount for ${payment.paymentType}:`, extraPaymentAmount);

        // Update agreement's extraPayment property and handle overdue payment installments for ALL payment types
        if (payment.agreementId) {
          try {
            // Get the current agreement


            if (currentAgreement) {
              // Initialize extraPayment if it doesn't exist, then add the new amount
              const currentExtraPayment = currentAgreement.extraPayment || 0;
              const newExtraPayment = currentExtraPayment + extraPaymentAmount;

              // Handle overdue payment installment logic
              let updatedInstallments = [...(currentAgreement.installments || [])];

              // Remove existing overdue payment installment if it exists
              updatedInstallments = updatedInstallments.filter(inst => inst.type !== 'overduepayment');

              // If new extra payment is negative (overdue), create overdue payment installment
              if (newExtraPayment < 0) {
                // Find the last installment date to set as due date for overdue payment
                const lastInstallmentDate = updatedInstallments
                  .filter(inst => inst.type !== 'overduepayment')
                  .reduce((latest, inst) => {
                    return !latest || new Date(inst.date) > new Date(latest) ? inst.date : latest;
                  }, null);

                // Create overdue payment installment
                const overdueInstallment = {
                  date: lastInstallmentDate || new Date(),
                  amount: Math.abs(newExtraPayment), // Make it positive amount
                  type: 'overduepayment',
                  paid: false
                };

                updatedInstallments.push(overdueInstallment);
                console.log(`Created overdue payment installment: ${Math.abs(newExtraPayment)}`);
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

              // Update the agreement
              const updatedAgreement = await Agreement.findByIdAndUpdate(
                payment.agreementId,
                {
                  extraPayment: newExtraPayment,
                  installments: updatedInstallments
                },
                { new: true, runValidators: true }
              );


              //check if all payments are done
              if (payment.paymentType === 'regular' || payment.paymentType === 'downpayment' || payment.paymentType === 'overduepayment') {
                if (updatedAgreement) {
                  const allInstallments = updatedAgreement.installments || [];
                  const allPaid = allInstallments.every(inst => inst.paid);

                  if (allPaid) {
                    console.log(`All installments paid for agreement ${payment.agreementId}`);
                    await Agreement.findByIdAndUpdate(payment.agreementId,
                      { status: 'Completed' }, { new: true, runValidators: true })

                    const lotIds = payment.lots ? payment.lots.split(',').map(id => id.trim()) : [];
                    console.log('Lot IDs to update:', lotIds);





                    // Update lot statuses to "reserved" using direct model access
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
                console.log(`Updated agreement ${payment.agreementId} extraPayment from ${currentExtraPayment} to ${newExtraPayment} (Payment Type: ${payment.paymentType})`);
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
