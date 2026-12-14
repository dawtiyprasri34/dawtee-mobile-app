/**
 * app.js
 * Main Application Controller for Student Project Tracking System
 * จัดการ Router, RBAC Guard, Event Delegation, Search (ไม่เสีย Focus), Drag & Drop และ Form Handling
 */

document.addEventListener('DOMContentLoaded', () => {
  const state = window.appState;
  const mainContent = document.getElementById('main-content-body');

  /**
   * เรนเดอร์หน้าจอตาม state.currentView
   */
  function renderCurrentView() {
    UI.renderHeader(state);
    if (!mainContent) return;

    let viewHtml = '';
    switch (state.currentView) {
      case 'login':
        viewHtml = UI.renderLogin(state);
        break;
      case 'profile':
        viewHtml = UI.renderProfile(state);
        break;
      case 'student-dashboard':
        viewHtml = UI.renderStudentDashboard(state);
        break;
      case 'student-projects':
        viewHtml = UI.renderStudentProjects(state);
        break;
      case 'student-add-project':
        viewHtml = UI.renderProjectForm(state, 'add');
        break;
      case 'student-edit-project':
        viewHtml = UI.renderProjectForm(state, 'edit');
        break;
      case 'student-project-detail':
        viewHtml = UI.renderProjectDetail(state);
        break;
      case 'student-update-progress':
        viewHtml = UI.renderUpdateProgress(state);
        break;
      case 'student-submit-work':
        viewHtml = UI.renderSubmitWork(state);
        break;
      case 'advisor-dashboard':
        viewHtml = UI.renderAdvisorDashboard(state);
        break;
      case 'advisor-review':
        viewHtml = UI.renderAdvisorReview(state);
        break;
      case 'advisor-report':
        viewHtml = UI.renderAdvisorReport(state);
        break;
      case 'notifications':
        viewHtml = UI.renderNotifications(state);
        break;
      case 'admin-users':
        viewHtml = UI.renderAdminUsers(state);
        break;
      case 'admin-master-data':
        viewHtml = UI.renderAdminMasterData(state);
        break;
      default:
        viewHtml = UI.renderStudentDashboard(state);
        break;
    }

    mainContent.innerHTML = viewHtml;
    bindViewEvents();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /**
   * Helper: ป้องกันการกดปุ่ม Submit ซ้ำระหว่างจำลองการประมวลผล (NFR-04)
   */
  function runWithSubmitGuard(form, actionFn) {
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      if (submitBtn.disabled) return;
      submitBtn.disabled = true;
      submitBtn.dataset.originalText = submitBtn.textContent;
      submitBtn.textContent = 'กำลังตรวจสอบข้อมูล...';
    }
    try {
      actionFn();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = submitBtn.dataset.originalText || submitBtn.textContent;
      }
    }
  }

  /**
   * ผูก Event Listeners สำหรับองค์ประกอบเฉพาะของหน้าจอปัจจุบัน
   */
  function bindDynamicListEvents() {
    document.querySelectorAll('.action-view-project').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        state.setView('student-project-detail', { projectId: id });
      });
    });

    document.querySelectorAll('.action-edit-project').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        state.setView('student-edit-project', { projectId: id, editingProjectId: id });
      });
    });

    document.querySelectorAll('.action-progress-project').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        state.setView('student-update-progress', { projectId: id });
      });
    });

    document.querySelectorAll('.action-submit-project').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        state.setView('student-submit-work', { projectId: id });
      });
    });

    document.querySelectorAll('.action-review-project-direct').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        state.setView('advisor-review', { projectId: id, submissionId: null });
      });
    });

    document.querySelectorAll('.action-review-submission').forEach(btn => {
      btn.addEventListener('click', () => {
        const pId = btn.getAttribute('data-project-id');
        const sId = btn.getAttribute('data-submission-id');
        state.setView('advisor-review', { projectId: pId, submissionId: sId });
      });
    });

    document.querySelectorAll('.action-edit-user').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const user = state.data.users.find(u => u.id === id);
        if (user) showUserModal(user);
      });
    });

    document.querySelectorAll('.action-toggle-user').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const res = state.toggleUserStatus(id);
        UI.showToast(res.message, res.success ? 'info' : 'warning');
      });
    });
  }

  /**
   * ผูก Event Listeners ทั้งหมดของหน้าจอที่เรนเดอร์แล้ว
   */
  function bindViewEvents() {
    // 1. Navigation items (data-view) พร้อม RBAC Guard
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = btn.getAttribute('data-view');
        const navResult = state.setView(targetView);
        if (navResult && navResult.allowed === false) {
          UI.showToast(navResult.message, 'warning');
        }
      });
    });

    // 2. Persona / Role Switchers
    document.querySelectorAll('.role-pill-btn[data-user-id], .role-switch-action[data-user-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const userId = btn.getAttribute('data-user-id');
        const res = state.switchUser(userId);
        UI.showToast(res.message, res.success ? 'info' : 'warning');
      });
    });

    // 3. Reset Mock Data
    const btnReset = document.getElementById('btn-reset-mock');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (confirm('ต้องการคืนค่าข้อมูลจำลองเริ่มต้นทั้งหมดในเบราว์เซอร์หรือไม่?')) {
          const res = state.resetMockData();
          UI.showSimulationModal('คืนค่าข้อมูลจำลองเรียบร้อย', res.message);
        }
      });
    }

    // 4. Header notification & profile buttons
    const btnHeaderNotif = document.getElementById('btn-header-notif');
    if (btnHeaderNotif) {
      btnHeaderNotif.addEventListener('click', () => state.setView('notifications'));
    }
    const btnHeaderProfile = document.getElementById('btn-header-profile');
    if (btnHeaderProfile) {
      btnHeaderProfile.addEventListener('click', () => state.setView('profile'));
    }

    // 5. Contact Admin link on Login
    const linkContactAdmin = document.getElementById('link-contact-admin');
    if (linkContactAdmin) {
      linkContactAdmin.addEventListener('click', (e) => {
        e.preventDefault();
        UI.showContactAdminModal(state);
      });
    }

    // 6. Dynamic list/card actions
    bindDynamicListEvents();

    // 7. Search & Filters (อัปเดตเฉพาะ Container รายการ เพื่อไม่ให้ Input เสีย Focus)
    const searchProject = document.getElementById('input-search-project');
    if (searchProject) {
      searchProject.addEventListener('input', (e) => {
        state.filters.projectSearch = e.target.value;
        const container = document.getElementById('student-projects-list-container');
        if (container) {
          container.innerHTML = UI.renderStudentProjectsList(state);
          bindDynamicListEvents();
        }
      });
    }

    const filterProjectStatus = document.getElementById('select-filter-project-status');
    if (filterProjectStatus) {
      filterProjectStatus.addEventListener('change', (e) => {
        state.filters.projectStatus = e.target.value;
        const container = document.getElementById('student-projects-list-container');
        if (container) {
          container.innerHTML = UI.renderStudentProjectsList(state);
          bindDynamicListEvents();
        }
      });
    }

    const teacherSearch = document.getElementById('input-teacher-search');
    if (teacherSearch) {
      teacherSearch.addEventListener('input', (e) => {
        state.filters.teacherSearch = e.target.value;
        const container = document.getElementById('advisor-projects-list-container');
        if (container) {
          container.innerHTML = UI.renderAdvisorProjectsList(state);
          bindDynamicListEvents();
        }
      });
    }

    const teacherStatus = document.getElementById('select-teacher-status');
    if (teacherStatus) {
      teacherStatus.addEventListener('change', (e) => {
        state.filters.teacherStatus = e.target.value;
        const container = document.getElementById('advisor-projects-list-container');
        if (container) {
          container.innerHTML = UI.renderAdvisorProjectsList(state);
          bindDynamicListEvents();
        }
      });
    }

    const adminSearch = document.getElementById('input-admin-search');
    if (adminSearch) {
      adminSearch.addEventListener('input', (e) => {
        state.filters.userSearch = e.target.value;
        const container = document.getElementById('admin-users-table-container');
        if (container) {
          container.innerHTML = UI.renderAdminUsersTable(state);
          bindDynamicListEvents();
        }
      });
    }

    const adminRole = document.getElementById('select-admin-role');
    if (adminRole) {
      adminRole.addEventListener('change', (e) => {
        state.filters.userRole = e.target.value;
        const container = document.getElementById('admin-users-table-container');
        if (container) {
          container.innerHTML = UI.renderAdminUsersTable(state);
          bindDynamicListEvents();
        }
      });
    }

    // 8. Notification Tabs & Mark Read
    document.querySelectorAll('.notif-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.filters.notificationFilter = btn.getAttribute('data-filter');
        renderCurrentView();
      });
    });

    document.querySelectorAll('.action-mark-read').forEach(btn => {
      btn.addEventListener('click', () => {
        state.markNotificationAsRead(btn.getAttribute('data-id'));
        UI.showToast('ปรับสถานะการแจ้งเตือนเป็นอ่านแล้ว (โหมดจำลอง)', 'info');
      });
    });

    // 9. Report Controls & Print PDF (FR-09)
    const reportProjectSelect = document.getElementById('report-select-project');
    if (reportProjectSelect) {
      reportProjectSelect.addEventListener('change', (e) => {
        state.selectedProjectId = e.target.value;
        renderCurrentView();
      });
    }

    const reportStart = document.getElementById('report-start-date');
    if (reportStart) {
      reportStart.addEventListener('change', (e) => {
        state.filters.reportStartDate = e.target.value;
        renderCurrentView();
      });
    }

    const reportEnd = document.getElementById('report-end-date');
    if (reportEnd) {
      reportEnd.addEventListener('change', (e) => {
        state.filters.reportEndDate = e.target.value;
        renderCurrentView();
      });
    }

    const btnPrintPdf = document.getElementById('btn-print-pdf');
    if (btnPrintPdf) {
      btnPrintPdf.addEventListener('click', () => {
        window.print();
      });
    }

    // 10. File Preview Modal on Advisor Review
    document.querySelectorAll('.action-mock-preview-file').forEach(btn => {
      btn.addEventListener('click', () => {
        const subId = btn.getAttribute('data-sub-id');
        const project = state.getCurrentProject();
        const sub = project?.submissions.find(s => s.id === subId);
        if (sub) UI.showFilePreviewModal(sub);
      });
    });

    // ==========================================================
    // Form Submissions with Validation & Explicit Simulation
    // ==========================================================

    // Form: Login (FR-01) -> ส่ง POST ไปตรวจสอบที่ process-form.php
    const formLogin = document.getElementById('form-login');
    if (formLogin) {
      formLogin.addEventListener('submit', (e) => {
        if (!FormValidator.validateLogin(formLogin)) {
          e.preventDefault();
        }
      });
    }

    // Form: Add / Edit Project (FR-02) -> ส่ง POST ไปตรวจสอบที่ process-form.php
    const formProject = document.getElementById('form-project');
    if (formProject) {
      formProject.addEventListener('submit', (e) => {
        if (!FormValidator.validateProject(formProject)) {
          e.preventDefault();
        }
      });
    }

    // Form: Update Progress (FR-03) -> ส่ง POST ไปตรวจสอบที่ process-form.php
    const formUpdateProgress = document.getElementById('form-update-progress');
    if (formUpdateProgress) {
      formUpdateProgress.addEventListener('submit', (e) => {
        if (!FormValidator.validateProgress(formUpdateProgress)) {
          e.preventDefault();
        }
      });
    }

    // Form: Submit Work / Upload File + Drag & Drop (FR-04)
    const formSubmitWork = document.getElementById('form-submit-work');
    const fileDropZone = document.getElementById('file-drop-zone');
    const fileInput = document.getElementById('submit-file-input');
    const fileSelectedBox = document.getElementById('file-selected-box');
    const fileNameSpan = document.getElementById('selected-file-name');
    const fileSizeSpan = document.getElementById('selected-file-size');
    const btnRemoveFile = document.getElementById('btn-remove-file');

    const updateSelectedFilePreview = (file) => {
      if (!file || !fileSelectedBox) return;
      fileNameSpan.textContent = file.name;
      fileSizeSpan.textContent = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
      fileSelectedBox.classList.remove('hidden');
      FormValidator.clearErrors(formSubmitWork);
    };

    if (fileInput) {
      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files.length > 0) {
          updateSelectedFilePreview(fileInput.files[0]);
        }
      });
    }

    if (fileDropZone && fileInput) {
      ['dragenter', 'dragover'].forEach(evtName => {
        fileDropZone.addEventListener(evtName, (e) => {
          e.preventDefault();
          fileDropZone.classList.add('dragover');
        });
      });
      ['dragleave', 'drop'].forEach(evtName => {
        fileDropZone.addEventListener(evtName, (e) => {
          e.preventDefault();
          fileDropZone.classList.remove('dragover');
        });
      });
      fileDropZone.addEventListener('drop', (e) => {
        const files = e.dataTransfer?.files;
        if (files && files.length > 0) {
          const dt = new DataTransfer();
          dt.items.add(files[0]);
          fileInput.files = dt.files;
          updateSelectedFilePreview(files[0]);
        }
      });
    }

    if (btnRemoveFile && fileInput) {
      btnRemoveFile.addEventListener('click', () => {
        fileInput.value = '';
        fileSelectedBox.classList.add('hidden');
      });
    }

    if (formSubmitWork) {
      formSubmitWork.addEventListener('submit', (e) => {
        if (!FormValidator.validateSubmission(formSubmitWork)) {
          e.preventDefault();
        }
      });
    }

    // Form: Advisor Review Submission (FR-05) -> ส่ง POST ไปตรวจสอบที่ process-form.php
    const formReview = document.getElementById('form-review-submission');
    if (formReview) {
      formReview.addEventListener('submit', (e) => {
        if (!FormValidator.validateReview(formReview)) {
          e.preventDefault();
        }
      });
    }

    // Admin: Add User Modal
    const btnAdminAddUser = document.getElementById('btn-admin-add-user');
    if (btnAdminAddUser) {
      btnAdminAddUser.addEventListener('click', () => showUserModal());
    }

    // Admin: Basic Settings & Categories -> ส่ง POST ไปตรวจสอบที่ process-form.php
    const formAdminSettings = document.getElementById('form-admin-settings');
    if (formAdminSettings) {
      formAdminSettings.addEventListener('submit', (e) => {
        if (!FormValidator.validateBasicSettings(formAdminSettings)) {
          e.preventDefault();
        }
      });
    }

    const formAddCategory = document.getElementById('form-add-category');
    if (formAddCategory) {
      formAddCategory.addEventListener('submit', (e) => {
        const input = document.getElementById('input-new-category');
        if (!input || !input.value.trim()) {
          e.preventDefault();
          UI.showToast('กรุณาระบุชื่อหมวดหมู่ใหม่', 'warning');
        }
      });
    }

    document.querySelectorAll('.action-remove-category').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = state.removeCategory(btn.getAttribute('data-category'));
        UI.showToast(res.message, 'info');
      });
    });
  }

  /**
   * Modal เพิ่ม/แก้ไขผู้ใช้สำหรับ Admin
   */
  function showUserModal(user = null) {
    const isEdit = !!user;
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    overlay.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <div class="modal-title">${isEdit ? 'แก้ไขข้อมูลผู้ใช้ (โหมดจำลอง)' : 'เพิ่มบัญชีผู้ใช้ใหม่ (โหมดจำลอง)'}</div>
          <button type="button" class="modal-close-btn" id="modal-user-close" aria-label="ปิดหน้าต่าง">&times;</button>
        </div>
        <div class="modal-body">
          <form id="form-manage-user" action="process-form.php" method="POST" novalidate>
            <input type="hidden" name="formType" value="manage_user">
            <input type="hidden" name="mode" value="${isEdit ? 'edit' : 'add'}">
            <input type="hidden" name="id" value="${user ? UI.escapeHtml(user.id) : ''}">

            <div class="form-group">
              <label class="form-label">ชื่อผู้ใช้ (Username) <span class="required-star">*</span></label>
              <input type="text" name="username" class="form-control" value="${user ? UI.escapeHtml(user.username) : ''}" required>
            </div>

            <div class="form-group">
              <label class="form-label">ชื่อ - นามสกุล <span class="required-star">*</span></label>
              <input type="text" name="name" class="form-control" value="${user ? UI.escapeHtml(user.name) : ''}" required>
            </div>

            <div class="form-group">
              <label class="form-label">อีเมล <span class="required-star">*</span></label>
              <input type="email" name="email" class="form-control" value="${user ? UI.escapeHtml(user.email) : ''}" required>
            </div>

            <div class="form-group">
              <label class="form-label">บทบาท <span class="required-star">*</span></label>
              <select name="role" class="form-control">
                <option value="student" ${user && user.role === 'student' ? 'selected' : ''}>นักเรียน</option>
                <option value="advisor" ${user && user.role === 'advisor' ? 'selected' : ''}>ครูที่ปรึกษา</option>
                <option value="admin" ${user && user.role === 'admin' ? 'selected' : ''}>ผู้ดูแลระบบ</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">กลุ่มสาระ / ชั้นเรียน</label>
              <input type="text" name="department" class="form-control" value="${user ? UI.escapeHtml(user.department || user.grade || '') : ''}">
            </div>

            <div class="btn-group" style="margin-top:var(--space-4);">
              <button type="button" class="btn btn-secondary" id="modal-user-cancel">ยกเลิก</button>
              <button type="submit" class="btn btn-primary">${isEdit ? 'ตรวจสอบและจำลองแก้ไข' : 'ตรวจสอบและจำลองเพิ่ม'}</button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const close = () => {
      document.removeEventListener('keydown', onEsc);
      overlay.remove();
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') close();
    };

    document.addEventListener('keydown', onEsc);
    overlay.querySelector('#modal-user-close').addEventListener('click', close);
    overlay.querySelector('#modal-user-cancel').addEventListener('click', close);

    const form = overlay.querySelector('#form-manage-user');
    form.addEventListener('submit', (e) => {
      if (!FormValidator.validateUser(form)) {
        e.preventDefault();
      }
    });
  }

  state.subscribe(() => {
    renderCurrentView();
  });

  renderCurrentView();
});
