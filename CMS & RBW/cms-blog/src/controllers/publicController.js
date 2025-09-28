const sanitizeHtml = require('sanitize-html');
const Post = require('../models/Post');

exports.getHome = async (req, res) => {
  const filter = {};
  if (req.session && req.session.userId) {
    filter.author = req.session.userId;
  } else {
    // No user session: do not show others' posts
    filter.author = null; // returns empty
  }
  const posts = await Post.find(filter).sort({ createdAt: -1 }).lean();
  res.render('index', { posts, error: null, title: 'Home • CMS Blog', pageTitle: 'My Posts' });
};

exports.getBlog = async (req, res) => {
  const { id } = req.params;
  const post = await Post.findById(id).lean();
  if (!post) {
    return res.status(404).render('index', { posts: [], error: 'Blog not found' });
  }
  if (!req.session || String(post.author || '') !== String(req.session.userId || '')) {
    return res.status(403).render('index', { posts: [], error: 'You do not have access to this blog' });
  }
  const safeContent = sanitizeHtml(post.content, { allowedTags: sanitizeHtml.defaults.allowedTags.concat([ 'img', 'h1', 'h2' ]) });
  res.render('blog', { title: `${post.title} • CMS Blog`, pageTitle: post.title, post: { ...post, content: safeContent } });
};


