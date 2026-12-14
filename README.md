# ระบบติดตามโครงงานนักเรียน (Student Project Tracking System)

เว็บแอปพลิเคชันสำหรับบริหารจัดการและติดตามความก้าวหน้าโครงงานนักเรียนแบบดิจิทัล พัฒนาด้วย **HTML5, Vanilla CSS, Vanilla JavaScript** และ **Vanilla PHP** (โหมดทดลองรับ-ส่งและตรวจสอบข้อมูลฟอร์มฝั่ง Server โดยยังไม่มีฐานข้อมูล)

---

## ความสามารถหลัก (Features)

- **สลับบทบาทผู้ใช้งาน (Role Switcher)** สำหรับทดสอบการใช้งานครบทั้ง 3 บทบาท:
  - **นักเรียน (Student):** ดูแดชบอร์ด, สร้าง/แก้ไขโครงงาน, อัปเดตความก้าวหน้า, ส่งงาน และติดตามสถานะโครงงาน
  - **ครูที่ปรึกษา (Advisor):** ดูภาพรวมโครงงานในความดูแล, ตรวจงานและให้ข้อเสนอแนะ (Review), และดูรายงานสรุป
  - **ผู้ดูแลระบบ / หัวหน้าหมวดวิชา (Admin):** จัดการบัญชีผู้ใช้งาน, จัดการหมวดหมู่โครงงาน และตั้งค่าระบบ
- **ตรวจสอบความถูกต้องของข้อมูล (Validation):** รองรับการตรวจสอบข้อมูลทั้งฝั่ง Client (`js/validation.js`) และฝั่ง Server (`process-form.php`) พร้อมป้องกัน XSS ด้วย `htmlspecialchars()`
- **ออกแบบแบบ Mobile-First & Responsive:** รองรับการแสดงผลทั้งบนสมาร์ทโฟน แท็บเล็ต และเดสก์ท็อป

---

## โครงสร้างไฟล์ (Project Structure)

```text
dawtee-app-da/
├── index.php               # Entry point หลักฝั่ง PHP
├── index.html              # Entry point แบบ Static HTML
├── process-form.php        # ตัวรับและตรวจสอบข้อมูลฟอร์มฝั่ง Server (Vanilla PHP)
├── css/                    # Stylesheets (Modular CSS)
│   ├── variables.css       # ตัวแปรสี ฟอนต์ และระยะห่าง
│   ├── base.css            # Reset และสไตล์พื้นฐาน
│   ├── layout.css          # โครงสร้าง Layout หลัก
│   ├── components.css      # คอมโพเนนต์ UI (Card, Form, Button, Banner ฯลฯ)
│   └── responsive.css      # Media queries สำหรับขนาดหน้าจอต่างๆ
├── js/                     # JavaScript Modules (Pure Vanilla JS)
│   ├── mock-data.js        # ข้อมูลจำลองสำหรับทดสอบระบบ
│   ├── state.js            # การจัดการ State ของแอปพลิเคชัน
│   ├── validation.js       # ฟังก์ชันตรวจสอบฟอร์มฝั่ง Client
│   ├── ui.js               # ฟังก์ชันเรนเดอร์หน้าจอตามบทบาทและ View
│   └── app.js              # Controller หลัก (Router, Event Delegation)
└── docs/                   # เอกสารประกอบการออกแบบและข้อกำหนดระบบ
    ├── Requirements.md     # เอกสารข้อกำหนดระบบ (System Requirements)
    └── Design.md           # เอกสารการออกแบบระบบ (System Design)
```

---

## ความต้องการของระบบ (Prerequisites)

- **PHP 7.4+** (แนะนำ **XAMPP** ที่มี Apache และ PHP พร้อมใช้งาน)
- เว็บเบราว์เซอร์สมัยใหม่ที่เปิดใช้งาน JavaScript

---

## วิธีการติดตั้งและใช้งาน (Getting Started)

### วิธีที่ 1: รันผ่าน XAMPP (แนะนำ)

1. วางโฟลเดอร์โปรเจกต์ไว้ใน `C:\xampp\htdocs\dawtee-app-da`
2. เปิด **XAMPP Control Panel** และกด **Start** ที่ **Apache**
3. เปิดเว็บเบราว์เซอร์แล้วไปที่:
   ```
   http://localhost/dawtee-app-da/
   ```

### วิธีที่ 2: รันผ่าน PHP Built-in Server

เปิด Terminal ในโฟลเดอร์โปรเจกต์แล้วรันคำสั่ง:

```bash
php -S localhost:8000
```

จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:8000`

---

## ฟอร์มที่รองรับใน `process-form.php`

`process-form.php` รองรับการรับข้อมูลแบบ `POST` ตามค่า `formType` ดังนี้:
- `login` — เข้าสู่ระบบ
- `project` — เพิ่ม / แก้ไขโครงงาน
- `update_progress` — อัปเดตความก้าวหน้าโครงงาน
- `submit_work` — ส่งงาน / เอกสารโครงงาน
- `review_submission` — ตรวจงานและให้ข้อเสนอแนะ
- `admin_settings` — ตั้งค่าระบบ
- `add_category` — เพิ่มหมวดหมู่โครงงาน
- `manage_user` — จัดการข้อมูลผู้ใช้งาน

> **หมายเหตุ:** ปัจจุบันระบบทำงานในโหมดทดลอง (Prototype) ข้อมูลทั้งหมดใช้ Mock Data ฝั่ง Frontend และส่งไปตรวจสอบ/แสดงผลที่ `process-form.php` เท่านั้น ยังไม่มีการบันทึกลงฐานข้อมูลถาวร
