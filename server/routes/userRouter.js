const express = require('express');
const router = express.Router();
const { registerUser }  = require('../controllers/userController');
const { loginUser }  = require('../controllers/userController');
const { refreshUserToken } = require('../controllers/userController');
router.post('/register', registerUser);
router.post('/login',loginUser);
router.post('/refresh-token', refreshUserToken);
module.exports = router;