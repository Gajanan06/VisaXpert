const adminDashboard = (req, res) => {
  res.json({
    success: true,
    message: "Welcome to VisaXpert Admin Dashboard",
  });
};

module.exports = {
  adminDashboard,
};