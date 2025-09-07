const express = require('express');
const router = express.Router();
const profileController = require('../Controllers/profileController');
const auth = require('../middleware/auth');
const upload = require('../config/multer');

// Middleware d'authentification
router.use(auth);

// Routes pour le profil
router.get('/', profileController.getProfile);
router.put('/', profileController.updateProfile);
router.put('/password', profileController.changePassword);
router.post('/upload', upload.single('profileImage'), profileController.uploadProfileImage);

module.exports = router;
