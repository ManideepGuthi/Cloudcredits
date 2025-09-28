const express = require('express');
const path = require('path');
const multer = require('multer');
const controller = require('../controllers/userController');

const router = express.Router();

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

router.get('/me', controller.ensureUser, controller.getMe);
router.get('/me/add', controller.ensureUser, controller.getAdd);
router.post('/me/add', controller.ensureUser, upload.single('imageFile'), controller.postAdd);
router.get('/me/edit/:id', controller.ensureUser, controller.getEdit);
router.put('/me/edit/:id', controller.ensureUser, upload.single('imageFile'), controller.putEdit);
router.delete('/me/delete/:id', controller.ensureUser, controller.deletePost);

module.exports = router;


