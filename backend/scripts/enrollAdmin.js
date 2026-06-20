import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

dotenv.config();

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("Thiếu MONGO_URI trong file .env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  console.log("Connected to MongoDB.");

  // Find all admin users
  const admins = await User.find({ role: "admin" });
  console.log("Admins found:", admins.map(a => ({ id: a._id, email: a.email, username: a.username })));

  if (admins.length === 0) {
    console.log("No admin user found! Let's check all users to see if we can identify the admin account.");
    const allUsers = await User.find({});
    console.log("All users in DB:", allUsers.map(u => ({ id: u._id, email: u.email, role: u.role })));
    await mongoose.disconnect();
    return;
  }

  // Get first 5 courses
  const courses = await Course.find({}).limit(5);
  console.log(`Found ${courses.length} courses to enroll in.`);

  if (courses.length === 0) {
    console.log("No courses found in database! Please run npm run seed:courses first.");
    await mongoose.disconnect();
    return;
  }

  for (const admin of admins) {
    console.log(`Enrolling admin ${admin.email} into courses...`);
    for (const course of courses) {
      const existed = await Enrollment.findOne({ user_id: admin._id, course_id: course._id });
      if (existed) {
        console.log(`Admin is already enrolled in course: ${course.title}`);
      } else {
        await Enrollment.create({
          user_id: admin._id,
          course_id: course._id
        });
        console.log(`Enrolled admin in: ${course.title}`);
      }
    }
  }

  await mongoose.disconnect();
  console.log("Done!");
};

run().catch(err => {
  console.error(err);
  process.exit(1);
});
