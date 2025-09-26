const express = require("express");
const router = express.Router();
const {
    getDiscounts,
    editDiscounts,
    deleteDiscount,
    createDiscounts
} = require("../controllers/discountController")

router.route('/')
    .get(getDiscounts)
    .post(createDiscounts);

router.route('/:id')
    .post(editDiscounts)
    .delete(deleteDiscount);


module.exports = router;