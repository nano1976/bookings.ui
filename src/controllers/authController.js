const authService = require("../services/authService");

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const loginData = await authService.loginUser({ email, password });

    res.json(loginData);
  } catch (error) {
    next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const { userId } = req.params;

    await authService.changePassword({
      userId,
      currentPassword,
      newPassword,
      confirmPassword,
    });

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;

    await authService.forgotPassword({ email });

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { newPassword, confirmPassword } = req.body;
    const { token } = req.params;

    await authService.resetPassword({ token, newPassword, confirmPassword });

    res.json({});
  } catch (error) {
    next(error);
  }
}

module.exports = {
  login,
  changePassword,
  forgotPassword,
  resetPassword,
};
