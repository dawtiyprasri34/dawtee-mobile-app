<?php
/**
 * index.php
 * จุดเริ่มต้นของแอปพลิเคชันฝั่ง PHP (Entry Point)
 * คงโครงสร้าง HTML, CSS และ JavaScript เดิมไว้ทั้งหมด
 * และเชื่อมต่อการส่งข้อมูลฟอร์มไปยัง process-form.php
 */
header('Content-Type: text/html; charset=UTF-8');

$pageTitle = 'ระบบติดตามโครงงานนักเรียน (Student Project Tracking System)';
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="ie=edge">
  <title><?php echo htmlspecialchars($pageTitle, ENT_QUOTES, 'UTF-8'); ?></title>

  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect width=%22100%22 height=%22100%22 rx=%2220%22 fill=%22%238B1E2F%22/><text x=%2250%25%22 y=%2268%25%22 text-anchor=%22middle%22 font-size=%2262%22 fill=%22white%22 font-family=%22sans-serif%22 font-weight=%22bold%22>P</text></svg>">

  <!-- CSS Stylesheets (Mobile-First Modular Architecture ตาม Design.md) -->
  <link rel="stylesheet" href="css/variables.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

  <!-- 1. Top Simulation Notice Banner (Explicit No-Database Constraint) -->
  <aside class="prototype-disclaimer-banner" role="region" aria-label="ข้อความชี้แจงสถานะโหมดจำลอง">
    <div>
      <strong>⚠️ โหมดทดลอง PHP Form Handler (ยังไม่มี Database)</strong>:
      ระบบส่งข้อมูลฟอร์มไปตรวจสอบและแสดงผลด้วย PHP ฝั่ง Server เท่านั้น ยังไม่ได้บันทึกลงฐานข้อมูลจริง
    </div>
    <span class="prototype-badge-pill">PHP + Frontend</span>
  </aside>

  <!-- 2. Role / Persona Switcher Bar สำหรับทดสอบครบ 3 บทบาทตาม Design.md -->
  <nav class="role-switcher-bar" id="role-switcher-bar" aria-label="แถบสลับบทบาทผู้ใช้เพื่อการทดสอบ">
    <!-- Rendered dynamically by js/ui.js -->
  </nav>

  <!-- 3. Main App Container Shell -->
  <div class="app-container">

    <!-- App Header (โทนสีแดงเข้ม/แดงเลือดหมู ตาม Design.md 1.3) -->
    <header class="app-header" id="app-header" role="banner">
      <!-- Rendered dynamically by js/ui.js -->
    </header>

    <!-- App Main Views Container -->
    <main class="main-content" id="main-content-body" role="main">
      <noscript>
        <div style="padding: 2rem; text-align: center;">
          <h2>กรุณาเปิดใช้งาน JavaScript</h2>
          <p>ระบบติดตามโครงงานนักเรียนจำเป็นต้องเปิดใช้งาน JavaScript บนเว็บเบราว์เซอร์เพื่อแสดงผลหน้าจอ</p>
        </div>
      </noscript>
    </main>

    <!-- Bottom Navigation Bar for Mobile / Top Bar for Desktop -->
    <nav class="bottom-nav-bar" id="bottom-nav-bar" role="navigation" aria-label="แถบนำทางหลัก">
      <!-- Rendered dynamically by js/ui.js based on active role -->
    </nav>

  </div>

  <!-- JavaScript Modules (Pure Vanilla JS - No Frameworks) -->
  <script src="js/mock-data.js"></script>
  <script src="js/state.js"></script>
  <script src="js/validation.js"></script>
  <script src="js/ui.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
