const express = require('express');
const validateAuthToken = require("../middleware/AuthMiddleware");
const {
    login,
    logout,
    currentUser,
    registerUser,
} = require("./../controllers/AuthController");

const router = express.Router();

router.post('/login', login);
router.post('/register', registerUser);

router.get('/current', validateAuthToken, currentUser);
router.post('/logout', validateAuthToken, logout);

module.exports = router;