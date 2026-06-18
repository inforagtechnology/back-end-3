const Admission = require("../Models/admissionModule");

// ─── Create Admission ─────────────────────────────────────────────────────────
const createAdmission = async (req, res) => {
  try {
    const { fullName, mobile, email, course, payment } = req.body;

    if (!fullName || !mobile || !email || !course || !payment?.firstInstallment) {
      return res.status(400).json({ success: false, message: "All required fields must be filled" });
    }

    const existing = await Admission.findOne({ $or: [{ mobile }, { email }] });
    if (existing) {
      return res.status(400).json({ success: false, message: "Mobile or email already used for an admission" });
    }

    const admission = await Admission.create({
      fullName,
      mobile,
      email,
      course,
      payment,
      createdBy: req.user?.name || req.user?.role || "User",
    });

    res.status(201).json({ success: true, message: "Admission created successfully", data: admission });
  } catch (error) {
    console.error("Create Admission Error:", error.message);
    res.status(400).json({ success: false, message: error.message });
  }
};

// ─── Get All Admissions ───────────────────────────────────────────────────────
const getAdmissions = async (req, res) => {
  try {
    const admissions = await Admission.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: admissions });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── Update Admission ─────────────────────────────────────────────────────────
const updateAdmission = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).json({ success: false, message: "Admission not found" });

    Object.assign(admission, { ...req.body, updatedBy: req.user?.name || req.user?.role });
    const updated = await admission.save();

    res.status(200).json({ success: true, message: "Admission updated successfully", data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ─── Delete Admission ─────────────────────────────────────────────────────────
const deleteAdmission = async (req, res) => {
  try {
    const admission = await Admission.findByIdAndDelete(req.params.id);
    if (!admission) return res.status(404).json({ success: false, message: "Admission not found" });
    res.status(200).json({ success: true, message: "Admission deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── Search by Mobile ─────────────────────────────────────────────────────────
const getAdmissionByMobile = async (req, res) => {
  try {
    const admission = await Admission.findOne({ mobile: req.params.mobile });
    if (!admission) return res.status(404).json({ success: false, message: "No admission found" });
    res.status(200).json({ success: true, data: admission });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  createAdmission,
  getAdmissions,
  updateAdmission,
  deleteAdmission,
  getAdmissionByMobile,
};
