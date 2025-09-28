require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../src/models/Admin');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Admin.deleteOne({ username: 'admin' });
    await Admin.create({ username: 'admin', password: 'admin123' });
    console.log('Seeded admin/admin123');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
})();


