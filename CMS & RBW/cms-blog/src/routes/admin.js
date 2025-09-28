const path = require('path');
const express = require('express');
const { body } = require('express-validator');
const multer = require('multer');
const controller = require('../controllers/adminController');

const router = express.Router();

// Multer storage for image uploads
const uploadsDir = path.resolve(__dirname, '..', '..', 'public', 'uploads');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.png';
    cb(null, `post-${unique}${ext}`);
  },
});
const upload = multer({ storage });

router.get('/login', controller.getLogin);
router.post(
  '/login',
  body('username').trim().notEmpty(),
  body('password').trim().notEmpty(),
  controller.postLogin
);
router.post('/logout', controller.logout);

router.get('/dashboard', controller.ensureAuth, controller.getDashboard);
router.get('/add', controller.ensureAuth, controller.getAdd);
router.post(
  '/add',
  controller.ensureAuth,
  upload.single('imageFile'),
  body('title').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('content').trim().notEmpty(),
  controller.postAdd
);
router.get('/edit/:id', controller.ensureAuth, controller.getEdit);
router.put('/edit/:id', controller.ensureAuth, upload.single('imageFile'), controller.putEdit);
router.delete('/delete/:id', controller.ensureAuth, controller.deletePost);

module.exports = router;


