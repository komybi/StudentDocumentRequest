import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from './models';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-docs';

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing users (optional, use with caution)
    // await User.deleteMany({});

    const users = [
      {
        name: 'System Administrator',
        email: 'admin@university.edu',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin'
      },
      {
        name: 'Registrar Office',
        email: 'registrar@university.edu',
        password: await bcrypt.hash('registrar123', 10),
        role: 'registrar'
      },
      {
        name: 'Revenue Office',
        email: 'revenue@university.edu',
        password: await bcrypt.hash('revenue123', 10),
        role: 'revenue'
      }
    ];

    for (const userData of users) {
      const existing = await User.findOne({ email: userData.email });
      if (!existing) {
        await new User(userData).save();
        console.log(`Created ${userData.role}: ${userData.email}`);
      }
    }

    console.log('Seeding completed!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seed();