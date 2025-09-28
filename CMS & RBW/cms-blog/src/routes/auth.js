const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/me');
  res.render('auth/login', { title: 'Login', pageTitle: 'Login', error: null });
});

router.post(
  '/login',
  body('username').trim().notEmpty(),
  body('password').trim().notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).render('auth/login', { error: 'Invalid input' });
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user || user.password !== password) return res.status(401).render('auth/login', { error: 'Invalid credentials' });
    req.session.userId = user._id;
    req.session.role = user.role;
    res.redirect('/me');
  }
);

router.get('/register', (req, res) => {
  res.render('auth/register', { title: 'Register', pageTitle: 'Create account', error: null });
});

router.post(
  '/register',
  body('username').trim().notEmpty(),
  body('password').trim().isLength({ min: 4 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).render('auth/register', { error: 'Please check the form' });
    const { username, password } = req.body;
    const exists = await User.findOne({ username });
    if (exists) return res.status(400).render('auth/register', { error: 'Username already taken' });
    const user = await User.create({ username, password, role: 'user' });
    req.session.userId = user._id;
    req.session.role = user.role;
    res.redirect('/me');
  }
);

router.post('/logout', (req, res) => {
  req.session.regenerate(() => res.redirect('/'));
});

module.exports = router;


