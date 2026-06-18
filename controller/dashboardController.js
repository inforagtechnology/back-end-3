const Enquiry = require("../Models/enquiryModule");
const Registration = require("../Models/registrationModule");
const Admission = require("../Models/admissionModule");

// Maps the :module route param to its Mongoose model, used by updateData/deleteData
const moduleMap = {
  enquiry: Enquiry,
  registration: Registration,
  admission: Admission,
};

// ─── Get current user's own created records ──────────────────────────────────
const getUserData = async (req, res) => {
  try {
    const name = req.user.name;

    const [enquiries, registrations, admissions] = await Promise.all([
      Enquiry.find({ createdBy: name }).sort({ createdAt: -1 }),
      Registration.find({ createdBy: name }).sort({ createdAt: -1 }),
      Admission.find({ createdBy: name }).sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      data: { enquiries, registrations, admissions },
    });
  } catch (error) {
    console.error("getUserData error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── Get HR-level data (e.g. all enquiries + registrations, no admin-only data) ──
const getHRData = async (req, res) => {
  try {
    const [enquiries, registrations] = await Promise.all([
      Enquiry.find().sort({ createdAt: -1 }),
      Registration.find().sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      data: { enquiries, registrations },
    });
  } catch (error) {
    console.error("getHRData error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── Get all data across modules (admin / super-admin only) ──────────────────
const getAllData = async (req, res) => {
  try {
    const [enquiries, registrations, admissions] = await Promise.all([
      Enquiry.find().sort({ createdAt: -1 }),
      Registration.find().sort({ createdAt: -1 }),
      Admission.find().sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      data: { enquiries, registrations, admissions },
    });
  } catch (error) {
    console.error("getAllData error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── Check for new/unhandled records (simple notification count) ─────────────
const checkNotification = async (req, res) => {
  try {
    const [pendingEnquiries, pendingRegistrations] = await Promise.all([
      Enquiry.countDocuments({ registrationFees: "No" }),
      Registration.countDocuments({ paymentMethod: "cash", transactionId: { $exists: false } }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        pendingEnquiries,
        pendingRegistrations,
        total: pendingEnquiries + pendingRegistrations,
      },
    });
  } catch (error) {
    console.error("checkNotification error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── Generic update across modules via :module param ─────────────────────────
const updateData = async (req, res) => {
  try {
    const { module, id } = req.params;
    const Model = moduleMap[module];

    if (!Model) {
      return res.status(400).json({ success: false, message: `Unknown module: ${module}` });
    }

    const record = await Model.findById(id);
    if (!record) return res.status(404).json({ success: false, message: "Record not found" });

    Object.assign(record, { ...req.body, updatedBy: req.user?.name || req.user?.role });
    const updated = await record.save();

    res.status(200).json({ success: true, message: "Record updated successfully", data: updated });
  } catch (error) {
    console.error("updateData error:", error.message);
    res.status(400).json({ success: false, message: error.message });
  }
};

// ─── Generic delete across modules via :module param ──────────────────────────
const deleteData = async (req, res) => {
  try {
    const { module, id } = req.params;
    const Model = moduleMap[module];

    if (!Model) {
      return res.status(400).json({ success: false, message: `Unknown module: ${module}` });
    }

    const deleted = await Model.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Record not found" });

    res.status(200).json({ success: true, message: "Record deleted successfully" });
  } catch (error) {
    console.error("deleteData error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getUserData,
  getHRData,
  getAllData,
  checkNotification,
  updateData,
  deleteData,
};
