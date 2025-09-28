require('dotenv').config();

const config = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/cms_blog',
  sessionSecret: process.env.SESSION_SECRET || 'supersecret',
  nodeEnv: process.env.NODE_ENV || 'development',
};

module.exports = config;


