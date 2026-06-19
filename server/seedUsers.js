import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nextstay';

const seedUsers = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Default admin account only
        // Receptionist and Housekeeping accounts will be created by admin through the admin panel
        const defaultUsers = [
            {
                name: 'Admin User',
                email: 'admin@nextstay.com',
                password: 'admin123', // Plain text for easy database access
                role: 'admin',
                phone: '+1234567890'
            }
        ];

        // Check and create users
        for (const userData of defaultUsers) {
            const existingUser = await User.findOne({ email: userData.email });

            if (existingUser) {
                console.log(`⚠️  User already exists: ${userData.email}. Updating password to ensure hashing...`);
                existingUser.password = userData.password;
                await existingUser.save();
            } else {
                const user = new User(userData);
                await user.save();
                console.log(`✅ Created user: ${userData.email} (${userData.role})`);
            }
        }

        console.log('\n🎉 Database seeding completed!');
        console.log('\n📋 Admin Login Credentials:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('  Email: admin@nextstay.com');
        console.log('  Password: admin123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('\n💡 Note: Create receptionist and housekeeping accounts');
        console.log('   through the Admin Panel after logging in.\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedUsers();
