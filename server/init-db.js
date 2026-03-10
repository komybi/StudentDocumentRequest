require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student-docs', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

// User Schema
const userSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'registrar', 'revenue', 'admin'], required: true },
  studentId: String,
  department: String,
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const User = mongoose.model('User', userSchema);

async function initializeUsers() {
  try {
    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️ Cleared existing users');

    // Hash password
    const hashedPassword = await bcrypt.hash('password', 10);
    console.log('🔐 Password hashed successfully');

    // Create users
    const users = [
      {
        name: 'John Student',
        email: 'student@example.com',
        password: hashedPassword,
        role: 'student',
        studentId: 'STD001',
        department: 'Computer Science'
      },
      {
        name: 'Jane Registrar',
        email: 'registrar@example.com',
        password: hashedPassword,
        role: 'registrar'
      },
      {
        name: 'Mike Revenue',
        email: 'revenue@example.com',
        password: hashedPassword,
        role: 'revenue'
      },
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'admin'
      }
    ];

    await User.insertMany(users);
    console.log('✅ Created 4 users successfully');

    // Verify users were created
    const userCount = await User.countDocuments();
    console.log(`📊 Total users in database: ${userCount}`);

    // Test login for registrar
    const registrar = await User.findOne({ email: 'registrar@example.com' });
    if (registrar) {
      const isMatch = await bcrypt.compare('password', registrar.password);
      console.log(`🔑 Registrar login test: ${isMatch ? '✅ PASS' : '❌ FAIL'}`);
    }

    console.log('\n🎉 Database initialization complete!');
    console.log('Login credentials:');
    console.log('  registrar@example.com / password');
    console.log('  revenue@example.com / password');
    console.log('  student@example.com / password');
    console.log('  admin@example.com / password');

  } catch (error) {
    console.error('❌ Error initializing users:', error);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
}

initializeUsers();
