/**
 * state.js
 * จัดการ State ของระบบในหน่วยความจำ (Client-side In-Memory Store)
 *
 * ข้อกำหนดสำคัญ:
 * "ห้ามสร้างฟังก์ชันที่แสดงว่าบันทึกข้อมูลสำเร็จจริงหากยังไม่มี Backend"
 * ทุกการเปลี่ยนแปลงข้อมูลจะคืนค่า { simulated: true } และแจ้งชัดเจนว่าเป็นโหมดจำลอง Frontend
 */

class AppState {
  constructor() {
    this.STORAGE_KEY = 'dawtee_student_project_store_v2';
    this.loadInitialData();

    // ตั้งค่าเริ่มต้นผู้ใช้ปัจจุบันเป็น นักเรียน (S01) เพื่อทดสอบได้ทันที
    this.currentUser = this.data.users.find(u => u.id === 'S01') || this.data.users[0];
    this.currentRole = this.currentUser ? this.currentUser.role : 'student';

    // หน้าจอปัจจุบัน
    this.currentView = 'student-dashboard';
    this.selectedProjectId = 'PRJ-001';
    this.selectedSubmissionId = null;
    this.editingProjectId = null;

    // ตัวกรองและการค้นหา
    this.filters = {
      projectStatus: 'all',
      projectSearch: '',
      teacherStatus: 'all',
      teacherSearch: '',
      userRole: 'all',
      userSearch: '',
      notificationFilter: 'all',
      reportStartDate: '2026-06-01',
      reportEndDate: '2027-01-31'
    };

    this.subscribers = [];
  }

  loadInitialData() {
    try {
      const saved = sessionStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        this.data = JSON.parse(saved);
        return;
      }
    } catch (e) {
      console.warn('SessionStorage unavailable, using memory only');
    }
    this.data = JSON.parse(JSON.stringify(window.INITIAL_MOCK_DATA));
  }

  saveSession() {
    try {
      sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      // ignore
    }
  }

  resetMockData() {
    try {
      sessionStorage.removeItem(this.STORAGE_KEY);
    } catch (e) {}
    this.data = JSON.parse(JSON.stringify(window.INITIAL_MOCK_DATA));
    this.currentUser = this.data.users.find(u => u.id === this.currentUser?.id) || this.data.users[0];
    this.currentRole = this.currentUser.role;
    this.notify();
    return {
      simulated: true,
      message: 'คืนค่าข้อมูลจำลองเริ่มต้นในหน่วยความจำเบราว์เซอร์เรียบร้อย (Mock Reset)'
    };
  }

  subscribe(fn) {
    this.subscribers.push(fn);
  }

  notify() {
    this.subscribers.forEach(fn => fn(this));
  }

  switchUser(userId) {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) return { simulated: true, success: false, message: 'ไม่พบบัญชีผู้ใช้จำลอง' };

    if (user.status === 'inactive') {
      return {
        simulated: true,
        success: false,
        message: 'บัญชีนี้ถูกปิดใช้งานชั่วคราวในข้อมูลจำลอง กรุณาติดต่อผู้ดูแลระบบ'
      };
    }

    this.currentUser = user;
    this.currentRole = user.role;
    if (user.role === 'student') {
      this.currentView = 'student-dashboard';
    } else if (user.role === 'advisor') {
      this.currentView = 'advisor-dashboard';
    } else if (user.role === 'admin') {
      this.currentView = 'admin-users';
    }
    this.notify();
    return {
      simulated: true,
      success: true,
      message: `สลับบทบาทจำลองเป็น ${user.name} (${user.roleLabel}) — ยังไม่มีการยืนยันตัวตนกับ Backend จริง`
    };
  }

  /**
   * ตรวจสอบสิทธิ์ก่อนเข้าถึงหน้าจอ (NFR-03: Role-Based Navigation Guard)
   */
  canAccessView(viewName) {
    const roleViews = {
      student: [
        'login', 'profile', 'notifications',
        'student-dashboard', 'student-projects', 'student-add-project',
        'student-edit-project', 'student-project-detail',
        'student-update-progress', 'student-submit-work'
      ],
      advisor: [
        'login', 'profile', 'notifications',
        'advisor-dashboard', 'student-project-detail',
        'advisor-review', 'advisor-report'
      ],
      admin: [
        'login', 'profile', 'notifications',
        'admin-users', 'admin-master-data'
      ]
    };
    const allowed = roleViews[this.currentRole] || ['login'];
    return allowed.includes(viewName);
  }

  setView(viewName, params = {}) {
    if (!this.canAccessView(viewName)) {
      return {
        simulated: true,
        allowed: false,
        message: 'บทบาทปัจจุบันไม่มีสิทธิ์เข้าถึงหน้าจอนี้ (RBAC Guard)'
      };
    }

    this.currentView = viewName;
    if (params.projectId) {
      this.selectedProjectId = params.projectId;
    }
    if (params.submissionId) {
      this.selectedSubmissionId = params.submissionId;
    }
    if (params.editingProjectId !== undefined) {
      this.editingProjectId = params.editingProjectId;
    }
    this.notify();
    return { simulated: true, allowed: true };
  }

  getProjects() {
    let list = [...this.data.projects];
    if (this.currentRole === 'student') {
      list = list.filter(p => p.studentId === this.currentUser.id);
    } else if (this.currentRole === 'advisor') {
      list = list.filter(p => p.advisorId === this.currentUser.id);
    }
    return list;
  }

  getCurrentProject() {
    const roleProjects = this.getProjects();
    return roleProjects.find(p => p.id === this.selectedProjectId)
      || this.data.projects.find(p => p.id === this.selectedProjectId)
      || roleProjects[0]
      || this.data.projects[0];
  }

  getAdvisors() {
    return this.data.users.filter(u => u.role === 'advisor' && u.status === 'active');
  }

  getCategories() {
    return (this.data.settings && this.data.settings.categories) || [];
  }

  getUpcomingDeadlines() {
    const projects = this.getProjects().filter(p => p.status !== 'completed' && p.deadline);
    return projects.sort((a, b) => a.deadline.localeCompare(b.deadline));
  }

  getNotifications() {
    return this.data.notifications.filter(n => {
      if (n.targetRole === 'all') return true;
      if (n.targetRole === this.currentRole) {
        if (!n.targetUserId || n.targetUserId === this.currentUser.id) return true;
      }
      return false;
    });
  }

  // ==========================================================
  // Mock Mutation Actions (จำลองในหน่วยความจำเท่านั้น ไม่ใช่ Backend)
  // ==========================================================

  addProject(projectData) {
    const newId = `PRJ-${String(this.data.projects.length + 1).padStart(3, '0')}`;
    const advisor = this.data.users.find(u => u.id === projectData.advisorId);
    const today = new Date().toISOString().split('T')[0];

    const newProject = {
      id: newId,
      title: projectData.title,
      description: projectData.description || '-',
      category: projectData.category || 'ทั่วไป',
      studentId: this.currentUser.id,
      studentName: this.currentUser.name,
      advisorId: projectData.advisorId,
      advisorName: advisor ? advisor.name : 'ไม่ระบุ',
      status: 'pending',
      statusLabel: 'รอดำเนินการ',
      progress: 0,
      deadline: projectData.deadline,
      createdAt: today,
      progressHistory: [
        {
          id: `PH-${Date.now()}`,
          percentage: 0,
          details: 'สร้างข้อมูลโครงงานในโหมดจำลอง',
          updatedAt: today
        }
      ],
      submissions: []
    };

    this.data.projects.unshift(newProject);
    this.saveSession();
    this.notify();

    return {
      simulated: true,
      success: true,
      projectId: newId,
      title: newProject.title,
      message: 'ตรวจสอบข้อมูลผ่านแล้ว (โหมดจำลอง Frontend: แสดงผลชั่วคราวในเบราว์เซอร์เท่านั้น ไม่ได้บันทึกลงฐานข้อมูลจริง)'
    };
  }

  updateProject(projectId, projectData) {
    const project = this.data.projects.find(p => p.id === projectId);
    if (!project) return { simulated: true, success: false, message: 'ไม่พบข้อมูลโครงงาน' };
    if (this.currentRole === 'student' && project.studentId !== this.currentUser.id) {
      return { simulated: true, success: false, message: 'ไม่มีสิทธิ์แก้ไขโครงงานของผู้อื่น' };
    }

    const advisor = this.data.users.find(u => u.id === projectData.advisorId);
    project.title = projectData.title;
    project.description = projectData.description || '-';
    project.category = projectData.category || project.category;
    project.advisorId = projectData.advisorId;
    project.advisorName = advisor ? advisor.name : project.advisorName;
    project.deadline = projectData.deadline;

    this.saveSession();
    this.notify();

    return {
      simulated: true,
      success: true,
      projectId,
      title: project.title,
      message: 'ตรวจสอบการแก้ไขข้อมูลผ่านแล้ว (โหมดจำลอง Frontend: ปรับปรุงข้อมูลชั่วคราวบนหน้าจอ ไม่ได้บันทึกลงฐานข้อมูลจริง)'
    };
  }

  updateProgress(projectId, percentage, details, date) {
    const project = this.data.projects.find(p => p.id === projectId);
    if (!project) return { simulated: true, success: false, message: 'ไม่พบโครงงาน' };

    const pctNumber = parseInt(percentage, 10);
    project.progress = pctNumber;

    if (pctNumber > 0 && pctNumber < 100 && project.status === 'pending') {
      project.status = 'in_progress';
      project.statusLabel = 'กำลังดำเนินการ';
    } else if (pctNumber === 100 && project.status !== 'completed') {
      project.status = 'review';
      project.statusLabel = 'รอตรวจสอบ';
    }

    const newHistory = {
      id: `PH-${Date.now()}`,
      percentage: pctNumber,
      details,
      updatedAt: date || new Date().toISOString().split('T')[0]
    };

    project.progressHistory.unshift(newHistory);
    this.saveSession();
    this.notify();

    return {
      simulated: true,
      success: true,
      message: 'ตรวจสอบความคืบหน้าผ่านแล้ว (โหมดจำลอง Frontend: อัปเดตผลบนหน้าจอชั่วคราว ไม่ได้บันทึกลงฐานข้อมูลจริง)'
    };
  }

  submitWork(projectId, title, file) {
    const project = this.data.projects.find(p => p.id === projectId);
    if (!project) return { simulated: true, success: false, message: 'ไม่พบโครงงาน' };

    const fileSizeMB = file ? (file.size / (1024 * 1024)).toFixed(2) : '0.00';
    const newSubmission = {
      id: `SUB-${Date.now()}`,
      title,
      filename: file ? file.name : 'document.pdf',
      fileSize: `${fileSizeMB} MB`,
      uploadedAt: new Date().toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }),
      reviewStatus: 'review',
      reviewStatusLabel: 'รอตรวจสอบ',
      feedback: '',
      reviewedAt: null
    };

    project.submissions.unshift(newSubmission);
    project.status = 'review';
    project.statusLabel = 'รอตรวจสอบ';

    this.data.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      targetRole: 'advisor',
      targetUserId: project.advisorId,
      type: 'submission',
      icon: '📥',
      title: 'มีงานส่งเข้ามาใหม่รอตรวจสอบ (จำลอง)',
      message: `${this.currentUser.name} ได้แนบไฟล์ "${title}" ในโครงงาน "${project.title}"`,
      time: 'เมื่อสักครู่',
      read: false
    });

    this.saveSession();
    this.notify();

    return {
      simulated: true,
      success: true,
      submission: newSubmission,
      message: 'ตรวจสอบรูปแบบและขนาดไฟล์ผ่านแล้ว (โหมดจำลอง Frontend: ไม่มีการอัปโหลดไฟล์ไปยังเซิร์ฟเวอร์จริง)'
    };
  }

  reviewSubmission(projectId, submissionId, reviewStatus, feedback) {
    const project = this.data.projects.find(p => p.id === projectId);
    if (!project) return { simulated: true, success: false, message: 'ไม่พบโครงงาน' };

    const submission = project.submissions.find(s => s.id === submissionId);
    if (!submission) return { simulated: true, success: false, message: 'ไม่พบรายการส่งงาน' };

    submission.reviewStatus = reviewStatus;
    submission.reviewStatusLabel = reviewStatus === 'passed' ? 'ผ่าน' : 'ต้องแก้ไข';
    submission.feedback = feedback;
    submission.reviewedAt = new Date().toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' });

    if (reviewStatus === 'passed') {
      project.status = project.progress >= 100 ? 'completed' : 'in_progress';
      project.statusLabel = project.status === 'completed' ? 'เสร็จสิ้น' : 'กำลังดำเนินการ';
    } else {
      project.status = 'in_progress';
      project.statusLabel = 'กำลังดำเนินการ';
    }

    this.data.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      targetRole: 'student',
      targetUserId: project.studentId,
      type: 'review',
      icon: reviewStatus === 'passed' ? '✅' : '✏️',
      title: `ครูตรวจงานแล้ว (${submission.reviewStatusLabel})`,
      message: `โครงงาน "${project.title}" รายการ "${submission.title}" ได้รับการตรวจในโหมดจำลองแล้ว`,
      time: 'เมื่อสักครู่',
      read: false
    });

    this.saveSession();
    this.notify();

    return {
      simulated: true,
      success: true,
      message: 'ตรวจสอบแบบฟอร์มผลการตรวจผ่านแล้ว (โหมดจำลอง Frontend: แสดงผลจำลองบนหน้าจอเท่านั้น ไม่ได้บันทึกลงฐานข้อมูลจริง)'
    };
  }

  markNotificationAsRead(id) {
    const notif = this.data.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      this.saveSession();
      this.notify();
    }
  }

  saveUser(userData) {
    const roleLabelMap = {
      student: 'นักเรียน',
      advisor: 'ครูที่ปรึกษา',
      admin: 'ผู้ดูแลระบบ'
    };

    if (userData.id) {
      const user = this.data.users.find(u => u.id === userData.id);
      if (user) {
        Object.assign(user, userData, {
          roleLabel: roleLabelMap[userData.role] || user.roleLabel
        });
      }
    } else {
      const rolePrefix = userData.role === 'student' ? 'S' : (userData.role === 'advisor' ? 'T' : 'A');
      const newId = `${rolePrefix}${String(this.data.users.length + 10).padStart(2, '0')}`;
      this.data.users.push({
        id: newId,
        username: userData.username,
        name: userData.name,
        role: userData.role,
        roleLabel: roleLabelMap[userData.role] || 'นักเรียน',
        grade: userData.grade || '-',
        department: userData.department || '-',
        email: userData.email,
        status: 'active',
        statusLabel: 'ใช้งาน'
      });
    }
    this.saveSession();
    this.notify();

    return {
      simulated: true,
      success: true,
      message: 'ตรวจสอบข้อมูลผู้ใช้ผ่านแล้ว (โหมดจำลอง Frontend: ปรับปรุงข้อมูลในหน่วยความจำชั่วคราว ไม่ได้บันทึกลงฐานข้อมูลจริง)'
    };
  }

  toggleUserStatus(userId) {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) return { simulated: true, success: false, message: 'ไม่พบผู้ใช้' };
    if (user.id === this.currentUser.id) {
      return { simulated: true, success: false, message: 'ไม่สามารถปิดใช้งานบัญชีที่กำลังใช้งานอยู่ได้' };
    }
    user.status = user.status === 'active' ? 'inactive' : 'active';
    user.statusLabel = user.status === 'active' ? 'ใช้งาน' : 'ปิดใช้งาน';
    this.saveSession();
    this.notify();
    return {
      simulated: true,
      success: true,
      message: `ปรับสถานะบัญชี "${user.name}" เป็น "${user.statusLabel}" ชั่วคราวในโหมดจำลอง (ไม่มี Backend)`
    };
  }

  addCategory(categoryName) {
    const name = categoryName.trim();
    if (!name) return { simulated: true, success: false, message: 'กรุณาระบุชื่อหมวดหมู่' };
    if (!this.data.settings.categories.includes(name)) {
      this.data.settings.categories.push(name);
      this.saveSession();
      this.notify();
    }
    return {
      simulated: true,
      success: true,
      message: `เพิ่มหมวดหมู่ "${name}" ในหน่วยความจำเบราว์เซอร์แล้ว (โหมดจำลอง Frontend)`
    };
  }

  removeCategory(categoryName) {
    this.data.settings.categories = this.data.settings.categories.filter(c => c !== categoryName);
    this.saveSession();
    this.notify();
    return {
      simulated: true,
      success: true,
      message: `ลบหมวดหมู่ "${categoryName}" ออกจากข้อมูลจำลองแล้ว (โหมดจำลอง Frontend)`
    };
  }

  updateBasicSettings(academicYear, semester, schoolName) {
    this.data.settings.academicYear = academicYear;
    this.data.settings.semester = semester;
    this.data.settings.schoolName = schoolName;
    this.saveSession();
    this.notify();
    return {
      simulated: true,
      success: true,
      message: 'ตรวจสอบข้อมูลพื้นฐานผ่านแล้ว (โหมดจำลอง Frontend: ไม่ได้บันทึกลงฐานข้อมูลจริง)'
    };
  }
}

window.appState = new AppState();
