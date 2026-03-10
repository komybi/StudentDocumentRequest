require('dotenv').config();
const mongoose = require('mongoose');

// Test database connection and authentication
async function testSystem() {
  console.log('🔍 Testing System Configuration...');
  console.log(`📍 MongoDB URI: ${process.env.MONGODB_URI}`);
  console.log(`🔐 JWT Secret: ${process.env.JWT_SECRET ? '✅ Set' : '❌ Missing'}`);
  console.log(`📧 Email Config: ${process.env.EMAIL_USER ? '✅ Set' : '❌ Missing'}`);
  
  try {
    // Test database connection
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Database connection successful');
    
    // Test user collection
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log(`📊 Collections found: ${collections.map(c => c.name).join(', ')}`);
    
    // Test users
    const User = mongoose.model('User', new mongoose.Schema({
      name: String,
      email: { type: String, unique: true },
      password: String,
      role: String,
      studentId: String,
      department: String,
      isActive: Boolean,
      createdAt: Date
    }, { collection: 'app_users' }));
    
    const userCount = await User.countDocuments();
    console.log(`👥 Total users in database: ${userCount}`);
    
    // Show all users
    const users = await User.find({});
    console.log('📋 Available users:');
    users.forEach(user => {
      console.log(`   - ${user.email} (${user.role}) - ${user.name}`);
    });
    
    console.log('✅ System test completed successfully');
    
  } catch (error) {
    console.error('❌ System test failed:', error.message);
  } finally {
    mongoose.connection.close();
  }
}

testSystem();
