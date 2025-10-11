const express = require('express');
const router = express.Router();
const Agreement = require('../models/Agreement');
const {
    getAgreements,
    getAgreementById,
    createAgreement,
    deleteAgreement,
    updateAgreement,
    markInstallmentPaid,
    getAgreementsByBuyer,
    getUpcomingPayments,
    getAgreementStats,
    getAnnualReportDashboardStats,
    getFilterValuesForAnnualReport,
    getMonthlyReportDashboardStats,
    getFilterValuesForMonthlyReport,
    getMonthlyPaymentData,
    getFilterValuesForMonthlyPaymentData,
    getTotalSummaryData,
    getPaymentsOfAgreement
} = require('../controllers/agreementController');
const { protect, authorize } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');

router.route('/')
    .get(
        advancedResults(Agreement),
        getAgreements
    )
    .post(
        protect,
        createAgreement
    );

router.route('/stats')
    .get(
        protect,
        getAgreementStats
    );

router.route('/upcoming-payments')
    .get(
        protect,
        getUpcomingPayments
    );

router.route('/buyer/:buyerId')
    .get(
        protect,
        getAgreementsByBuyer
    );



router.route('/monthly-report')
    .get(
        protect,
      getMonthlyReportDashboardStats
    );

router.route('/annual-report')
    .get(
        protect,
        getAnnualReportDashboardStats
    );


router.route('/get-filters').get(
    protect,
    getFilterValuesForAnnualReport
)

router.route('/monthly-report-filters').get(
    protect,
    getFilterValuesForMonthlyReport
)

router.route('/monthly-payments').get(
    protect,
    getMonthlyPaymentData
)

router.route('/monthly-payments-filters').get(
    protect,
    getFilterValuesForMonthlyPaymentData
)

router.route('/total-summary').get(
    protect,
    getTotalSummaryData
)

router.route('/payments-by-date').post(
    protect,
    getPaymentsOfAgreement
)

router.route('/:id')
    .get(
        protect,
        getAgreementById
    )
    .put(
        protect,
        updateAgreement
    )
    .delete(
        protect,
        deleteAgreement
    );

router.route('/:id/installments/:installmentIndex')
    .patch(
        protect,
        markInstallmentPaid
    );





module.exports = router;