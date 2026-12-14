/**
 * validation.js
 * Form Validation Engine ตาม Design.md หัวข้อ 6.1, 6.2 และ NFR-05
 * ตรวจสอบข้อมูลครบถ้วน บอกสาเหตุและวิธีแก้ไขชัดเจน ไม่แสดงเพียงคำว่า "ผิดพลาด"
 */

const FormValidator = {
  FILE_RULES: {
    allowedExtensions: ['.pdf', '.docx', '.zip'],
    maxSizeBytes: 10 * 1024 * 1024, // 10 MB
    maxSizeLabel: '10 MB'
  },

  clearErrors(formElement) {
    if (!formElement) return;
    formElement.querySelectorAll('.form-error-msg, .form-error-summary').forEach(el => el.remove());
    formElement.querySelectorAll('.input-invalid').forEach(el => {
      el.classList.remove('input-invalid');
      el.removeAttribute('aria-invalid');
    });
  },

  showError(inputElement, message) {
    if (!inputElement) return;
    inputElement.classList.add('input-invalid');
    inputElement.setAttribute('aria-invalid', 'true');

    const parent = inputElement.closest('.form-group') || inputElement.parentElement;
    const existingMsg = parent.querySelector('.form-error-msg');
    if (existingMsg) {
      existingMsg.innerHTML = `<span aria-hidden="true">⚠️</span> <span>${message}</span>`;
    } else {
      const errorDiv = document.createElement('div');
      errorDiv.className = 'form-error-msg';
      errorDiv.setAttribute('role', 'alert');
      errorDiv.innerHTML = `<span aria-hidden="true">⚠️</span> <span>${message}</span>`;
      parent.appendChild(errorDiv);
    }
  },

  showSummaryError(formElement, message = 'กรุณากรอกข้อมูลให้ครบถ้วน และแก้ไขช่องที่แจ้งเตือนสีแดงด้านล่าง') {
    if (!formElement) return;
    const summary = document.createElement('div');
    summary.className = 'form-error-summary simulation-alert-box';
    summary.style.borderLeftColor = 'var(--status-revision)';
    summary.style.backgroundColor = 'var(--status-revision-bg)';
    summary.style.color = 'var(--status-revision)';
    summary.setAttribute('role', 'alert');
    summary.innerHTML = `<span>⚠️</span><div>${message}</div>`;
    formElement.prepend(summary);

    const firstInvalid = formElement.querySelector('.input-invalid');
    if (firstInvalid && typeof firstInvalid.focus === 'function') {
      firstInvalid.focus();
    }
  },

  isValidDateString(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    const parsed = new Date(`${dateStr}T00:00:00`);
    return !Number.isNaN(parsed.getTime());
  },

  /**
   * ตรวจสอบฟอร์มเข้าสู่ระบบ (FR-01)
   */
  validateLogin(form) {
    this.clearErrors(form);
    let isValid = true;
    const username = form.username ? form.username.value.trim() : '';
    const password = form.password ? form.password.value.trim() : '';

    if (!username) {
      this.showError(form.username, 'กรุณากรอกชื่อผู้ใช้ (เช่น student.somchai)');
      isValid = false;
    }

    if (!password) {
      this.showError(form.password, 'กรุณากรอกรหัสผ่าน');
      isValid = false;
    } else if (password.length < 4) {
      this.showError(form.password, 'รหัสผ่านสั้นเกินไป กรุณากรอกอย่างน้อย 4 ตัวอักษร');
      isValid = false;
    }

    if (!isValid) this.showSummaryError(form);
    return isValid;
  },

  /**
   * ตรวจสอบฟอร์มเพิ่ม/แก้ไขโครงงาน (FR-02)
   */
  validateProject(form) {
    this.clearErrors(form);
    let isValid = true;

    const title = form.title ? form.title.value.trim() : '';
    if (!title) {
      this.showError(form.title, 'กรุณากรอกชื่อโครงงาน (ช่องจำเป็น *)');
      isValid = false;
    } else if (title.length < 5) {
      this.showError(form.title, 'ชื่อโครงงานสั้นเกินไป กรุณาระบุอย่างน้อย 5 ตัวอักษร');
      isValid = false;
    }

    const advisorId = form.advisorId ? form.advisorId.value : '';
    if (!advisorId) {
      this.showError(form.advisorId, 'กรุณาเลือกครูที่ปรึกษาโครงงานจากรายการ');
      isValid = false;
    }

    const deadline = form.deadline ? form.deadline.value : '';
    if (!deadline) {
      this.showError(form.deadline, 'กรุณาระบุวันที่กำหนดส่งโครงงาน');
      isValid = false;
    } else if (!this.isValidDateString(deadline)) {
      this.showError(form.deadline, 'รูปแบบวันที่กำหนดส่งไม่ถูกต้อง กรุณาเลือกวันที่ใหม่');
      isValid = false;
    }

    if (!isValid) this.showSummaryError(form);
    return isValid;
  },

  /**
   * ตรวจสอบฟอร์มบันทึกความคืบหน้า (FR-03)
   */
  validateProgress(form) {
    this.clearErrors(form);
    let isValid = true;

    const rawPct = form.percentage ? form.percentage.value.trim() : '';
    const pctNum = Number(rawPct);

    if (rawPct === '' || Number.isNaN(pctNum)) {
      this.showError(form.percentage, 'กรุณาระบุเปอร์เซ็นต์ความคืบหน้าเป็นตัวเลข 0–100');
      isValid = false;
    } else if (!Number.isInteger(pctNum) || pctNum < 0 || pctNum > 100) {
      this.showError(form.percentage, 'เปอร์เซ็นต์ความคืบหน้าต้องเป็นจำนวนเต็มระหว่าง 0 ถึง 100 เท่านั้น');
      isValid = false;
    }

    const details = form.details ? form.details.value.trim() : '';
    if (!details) {
      this.showError(form.details, 'กรุณาระบุรายละเอียดงานที่ดำเนินการ (ช่องจำเป็น *)');
      isValid = false;
    } else if (details.length < 5) {
      this.showError(form.details, 'รายละเอียดสั้นเกินไป กรุณาอธิบายงานที่ทำอย่างน้อย 5 ตัวอักษร');
      isValid = false;
    }

    const updateDate = form.updatedAt ? form.updatedAt.value : '';
    if (!updateDate) {
      this.showError(form.updatedAt, 'กรุณาระบุวันที่อัปเดตความคืบหน้า');
      isValid = false;
    } else if (!this.isValidDateString(updateDate)) {
      this.showError(form.updatedAt, 'รูปแบบวันที่ไม่ถูกต้อง กรุณาเลือกวันที่ใหม่');
      isValid = false;
    }

    if (!isValid) this.showSummaryError(form);
    return isValid;
  },

  /**
   * ตรวจสอบฟอร์มส่งงาน / อัปโหลดไฟล์ (FR-04)
   */
  validateSubmission(form) {
    this.clearErrors(form);
    let isValid = true;

    const title = form.title ? form.title.value.trim() : '';
    if (!title) {
      this.showError(form.title, 'กรุณาระบุหัวข้องานหรือรายการที่ส่ง (เช่น ส่งบทที่ 1-3)');
      isValid = false;
    }

    const fileInput = form.file;
    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
      this.showError(fileInput, 'กรุณาแนบไฟล์ผลงานก่อนยืนยันการส่ง');
      isValid = false;
    } else {
      const file = fileInput.files[0];
      const fileName = file.name.toLowerCase();
      const hasValidExt = this.FILE_RULES.allowedExtensions.some(ext => fileName.endsWith(ext));

      if (!hasValidExt) {
        this.showError(
          fileInput,
          `ไม่สามารถอัปโหลดไฟล์ประเภทนี้ได้ กรุณาเลือกไฟล์นามสกุล ${this.FILE_RULES.allowedExtensions.join(', ')}`
        );
        isValid = false;
      } else if (file.size <= 0) {
        this.showError(fileInput, 'ไฟล์ที่เลือกมีขนาด 0 ไบต์ กรุณาเลือกไฟล์ที่สมบูรณ์');
        isValid = false;
      } else if (file.size > this.FILE_RULES.maxSizeBytes) {
        this.showError(
          fileInput,
          `ไฟล์มีขนาด ${(file.size / (1024 * 1024)).toFixed(2)} MB เกินที่กำหนด (สูงสุด ${this.FILE_RULES.maxSizeLabel})`
        );
        isValid = false;
      }
    }

    if (!isValid) this.showSummaryError(form);
    return isValid;
  },

  /**
   * ตรวจสอบฟอร์มตรวจงานของครูที่ปรึกษา (FR-05)
   */
  validateReview(form) {
    this.clearErrors(form);
    let isValid = true;

    const checkedRadio = form.querySelector('input[name="reviewStatus"]:checked');
    const reviewStatus = checkedRadio ? checkedRadio.value : '';
    if (!reviewStatus) {
      const radioContainer = form.querySelector('.radio-group-container');
      this.showError(radioContainer, 'กรุณาเลือกผลการตรวจ ("ผ่าน" หรือ "ต้องแก้ไข")');
      isValid = false;
    }

    const feedback = form.feedback ? form.feedback.value.trim() : '';
    if (reviewStatus === 'revision' && !feedback) {
      this.showError(form.feedback, 'เมื่อเลือกผลตรวจ "ต้องแก้ไข" กรุณาระบุข้อเสนอแนะเพื่อให้นักเรียนนำไปแก้ไขได้ถูกต้อง');
      isValid = false;
    }

    if (!isValid) this.showSummaryError(form);
    return isValid;
  },

  /**
   * ตรวจสอบฟอร์มเพิ่ม/แก้ไขผู้ใช้ของผู้ดูแลระบบ
   */
  validateUser(form) {
    this.clearErrors(form);
    let isValid = true;

    const username = form.username ? form.username.value.trim() : '';
    if (!username) {
      this.showError(form.username, 'กรุณาระบุชื่อผู้ใช้ (Username)');
      isValid = false;
    } else if (username.length < 3 || /\s/.test(username)) {
      this.showError(form.username, 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร และห้ามมีช่องว่าง');
      isValid = false;
    }

    const name = form.name ? form.name.value.trim() : '';
    if (!name) {
      this.showError(form.name, 'กรุณาระบุชื่อ-นามสกุล');
      isValid = false;
    }

    const email = form.email ? form.email.value.trim() : '';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      this.showError(form.email, 'กรุณาระบุอีเมลสำหรับติดต่อ');
      isValid = false;
    } else if (!emailPattern.test(email)) {
      this.showError(form.email, 'รูปแบบอีเมลไม่ถูกต้อง (ตัวอย่าง: name@school.ac.th)');
      isValid = false;
    }

    if (!isValid) this.showSummaryError(form);
    return isValid;
  },

  /**
   * ตรวจสอบฟอร์มข้อมูลพื้นฐาน (Admin Master Data)
   */
  validateBasicSettings(form) {
    this.clearErrors(form);
    let isValid = true;

    const academicYear = form.academicYear ? form.academicYear.value.trim() : '';
    if (!academicYear || !/^\d{4}$/.test(academicYear)) {
      this.showError(form.academicYear, 'กรุณาระบุปีการศึกษาเป็นตัวเลข 4 หลัก (เช่น 2569)');
      isValid = false;
    }

    const semester = form.semester ? form.semester.value.trim() : '';
    if (!semester) {
      this.showError(form.semester, 'กรุณาเลือกภาคเรียน');
      isValid = false;
    }

    const schoolName = form.schoolName ? form.schoolName.value.trim() : '';
    if (!schoolName) {
      this.showError(form.schoolName, 'กรุณาระบุชื่อสถานศึกษา');
      isValid = false;
    }

    if (!isValid) this.showSummaryError(form);
    return isValid;
  }
};

window.FormValidator = FormValidator;
