const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect Database
connectDB();

// Define Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// Simple testing route
app.get('/', (req, res) => {
  res.send('StudyPlan AI API is running...');
});

// Seed Demo User and Data
const seedDemoData = async () => {
  try {
    const User = require('./models/User');
    const Task = require('./models/Task');
    const Attendance = require('./models/Attendance');

    const demoEmail = 'you@college.edu';
    
    // Check if demo user exists
    let demoUser = await User.findOne({ email: demoEmail });
    
    if (!demoUser) {
      console.log('Seeding Demo User and data...');
      
      // Create user
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      
      demoUser = new User({
        name: 'Demo Student',
        email: demoEmail,
        password: hashedPassword,
        avatar: 'avatar1',
        studyGoal: 3,
        targetAttendance: 75
      });
      
      await demoUser.save();
      console.log('Demo User created.');

      // Clear existing records just in case
      await Task.deleteMany({ userId: demoUser.id });
      await Attendance.deleteMany({ userId: demoUser.id });

      // Create attendance records (matching mockup)
      const attendanceData = [
        { subject: 'Data Structures', attended: 28, total: 36 },
        { subject: 'Java Programming', attended: 30, total: 34 },
        { subject: 'DBMS', attended: 22, total: 36 },
        { subject: 'Web Technology', attended: 32, total: 35 }
      ];

      for (const item of attendanceData) {
        const record = new Attendance({
          ...item,
          userId: demoUser.id
        });
        await record.save();
      }
      console.log('Demo Attendance seeded.');

      // Create tasks (matching mockup)
      const today = new Date();
      const taskData = [
        {
          title: 'Revise Linked Lists',
          subject: 'Data Structures',
          deadline: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1), // tomorrow
          completed: false
        },
        {
          title: 'SQL Joins practice',
          subject: 'DBMS',
          deadline: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2), // 2 days out
          completed: false
        },
        {
          title: 'Build portfolio page',
          subject: 'Web Technology',
          deadline: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4), // 4 days out
          completed: false
        },
        {
          title: 'Java OOP Assignment',
          subject: 'Java Programming',
          deadline: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1), // yesterday
          completed: true
        }
      ];

      for (const item of taskData) {
        const task = new Task({
          ...item,
          userId: demoUser.id
        });
        await task.save();
      }
      console.log('Demo Tasks seeded.');
    }
  } catch (err) {
    console.error('Error seeding demo data:', err.message);
  }
};

// Run seed check after DB connection gives time to connect
setTimeout(seedDemoData, 3000);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
