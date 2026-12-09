const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Result = require('../models/Result');
const Fee = require('../models/Fee');
const Notice = require('../models/Notice');
const { summarizeMarks } = require('./grades');

const AVATAR_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

async function seedIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  console.log('[Seed] Populating initial academic portal data...');

  const courses = await Course.insertMany([
    {
      code: 'BSC-CS',
      name: 'B.Sc. Computer Science',
      department: 'Computer Science',
      durationYears: 4,
      annualFee: 4800,
      description: 'Core software engineering, algorithms, databases, and distributed systems.',
      subjects: [
        { code: 'CS101', name: 'Programming Fundamentals', credits: 4, semester: 1 },
        { code: 'CS201', name: 'Data Structures & Algorithms', credits: 4, semester: 3 },
        { code: 'CS301', name: 'Database Management Systems', credits: 4, semester: 5 },
        { code: 'CS401', name: 'Cloud & Web Engineering', credits: 3, semester: 7 },
      ],
    },
    {
      code: 'BTECH-AI',
      name: 'B.Tech Artificial Intelligence',
      department: 'AI & Data Science',
      durationYears: 4,
      annualFee: 5400,
      description: 'Machine learning, neural networks, computer vision, and statistical modeling.',
      subjects: [
        { code: 'AI101', name: 'Linear Algebra & Python', credits: 4, semester: 1 },
        { code: 'AI202', name: 'Machine Learning', credits: 4, semester: 3 },
        { code: 'AI303', name: 'Deep Learning Systems', credits: 4, semester: 5 },
      ],
    },
    {
      code: 'BBA',
      name: 'Bachelor of Business Admin',
      department: 'Management Studies',
      durationYears: 3,
      annualFee: 3900,
      description: 'Organizational strategy, corporate finance, marketing, and operations.',
      subjects: [
        { code: 'BM101', name: 'Principles of Management', credits: 3, semester: 1 },
        { code: 'BM201', name: 'Financial Accounting', credits: 4, semester: 3 },
        { code: 'BM301', name: 'Digital Marketing Strategy', credits: 3, semester: 5 },
      ],
    },
    {
      code: 'BSC-IT',
      name: 'B.Sc. Information Technology',
      department: 'Information Technology',
      durationYears: 3,
      annualFee: 4200,
      description: 'Network security, full-stack web apps, DevOps, and enterprise IT.',
      subjects: [
        { code: 'IT101', name: 'Computer Networks', credits: 4, semester: 1 },
        { code: 'IT201', name: 'Full-Stack Web Development', credits: 4, semester: 3 },
        { code: 'IT301', name: 'Cybersecurity Essentials', credits: 3, semester: 5 },
      ],
    },
  ]);

  const [csCourse, aiCourse, bbaCourse, itCourse] = courses;

  const studentSeeds = [
    {
      studentId: 'STU-2026-001',
      firstName: 'Aarav',
      lastName: 'Sharma',
      email: 'aarav.sharma@campus.edu',
      phone: '+1 555-0101',
      dob: '2005-04-12',
      gender: 'Male',
      bloodGroup: 'O+',
      address: '42 Oakridge Ave, North Campus',
      guardian: { name: 'Rajesh Sharma', relation: 'Father', phone: '+1 555-9101' },
      course: csCourse._id,
      year: 2,
      semester: 4,
      status: 'active',
      admissionDate: '2024-08-15',
      mentorName: 'Dr. Elena Vance',
    },
    {
      studentId: 'STU-2026-002',
      firstName: 'Priya',
      lastName: 'Nair',
      email: 'priya.nair@campus.edu',
      phone: '+1 555-0102',
      dob: '2004-09-23',
      gender: 'Female',
      bloodGroup: 'A+',
      address: '19 Maple Court, West Wing',
      guardian: { name: 'Meera Nair', relation: 'Mother', phone: '+1 555-9102' },
      course: aiCourse._id,
      year: 3,
      semester: 5,
      status: 'active',
      admissionDate: '2023-08-18',
      mentorName: 'Prof. Marcus Chen',
    },
    {
      studentId: 'STU-2026-003',
      firstName: 'Liam',
      lastName: 'OConnor',
      email: 'liam.oconnor@campus.edu',
      phone: '+1 555-0103',
      dob: '2005-11-05',
      gender: 'Male',
      bloodGroup: 'B+',
      address: '88 Cedar Street, Apt 4B',
      guardian: { name: 'Claire OConnor', relation: 'Mother', phone: '+1 555-9103' },
      course: csCourse._id,
      year: 2,
      semester: 3,
      status: 'active',
      admissionDate: '2024-08-15',
      mentorName: 'Dr. Elena Vance',
    },
    {
      studentId: 'STU-2026-004',
      firstName: 'Sofia',
      lastName: 'Martinez',
      email: 'sofia.martinez@campus.edu',
      phone: '+1 555-0104',
      dob: '2006-02-19',
      gender: 'Female',
      bloodGroup: 'AB+',
      address: '105 Pine Blvd, South Hall',
      guardian: { name: 'Carlos Martinez', relation: 'Father', phone: '+1 555-9104' },
      course: bbaCourse._id,
      year: 1,
      semester: 2,
      status: 'active',
      admissionDate: '2025-08-20',
      mentorName: 'Prof. Hannah Brooks',
    },
    {
      studentId: 'STU-2026-005',
      firstName: 'Noah',
      lastName: 'Patel',
      email: 'noah.patel@campus.edu',
      phone: '+1 555-0105',
      dob: '2003-07-14',
      gender: 'Male',
      bloodGroup: 'O-',
      address: '14 Elm Drive, East Village',
      guardian: { name: 'Vikram Patel', relation: 'Father', phone: '+1 555-9105' },
      course: itCourse._id,
      year: 3,
      semester: 6,
      status: 'active',
      admissionDate: '2023-08-18',
      mentorName: 'Dr. Samuel Ross',
    },
    {
      studentId: 'STU-2026-006',
      firstName: 'Zara',
      lastName: 'Khan',
      email: 'zara.khan@campus.edu',
      phone: '+1 555-0106',
      dob: '2004-01-30',
      gender: 'Female',
      bloodGroup: 'A-',
      address: '62 Birchwood Terrace',
      guardian: { name: 'Imran Khan', relation: 'Father', phone: '+1 555-9106' },
      course: aiCourse._id,
      year: 3,
      semester: 5,
      status: 'on_leave',
      admissionDate: '2023-08-18',
      mentorName: 'Prof. Marcus Chen',
    },
    {
      studentId: 'STU-2026-007',
      firstName: 'Ethan',
      lastName: 'Kim',
      email: 'ethan.kim@campus.edu',
      phone: '+1 555-0107',
      dob: '2002-12-09',
      gender: 'Male',
      bloodGroup: 'B-',
      address: '301 Lakeview Heights',
      guardian: { name: 'Min-Jae Kim', relation: 'Father', phone: '+1 555-9107' },
      course: csCourse._id,
      year: 4,
      semester: 8,
      status: 'graduated',
      admissionDate: '2022-08-16',
      mentorName: 'Dr. Elena Vance',
    },
    {
      studentId: 'STU-2026-008',
      firstName: 'Ananya',
      lastName: 'Verma',
      email: 'ananya.verma@campus.edu',
      phone: '+1 555-0108',
      dob: '2005-06-27',
      gender: 'Female',
      bloodGroup: 'O+',
      address: '77 Horizon Residency',
      guardian: { name: 'Suresh Verma', relation: 'Father', phone: '+1 555-9108' },
      course: itCourse._id,
      year: 2,
      semester: 3,
      status: 'active',
      admissionDate: '2024-08-15',
      mentorName: 'Dr. Samuel Ross',
    },
  ].map((s, idx) => ({ ...s, avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length] }));

  const students = await Student.insertMany(studentSeeds);

  const passwordHash = await bcrypt.hash('Demo@123', 10);

  const adminUser = await User.create({
    name: 'Dr. Evelyn Mercer',
    email: 'admin@campus.edu',
    passwordHash,
    role: 'admin',
    department: 'Academic Administration',
  });

  const facultyUser = await User.create({
    name: 'Prof. Marcus Chen',
    email: 'faculty@campus.edu',
    passwordHash,
    role: 'faculty',
    department: 'Computer Science & AI',
  });

  await User.create({
    name: `${students[0].firstName} ${students[0].lastName}`,
    email: 'student@campus.edu',
    passwordHash,
    role: 'student',
    studentRef: students[0]._id,
    department: 'Computer Science',
  });

  // Seed Attendance (last 6 class days)
  const dates = ['2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-30', '2026-12-01'];
  const attendanceDocs = [];
  for (const stu of students) {
    const courseObj = courses.find((c) => c._id.equals(stu.course));
    const subjectCode = courseObj.subjects[0].code;
    dates.forEach((date, dIdx) => {
      let status = 'present';
      if (stu.studentId === 'STU-2026-006' && dIdx >= 2) status = 'absent';
      else if (stu.studentId === 'STU-2026-003' && (dIdx === 1 || dIdx === 4)) status = 'absent';
      else if (dIdx === 3 && stu.year === 1) status = 'late';

      attendanceDocs.push({
        student: stu._id,
        course: stu.course,
        subjectCode,
        date,
        status,
        markedBy: facultyUser._id,
      });
    });
  }
  await Attendance.insertMany(attendanceDocs);

  // Seed Results
  const resultSeeds = [
    {
      student: students[0]._id,
      course: csCourse._id,
      semester: 3,
      examType: 'Final',
      examDate: '2026-11-15',
      rawMarks: [
        { subjectCode: 'CS101', subjectName: 'Programming Fundamentals', score: 92, maxScore: 100 },
        { subjectCode: 'CS201', subjectName: 'Data Structures & Algorithms', score: 87, maxScore: 100 },
        { subjectCode: 'CS301', subjectName: 'Database Management Systems', score: 90, maxScore: 100 },
      ],
      remarks: 'Consistent honors performance.',
    },
    {
      student: students[1]._id,
      course: aiCourse._id,
      semester: 5,
      examType: 'Final',
      examDate: '2026-11-15',
      rawMarks: [
        { subjectCode: 'AI101', subjectName: 'Linear Algebra & Python', score: 95, maxScore: 100 },
        { subjectCode: 'AI202', subjectName: 'Machine Learning', score: 91, maxScore: 100 },
        { subjectCode: 'AI303', subjectName: 'Deep Learning Systems', score: 88, maxScore: 100 },
      ],
      remarks: 'Top 5% of cohort.',
    },
    {
      student: students[2]._id,
      course: csCourse._id,
      semester: 3,
      examType: 'Midterm',
      examDate: '2026-10-20',
      rawMarks: [
        { subjectCode: 'CS101', subjectName: 'Programming Fundamentals', score: 74, maxScore: 100 },
        { subjectCode: 'CS201', subjectName: 'Data Structures & Algorithms', score: 68, maxScore: 100 },
      ],
      remarks: 'Good progress; attend extra lab hours.',
    },
    {
      student: students[4]._id,
      course: itCourse._id,
      semester: 5,
      examType: 'Final',
      examDate: '2026-11-15',
      rawMarks: [
        { subjectCode: 'IT101', subjectName: 'Computer Networks', score: 83, maxScore: 100 },
        { subjectCode: 'IT201', subjectName: 'Full-Stack Web Development', score: 89, maxScore: 100 },
        { subjectCode: 'IT301', subjectName: 'Cybersecurity Essentials', score: 85, maxScore: 100 },
      ],
      remarks: 'Strong practical project work.',
    },
  ];

  await Result.insertMany(
    resultSeeds.map((r) => {
      const summary = summarizeMarks(r.rawMarks);
      return {
        student: r.student,
        course: r.course,
        semester: r.semester,
        examType: r.examType,
        examDate: r.examDate,
        marks: summary.marks,
        percentage: summary.percentage,
        gpa: summary.gpa,
        remarks: r.remarks,
      };
    })
  );

  // Seed Fees
  await Fee.insertMany([
    {
      student: students[0]._id,
      semester: 4,
      title: 'Semester 4 Tuition & Lab Fee',
      amountDue: 2400,
      amountPaid: 2400,
      dueDate: '2026-11-01',
      status: 'paid',
      transactions: [
        {
          amount: 2400,
          date: '2026-10-28',
          method: 'Bank Transfer',
          receiptNo: 'RCPT-2026-1001',
          note: 'Full semester payment',
        },
      ],
    },
    {
      student: students[1]._id,
      semester: 5,
      title: 'Semester 5 Tuition & AI Lab Fee',
      amountDue: 2700,
      amountPaid: 2700,
      dueDate: '2026-11-01',
      status: 'paid',
      transactions: [
        {
          amount: 2700,
          date: '2026-10-25',
          method: 'Card',
          receiptNo: 'RCPT-2026-1002',
          note: 'Paid online',
        },
      ],
    },
    {
      student: students[2]._id,
      semester: 3,
      title: 'Semester 3 Tuition Fee',
      amountDue: 2400,
      amountPaid: 1200,
      dueDate: '2026-12-15',
      status: 'partial',
      transactions: [
        {
          amount: 1200,
          date: '2026-11-10',
          method: 'UPI',
          receiptNo: 'RCPT-2026-1003',
          note: 'First installment',
        },
      ],
    },
    {
      student: students[3]._id,
      semester: 2,
      title: 'Semester 2 Tuition Fee',
      amountDue: 1950,
      amountPaid: 0,
      dueDate: '2026-11-20',
      status: 'overdue',
      transactions: [],
    },
    {
      student: students[7]._id,
      semester: 3,
      title: 'Semester 3 IT Lab & Tuition',
      amountDue: 2100,
      amountPaid: 0,
      dueDate: '2026-12-20',
      status: 'pending',
      transactions: [],
    },
  ]);

  // Seed Notices
  await Notice.insertMany([
    {
      title: 'End-Semester Examination Schedule Published',
      content:
        'Final theory and lab examinations for Fall 2026 commence on December 14. Students must clear pending library or tuition dues before downloading hall tickets.',
      category: 'Exam',
      targetAudience: 'all',
      pinned: true,
      postedByName: 'Dr. Evelyn Mercer',
      postedBy: adminUser._id,
    },
    {
      title: 'Annual Tech & AI Symposium — Call for Projects',
      content:
        'Departments of CS, IT, and AI are inviting student teams to register capstone prototypes by December 10 at the Innovation Hub.',
      category: 'Event',
      targetAudience: 'students',
      pinned: false,
      postedByName: 'Prof. Marcus Chen',
      postedBy: facultyUser._id,
    },
    {
      title: 'Faculty Attendance Lock Deadline',
      content:
        'All faculty members are requested to finalize November attendance logs by Friday 5:00 PM so shortage warnings can be issued.',
      category: 'Urgent',
      targetAudience: 'faculty',
      pinned: true,
      postedByName: 'Dr. Evelyn Mercer',
      postedBy: adminUser._id,
    },
  ]);

  console.log('[Seed] Initial data ready.');
}

module.exports = { seedIfEmpty };
