CMS Blog (Express + EJS + MongoDB)

Setup
- Copy `.env.example` values to `.env` (already present with defaults)
- Install: `npm install`
- Run dev: `npm run dev`

Seed admin
Run this once in Node REPL from project root:
```js
require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./src/models/Admin');
mongoose.connect(process.env.MONGODB_URI).then(async ()=>{
  await Admin.deleteOne({ username: 'admin' });
  await Admin.create({ username: 'admin', password: 'admin123' });
  console.log('Seeded admin/admin123');
  process.exit(0);
});
```

Pages
- `/` Home listing
- `/blog/:id` Blog detail
- `/admin/login` Login
- `/admin/dashboard` CRUD

Notes
- Passwords are plain text (demo-only; do not use in production)


