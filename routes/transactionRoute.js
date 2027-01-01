
const router = require("express").Router();

const controller = require("../controllers/transactionController");

// Create transaction
router.post("/create", controller.create);

// Get transactions
router.get("/get", controller.get);

// Get analytics
router.get("/analytics", controller.analytics);

// Delete transaction
router.delete("/delete/:id", controller.delete);

// Update transaction
router.put("/update/:id", controller.update);

module.exports = router;
