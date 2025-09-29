const Post = require('../models/Post');

exports.ensureUser = (req, res, next) => {
  if (!req.session.userId) return res.redirect('/auth/login');
  next();
};

exports.ensureAdmin = (req, res, next) => {
  if (req.session.role !== 'admin') return res.redirect('/');
  next();
};

exports.getMe = async (req, res) => {
  const posts = await Post.find({ author: req.session.userId }).sort({ createdAt: -1 }).lean();
  res.render('user/me', { title: 'My Posts', pageTitle: 'My Posts', posts });
};

exports.getAdd = (req, res) => {
  res.render('admin/add', { error: null, title: 'New Post', pageTitle: 'New Post', formAction: '/me/add' });
};

exports.postAdd = async (req, res) => {
  const { title, description, content, imageUrl, tags } = req.body;
  const uploaded = req.file ? `/uploads/${req.file.filename}` : null;
  await Post.create({
    title,
    description,
    content,
    imageUrl: uploaded || imageUrl,
    author: req.session.userId,
    tags: (tags || '').split(',').map(t => t.trim()).filter(Boolean),
  });
  res.redirect('/me');
};

exports.getEdit = async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, author: req.session.userId }).lean();
  if (!post) return res.redirect('/me');
  res.render('admin/edit', { post, error: null, title: 'Edit Post', pageTitle: 'Edit Post', formAction: '/me/edit/' + req.params.id + '?_method=PUT' });
};

exports.putEdit = async (req, res) => {
  const { title, description, content, imageUrl, tags } = req.body;
  const uploaded = req.file ? `/uploads/${req.file.filename}` : null;
  await Post.findOneAndUpdate(
    { _id: req.params.id, author: req.session.userId },
    { title, description, content, imageUrl: uploaded || imageUrl, tags: (tags || '').split(',').map(t => t.trim()).filter(Boolean) }
  );
  res.redirect('/me');
};

exports.deletePost = async (req, res) => {
  await Post.findOneAndDelete({ _id: req.params.id, author: req.session.userId });
  res.redirect('/me');
};


