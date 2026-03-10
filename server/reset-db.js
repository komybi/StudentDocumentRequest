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

async function resetDatabase() {
  try {
    // Drop collections individually
    const collections = await mongoose.connection.db.listCollections().toArray();
    for (const collection of collections) {
      await mongoose.connection.db.collection(collection.name).drop();
      console.log(`🗑️ Dropped collection: ${collection.name}`);
    }
    console.log('🗑️ All collections dropped');

    // Simple User Schema without conflicts
    const userSchema = new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      password: { type: String, required: true },
      role: { type: String, enum: ['student', 'registrar', 'revenue', 'admin'], required: true },
      studentId: String,
      department: String,
      createdAt: { type: Date, default: Date.now }
    });

    const User = mongoose.model('User', userSchema);

    // Hash password
    const hashedPassword = await bcrypt.hash('password', 10);
    console.log('🔐 Password hashed successfully');

    // Create users one by one to avoid conflicts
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

    for (const user of users) {
      try {
        await User.create(user);
        console.log(`✅ Created user: ${user.email}`);
      } catch (error) {
        console.error(`❌ Failed to create ${user.email}:`, error.message);
      }
    }

    // Verify users were created
    const userCount = await User.countDocuments();
    console.log(`📊 Total users in database: ${userCount}`);

    // Test login for each user
    const testUsers = ['registrar@example.com', 'revenue@example.com', 'student@example.com', 'admin@example.com'];
    for (const email of testUsers) {
      const user = await User.findOne({ email });
      if (user) {
        const isMatch = await bcrypt.compare('password', user.password);
        console.log(`🔑 ${email} login test: ${isMatch ? '✅ PASS' : '❌ FAIL'}`);
      } else {
        console.log(`🔑 ${email} login test: ❌ USER NOT FOUND`);
      }
    }

    console.log('\n🎉 Database reset complete!');
    console.log('Login credentials:');
    console.log('  registrar@example.com / password');
    console.log('  revenue@example.com / password');
    console.log('  student@example.com / password');
    console.log('  admin@example.com / password');

  } catch (error) {
    console.error('❌ Error resetting database:', error);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
}

resetDatabase();
