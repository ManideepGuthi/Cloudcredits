// Deprecated admin controller kept empty to avoid import errors if referenced
// Consider deleting files that import this module.
const { validationResult } = require('express-validator');
const Post = require('../models/Post');

// Admin features removed

exports.postLogin = (_req, res) => res.redirect('/');

exports.logout = (_req, res) => res.redirect('/');

exports.getDashboard = (_req, res) => res.redirect('/');

exports.getAdd = (_req, res) => res.redirect('/me/add');

exports.postAdd = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('admin/add', { error: 'Please fill all required fields' });
  }
  const { title, description, content, imageUrl, tags } = req.body;
  const uploaded = req.file ? `/uploads/${req.file.filename}` : null;
  await Post.create({
    title,
    description,
    content,
    imageUrl: uploaded || imageUrl,
    author: req.session.userId || req.session.adminId || null,
    tags: (tags || '').split(',').map(t => t.trim()).filter(Boolean),
  });
  res.redirect('/admin/dashboard');
};

exports.getEdit = async (req, res) => {
  const post = await Post.findById(req.params.id).lean();
  if (!post) return res.redirect('/admin/dashboard');
  const isAdmin = Boolean(req.session.adminId || req.session.role === 'admin');
  const isOwner = req.session.userId && post.author && String(post.author) === String(req.session.userId);
  if (!isAdmin && !isOwner) return res.redirect('/me');
  res.render('admin/edit', { post, error: null, title: 'Edit Post • CMS Blog', pageTitle: 'Edit Post' });
};

exports.putEdit = async (req, res) => {
  const { title, description, content, imageUrl, tags } = req.body;
  const uploaded = req.file ? `/uploads/${req.file.filename}` : null;
  const post = await Post.findById(req.params.id);
  if (!post) return res.redirect('/me');
  const isAdmin = Boolean(req.session.adminId || req.session.role === 'admin');
  const isOwner = req.session.userId && post.author && String(post.author) === String(req.session.userId);
  if (!isAdmin && !isOwner) return res.redirect('/me');
  await Post.findByIdAndUpdate(req.params.id, {
    title,
    description,
    content,
    imageUrl: uploaded || imageUrl,
    tags: (tags || '').split(',').map(t => t.trim()).filter(Boolean),
  });
  res.redirect(isAdmin ? '/admin/dashboard' : '/me');
};

exports.deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.redirect('/me');
  const isAdmin = Boolean(req.session.adminId || req.session.role === 'admin');
  const isOwner = req.session.userId && post.author && String(post.author) === String(req.session.userId);
  if (!isAdmin && !isOwner) return res.redirect('/me');
  await Post.findByIdAndDelete(req.params.id);
  res.redirect(isAdmin ? '/admin/dashboard' : '/me');
};

exports.ensureAuth = (req, res, next) => {
  if (!req.session.adminId) return res.redirect('/admin/login');
  next();
};

exports.ensureAdminRole = (req, res, next) => {
  if (req.session.role !== 'admin' && !req.session.adminId) return res.redirect('/');
  next();
};

exports.ensureLoggedIn = (req, res, next) => {
  if (!req.session.userId && !req.session.adminId) return res.redirect('/auth/login');
  next();
};


