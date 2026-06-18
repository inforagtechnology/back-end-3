const express = require("express");
const router = express.Router();
const { createAdminOrHR } = require("../controller/adminController");
const { authMiddleware, authorizeRoles } = require("../middlewares/authMiddleware");

// Only super-admin can create admin/HR accounts
router.post("/create", authMiddleware, authorizeRoles("super-admin"), createAdminOrHR);

module.exports = router;
