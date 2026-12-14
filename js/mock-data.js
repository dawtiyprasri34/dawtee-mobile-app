/**
 * mock-data.js
 * ข้อมูลจำลองสำหรับระบบติดตามโครงงานนักเรียน (Student Project Tracking System)
 * ใช้เป็น Mock Data Store แทน Database ในโหมด Frontend Prototype
 */

const INITIAL_MOCK_DATA = {
  settings: {
    academicYear: '2569',
    semester: '2',
    schoolName: 'โรงเรียนสาธิตการเรียนรู้ดิจิทัล',
    maxFileSizeMB: 10,
    allowedExtensions: ['.pdf', '.docx', '.zip'],
    categories: [
      'เทคโนโลยีและคอมพิวเตอร์',
      'วิทยาศาสตร์กายภาพและชีวภาพ',
      'วิทยาศาสตร์สุขภาพและโภชนาการ',
      'คณิตศาสตร์และสถิติประยุกต์',
      'สิ่งประดิษฐ์และนวัตกรรม',
      'ปัญญาประดิษฐ์และสิ่งแวดล้อม'
    ]
  },

  users: [
    {
      id: 'S01',
      username: 'student.somchai',
      name: 'นายสมชาย ใจดี',
      role: 'student',
      roleLabel: 'นักเรียน',
      grade: 'ม.6/1',
      email: 'somchai.j@school.ac.th',
      status: 'active',
      statusLabel: 'ใช้งาน'
    },
    {
      id: 'S02',
      username: 'student.suda',
      name: 'นางสาวสุดา สวยสม',
      role: 'student',
      roleLabel: 'นักเรียน',
      grade: 'ม.6/2',
      email: 'suda.s@school.ac.th',
      status: 'active',
      statusLabel: 'ใช้งาน'
    },
    {
      id: 'S03',
      username: 'student.weerapol',
      name: 'นายวีระพล ก้าวหน้า',
      role: 'student',
      roleLabel: 'นักเรียน',
      grade: 'ม.6/1',
      email: 'weerapol.k@school.ac.th',
      status: 'active',
      statusLabel: 'ใช้งาน'
    },
    {
      id: 'T01',
      username: 'teacher.prasit',
      name: 'อ.ดร.ประสิทธิ์ มงคลสุข',
      role: 'advisor',
      roleLabel: 'ครูที่ปรึกษา',
      department: 'วิทยาศาสตร์และเทคโนโลยี',
      email: 'prasit.m@school.ac.th',
      status: 'active',
      statusLabel: 'ใช้งาน'
    },
    {
      id: 'T02',
      username: 'teacher.pimpa',
      name: 'อ.พิมพา พรหมพร',
      role: 'advisor',
      roleLabel: 'ครูที่ปรึกษา',
      department: 'คณิตศาสตร์',
      email: 'pimpa.p@school.ac.th',
      status: 'active',
      statusLabel: 'ใช้งาน'
    },
    {
      id: 'T03',
      username: 'teacher.kriangkrai',
      name: 'อ.เกรียงไกร ชัยชนะ',
      role: 'advisor',
      roleLabel: 'ครูที่ปรึกษา',
      department: 'การงานอาชีพและเทคโนโลยี',
      email: 'kriangkrai.c@school.ac.th',
      status: 'active',
      statusLabel: 'ใช้งาน'
    },
    {
      id: 'A01',
      username: 'admin.center',
      name: 'นายผู้ดูแล ระบบสารสนเทศ',
      role: 'admin',
      roleLabel: 'ผู้ดูแลระบบ',
      department: 'ศูนย์เทคโนโลยีสารสนเทศ',
      email: 'admin.tech@school.ac.th',
      status: 'active',
      statusLabel: 'ใช้งาน'
    }
  ],

  projects: [
    {
      id: 'PRJ-001',
      title: 'ระบบรดน้ำต้นไม้อัตโนมัติด้วยเซนเซอร์ความชื้นและ IoT',
      description: 'พัฒนาอุปกรณ์ตรวจวัดความชื้นในดินและควบคุมวาล์วน้ำผ่านสมาร์ทโฟนสำหรับแปลงเกษตรสาธิตของโรงเรียน เพื่อประหยัดทรัพยากรน้ำและเวลา',
      category: 'เทคโนโลยีและคอมพิวเตอร์',
      studentId: 'S01',
      studentName: 'นายสมชาย ใจดี',
      advisorId: 'T01',
      advisorName: 'อ.ดร.ประสิทธิ์ มงคลสุข',
      status: 'in_progress', // 'pending', 'in_progress', 'review', 'completed'
      statusLabel: 'กำลังดำเนินการ',
      progress: 60,
      deadline: '2026-12-15',
      createdAt: '2026-10-01',
      progressHistory: [
        {
          id: 'PH-01',
          percentage: 25,
          details: 'ยื่นเสนอหัวข้อและโครงร่างบทที่ 1 ปัญหาและวัตถุประสงค์ ผ่านการเห็นชอบจากครูที่ปรึกษา',
          updatedAt: '2026-10-15'
        },
        {
          id: 'PH-02',
          percentage: 45,
          details: 'จัดหาอุปกรณ์เซนเซอร์ ต่อวงจร NodeMCU ESP8266 และทดสอบอ่านค่าความชื้นเบื้องต้น',
          updatedAt: '2026-11-05'
        },
        {
          id: 'PH-03',
          percentage: 60,
          details: 'เชื่อมต่อวงจรกับโซลินอยด์วาล์ว ส่งข้อมูลขึ้นแดชบอร์ด และเริ่มทดสอบในแปลงผักจริง',
          updatedAt: '2026-11-20'
        }
      ],
      submissions: [
        {
          id: 'SUB-01',
          title: 'ส่งเอกสารบทที่ 1-3 และวงจรจำลอง',
          filename: 'IoT_Irrigation_Draft_Ch1-3.pdf',
          fileSize: '3.4 MB',
          uploadedAt: '2026-11-21 14:20',
          reviewStatus: 'review', // 'pending', 'passed', 'revision'
          reviewStatusLabel: 'รอตรวจสอบ',
          feedback: '',
          reviewedAt: null
        }
      ]
    },
    {
      id: 'PRJ-002',
      title: 'แอปพลิเคชันแนะนำเมนูอาหารสุขภาพตามค่าดัชนีมวลกาย (BMI)',
      description: 'แอปพลิเคชันคำนวณสารอาหารและปริมาณแคลอรี่ที่เหมาะสมกับนักเรียนแต่ละบุคคล เพื่อส่งเสริมโภชนาการที่ถูกต้องในโรงเรียน',
      category: 'วิทยาศาสตร์สุขภาพและโภชนาการ',
      studentId: 'S02',
      studentName: 'นางสาวสุดา สวยสม',
      advisorId: 'T02',
      advisorName: 'อ.พิมพา พรหมพร',
      status: 'review',
      statusLabel: 'รอตรวจสอบ',
      progress: 80,
      deadline: '2026-11-30',
      createdAt: '2026-09-20',
      progressHistory: [
        {
          id: 'PH-04',
          percentage: 30,
          details: 'สืบค้นข้อมูลฐานโภชนาการอาหารไทยจากกรมอนามัย',
          updatedAt: '2026-10-05'
        },
        {
          id: 'PH-05',
          percentage: 60,
          details: 'ออกแบบหน้าจอ UI/UX และพัฒนาส่วนคำนวณดัชนีมวลกาย',
          updatedAt: '2026-10-25'
        },
        {
          id: 'PH-06',
          percentage: 80,
          details: 'ทดสอบการแนะนำเมนูอาหารและเขียนรายงานบทที่ 4 การวิเคราะห์ผล',
          updatedAt: '2026-11-18'
        }
      ],
      submissions: [
        {
          id: 'SUB-02',
          title: 'ส่งเล่มรายงานฉบับสมบูรณ์รอบตรวจทานบทที่ 1-5',
          filename: 'HealthApp_Complete_Report.pdf',
          fileSize: '5.2 MB',
          uploadedAt: '2026-11-19 16:45',
          reviewStatus: 'review',
          reviewStatusLabel: 'รอตรวจสอบ',
          feedback: '',
          reviewedAt: null
        }
      ]
    },
    {
      id: 'PRJ-003',
      title: 'ถังขยะคัดแยกประเภทอัตโนมัติด้วย AI Image Classification',
      description: 'ใช้ไมโครคอนโทรลเลอร์ร่วมกับโมเดลการประมวลผลภาพเพื่อจำแนกขยะพลาสติก กระดาษ และกระป๋อง ลดปัญหาการทิ้งขยะปนเปื้อน',
      category: 'ปัญญาประดิษฐ์และสิ่งแวดล้อม',
      studentId: 'S03',
      studentName: 'นายวีระพล ก้าวหน้า',
      advisorId: 'T01',
      advisorName: 'อ.ดร.ประสิทธิ์ มงคลสุข',
      status: 'pending',
      statusLabel: 'รอดำเนินการ',
      progress: 15,
      deadline: '2027-01-15',
      createdAt: '2026-11-10',
      progressHistory: [
        {
          id: 'PH-07',
          percentage: 15,
          details: 'ร่างโครงร่างโครงงานและศึกษาโมเดล MobileNet สำหรับคัดแยกภาพขยะ',
          updatedAt: '2026-11-15'
        }
      ],
      submissions: []
    },
    {
      id: 'PRJ-004',
      title: 'การศึกษาประสิทธิภาพสารสกัดจากใบฝรั่งในการยับยั้งแบคทีเรีย',
      description: 'วิจัยเชิงทดลองเปรียบเทียบความเข้มข้นของสารสกัดจากพืชสมุนไพรพื้นบ้านในการยับยั้งเชื้อก่อโรค เพื่อประยุกต์ทำสเปรย์ฆ่าเชื้อชีวภาพ',
      category: 'วิทยาศาสตร์กายภาพและชีวภาพ',
      studentId: 'S01',
      studentName: 'นายสมชาย ใจดี',
      advisorId: 'T03',
      advisorName: 'อ.เกรียงไกร ชัยชนะ',
      status: 'completed',
      statusLabel: 'เสร็จสิ้น',
      progress: 100,
      deadline: '2026-10-31',
      createdAt: '2026-06-15',
      progressHistory: [
        {
          id: 'PH-08',
          percentage: 30,
          details: 'เตรียมตัวอย่างใบฝรั่งและสกัดสารด้วยเอทานอล',
          updatedAt: '2026-07-20'
        },
        {
          id: 'PH-09',
          percentage: 75,
          details: 'ทดสอบฤทธิ์ต้านจุลชีพด้วยวิธี Agar Disc Diffusion และบันทึกเส้นผ่านศูนย์กลาง Clear zone',
          updatedAt: '2026-09-10'
        },
        {
          id: 'PH-10',
          percentage: 100,
          details: 'นำเสนอโครงงานต่อหน้าคณะกรรมการและส่งเล่มฉบับสมบูรณ์ผ่านการประเมิน',
          updatedAt: '2026-10-25'
        }
      ],
      submissions: [
        {
          id: 'SUB-03',
          title: 'เล่มโครงงานฉบับสมบูรณ์และรูปเล่มนำเสนอ',
          filename: 'Guava_Leaf_Antimicrobial_Final.pdf',
          fileSize: '7.8 MB',
          uploadedAt: '2026-10-26 09:30',
          reviewStatus: 'passed',
          reviewStatusLabel: 'ผ่าน',
          feedback: 'ผลการทดลองสอดคล้องตามสมมติฐาน จัดทำเล่มรายงานได้ถูกต้องตามรูปแบบ ขอชื่นชมในความตั้งใจ',
          reviewedAt: '2026-10-28 14:15'
        }
      ]
    }
  ],

  notifications: [
    {
      id: 'NOTIF-01',
      targetRole: 'student',
      targetUserId: 'S01',
      type: 'deadline',
      icon: '⏰',
      title: 'ใกล้ถึงกำหนดส่งงาน',
      message: 'โครงงาน "ระบบรดน้ำต้นไม้อัตโนมัติด้วยเซนเซอร์ความชื้นและ IoT" มีกำหนดส่งเล่มฉบับปรับปรุงภายในวันที่ 15 ธ.ค. 2026',
      time: '15 นาทีที่แล้ว',
      read: false
    },
    {
      id: 'NOTIF-02',
      targetRole: 'student',
      targetUserId: 'S01',
      type: 'review',
      icon: '✅',
      title: 'ครูตรวจงานแล้ว',
      message: 'อาจารย์ตรวจงานโครงงาน "การศึกษาประสิทธิภาพสารสกัดจากใบฝรั่งฯ" เรียบร้อยแล้ว (ผลการตรวจ: ผ่าน)',
      time: '2 ชั่วโมงที่แล้ว',
      read: false
    },
    {
      id: 'NOTIF-03',
      targetRole: 'student',
      targetUserId: 'S01',
      type: 'status',
      icon: '🔄',
      title: 'สถานะโครงงานเปลี่ยนแปลง',
      message: 'โครงงาน "การศึกษาประสิทธิภาพสารสกัดจากใบฝรั่งฯ" ได้รับการปรับสถานะเป็น "เสร็จสิ้น"',
      time: '1 วันที่แล้ว',
      read: true
    },
    {
      id: 'NOTIF-04',
      targetRole: 'advisor',
      targetUserId: 'T01',
      type: 'submission',
      icon: '📥',
      title: 'มีงานส่งเข้ามาใหม่รอตรวจสอบ',
      message: 'นักเรียน สมชาย ใจดี ได้ส่งเอกสาร "IoT_Irrigation_Draft_Ch1-3.pdf" รอให้อาจารย์ตรวจและให้ข้อเสนอแนะ',
      time: '3 ชั่วโมงที่แล้ว',
      read: false
    },
    {
      id: 'NOTIF-05',
      targetRole: 'all',
      targetUserId: null,
      type: 'announcement',
      icon: '📢',
      title: 'กำหนดการส่งรายงานความก้าวหน้าโครงงาน',
      message: 'ขอให้นักเรียนทุกกลุ่มอัปเดตความคืบหน้าอย่างน้อย 60% ก่อนการประเมินกลางภาค',
      time: '3 วันที่แล้ว',
      read: true
    }
  ]
};

// Export to window global for simple vanilla script loading
window.INITIAL_MOCK_DATA = INITIAL_MOCK_DATA;
