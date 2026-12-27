import mongoose from "mongoose";
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });

export const Parent = model("Parent", new Schema({
  name: String,
  phone: String,
  email: String, // used later for password reset
  loginId: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false }, // never the plain password
}));
export const Student = model("Student", new Schema({ name: String, className: String, parent: ref("Parent") }));
export const Teacher = model("Teacher", new Schema({ name: String, subject: String }));

// One record per student per school day (this is what you upload every night)
const attendance = new Schema({
  student: ref("Student"),
  date: { type: Date, required: true },
  status: { type: String, enum: ["present", "absent", "leave"], required: true },
});
attendance.index({ student: 1, date: 1 }, { unique: true });
export const Attendance = model("Attendance", attendance);

// date = paid date for "Paid", due date for "Unpaid"
export const Payment = model("Payment", new Schema({
  student: ref("Student"),
  title: String,
  amount: Number,
  method: { type: String, default: "-" },
  status: { type: String, enum: ["Paid", "Unpaid"], default: "Unpaid" },
  date: Date,
}));

export const Timetable = model("Timetable", new Schema({ className: String, day: String, subjects: [String] }));
export const Exam = model("Exam", new Schema({ className: String, subject: String, date: Date, time: String }));

export const Complaint = model("Complaint", new Schema({
  student: ref("Student"),
  by: { type: String, enum: ["teacher", "you"], default: "you" },
  name: String, // teacher name
  text: { type: String, required: true },
  date: { type: Date, default: Date.now },
  status: { type: String, default: "Sent" },
}));

export const Meeting = model("Meeting", new Schema({
  student: ref("Student"),
  teacher: String,
  date: String, // YYYY-MM-DD
  time: String,
  reason: String,
  status: { type: String, default: "Requested" },
}));

export const Leave = model("Leave", new Schema({
  student: ref("Student"),
  from: Date, to: Date, reason: String,
  status: { type: String, default: "Pending" },
}));

export const Recheck = model("Recheck", new Schema({
  student: ref("Student"),
  subject: String, reason: String,
  status: { type: String, default: "Pending" },
}));

// Manager ne jo student ke parent ko bheja
export const Share = model("Share", new Schema({ name: String, className: String, sentOn: Date, recheckOpen: Boolean, classTable: { type: Array, default: undefined }, admit: Schema.Types.Mixed, info: Schema.Types.Mixed, photo: String, progress: Schema.Types.Mixed, attendance: { type: Array, default: undefined }, examTable: { type: Array, default: undefined }, testTable: { type: Array, default: undefined }, monthlyTest: { type: Array, default: undefined }, exam: { type: Array, default: undefined }, online: { type: Array, default: undefined } }));
