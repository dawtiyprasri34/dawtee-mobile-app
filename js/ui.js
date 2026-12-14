/**
 * ui.js
 * จัดการการแสดงผลหน้าจอและ Component ทั้งหมดตาม Design.md (5.1 - 5.12 และ Sitemap 3.1 - 3.4)
 */

const UI = {
  /**
   * ป้องกัน XSS เมื่อนำข้อความจากข้อมูลจำลอง/ฟอร์มมาแสดงใน HTML
   */
  escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /**
   * แสดง Toast Notification ชั่วคราว
   */
  showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'warning' ? 'toast-warning' : 'toast-info'}`;
    toast.innerHTML = `
      <span aria-hidden="true">${type === 'warning' ? '⚠️' : 'ℹ️'}</span>
      <span>${this.escapeHtml(message)}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => toast.remove(), 250);
    }, 3800);
  },

  /**
   * แสดง Modal ชี้แจงชัดเจนว่าเป็นผลลัพธ์จำลองบน Frontend (ไม่มีการบันทึกจริงลง Database)
   */
  showSimulationModal(title, htmlBody, onConfirm = null) {
    const existing = document.getElementById('sim-modal-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'sim-modal-overlay';
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    overlay.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <div class="modal-title">${this.escapeHtml(title || 'ผลลัพธ์โหมดจำลอง Frontend')}</div>
          <button type="button" class="modal-close-btn" id="modal-btn-close" aria-label="ปิดหน้าต่าง">&times;</button>
        </div>
        <div class="modal-body">
          <div class="simulation-alert-box">
            <div class="simulation-alert-icon" aria-hidden="true">⚠️</div>
            <div>
              <strong>คำชี้แจงสำคัญ (ไม่มี Backend / Database):</strong><br>
              หน้าจอนี้ทำงานในโหมดจำลอง Frontend เท่านั้น ข้อมูลที่กรอกผ่านการตรวจสอบความถูกต้อง (Validation) แล้ว และแสดงผลชั่วคราวในเบราว์เซอร์โดย <u>ไม่ได้บันทึกลงฐานข้อมูลจริง</u>
            </div>
          </div>
          <div style="font-size:var(--font-size-sm);color:var(--color-text-main);line-height:1.55;">
            ${htmlBody}
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" id="modal-btn-ok">รับทราบและแสดงผลจำลอง</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeModal = () => {
      document.removeEventListener('keydown', onEsc);
      overlay.remove();
      if (typeof onConfirm === 'function') onConfirm();
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') closeModal();
    };

    document.addEventListener('keydown', onEsc);
    overlay.querySelector('#modal-btn-close').addEventListener('click', closeModal);
    overlay.querySelector('#modal-btn-ok').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
  },

  /**
   * แสดง Modal พรีวิวไฟล์จำลอง (แทนการใช้ alert)
   */
  showFilePreviewModal(submission) {
    this.showSimulationModal(
      'พรีวิวเอกสารที่แนบ (โหมดจำลอง)',
      `
        <p><strong>หัวข้องาน:</strong> ${this.escapeHtml(submission.title)}</p>
        <p><strong>ชื่อไฟล์:</strong> ${this.escapeHtml(submission.filename)}</p>
        <p><strong>ขนาดไฟล์:</strong> ${this.escapeHtml(submission.fileSize)}</p>
        <p><strong>เวลาที่ส่ง:</strong> ${this.escapeHtml(submission.uploadedAt)}</p>
        <div style="margin-top:var(--space-3);padding:var(--space-3);background:var(--color-bg-subtle);border:1px dashed var(--color-border);border-radius:var(--radius-sm);font-size:var(--font-size-xs);color:var(--color-text-muted);">
          ในเวอร์ชันที่มี Backend จริง ปุ่มนี้จะดึงไฟล์จากเซิร์ฟเวอร์มาแสดงตัวอย่างหรือดาวน์โหลดลงเครื่อง
        </div>
      `
    );
  },

  /**
   * แสดง Modal ข้อมูลติดต่อผู้ดูแลระบบ (Wireframe 5.1)
   */
  showContactAdminModal(state) {
    const admin = state.data.users.find(u => u.role === 'admin');
    const school = state.data.settings?.schoolName || 'สถานศึกษา';
    this.showSimulationModal(
      'ติดต่อผู้ดูแลระบบ',
      `
        <p><strong>หน่วยงาน:</strong> ศูนย์เทคโนโลยีสารสนเทศ (${this.escapeHtml(school)})</p>
        <p><strong>ผู้ดูแลระบบ:</strong> ${this.escapeHtml(admin ? admin.name : 'ผู้ดูแลระบบ')}</p>
        <p><strong>อีเมลติดต่อ:</strong> ${this.escapeHtml(admin ? admin.email : 'admin@school.ac.th')}</p>
        <p class="text-muted" style="font-size:var(--font-size-xs);margin-top:var(--space-2);">
          หากลืมรหัสผ่านหรือบัญชีถูกปิดใช้งาน กรุณาติดต่อเจ้าหน้าที่ผ่านช่องทางดังกล่าว (ข้อมูลจำลอง)
        </p>
      `
    );
  },

  /**
   * คืนค่า HTML Badge ของสถานะ (แสดงข้อความร่วมกับสี ตาม Design.md 1.2 & 1.3)
   */
  renderStatusBadge(status, label) {
    const classMap = {
      pending: 'status-pending',
      in_progress: 'status-inprogress',
      review: 'status-review',
      completed: 'status-completed',
      passed: 'status-completed',
      revision: 'status-revision',
      active: 'status-completed',
      inactive: 'status-pending'
    };
    const cls = classMap[status] || 'status-pending';
    return `<span class="status-badge ${cls}">${this.escapeHtml(label)}</span>`;
  },

  /**
   * เรนเดอร์ Role Switcher Bar, Header และ Bottom Navigation
   */
  renderHeader(state) {
    const roleMap = {
      student: 'นักเรียน',
      advisor: 'ครูที่ปรึกษา',
      admin: 'ผู้ดูแลระบบ'
    };

    const switcher = document.getElementById('role-switcher-bar');
    if (switcher) {
      switcher.innerHTML = `
        <div class="role-switcher-title">
          <span>⚙️ สลับบทบาททดสอบ (Mock Personas):</span>
        </div>
        <div class="role-pills">
          <button type="button" class="role-pill-btn ${state.currentUser.id === 'S01' ? 'active' : ''}" data-user-id="S01">
            👨‍🎓 นักเรียน (สมชาย)
          </button>
          <button type="button" class="role-pill-btn ${state.currentUser.id === 'T01' ? 'active' : ''}" data-user-id="T01">
            👨‍🏫 ครูที่ปรึกษา (ดร.ประสิทธิ์)
          </button>
          <button type="button" class="role-pill-btn ${state.currentUser.id === 'A01' ? 'active' : ''}" data-user-id="A01">
            🛡️ ผู้ดูแลระบบ
          </button>
          <button type="button" class="role-pill-btn" id="btn-reset-mock" title="คืนค่าข้อมูลจำลองเริ่มต้น">
            🔄 รีเซ็ตข้อมูลจำลอง
          </button>
        </div>
      `;
    }

    const unreadCount = state.getNotifications().filter(n => !n.read).length;
    const header = document.getElementById('app-header');
    if (header) {
      header.innerHTML = `
        <div class="header-left">
          <div class="brand-logo-badge" aria-hidden="true">P</div>
          <div class="brand-text-group">
            <span class="brand-title">ระบบติดตามโครงงานนักเรียน</span>
            <span class="brand-subtitle">${this.escapeHtml(state.currentUser.name)} (${roleMap[state.currentRole]})</span>
          </div>
        </div>
        <div class="header-actions">
          <button type="button" class="header-icon-btn" id="btn-header-notif" aria-label="การแจ้งเตือน" title="การแจ้งเตือน">
            <span aria-hidden="true">🔔</span>
            ${unreadCount > 0 ? `<span class="notif-badge-count">${unreadCount}</span>` : ''}
          </button>
          <button type="button" class="header-icon-btn" id="btn-header-profile" aria-label="โปรไฟล์ผู้ใช้" title="โปรไฟล์ผู้ใช้">
            <span aria-hidden="true">👤</span>
          </button>
        </div>
      `;
    }

    const bottomNav = document.getElementById('bottom-nav-bar');
    if (bottomNav) {
      if (state.currentView === 'login') {
        bottomNav.classList.add('hidden');
        bottomNav.innerHTML = '';
        return;
      }
      bottomNav.classList.remove('hidden');

      let navItems = '';
      if (state.currentRole === 'student') {
        navItems = `
          <button type="button" class="nav-item-btn ${state.currentView === 'student-dashboard' ? 'active' : ''}" data-view="student-dashboard">
            <span class="nav-icon" aria-hidden="true">🏠</span>
            <span>หน้าหลัก</span>
          </button>
          <button type="button" class="nav-item-btn ${['student-projects', 'student-project-detail', 'student-add-project', 'student-edit-project', 'student-update-progress', 'student-submit-work'].includes(state.currentView) ? 'active' : ''}" data-view="student-projects">
            <span class="nav-icon" aria-hidden="true">📁</span>
            <span>โครงงาน</span>
          </button>
          <button type="button" class="nav-item-btn ${state.currentView === 'notifications' ? 'active' : ''}" data-view="notifications">
            <span class="nav-icon" aria-hidden="true">🔔</span>
            <span>แจ้งเตือน</span>
            ${unreadCount > 0 ? '<span class="badge-dot"></span>' : ''}
          </button>
          <button type="button" class="nav-item-btn ${state.currentView === 'profile' ? 'active' : ''}" data-view="profile">
            <span class="nav-icon" aria-hidden="true">👤</span>
            <span>โปรไฟล์</span>
          </button>
        `;
      } else if (state.currentRole === 'advisor') {
        navItems = `
          <button type="button" class="nav-item-btn ${['advisor-dashboard', 'advisor-review', 'student-project-detail'].includes(state.currentView) ? 'active' : ''}" data-view="advisor-dashboard">
            <span class="nav-icon" aria-hidden="true">📊</span>
            <span>ภาพรวมครู</span>
          </button>
          <button type="button" class="nav-item-btn ${state.currentView === 'advisor-report' ? 'active' : ''}" data-view="advisor-report">
            <span class="nav-icon" aria-hidden="true">📄</span>
            <span>รายงานผล</span>
          </button>
          <button type="button" class="nav-item-btn ${state.currentView === 'notifications' ? 'active' : ''}" data-view="notifications">
            <span class="nav-icon" aria-hidden="true">🔔</span>
            <span>แจ้งเตือน</span>
            ${unreadCount > 0 ? '<span class="badge-dot"></span>' : ''}
          </button>
          <button type="button" class="nav-item-btn ${state.currentView === 'profile' ? 'active' : ''}" data-view="profile">
            <span class="nav-icon" aria-hidden="true">👤</span>
            <span>โปรไฟล์</span>
          </button>
        `;
      } else {
        navItems = `
          <button type="button" class="nav-item-btn ${state.currentView === 'admin-users' ? 'active' : ''}" data-view="admin-users">
            <span class="nav-icon" aria-hidden="true">👥</span>
            <span>จัดการผู้ใช้</span>
          </button>
          <button type="button" class="nav-item-btn ${state.currentView === 'admin-master-data' ? 'active' : ''}" data-view="admin-master-data">
            <span class="nav-icon" aria-hidden="true">🗂️</span>
            <span>ข้อมูลพื้นฐาน</span>
          </button>
          <button type="button" class="nav-item-btn ${state.currentView === 'notifications' ? 'active' : ''}" data-view="notifications">
            <span class="nav-icon" aria-hidden="true">🔔</span>
            <span>แจ้งเตือน</span>
            ${unreadCount > 0 ? '<span class="badge-dot"></span>' : ''}
          </button>
          <button type="button" class="nav-item-btn ${state.currentView === 'profile' ? 'active' : ''}" data-view="profile">
            <span class="nav-icon" aria-hidden="true">👤</span>
            <span>โปรไฟล์</span>
          </button>
        `;
      }
      bottomNav.innerHTML = navItems;
    }
  },

  /**
   * 5.1 หน้าจอเข้าสู่ระบบ (FR-01)
   */
  renderLogin(state) {
    return `
      <div style="max-width:420px;margin:16px auto;">
        <div class="card" style="text-align:center;padding:var(--space-6);">
          <div style="width:64px;height:64px;background-color:var(--color-primary);color:#fff;border-radius:var(--radius-lg);display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-3);font-size:2rem;font-weight:700;">
            P
          </div>
          <h2 style="font-size:var(--font-size-xl);margin-bottom:var(--space-1);">ระบบติดตามโครงงานนักเรียน</h2>
          <p class="text-muted" style="font-size:var(--font-size-sm);margin-bottom:var(--space-4);">
            เข้าสู่ระบบจำลองเพื่อทดสอบสิทธิ์ตามบทบาท (Frontend Demo)
          </p>

          <form id="form-login" action="process-form.php" method="POST" novalidate style="text-align:left;">
            <input type="hidden" name="formType" value="login">
            <div class="form-group">
              <label class="form-label" for="login-username">ชื่อผู้ใช้ <span class="required-star">*</span></label>
              <input type="text" id="login-username" name="username" class="form-control" placeholder="เช่น student.somchai" value="${this.escapeHtml(state.currentUser.username)}" required>
            </div>

            <div class="form-group">
              <label class="form-label" for="login-password">รหัสผ่าน <span class="required-star">*</span></label>
              <input type="password" id="login-password" name="password" class="form-control" placeholder="กรอกรหัสผ่านจำลอง (อย่างน้อย 4 ตัว)" value="1234" required>
            </div>

            <button type="submit" class="btn btn-primary btn-block">เข้าสู่ระบบ (โหมดจำลอง)</button>
          </form>

          <div style="border-top:1px solid var(--color-border);padding-top:var(--space-3);margin-top:var(--space-4);">
            <p style="font-size:var(--font-size-xs);color:var(--color-text-muted);margin-bottom:var(--space-2);">
              หรือเลือกบทบาทจำลองด่วน:
            </p>
            <div style="display:flex;flex-direction:column;gap:var(--space-2);">
              <button type="button" class="btn btn-secondary btn-sm role-switch-action" data-user-id="S01">
                👨‍🎓 นักเรียน (นายสมชาย ใจดี)
              </button>
              <button type="button" class="btn btn-secondary btn-sm role-switch-action" data-user-id="T01">
                👨‍🏫 ครูที่ปรึกษา (อ.ดร.ประสิทธิ์ มงคลสุข)
              </button>
              <button type="button" class="btn btn-secondary btn-sm role-switch-action" data-user-id="A01">
                🛡️ ผู้ดูแลระบบ (Admin)
              </button>
            </div>
          </div>

          <div style="margin-top:var(--space-4);font-size:var(--font-size-xs);">
            <a href="#" id="link-contact-admin">ติดต่อผู้ดูแลระบบ</a>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * หน้าโปรไฟล์ผู้ใช้และออกจากระบบ (Sitemap 3.1 - 3.4)
   */
  renderProfile(state) {
    const u = state.currentUser;
    const homeView = state.currentRole === 'advisor'
      ? 'advisor-dashboard'
      : (state.currentRole === 'admin' ? 'admin-users' : 'student-dashboard');

    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-view="${homeView}" title="ย้อนกลับ">←</button>
          <span class="sub-header-title">โปรไฟล์ผู้ใช้</span>
        </div>
      </div>

      <div style="max-width:540px;margin:0 auto;">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 style="font-size:var(--font-size-lg);margin-bottom:2px;">${this.escapeHtml(u.name)}</h3>
              <p class="text-muted" style="font-size:var(--font-size-sm);margin-bottom:0;">
                @${this.escapeHtml(u.username)}
              </p>
            </div>
            ${this.renderStatusBadge(u.status || 'active', u.statusLabel || 'ใช้งาน')}
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3);font-size:var(--font-size-sm);margin-top:var(--space-3);">
            <div>
              <span class="text-muted">บทบาทในระบบ</span>
              <p class="font-bold">${this.escapeHtml(u.roleLabel)}</p>
            </div>
            <div>
              <span class="text-muted">${u.role === 'student' ? 'ระดับชั้น' : 'หน่วยงาน / กลุ่มสาระ'}</span>
              <p class="font-bold">${this.escapeHtml(u.grade || u.department || '-')}</p>
            </div>
            <div style="grid-column:1/-1;">
              <span class="text-muted">อีเมล</span>
              <p class="font-bold">${this.escapeHtml(u.email)}</p>
            </div>
          </div>

          <div class="card-footer" style="margin-top:var(--space-4);">
            <button type="button" class="btn btn-outline" data-view="login">
              🚪 ออกจากระบบ / สลับบัญชี (จำลอง)
            </button>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * 5.2 หน้าหลักนักเรียน (FR-03, FR-06, FR-07)
   */
  renderStudentDashboard(state) {
    const projects = state.getProjects();
    const totalCount = projects.length;
    const inProgressCount = projects.filter(p => p.status === 'in_progress').length;
    const reviewCount = projects.filter(p => p.status === 'review').length;
    const completedCount = projects.filter(p => p.status === 'completed').length;
    const latestProject = projects[0] || null;
    const upcomingDeadlines = state.getUpcomingDeadlines().slice(0, 3);

    return `
      <div class="welcome-banner">
        <h2 class="welcome-title">สวัสดี, ${this.escapeHtml(state.currentUser.name)}</h2>
        <p class="welcome-subtitle">ระดับชั้น ${this.escapeHtml(state.currentUser.grade || '-')} | ภาคเรียนที่ ${this.escapeHtml(state.data.settings?.semester || '2')}/${this.escapeHtml(state.data.settings?.academicYear || '2569')}</p>
      </div>

      <h3 style="font-size:var(--font-size-md);margin-bottom:var(--space-2);">ภาพรวมโครงงานของฉัน</h3>
      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-label">โครงงานทั้งหมด</div>
          <div class="stat-number">${totalCount}</div>
        </div>
        <div class="stat-card stat-accent">
          <div class="stat-label">กำลังดำเนินการ</div>
          <div class="stat-number">${inProgressCount}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">รอตรวจสอบ</div>
          <div class="stat-number">${reviewCount}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">เสร็จสิ้น</div>
          <div class="stat-number">${completedCount}</div>
        </div>
      </div>

      <div class="flex-between" style="margin-bottom:var(--space-2);">
        <h3 style="font-size:var(--font-size-md);margin-bottom:0;">โครงงานล่าสุด</h3>
        <button type="button" class="btn btn-outline btn-sm" data-view="student-projects">ดูทั้งหมด</button>
      </div>

      ${latestProject ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h4 class="card-title">${this.escapeHtml(latestProject.title)}</h4>
              <p class="text-muted" style="font-size:var(--font-size-xs);margin-bottom:0;">
                ครูที่ปรึกษา: ${this.escapeHtml(latestProject.advisorName)}
              </p>
            </div>
            ${this.renderStatusBadge(latestProject.status, latestProject.statusLabel)}
          </div>
          <div class="card-body">
            <div class="progress-header">
              <span class="text-muted">ความคืบหน้า</span>
              <span class="font-bold text-primary">${latestProject.progress}%</span>
            </div>
            <div class="progress-container">
              <div class="progress-bar-fill" style="width: ${latestProject.progress}%;"></div>
            </div>
          </div>
          <div class="card-footer">
            <button type="button" class="btn btn-outline btn-sm action-view-project" data-id="${latestProject.id}">ดูรายละเอียด</button>
            <button type="button" class="btn btn-primary btn-sm action-progress-project" data-id="${latestProject.id}">บันทึกความคืบหน้า</button>
          </div>
        </div>
      ` : `
        <div class="card text-center" style="padding:var(--space-6);">
          <p class="text-muted">ยังไม่มีโครงงานในระบบ</p>
          <button type="button" class="btn btn-primary btn-sm" data-view="student-add-project">+ เพิ่มโครงงาน</button>
        </div>
      `}

      <h3 style="font-size:var(--font-size-md);margin-bottom:var(--space-2);margin-top:var(--space-4);">กำหนดส่งใกล้ถึง</h3>
      ${upcomingDeadlines.length > 0 ? upcomingDeadlines.map(p => `
        <div class="deadline-box">
          <div class="deadline-icon" aria-hidden="true">⏰</div>
          <div class="deadline-content">
            <h4>${this.escapeHtml(p.title)}</h4>
            <p>• กำหนดส่ง: ${this.escapeHtml(p.deadline)} (${this.escapeHtml(p.statusLabel)})</p>
          </div>
        </div>
      `).join('') : `
        <div class="card">
          <p class="text-muted" style="font-size:var(--font-size-sm);margin-bottom:0;">ไม่มีโครงงานที่รอครบกำหนดส่ง</p>
        </div>
      `}
    `;
  },

  /**
   * ส่วนรายการการ์ดโครงงานของนักเรียน (แยกออกมาเพื่อให้ Search ไม่ทำให้ Input เสีย Focus)
   */
  renderStudentProjectsList(state) {
    let projects = state.getProjects();

    if (state.filters.projectSearch) {
      const q = state.filters.projectSearch.toLowerCase();
      projects = projects.filter(p =>
        p.title.toLowerCase().includes(q)
        || p.description.toLowerCase().includes(q)
        || p.advisorName.toLowerCase().includes(q)
      );
    }
    if (state.filters.projectStatus !== 'all') {
      projects = projects.filter(p => p.status === state.filters.projectStatus);
    }

    if (projects.length === 0) {
      return `
        <div class="card text-center" style="padding:var(--space-6);grid-column:1/-1;">
          <p class="text-muted">ไม่พบโครงงานที่ตรงกับเงื่อนไขการค้นหา</p>
        </div>
      `;
    }

    return projects.map(p => `
      <div class="card">
        <div class="card-header">
          <div>
            <h4 class="card-title">${this.escapeHtml(p.title)}</h4>
            <p class="text-muted" style="font-size:var(--font-size-xs);margin-bottom:0;">
              ครูที่ปรึกษา: ${this.escapeHtml(p.advisorName)}
            </p>
          </div>
          ${this.renderStatusBadge(p.status, p.statusLabel)}
        </div>
        <div class="card-body">
          <p style="font-size:var(--font-size-xs);color:var(--color-text-muted);margin-bottom:var(--space-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
            ${this.escapeHtml(p.description)}
          </p>
          <div class="progress-header">
            <span class="text-muted">ความคืบหน้า</span>
            <span class="font-bold text-primary">${p.progress}%</span>
          </div>
          <div class="progress-container">
            <div class="progress-bar-fill" style="width: ${p.progress}%;"></div>
          </div>
        </div>
        <div class="card-footer">
          <span class="text-muted" style="font-size:var(--font-size-xs);margin-right:auto;">
            📅 กำหนดส่ง: ${this.escapeHtml(p.deadline)}
          </span>
          <button type="button" class="btn btn-secondary btn-sm action-edit-project" data-id="${p.id}">แก้ไข</button>
          <button type="button" class="btn btn-outline btn-sm action-view-project" data-id="${p.id}">ดูรายละเอียด</button>
        </div>
      </div>
    `).join('');
  },

  /**
   * 5.3 หน้ารายการโครงงาน (FR-02, FR-08)
   */
  renderStudentProjects(state) {
    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-view="student-dashboard" title="กลับหน้าหลัก">←</button>
          <span class="sub-header-title">โครงงานของฉัน</span>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-view="student-add-project">+ เพิ่มโครงงาน</button>
      </div>

      <div class="search-filter-section">
        <div class="search-input-wrapper">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input type="text" id="input-search-project" class="form-control search-input" placeholder="ค้นหาชื่อโครงงาน หรือครูที่ปรึกษา..." value="${this.escapeHtml(state.filters.projectSearch)}">
        </div>
        <select id="select-filter-project-status" class="form-control filter-select" aria-label="กรองสถานะโครงงาน">
          <option value="all" ${state.filters.projectStatus === 'all' ? 'selected' : ''}>สถานะทั้งหมด</option>
          <option value="pending" ${state.filters.projectStatus === 'pending' ? 'selected' : ''}>รอดำเนินการ</option>
          <option value="in_progress" ${state.filters.projectStatus === 'in_progress' ? 'selected' : ''}>กำลังดำเนินการ</option>
          <option value="review" ${state.filters.projectStatus === 'review' ? 'selected' : ''}>รอตรวจสอบ</option>
          <option value="completed" ${state.filters.projectStatus === 'completed' ? 'selected' : ''}>เสร็จสิ้น</option>
        </select>
      </div>

      <div class="projects-grid" id="student-projects-list-container">
        ${this.renderStudentProjectsList(state)}
      </div>
    `;
  },

  /**
   * 5.4 หน้าเพิ่ม/แก้ไขข้อมูลโครงงาน (FR-02)
   */
  renderProjectForm(state, mode = 'add') {
    const isEdit = mode === 'edit';
    const editingProject = isEdit
      ? state.data.projects.find(p => p.id === (state.editingProjectId || state.selectedProjectId))
      : null;
    const advisors = state.getAdvisors();
    const categories = state.getCategories();

    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-view="${isEdit ? 'student-project-detail' : 'student-projects'}" title="ย้อนกลับ">←</button>
          <span class="sub-header-title">${isEdit ? 'แก้ไขข้อมูลโครงงาน' : 'เพิ่มโครงงาน'}</span>
        </div>
      </div>

      <div style="max-width:600px;margin:0 auto;">
        <div class="form-card">
          <div class="simulation-alert-box">
            <div class="simulation-alert-icon" aria-hidden="true">ℹ️</div>
            <div>
              <strong>โหมดจำลอง Frontend:</strong> ข้อมูลที่กรอกจะถูกตรวจสอบความถูกต้องและแสดงผลบนหน้าจอชั่วคราวเท่านั้น ยังไม่มีการบันทึกลงฐานข้อมูลจริง
            </div>
          </div>

          <form id="form-project" action="process-form.php" method="POST" data-mode="${isEdit ? 'edit' : 'add'}" novalidate>
            <input type="hidden" name="formType" value="project">
            <input type="hidden" name="mode" value="${isEdit ? 'edit' : 'add'}">
            <input type="hidden" name="projectId" value="${editingProject ? this.escapeHtml(editingProject.id) : ''}">

            <div class="form-group">
              <label class="form-label" for="project-title">ชื่อโครงงาน <span class="required-star">*</span></label>
              <input type="text" id="project-title" name="title" class="form-control" placeholder="ระบุชื่อโครงงานอย่างน้อย 5 ตัวอักษร" value="${editingProject ? this.escapeHtml(editingProject.title) : ''}" required>
            </div>

            <div class="form-group">
              <label class="form-label" for="project-desc">รายละเอียดโครงงาน</label>
              <textarea id="project-desc" name="description" class="form-control" placeholder="อธิบายวัตถุประสงค์และขอบเขตโครงงาน...">${editingProject ? this.escapeHtml(editingProject.description) : ''}</textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="project-category">หมวดหมู่โครงงาน</label>
              <select id="project-category" name="category" class="form-control">
                ${categories.map(c => `
                  <option value="${this.escapeHtml(c)}" ${editingProject && editingProject.category === c ? 'selected' : ''}>${this.escapeHtml(c)}</option>
                `).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="project-advisor">ครูที่ปรึกษา <span class="required-star">*</span></label>
              <select id="project-advisor" name="advisorId" class="form-control" required>
                <option value="">-- เลือกครูที่ปรึกษา --</option>
                ${advisors.map(a => `
                  <option value="${a.id}" ${editingProject && editingProject.advisorId === a.id ? 'selected' : ''}>${this.escapeHtml(a.name)} (${this.escapeHtml(a.department)})</option>
                `).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="project-deadline">กำหนดส่ง <span class="required-star">*</span></label>
              <input type="date" id="project-deadline" name="deadline" class="form-control" value="${editingProject ? this.escapeHtml(editingProject.deadline) : ''}" required>
            </div>

            <div class="btn-group" style="margin-top:var(--space-5);">
              <button type="button" class="btn btn-secondary" data-view="${isEdit ? 'student-project-detail' : 'student-projects'}">ยกเลิก</button>
              <button type="submit" class="btn btn-primary">${isEdit ? 'ตรวจสอบและจำลองการแก้ไข' : 'ตรวจสอบและจำลองการบันทึก'}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  /**
   * 5.5 หน้ารายละเอียดโครงงาน (FR-02, FR-03, FR-04, FR-05, FR-07)
   */
  renderProjectDetail(state) {
    const project = state.getCurrentProject();
    if (!project) {
      return `<div class="card text-center"><p class="text-muted">ไม่พบข้อมูลโครงงาน</p></div>`;
    }

    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-view="${state.currentRole === 'advisor' ? 'advisor-dashboard' : 'student-projects'}" title="ย้อนกลับ">←</button>
          <span class="sub-header-title">รายละเอียดโครงงาน</span>
        </div>
        ${this.renderStatusBadge(project.status, project.statusLabel)}
      </div>

      <div class="detail-layout-grid">
        <div>
          <div class="card">
            <h3 style="font-size:var(--font-size-lg);margin-bottom:var(--space-2);">${this.escapeHtml(project.title)}</h3>
            <p style="font-size:var(--font-size-sm);color:var(--color-text-muted);margin-bottom:var(--space-3);">
              ${this.escapeHtml(project.description)}
            </p>

            <div class="progress-header">
              <span class="text-muted">ความคืบหน้า</span>
              <span class="font-bold text-primary">${project.progress}%</span>
            </div>
            <div class="progress-container" style="height:12px;margin-bottom:var(--space-4);">
              <div class="progress-bar-fill" style="width: ${project.progress}%;"></div>
            </div>

            ${state.currentRole === 'student' ? `
              <div class="btn-group">
                <button type="button" class="btn btn-outline action-progress-project" data-id="${project.id}">
                  📝 บันทึกความคืบหน้า
                </button>
                <button type="button" class="btn btn-primary action-submit-project" data-id="${project.id}">
                  📤 ส่งงาน
                </button>
                <button type="button" class="btn btn-secondary action-edit-project" data-id="${project.id}">
                  ✏️ แก้ไขข้อมูล
                </button>
              </div>
            ` : `
              <div class="btn-group">
                <button type="button" class="btn btn-outline" data-view="advisor-dashboard">
                  ← กลับหน้ารายการโครงงาน
                </button>
              </div>
            `}
          </div>

          <div class="card">
            <h4 style="font-size:var(--font-size-base);margin-bottom:var(--space-3);">ข้อมูลโครงงาน</h4>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3);font-size:var(--font-size-sm);">
              <div>
                <span class="text-muted">นักเรียนผู้พัฒนา</span>
                <p class="font-bold">${this.escapeHtml(project.studentName)}</p>
              </div>
              <div>
                <span class="text-muted">ครูที่ปรึกษา</span>
                <p class="font-bold">${this.escapeHtml(project.advisorName)}</p>
              </div>
              <div>
                <span class="text-muted">หมวดหมู่วิชา</span>
                <p>${this.escapeHtml(project.category || 'ทั่วไป')}</p>
              </div>
              <div>
                <span class="text-muted">กำหนดส่ง</span>
                <p class="text-primary font-bold">${this.escapeHtml(project.deadline)}</p>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h4 style="font-size:var(--font-size-base);margin-bottom:0;">ไฟล์ที่ส่งและผลตรวจ/ข้อเสนอแนะ</h4>
            </div>
            ${project.submissions && project.submissions.length > 0 ? project.submissions.map(sub => `
              <div class="submission-item-box">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:var(--space-2);margin-bottom:var(--space-2);">
                  <div>
                    <h5 style="font-size:var(--font-size-sm);margin-bottom:2px;">${this.escapeHtml(sub.title)}</h5>
                    <span style="font-size:var(--font-size-xs);color:var(--color-text-muted);">
                      📄 ${this.escapeHtml(sub.filename)} (${this.escapeHtml(sub.fileSize)}) • ส่งเมื่อ ${this.escapeHtml(sub.uploadedAt)}
                    </span>
                  </div>
                  ${this.renderStatusBadge(sub.reviewStatus, sub.reviewStatusLabel)}
                </div>

                ${sub.feedback ? `
                  <div class="feedback-callout">
                    <strong style="color:var(--color-primary);">ข้อเสนอแนะจากครูที่ปรึกษา:</strong> ${this.escapeHtml(sub.feedback)}
                    <div style="color:var(--color-text-muted);margin-top:2px;">ตรวจเมื่อ: ${this.escapeHtml(sub.reviewedAt || '-')}</div>
                  </div>
                ` : `
                  <div style="font-size:var(--font-size-xs);color:var(--color-text-muted);margin-top:4px;">
                    ⏳ รอครูตรวจสอบ
                  </div>
                `}

                ${state.currentRole === 'advisor' ? `
                  <div style="margin-top:var(--space-3);display:flex;justify-content:flex-end;">
                    <button type="button" class="btn btn-primary btn-sm action-review-submission" data-project-id="${project.id}" data-submission-id="${sub.id}">
                      🔍 ตรวจสอบงานชิ้นนี้
                    </button>
                  </div>
                ` : ''}
              </div>
            `).join('') : `
              <p class="text-muted" style="font-size:var(--font-size-sm);margin-bottom:0;">ยังไม่มีการส่งไฟล์งาน</p>
            `}
          </div>
        </div>

        <div>
          <div class="card">
            <h4 style="font-size:var(--font-size-base);margin-bottom:var(--space-3);">ประวัติความคืบหน้า</h4>
            <div class="timeline-list">
              ${project.progressHistory && project.progressHistory.length > 0 ? project.progressHistory.map(ph => `
                <div class="timeline-item">
                  <div class="timeline-marker"></div>
                  <div class="timeline-header">
                    <span class="timeline-title">${ph.percentage}%</span>
                    <span class="timeline-date">${this.escapeHtml(ph.updatedAt)}</span>
                  </div>
                  <p class="timeline-desc">${this.escapeHtml(ph.details)}</p>
                </div>
              `).join('') : `
                <p class="text-muted" style="font-size:var(--font-size-xs);">ยังไม่มีประวัติการอัปเดต</p>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * 5.6 หน้าบันทึกความคืบหน้า (FR-03)
   */
  renderUpdateProgress(state) {
    const project = state.getCurrentProject();
    const today = new Date().toISOString().split('T')[0];

    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn action-view-project" data-id="${project.id}" title="ย้อนกลับ">←</button>
          <span class="sub-header-title">บันทึกความคืบหน้า</span>
        </div>
      </div>

      <div style="max-width:540px;margin:0 auto;">
        <div class="form-card">
          <div style="margin-bottom:var(--space-4);padding-bottom:var(--space-3);border-bottom:1px solid var(--color-border);">
            <span class="text-muted" style="font-size:var(--font-size-xs);">โครงงาน</span>
            <h4 style="font-size:var(--font-size-base);margin-top:2px;">${this.escapeHtml(project.title)}</h4>
            <span class="text-muted" style="font-size:var(--font-size-xs);">ความคืบหน้าล่าสุด: <strong>${project.progress}%</strong></span>
          </div>

          <form id="form-update-progress" action="process-form.php" method="POST" novalidate>
            <input type="hidden" name="formType" value="update_progress">
            <input type="hidden" name="projectId" value="${project.id}">

            <div class="form-group">
              <label class="form-label" for="progress-percentage">เปอร์เซ็นต์ความคืบหน้า <span class="required-star">*</span></label>
              <div style="display:flex;align-items:center;gap:var(--space-2);">
                <input type="number" id="progress-percentage" name="percentage" class="form-control" min="0" max="100" step="1" placeholder="0 - 100" value="${project.progress}" style="max-width:140px;" required>
                <span style="font-size:var(--font-size-lg);font-weight:600;">%</span>
              </div>
              <span class="form-hint">ระบุตัวเลขจำนวนเต็มระหว่าง 0 ถึง 100</span>
            </div>

            <div class="form-group">
              <label class="form-label" for="progress-details">รายละเอียดที่ดำเนินการ <span class="required-star">*</span></label>
              <textarea id="progress-details" name="details" class="form-control" placeholder="ระบุความก้าวหน้าและสิ่งที่ได้ดำเนินการ..." required></textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="progress-date">วันที่อัปเดต <span class="required-star">*</span></label>
              <input type="date" id="progress-date" name="updatedAt" class="form-control" value="${today}" required>
            </div>

            <div class="btn-group" style="margin-top:var(--space-5);">
              <button type="button" class="btn btn-secondary action-view-project" data-id="${project.id}">ยกเลิก</button>
              <button type="submit" class="btn btn-primary">ตรวจสอบและจำลองการบันทึก</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  /**
   * 5.7 หน้าส่งงาน / อัปโหลดไฟล์ (FR-04)
   */
  renderSubmitWork(state) {
    const project = state.getCurrentProject();

    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn action-view-project" data-id="${project.id}" title="ย้อนกลับ">←</button>
          <span class="sub-header-title">ส่งงาน</span>
        </div>
      </div>

      <div style="max-width:540px;margin:0 auto;">
        <div class="form-card">
          <div style="margin-bottom:var(--space-4);padding-bottom:var(--space-3);border-bottom:1px solid var(--color-border);">
            <span class="text-muted" style="font-size:var(--font-size-xs);">โครงงาน</span>
            <h4 style="font-size:var(--font-size-base);margin-top:2px;">${this.escapeHtml(project.title)}</h4>
          </div>

          <form id="form-submit-work" action="process-form.php" method="POST" enctype="multipart/form-data" novalidate>
            <input type="hidden" name="formType" value="submit_work">
            <input type="hidden" name="projectId" value="${project.id}">

            <div class="form-group">
              <label class="form-label" for="submit-title">หัวข้องาน / รายการที่ส่ง <span class="required-star">*</span></label>
              <input type="text" id="submit-title" name="title" class="form-control" placeholder="เช่น ส่งเอกสารบทที่ 1-3" required>
            </div>

            <div class="form-group">
              <label class="form-label" for="submit-file-input">แนบไฟล์ผลงาน <span class="required-star">*</span></label>
              <div class="file-upload-zone" id="file-drop-zone">
                <input type="file" id="submit-file-input" name="file" class="hidden-file-input" accept=".pdf,.docx,.zip">
                <div class="file-upload-icon" aria-hidden="true">📂</div>
                <div class="file-upload-text"><strong>แตะเพื่อเลือกไฟล์</strong> หรือลากไฟล์มาวางที่นี่</div>
                <div class="file-upload-hint">อนุญาตเฉพาะ .pdf, .docx, .zip ขนาดไม่เกิน 10 MB</div>
              </div>

              <div id="file-selected-box" class="selected-file-preview hidden">
                <div class="file-meta-info">
                  <span class="file-meta-icon" aria-hidden="true">📄</span>
                  <div>
                    <div id="selected-file-name" class="file-meta-name">-</div>
                    <div id="selected-file-size" class="file-meta-size">-</div>
                  </div>
                </div>
                <button type="button" id="btn-remove-file" class="btn btn-danger-outline btn-sm">ลบไฟล์</button>
              </div>
            </div>

            <div class="simulation-alert-box">
              <div class="simulation-alert-icon" aria-hidden="true">ℹ️</div>
              <div>
                <strong>ตรวจสอบไฟล์ก่อนส่ง:</strong> ระบบจะตรวจสอบชนิดและขนาดไฟล์บนเบราว์เซอร์ และจำลองรายการส่งงานในโหมด Prototype โดยยังไม่มีการอัปโหลดขึ้นเซิร์ฟเวอร์จริง
              </div>
            </div>

            <div class="btn-group">
              <button type="button" class="btn btn-secondary action-view-project" data-id="${project.id}">ยกเลิก</button>
              <button type="submit" class="btn btn-primary">ยืนยันส่งงาน (จำลอง)</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  /**
   * ส่วนรายการโครงงานของครูที่ปรึกษา (แยกออกเพื่อไม่ให้ช่องค้นหาเสีย Focus)
   */
  renderAdvisorProjectsList(state) {
    let filteredProjects = state.getProjects();

    if (state.filters.teacherSearch) {
      const q = state.filters.teacherSearch.toLowerCase();
      filteredProjects = filteredProjects.filter(p =>
        p.title.toLowerCase().includes(q) || p.studentName.toLowerCase().includes(q)
      );
    }
    if (state.filters.teacherStatus !== 'all') {
      filteredProjects = filteredProjects.filter(p => p.status === state.filters.teacherStatus);
    }

    if (filteredProjects.length === 0) {
      return `
        <div class="card text-center" style="padding:var(--space-6);grid-column:1/-1;">
          <p class="text-muted">ไม่พบโครงงานตามเงื่อนไขที่ค้นหา</p>
        </div>
      `;
    }

    return filteredProjects.map(p => {
      const hasPendingSub = p.submissions.some(s => s.reviewStatus === 'review');
      return `
        <div class="card">
          <div class="card-header">
            <div>
              <h4 class="card-title">${this.escapeHtml(p.title)}</h4>
              <p class="text-muted" style="font-size:var(--font-size-xs);margin-bottom:0;">
                นักเรียน: <strong>${this.escapeHtml(p.studentName)}</strong>
              </p>
            </div>
            ${this.renderStatusBadge(p.status, p.statusLabel)}
          </div>
          <div class="card-body">
            <div class="progress-header">
              <span class="text-muted">ความคืบหน้า</span>
              <span class="font-bold text-primary">${p.progress}%</span>
            </div>
            <div class="progress-container">
              <div class="progress-bar-fill" style="width: ${p.progress}%;"></div>
            </div>

            ${hasPendingSub ? `
              <div style="margin-top:var(--space-2);background:var(--status-review-bg);border:1px solid var(--status-review-border);padding:4px 10px;border-radius:var(--radius-sm);font-size:var(--font-size-xs);color:var(--status-review);font-weight:500;">
                📥 มีไฟล์งานรอการตรวจสอบ
              </div>
            ` : ''}
          </div>
          <div class="card-footer">
            <button type="button" class="btn btn-outline btn-sm action-view-project" data-id="${p.id}">ดูรายละเอียด</button>
            <button type="button" class="btn btn-primary btn-sm action-review-project-direct" data-id="${p.id}">
              ${hasPendingSub ? '🔍 ตรวจงาน' : 'เปิดดูงานส่ง'}
            </button>
          </div>
        </div>
      `;
    }).join('');
  },

  /**
   * 5.8 หน้าครู: ภาพรวมและรายการโครงงาน (FR-05, FR-07, FR-08)
   */
  renderAdvisorDashboard(state) {
    const projects = state.getProjects();
    const totalCount = projects.length;
    const pendingReviewCount = projects.filter(p =>
      p.status === 'review' || p.submissions.some(s => s.reviewStatus === 'review')
    ).length;
    const inProgressCount = projects.filter(p => p.status === 'in_progress').length;
    const completedCount = projects.filter(p => p.status === 'completed').length;

    return `
      <div class="welcome-banner">
        <h2 class="welcome-title">ภาพรวมครูที่ปรึกษา</h2>
        <p class="welcome-subtitle">${this.escapeHtml(state.currentUser.name)} | ${this.escapeHtml(state.currentUser.department)}</p>
      </div>

      <h3 style="font-size:var(--font-size-md);margin-bottom:var(--space-2);">ภาพรวมโครงงานที่ดูแล</h3>
      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-label">ทั้งหมด</div>
          <div class="stat-number">${totalCount}</div>
        </div>
        <div class="stat-card stat-accent">
          <div class="stat-label">รอตรวจ</div>
          <div class="stat-number">${pendingReviewCount}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">กำลังดำเนินการ</div>
          <div class="stat-number">${inProgressCount}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">เสร็จสิ้น</div>
          <div class="stat-number">${completedCount}</div>
        </div>
      </div>

      <div class="search-filter-section">
        <div class="search-input-wrapper">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input type="text" id="input-teacher-search" class="form-control search-input" placeholder="ค้นหาชื่อโครงงาน หรือชื่อนักเรียน..." value="${this.escapeHtml(state.filters.teacherSearch)}">
        </div>
        <select id="select-teacher-status" class="form-control filter-select" aria-label="กรองสถานะโครงงาน">
          <option value="all" ${state.filters.teacherStatus === 'all' ? 'selected' : ''}>สถานะทั้งหมด</option>
          <option value="pending" ${state.filters.teacherStatus === 'pending' ? 'selected' : ''}>รอดำเนินการ</option>
          <option value="in_progress" ${state.filters.teacherStatus === 'in_progress' ? 'selected' : ''}>กำลังดำเนินการ</option>
          <option value="review" ${state.filters.teacherStatus === 'review' ? 'selected' : ''}>รอตรวจสอบ</option>
          <option value="completed" ${state.filters.teacherStatus === 'completed' ? 'selected' : ''}>เสร็จสิ้น</option>
        </select>
      </div>

      <h3 style="font-size:var(--font-size-md);margin-bottom:var(--space-2);">รายการโครงงาน</h3>
      <div class="projects-grid" id="advisor-projects-list-container">
        ${this.renderAdvisorProjectsList(state)}
      </div>
    `;
  },

  /**
   * 5.9 หน้าครู: ตรวจสอบงานและให้ข้อเสนอแนะ (FR-05)
   */
  renderAdvisorReview(state) {
    const project = state.getCurrentProject();
    if (!project) return `<div class="card"><p>ไม่พบโครงงาน</p></div>`;

    const submission = project.submissions.find(s => s.id === state.selectedSubmissionId) || project.submissions[0];

    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-view="advisor-dashboard" title="ย้อนกลับ">←</button>
          <span class="sub-header-title">ตรวจสอบงาน</span>
        </div>
      </div>

      <div style="max-width:580px;margin:0 auto;">
        <div class="form-card">
          <div style="margin-bottom:var(--space-4);padding-bottom:var(--space-3);border-bottom:1px solid var(--color-border);">
            <span class="text-muted" style="font-size:var(--font-size-xs);">โครงงาน</span>
            <h4 style="font-size:var(--font-size-base);margin-top:2px;">${this.escapeHtml(project.title)}</h4>
            <span class="text-muted" style="font-size:var(--font-size-xs);">นักเรียน: <strong>${this.escapeHtml(project.studentName)}</strong></span>
          </div>

          ${submission ? `
            <div class="submission-item-box" style="margin-bottom:var(--space-4);">
              <div style="font-size:var(--font-size-sm);font-weight:600;margin-bottom:4px;">
                ${this.escapeHtml(submission.title)}
              </div>
              <div style="font-size:var(--font-size-xs);color:var(--color-text-muted);margin-bottom:var(--space-2);">
                📄 ${this.escapeHtml(submission.filename)} (${this.escapeHtml(submission.fileSize)}) • วันที่ส่ง: ${this.escapeHtml(submission.uploadedAt)}
              </div>
              <button type="button" class="btn btn-outline btn-sm action-mock-preview-file" data-sub-id="${submission.id}">
                👀 เปิดดู / ดาวน์โหลดไฟล์ (จำลอง)
              </button>
            </div>

            <form id="form-review-submission" action="process-form.php" method="POST" novalidate>
              <input type="hidden" name="formType" value="review_submission">
              <input type="hidden" name="projectId" value="${project.id}">
              <input type="hidden" name="submissionId" value="${submission.id}">

              <div class="form-group">
                <label class="form-label">ผลการตรวจ <span class="required-star">*</span></label>
                <div class="radio-group-container">
                  <label class="radio-card-label radio-passed">
                    <input type="radio" name="reviewStatus" value="passed" ${submission.reviewStatus === 'passed' ? 'checked' : ''} required>
                    <span>✅ ผ่าน</span>
                  </label>
                  <label class="radio-card-label radio-revision">
                    <input type="radio" name="reviewStatus" value="revision" ${submission.reviewStatus === 'revision' ? 'checked' : ''}>
                    <span>✏️ ต้องแก้ไข</span>
                  </label>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="review-feedback">ข้อเสนอแนะ</label>
                <textarea id="review-feedback" name="feedback" class="form-control" placeholder="ระบุคำแนะนำหรือจุดที่ต้องแก้ไข...">${this.escapeHtml(submission.feedback || '')}</textarea>
                <span class="form-hint">จำเป็นต้องกรอกข้อเสนอแนะเมื่อเลือกผลการตรวจ "ต้องแก้ไข"</span>
              </div>

              <div class="btn-group" style="margin-top:var(--space-5);">
                <button type="button" class="btn btn-secondary" data-view="advisor-dashboard">ยกเลิก</button>
                <button type="submit" class="btn btn-primary">ตรวจสอบและจำลองบันทึกผล</button>
              </div>
            </form>
          ` : `
            <p class="text-muted text-center">ยังไม่มีรายการไฟล์ที่นักเรียนส่งเข้ามาตรวจสอบ</p>
            <button type="button" class="btn btn-secondary btn-block" data-view="advisor-dashboard">กลับหน้าหลักครู</button>
          `}
        </div>
      </div>
    `;
  },

  /**
   * 5.10 หน้าแจ้งเตือน (FR-06)
   */
  renderNotifications(state) {
    let notifs = state.getNotifications();
    if (state.filters.notificationFilter === 'unread') {
      notifs = notifs.filter(n => !n.read);
    }

    const backView = state.currentRole === 'advisor'
      ? 'advisor-dashboard'
      : (state.currentRole === 'admin' ? 'admin-users' : 'student-dashboard');

    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-view="${backView}" title="ย้อนกลับ">←</button>
          <span class="sub-header-title">การแจ้งเตือน</span>
        </div>
      </div>

      <div style="max-width:640px;margin:0 auto;">
        <div class="notif-tabs">
          <button type="button" class="notif-tab-btn ${state.filters.notificationFilter === 'all' ? 'active' : ''}" data-filter="all">ทั้งหมด</button>
          <button type="button" class="notif-tab-btn ${state.filters.notificationFilter === 'unread' ? 'active' : ''}" data-filter="unread">ยังไม่อ่าน</button>
        </div>

        <div id="notifications-list-container">
          ${notifs.length > 0 ? notifs.map(n => `
            <div class="notif-item ${!n.read ? 'unread' : ''}" data-id="${n.id}">
              <div class="notif-icon-box" aria-hidden="true">${n.icon || '🔔'}</div>
              <div class="notif-body">
                <div class="notif-title">${this.escapeHtml(n.title)}</div>
                <div class="notif-msg">${this.escapeHtml(n.message)}</div>
                <div class="notif-time">${this.escapeHtml(n.time)}</div>
              </div>
              ${!n.read ? `
                <button type="button" class="btn btn-outline btn-sm action-mark-read" data-id="${n.id}">
                  อ่านแล้ว
                </button>
              ` : ''}
            </div>
          `).join('') : `
            <div class="card text-center" style="padding:var(--space-6);">
              <p class="text-muted" style="margin-bottom:0;">ไม่มีรายการแจ้งเตือน</p>
            </div>
          `}
        </div>
      </div>
    `;
  },

  /**
   * 5.11 หน้ารายงานผลสำหรับครู (FR-09)
   */
  renderAdvisorReport(state) {
    const projects = state.getProjects();
    const selectedProject = state.getCurrentProject();
    const start = state.filters.reportStartDate;
    const end = state.filters.reportEndDate;
    const settings = state.data.settings || {};

    const filteredHistory = selectedProject
      ? selectedProject.progressHistory.filter(ph => {
          if (start && ph.updatedAt < start) return false;
          if (end && ph.updatedAt > end) return false;
          return true;
        })
      : [];

    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-view="advisor-dashboard" title="ย้อนกลับ">←</button>
          <span class="sub-header-title">รายงานผลโครงงาน</span>
        </div>
      </div>

      <div style="max-width:740px;margin:0 auto;">
        <div class="card no-print">
          <div class="form-group">
            <label class="form-label" for="report-select-project">เลือกโครงงาน</label>
            <select id="report-select-project" class="form-control">
              ${projects.map(p => `
                <option value="${p.id}" ${selectedProject && p.id === selectedProject.id ? 'selected' : ''}>${this.escapeHtml(p.title)} (${this.escapeHtml(p.studentName)})</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">ช่วงเวลารายงาน (ถ้ามี)</label>
            <div style="display:flex;gap:var(--space-2);flex-wrap:wrap;align-items:center;">
              <input type="date" id="report-start-date" class="form-control" style="flex:1;min-width:140px;" value="${this.escapeHtml(start)}">
              <span>ถึง</span>
              <input type="date" id="report-end-date" class="form-control" style="flex:1;min-width:140px;" value="${this.escapeHtml(end)}">
            </div>
          </div>
        </div>

        ${selectedProject ? `
          <div class="card" id="printable-report-card" style="padding:var(--space-6);">
            <div class="report-print-header">
              <h2>รายงานผลการติดตามความคืบหน้าโครงงานนักเรียน</h2>
              <p>${this.escapeHtml(settings.schoolName || 'โรงเรียนสาธิตการเรียนรู้ดิจิทัล')} • ภาคเรียนที่ ${this.escapeHtml(settings.semester || '2')} ปีการศึกษา ${this.escapeHtml(settings.academicYear || '2569')}</p>
            </div>

            <div style="border-bottom:2px solid var(--color-primary);padding-bottom:var(--space-3);margin-bottom:var(--space-4);">
              <h3 style="font-size:var(--font-size-lg);color:var(--color-primary);">${this.escapeHtml(selectedProject.title)}</h3>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-2);margin-top:var(--space-2);font-size:var(--font-size-sm);">
                <div>นักเรียนผู้พัฒนา: <strong>${this.escapeHtml(selectedProject.studentName)}</strong></div>
                <div>ครูที่ปรึกษา: <strong>${this.escapeHtml(selectedProject.advisorName)}</strong></div>
                <div>สถานะ: <strong>${this.escapeHtml(selectedProject.statusLabel)}</strong></div>
                <div>ความคืบหน้าล่าสุด: <strong>${selectedProject.progress}%</strong></div>
                <div style="grid-column:1/-1;color:var(--color-text-muted);font-size:var(--font-size-xs);">
                  ช่วงเวลาที่แสดงผล: ${this.escapeHtml(start || '-')} ถึง ${this.escapeHtml(end || '-')}
                </div>
              </div>
            </div>

            <h4 style="font-size:var(--font-size-base);margin-bottom:var(--space-2);">ประวัติการอัปเดต</h4>
            <div class="table-responsive" style="margin-bottom:var(--space-4);">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>วันที่</th>
                    <th>ความคืบหน้า</th>
                    <th>รายละเอียด</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredHistory.length > 0 ? filteredHistory.map(ph => `
                    <tr>
                      <td>${this.escapeHtml(ph.updatedAt)}</td>
                      <td><strong>${ph.percentage}%</strong></td>
                      <td>${this.escapeHtml(ph.details)}</td>
                    </tr>
                  `).join('') : `
                    <tr><td colspan="3" class="text-center text-muted">ไม่พบประวัติในช่วงเวลาที่เลือก</td></tr>
                  `}
                </tbody>
              </table>
            </div>

            <h4 style="font-size:var(--font-size-base);margin-bottom:var(--space-2);">เอกสารและผลตรวจ</h4>
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>รายการที่ส่ง</th>
                    <th>ไฟล์</th>
                    <th>ผลตรวจ</th>
                    <th>ข้อเสนอแนะ</th>
                  </tr>
                </thead>
                <tbody>
                  ${selectedProject.submissions.length > 0 ? selectedProject.submissions.map(sub => `
                    <tr>
                      <td>${this.escapeHtml(sub.title)}</td>
                      <td>${this.escapeHtml(sub.filename)}</td>
                      <td>${this.renderStatusBadge(sub.reviewStatus, sub.reviewStatusLabel)}</td>
                      <td>${this.escapeHtml(sub.feedback || '-')}</td>
                    </tr>
                  `).join('') : `
                    <tr><td colspan="4" class="text-center text-muted">ยังไม่มีการส่งเอกสาร</td></tr>
                  `}
                </tbody>
              </table>
            </div>

            <div style="margin-top:var(--space-6);display:flex;justify-content:space-between;border-top:1px dashed var(--color-border);padding-top:var(--space-4);font-size:var(--font-size-xs);color:var(--color-text-muted);">
              <div>พิมพ์จากโหมดจำลอง Frontend เมื่อ: ${new Date().toLocaleDateString('th-TH')}</div>
              <div>ลงชื่อ........................................ ครูที่ปรึกษา</div>
            </div>
          </div>

          <div class="no-print" style="display:flex;justify-content:flex-end;gap:var(--space-2);">
            <button type="button" class="btn btn-primary" id="btn-print-pdf">
              🖨️ ดาวน์โหลดรายงาน PDF / สั่งพิมพ์
            </button>
          </div>
        ` : ''}
      </div>
    `;
  },

  /**
   * ส่วนตารางรายชื่อผู้ใช้สำหรับ Admin (แยกเพื่อไม่ให้ Search เสีย Focus)
   */
  renderAdminUsersTable(state) {
    let users = state.data.users;

    if (state.filters.userSearch) {
      const q = state.filters.userSearch.toLowerCase();
      users = users.filter(u =>
        u.name.toLowerCase().includes(q)
        || u.username.toLowerCase().includes(q)
        || u.email.toLowerCase().includes(q)
      );
    }
    if (state.filters.userRole !== 'all') {
      users = users.filter(u => u.role === state.filters.userRole);
    }

    if (users.length === 0) {
      return `
        <table class="data-table">
          <tbody><tr><td class="text-center text-muted" style="padding:var(--space-5);">ไม่พบผู้ใช้ที่ตรงกับเงื่อนไข</td></tr></tbody>
        </table>
      `;
    }

    return `
      <table class="data-table">
        <thead>
          <tr>
            <th>รหัส</th>
            <th>ชื่อผู้ใช้</th>
            <th>ชื่อ - นามสกุล</th>
            <th>บทบาท</th>
            <th>สถานะ</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td><code>${this.escapeHtml(u.id)}</code></td>
              <td><strong>${this.escapeHtml(u.username)}</strong></td>
              <td>${this.escapeHtml(u.name)}</td>
              <td><span class="status-badge status-inprogress">${this.escapeHtml(u.roleLabel)}</span></td>
              <td>${this.renderStatusBadge(u.status || 'active', u.statusLabel || 'ใช้งาน')}</td>
              <td>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-outline btn-sm action-edit-user" data-id="${u.id}">ดู/แก้ไข</button>
                  <button type="button" class="btn btn-secondary btn-sm action-toggle-user" data-id="${u.id}">
                    ${u.status === 'inactive' ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  },

  /**
   * 5.12 หน้าผู้ดูแลระบบ: จัดการบัญชีผู้ใช้ (Sitemap 3.4)
   */
  renderAdminUsers(state) {
    const totalUsers = state.data.users.length;
    const activeUsers = state.data.users.filter(u => u.status === 'active').length;
    const totalProjects = state.data.projects.length;
    const pendingProjects = state.data.projects.filter(p => p.status === 'review').length;

    return `
      <div class="welcome-banner">
        <h2 class="welcome-title">จัดการบัญชีผู้ใช้ (ผู้ดูแลระบบ)</h2>
        <p class="welcome-subtitle">เพิ่ม แก้ไข และควบคุมสถานะบัญชีผู้ใช้งาน (โหมดจำลอง Frontend)</p>
      </div>

      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-label">ผู้ใช้ทั้งหมด</div>
          <div class="stat-number">${totalUsers}</div>
        </div>
        <div class="stat-card stat-accent">
          <div class="stat-label">บัญชีใช้งานอยู่</div>
          <div class="stat-number">${activeUsers}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">โครงงานในระบบ</div>
          <div class="stat-number">${totalProjects}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">โครงงานรอตรวจ</div>
          <div class="stat-number">${pendingProjects}</div>
        </div>
      </div>

      <div class="search-filter-section">
        <div class="search-input-wrapper">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input type="text" id="input-admin-search" class="form-control search-input" placeholder="ค้นหาชื่อผู้ใช้, ชื่อจริง, อีเมล..." value="${this.escapeHtml(state.filters.userSearch)}">
        </div>
        <select id="select-admin-role" class="form-control filter-select" aria-label="กรองบทบาทผู้ใช้">
          <option value="all" ${state.filters.userRole === 'all' ? 'selected' : ''}>ทุกบทบาท</option>
          <option value="student" ${state.filters.userRole === 'student' ? 'selected' : ''}>นักเรียน</option>
          <option value="advisor" ${state.filters.userRole === 'advisor' ? 'selected' : ''}>ครูที่ปรึกษา</option>
          <option value="admin" ${state.filters.userRole === 'admin' ? 'selected' : ''}>ผู้ดูแลระบบ</option>
        </select>
        <button type="button" class="btn btn-primary" id="btn-admin-add-user">+ เพิ่มบัญชีผู้ใช้</button>
      </div>

      <div class="table-responsive" id="admin-users-table-container">
        ${this.renderAdminUsersTable(state)}
      </div>
    `;
  },

  /**
   * หน้าผู้ดูแลระบบ: จัดการข้อมูลพื้นฐาน (Sitemap 3.4)
   */
  renderAdminMasterData(state) {
    const settings = state.data.settings || {};
    const categories = state.getCategories();

    return `
      <div class="sub-header-bar">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-view="admin-users" title="ย้อนกลับ">←</button>
          <span class="sub-header-title">จัดการข้อมูลพื้นฐาน</span>
        </div>
      </div>

      <div style="max-width:680px;margin:0 auto;">
        <div class="form-card" style="margin-bottom:var(--space-4);">
          <h3 style="font-size:var(--font-size-md);margin-bottom:var(--space-3);">ข้อมูลปีการศึกษาและสถานศึกษา</h3>
          <form id="form-admin-settings" action="process-form.php" method="POST" novalidate>
            <input type="hidden" name="formType" value="admin_settings">
            <div class="form-group">
              <label class="form-label" for="setting-school">ชื่อสถานศึกษา <span class="required-star">*</span></label>
              <input type="text" id="setting-school" name="schoolName" class="form-control" value="${this.escapeHtml(settings.schoolName || '')}" required>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3);">
              <div class="form-group">
                <label class="form-label" for="setting-year">ปีการศึกษา <span class="required-star">*</span></label>
                <input type="text" id="setting-year" name="academicYear" class="form-control" value="${this.escapeHtml(settings.academicYear || '2569')}" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="setting-semester">ภาคเรียน <span class="required-star">*</span></label>
                <select id="setting-semester" name="semester" class="form-control">
                  <option value="1" ${settings.semester === '1' ? 'selected' : ''}>ภาคเรียนที่ 1</option>
                  <option value="2" ${settings.semester === '2' ? 'selected' : ''}>ภาคเรียนที่ 2</option>
                  <option value="3" ${settings.semester === '3' ? 'selected' : ''}>ภาคฤดูร้อน</option>
                </select>
              </div>
            </div>
            <button type="submit" class="btn btn-primary">ตรวจสอบและจำลองบันทึกตั้งค่า</button>
          </form>
        </div>

        <div class="card">
          <h3 style="font-size:var(--font-size-md);margin-bottom:var(--space-2);">หมวดหมู่โครงงาน</h3>
          <p class="text-muted" style="font-size:var(--font-size-xs);margin-bottom:var(--space-3);">
            รายการหมวดหมู่สำหรับให้นักเรียนเลือกเมื่อเพิ่มหรือแก้ไขโครงงาน (จำลองในหน่วยความจำ)
          </p>

          <form id="form-add-category" action="process-form.php" method="POST" style="display:flex;gap:var(--space-2);margin-bottom:var(--space-3);" novalidate>
            <input type="hidden" name="formType" value="add_category">
            <input type="text" id="input-new-category" name="categoryName" class="form-control" placeholder="เพิ่มชื่อหมวดหมู่ใหม่...">
            <button type="submit" class="btn btn-outline">+ เพิ่ม</button>
          </form>

          <div class="tag-list">
            ${categories.map(cat => `
              <span class="tag-chip">
                <span>${this.escapeHtml(cat)}</span>
                <button type="button" class="tag-remove-btn action-remove-category" data-category="${this.escapeHtml(cat)}" aria-label="ลบหมวดหมู่ ${this.escapeHtml(cat)}">&times;</button>
              </span>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }
};

window.UI = UI;
