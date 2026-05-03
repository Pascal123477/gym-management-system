const express = require('express');
const router = express.Router(); 
const User = require('../../models/User');
const Member = require('../../models/Member'); 
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// 1. Register a Staff Member
router.post('/register-staff', async (req, res) => {
  try {
    const { name, email, phone, username, password, role } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = new User({ name, email, phone, username, password: hashedPassword, role });
    await user.save();
    res.status(201).json({ message: "Staff registered successfully" });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Email or Phone already in use" });
    }
    res.status(500).json({ error: err.message });
  }
});

// 2. Admin Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, username, password } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = new User({ name, email, phone, username, password: hashedPassword, role: 'admin' });
    await user.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Email or Phone already in use" });
    }
    res.status(500).json({ error: err.message });
  }
});

// ✅ 3. Register Member
router.post('/register-member', async (req, res) => {
  try {
    const { firstName, lastName, phone, price, registrationFee, amountPaid, planType } = req.body;
    const money = Number(registrationFee || price || amountPaid || 0);

    const member = new Member({
      firstName,
      lastName,
      phone,
      registrationFee: money, 
      amountPaid: money,
      subPrice: 0, 
      status: 'Active',
      planType: planType || "Monthly",
      endDate: new Date() 
    });

    await member.save();
    console.log(`--- DATABASE SAVE CHECK ---`);
    console.log(`✅ Member: ${firstName} | Reg Saved: ${money} | Sub: 0`);

    res.status(201).json({ 
      success: true, 
      message: "Member registered successfully",
      member: member 
    });
  } catch (err) {
    console.error("Member Registration Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ✅ 4. Add Subscription (FIXED: Returns Receipt and Expiry Date)
router.post('/register-subscription', async (req, res) => {
  try {
    const { memberId, planType, amountPaid, price } = req.body;
    const member = await Member.findById(memberId);
    if (!member) return res.status(404).json({ message: "Member not found" });

    const money = Number(amountPaid || price || 0);

    let daysToAdd = 30;
    if (planType === 'Quarterly') daysToAdd = 90;
    if (planType === 'Annual') daysToAdd = 365;

    const newEndDate = new Date(Date.now() + daysToAdd * 24 * 60 * 60 * 1000);

    member.endDate = newEndDate;
    member.status = 'Active';
    member.planType = planType;
    member.subPrice = money; 
    
    await member.save();

    const receiptData = {
      receiptNo: "SUB-" + Math.floor(100000 + Math.random() * 900000),
      clientName: `${member.firstName} ${member.lastName}`,
      phone: member.phone,
      amount: money,
      plan: planType,
      date: new Date().toLocaleDateString(),
      expiryDate: newEndDate.toLocaleDateString(), 
      status: "PAID"
    };

    console.log(`✅ Subscription Updated: ${member.firstName} | Paid: ${money} | Expiry: ${receiptData.expiryDate}`);

    res.status(200).json({ 
      success: true, 
      message: "Subscription activated",
      receipt: receiptData 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secretkey123', { expiresIn: '1d' });
    res.json({ token, user: { name: user.name, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 6. Forgot Password (UPDATED with full reset link)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body; 
    const user = await User.findOne({ $or: [{ email: email }, { phone: email }] });
    if (!user) return res.status(404).json({ message: "User not found" });

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 7200000; // 2 hours
    await user.save();

    // ✅ NEW: Construct the full clickable reset link for your Ionic App
    // Note: If your Ionic app runs on a different port than 8100, change it here
    const frontendUrl = "http://localhost:8100";
    const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;

    console.log("------------------------------------------");
    console.log("📩 RESET LINK FOR FRONTEND:");
    console.log(resetLink); 
    console.log("------------------------------------------");

    res.json({ message: "Reset link generated and sent to console" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const user = await User.findOne({ resetPasswordToken: token.trim() });
    if (!user || user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ message: "Password updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 8. Logout
router.post('/logout', (req, res) => {
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

module.exports = router;