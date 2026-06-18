const bcrypt = require("bcrypt");
const User = require("../Models/User");

// ─── Create Admin or HR account ───────────────────────────────────────────────
// Restricted to super-admin via authMiddleware + authorizeRoles at the route level
// (see routes/adminRoute.js — currently only authMiddleware is applied there;
// consider adding authorizeRoles("super-admin") on that route for stricter control).
const createAdminOrHR = async (req, res) => {
  try {
    if (req.user.role !== "super-admin") {
      return res.status(403).json({ msg: "Only super-admin can create admin/HR accounts" });
    }

    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ msg: "Name, email, password, and role are required" });
    }

    if (!["admin", "HR"].includes(role)) {
      return res.status(400).json({ msg: "Role must be either 'admin' or 'HR'" });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      isVerified: true, // accounts created directly by super-admin skip email verification
    });

    res.status(201).json({
      msg: `${role} account created successfully`,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("Create Admin/HR Error:", error.message);
    res.status(500).json({ msg: "Error creating account", error: error.message });
  }
};

module.exports = { createAdminOrHR };
