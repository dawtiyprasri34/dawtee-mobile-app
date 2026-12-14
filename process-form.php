<?php
/**
 * process-form.php
 * ตัวรับและตรวจสอบข้อมูลฟอร์มฝั่ง Server ด้วย Vanilla PHP
 * - ไม่ใช้ Framework
 * - ไม่ใช้ Database (ยังไม่มีการบันทึกข้อมูลถาวร)
 * - ใช้ htmlspecialchars() ทุกครั้งเมื่อแสดงข้อความของผู้ใช้ใน HTML เพื่อป้องกัน XSS
 */

header('Content-Type: text/html; charset=UTF-8');

/**
 * ฟังก์ชันช่วยป้องกัน XSS ก่อนแสดงผลข้อความใน HTML
 */
function e(string $text): string
{
    return htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
}

/**
 * ฟังก์ชันตรวจสอบรูปแบบวันที่ YYYY-MM-DD ให้ถูกต้องตามปฏิทินจริง
 */
function isValidDateYmd(string $date): bool
{
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        return false;
    }
    $dt = DateTime::createFromFormat('Y-m-d', $date);
    return $dt !== false && $dt->format('Y-m-d') === $date;
}

/**
 * ฟังก์ชันอ่านค่าจาก $_POST แบบปลอดภัยและตัดช่องว่างหัว-ท้าย
 */
function postValue(string $key, string $default = ''): string
{
    if (!isset($_POST[$key]) || is_array($_POST[$key])) {
        return $default;
    }
    return trim((string)$_POST[$key]);
}

$isPost = ($_SERVER['REQUEST_METHOD'] === 'POST');
$formType = $isPost ? postValue('formType') : '';
$formTitle = 'ผลการตรวจสอบข้อมูลฟอร์ม (PHP Server-Side)';
$errors = [];
$submittedRows = []; // รูปแบบ: [['label' => '...', 'value' => '...'], ...]

if (!$isPost) {
    $errors[] = 'หน้านี้สำหรับรับข้อมูลจากฟอร์มด้วยวิธี POST เท่านั้น กรุณากรอกและส่งข้อมูลผ่านหน้าหลัก';
} else {
    switch ($formType) {
        // 1. ฟอร์มเข้าสู่ระบบ (FR-01)
        case 'login':
            $formTitle = 'ผลการตรวจสอบฟอร์มเข้าสู่ระบบ';
            $username = postValue('username');
            $password = postValue('password');

            if ($username === '') {
                $errors[] = 'กรุณากรอกชื่อผู้ใช้ (Username)';
            }
            if ($password === '') {
                $errors[] = 'กรุณากรอกรหัสผ่าน';
            } elseif (mb_strlen($password, 'UTF-8') < 4) {
                $errors[] = 'รหัสผ่านสั้นเกินไป กรุณากรอกอย่างน้อย 4 ตัวอักษร';
            }

            if (empty($errors)) {
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'เข้าสู่ระบบ (Login)'],
                    ['label' => 'ชื่อผู้ใช้', 'value' => $username],
                    ['label' => 'รหัสผ่าน', 'value' => str_repeat('*', mb_strlen($password, 'UTF-8')) . ' (ซ่อนเพื่อความปลอดภัย)'],
                ];
            }
            break;

        // 2. ฟอร์มเพิ่ม / แก้ไขโครงงาน (FR-02)
        case 'project':
            $mode = postValue('mode', 'add');
            $isEdit = ($mode === 'edit');
            $formTitle = $isEdit ? 'ผลการตรวจสอบฟอร์มแก้ไขโครงงาน' : 'ผลการตรวจสอบฟอร์มเพิ่มโครงงานใหม่';

            $projectId = postValue('projectId');
            $title = postValue('title');
            $description = postValue('description');
            $category = postValue('category');
            $advisorId = postValue('advisorId');
            $deadline = postValue('deadline');

            if ($isEdit && $projectId === '') {
                $errors[] = 'ไม่พบรหัสโครงงาน (projectId) สำหรับการแก้ไข';
            }
            if ($title === '') {
                $errors[] = 'กรุณากรอกชื่อโครงงาน';
            } elseif (mb_strlen($title, 'UTF-8') < 5) {
                $errors[] = 'ชื่อโครงงานสั้นเกินไป กรุณาระบุอย่างน้อย 5 ตัวอักษร';
            }
            if ($advisorId === '') {
                $errors[] = 'กรุณาเลือกครูที่ปรึกษาโครงงาน';
            }
            if ($deadline === '') {
                $errors[] = 'กรุณาระบุวันที่กำหนดส่งโครงงาน';
            } elseif (!isValidDateYmd($deadline)) {
                $errors[] = 'รูปแบบวันที่กำหนดส่งไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)';
            }

            if (empty($errors)) {
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => $isEdit ? 'แก้ไขโครงงาน' : 'เพิ่มโครงงานใหม่'],
                ];
                if ($isEdit) {
                    $submittedRows[] = ['label' => 'รหัสโครงงาน', 'value' => $projectId];
                }
                $submittedRows[] = ['label' => 'ชื่อโครงงาน', 'value' => $title];
                $submittedRows[] = ['label' => 'รายละเอียดโครงงาน', 'value' => $description !== '' ? $description : '-'];
                $submittedRows[] = ['label' => 'หมวดหมู่', 'value' => $category !== '' ? $category : '-'];
                $submittedRows[] = ['label' => 'รหัสครูที่ปรึกษา', 'value' => $advisorId];
                $submittedRows[] = ['label' => 'กำหนดส่ง', 'value' => $deadline];
            }
            break;

        // 3. ฟอร์มอัปเดตความคืบหน้า (FR-03)
        case 'update_progress':
            $formTitle = 'ผลการตรวจสอบฟอร์มอัปเดตความคืบหน้า';
            $projectId = postValue('projectId');
            $rawPercentage = postValue('percentage');
            $details = postValue('details');
            $updatedAt = postValue('updatedAt');

            if ($projectId === '') {
                $errors[] = 'ไม่พบรหัสโครงงาน (projectId)';
            }

            $pct = filter_var($rawPercentage, FILTER_VALIDATE_INT, [
                'options' => ['min_range' => 0, 'max_range' => 100]
            ]);
            if ($rawPercentage === '' || $pct === false) {
                $errors[] = 'เปอร์เซ็นต์ความคืบหน้าต้องเป็นจำนวนเต็มระหว่าง 0 ถึง 100 เท่านั้น';
            }

            if ($details === '') {
                $errors[] = 'กรุณาระบุรายละเอียดที่ดำเนินการ';
            } elseif (mb_strlen($details, 'UTF-8') < 5) {
                $errors[] = 'รายละเอียดสั้นเกินไป กรุณาอธิบายอย่างน้อย 5 ตัวอักษร';
            }

            if ($updatedAt === '') {
                $errors[] = 'กรุณาระบุวันที่อัปเดต';
            } elseif (!isValidDateYmd($updatedAt)) {
                $errors[] = 'รูปแบบวันที่อัปเดตไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)';
            }

            if (empty($errors)) {
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'อัปเดตความคืบหน้าโครงงาน'],
                    ['label' => 'รหัสโครงงาน', 'value' => $projectId],
                    ['label' => 'ความคืบหน้าใหม่', 'value' => $pct . '%'],
                    ['label' => 'รายละเอียดที่ดำเนินการ', 'value' => $details],
                    ['label' => 'วันที่อัปเดต', 'value' => $updatedAt],
                ];
            }
            break;

        // 4. ฟอร์มส่งงาน / แนบไฟล์ (FR-04)
        case 'submit_work':
            $formTitle = 'ผลการตรวจสอบฟอร์มส่งงาน / แนบไฟล์';
            $projectId = postValue('projectId');
            $title = postValue('title');

            if ($projectId === '') {
                $errors[] = 'ไม่พบรหัสโครงงาน (projectId)';
            }
            if ($title === '') {
                $errors[] = 'กรุณาระบุหัวข้องาน / รายการที่ส่ง';
            }

            $allowedExt = ['pdf', 'docx', 'zip'];
            $maxBytes = 10 * 1024 * 1024; // 10 MB

            if (!isset($_FILES['file']) || $_FILES['file']['error'] === UPLOAD_ERR_NO_FILE) {
                $errors[] = 'กรุณาแนบไฟล์ผลงานก่อนยืนยันการส่ง';
            } elseif ($_FILES['file']['error'] !== UPLOAD_ERR_OK) {
                $errors[] = 'เกิดข้อผิดพลาดระหว่างอัปโหลดไฟล์ (Error Code: ' . (int)$_FILES['file']['error'] . ')';
            } else {
                $fileName = (string)$_FILES['file']['name'];
                $fileSize = (int)$_FILES['file']['size'];
                $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

                if (!in_array($ext, $allowedExt, true)) {
                    $errors[] = 'ชนิดไฟล์ไม่ได้รับอนุญาต (รองรับเฉพาะ .pdf, .docx, .zip)';
                } elseif ($fileSize <= 0) {
                    $errors[] = 'ไฟล์ที่เลือกมีขนาด 0 ไบต์ กรุณาเลือกไฟล์ที่สมบูรณ์';
                } elseif ($fileSize > $maxBytes) {
                    $errors[] = 'ไฟล์มีขนาดเกิน 10 MB ที่ระบบกำหนด';
                }
            }

            if (empty($errors)) {
                $fileSizeMb = number_format(((int)$_FILES['file']['size']) / (1024 * 1024), 2);
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'ส่งงาน / แนบไฟล์ผลงาน'],
                    ['label' => 'รหัสโครงงาน', 'value' => $projectId],
                    ['label' => 'หัวข้องานที่ส่ง', 'value' => $title],
                    ['label' => 'ชื่อไฟล์ที่แนบ', 'value' => (string)$_FILES['file']['name']],
                    ['label' => 'ขนาดไฟล์', 'value' => $fileSizeMb . ' MB'],
                    ['label' => 'หมายเหตุไฟล์', 'value' => 'ตรวจสอบไฟล์ผ่านแล้ว (ไม่ได้ย้ายหรือบันทึกไฟล์ถาวรบน Server)'],
                ];
            }
            break;

        // 5. ฟอร์มตรวจงานของครูที่ปรึกษา (FR-05)
        case 'review_submission':
            $formTitle = 'ผลการตรวจสอบฟอร์มตรวจงานของครูที่ปรึกษา';
            $projectId = postValue('projectId');
            $submissionId = postValue('submissionId');
            $reviewStatus = postValue('reviewStatus');
            $feedback = postValue('feedback');

            if ($projectId === '' || $submissionId === '') {
                $errors[] = 'ข้อมูลอ้างอิงโครงงานหรือรายการส่งงานไม่ครบถ้วน';
            }
            if (!in_array($reviewStatus, ['passed', 'revision'], true)) {
                $errors[] = 'กรุณาเลือกผลการตรวจ ("ผ่าน" หรือ "ต้องแก้ไข")';
            }
            if ($reviewStatus === 'revision' && $feedback === '') {
                $errors[] = 'เมื่อเลือกผลตรวจ "ต้องแก้ไข" กรุณาระบุข้อเสนอแนะให้นักเรียน';
            }

            if (empty($errors)) {
                $statusLabel = ($reviewStatus === 'passed') ? 'ผ่าน' : 'ต้องแก้ไข';
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'ตรวจงานนักเรียน'],
                    ['label' => 'รหัสโครงงาน', 'value' => $projectId],
                    ['label' => 'รหัสรายการส่งงาน', 'value' => $submissionId],
                    ['label' => 'ผลการตรวจ', 'value' => $statusLabel],
                    ['label' => 'ข้อเสนอแนะ', 'value' => $feedback !== '' ? $feedback : '-'],
                ];
            }
            break;

        // 6. ฟอร์มตั้งค่าพื้นฐาน (Admin)
        case 'admin_settings':
            $formTitle = 'ผลการตรวจสอบฟอร์มตั้งค่าพื้นฐานระบบ';
            $schoolName = postValue('schoolName');
            $academicYear = postValue('academicYear');
            $semester = postValue('semester');

            if ($schoolName === '') {
                $errors[] = 'กรุณาระบุชื่อสถานศึกษา';
            }
            if (!preg_match('/^\d{4}$/', $academicYear)) {
                $errors[] = 'ปีการศึกษาต้องเป็นตัวเลข 4 หลัก (เช่น 2569)';
            }
            if (!in_array($semester, ['1', '2', '3'], true)) {
                $errors[] = 'กรุณาเลือกภาคเรียนให้ถูกต้อง';
            }

            if (empty($errors)) {
                $semesterMap = ['1' => 'ภาคเรียนที่ 1', '2' => 'ภาคเรียนที่ 2', '3' => 'ภาคฤดูร้อน'];
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'ตั้งค่าพื้นฐานระบบ'],
                    ['label' => 'ชื่อสถานศึกษา', 'value' => $schoolName],
                    ['label' => 'ปีการศึกษา', 'value' => $academicYear],
                    ['label' => 'ภาคเรียน', 'value' => $semesterMap[$semester]],
                ];
            }
            break;

        // 7. ฟอร์มเพิ่มหมวดหมู่โครงงาน (Admin)
        case 'add_category':
            $formTitle = 'ผลการตรวจสอบฟอร์มเพิ่มหมวดหมู่โครงงาน';
            $categoryName = postValue('categoryName');

            if ($categoryName === '') {
                $errors[] = 'กรุณาระบุชื่อหมวดหมู่ใหม่';
            }

            if (empty($errors)) {
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => 'เพิ่มหมวดหมู่โครงงาน'],
                    ['label' => 'ชื่อหมวดหมู่ใหม่', 'value' => $categoryName],
                ];
            }
            break;

        // 8. ฟอร์มเพิ่ม/แก้ไขผู้ใช้ (Admin)
        case 'manage_user':
            $mode = postValue('mode', 'add');
            $isEdit = ($mode === 'edit');
            $formTitle = $isEdit ? 'ผลการตรวจสอบฟอร์มแก้ไขผู้ใช้' : 'ผลการตรวจสอบฟอร์มเพิ่มผู้ใช้';

            $username = postValue('username');
            $name = postValue('name');
            $email = postValue('email');
            $role = postValue('role');

            if ($username === '' || mb_strlen($username, 'UTF-8') < 3 || preg_match('/\s/', $username)) {
                $errors[] = 'ชื่อผู้ใช้ (Username) ต้องมีอย่างน้อย 3 ตัวอักษร และห้ามมีช่องว่าง';
            }
            if ($name === '') {
                $errors[] = 'กรุณาระบุชื่อ-นามสกุล';
            }
            if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
                $errors[] = 'รูปแบบอีเมลไม่ถูกต้อง';
            }
            if (!in_array($role, ['student', 'advisor', 'admin'], true)) {
                $errors[] = 'บทบาทผู้ใช้ไม่ถูกต้อง';
            }

            if (empty($errors)) {
                $roleMap = [
                    'student' => 'นักเรียน',
                    'advisor' => 'ครูที่ปรึกษา',
                    'admin'   => 'ผู้ดูแลระบบ',
                ];
                $submittedRows = [
                    ['label' => 'ประเภทฟอร์ม', 'value' => $isEdit ? 'แก้ไขผู้ใช้งาน' : 'เพิ่มผู้ใช้งาน'],
                    ['label' => 'ชื่อผู้ใช้ (Username)', 'value' => $username],
                    ['label' => 'ชื่อ-นามสกุล', 'value' => $name],
                    ['label' => 'อีเมล', 'value' => $email],
                    ['label' => 'บทบาท', 'value' => $roleMap[$role]],
                ];
            }
            break;

        default:
            $errors[] = 'ไม่พบประเภทฟอร์มที่รองรับ (formType ไม่ถูกต้องหรือไม่ได้ส่งมา)';
            break;
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?php echo e($formTitle); ?> - ระบบติดตามโครงงานนักเรียน</title>
  <link rel="stylesheet" href="css/variables.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

  <aside class="prototype-disclaimer-banner" role="region" aria-label="ข้อความชี้แจงสถานะโหมดจำลอง">
    <div>
      <strong>⚠️ โหมดทดลอง PHP Form Handler (ยังไม่มี Database)</strong>:
      ระบบตรวจสอบข้อมูลด้วย PHP ฝั่ง Server และแสดงผลลัพธ์เท่านั้น ยังไม่ได้บันทึกลงฐานข้อมูลจริง
    </div>
    <span class="prototype-badge-pill">PHP Validation</span>
  </aside>

  <div class="app-container">
    <header class="app-header" role="banner">
      <div class="header-brand">
        <div class="header-logo-badge">P</div>
        <div>
          <h1 class="header-title">ระบบติดตามโครงงานนักเรียน</h1>
          <div class="header-subtitle">PHP Server-Side Form Handler</div>
        </div>
      </div>
    </header>

    <main class="main-content" role="main">
      <div style="max-width: 680px; margin: 0 auto;">
        <div class="form-card">
          <h2 style="font-size: var(--font-size-lg); margin-bottom: var(--space-3);">
            <?php echo e($formTitle); ?>
          </h2>

          <?php if (!empty($errors)): ?>
            <div class="simulation-alert-box" style="border-left-color: var(--status-revision); background-color: var(--status-revision-bg); color: var(--status-revision); margin-bottom: var(--space-4);" role="alert">
              <div class="simulation-alert-icon" aria-hidden="true">⚠️</div>
              <div>
                <strong>การตรวจสอบข้อมูลฝั่ง Server ไม่ผ่าน (พบ <?php echo count($errors); ?> ข้อผิดพลาด):</strong>
                <ul style="margin: var(--space-2) 0 0 var(--space-4); padding: 0;">
                  <?php foreach ($errors as $error): ?>
                    <li><?php echo e($error); ?></li>
                  <?php endforeach; ?>
                </ul>
              </div>
            </div>

            <div class="btn-group">
              <?php if ($isPost): ?>
                <button type="button" class="btn btn-secondary" onclick="history.back()">← กลับไปแก้ไขข้อมูล</button>
              <?php endif; ?>
              <a href="index.php" class="btn btn-primary">กลับหน้าหลัก</a>
            </div>

          <?php else: ?>
            <div class="simulation-alert-box" style="margin-bottom: var(--space-4);">
              <div class="simulation-alert-icon" aria-hidden="true">✅</div>
              <div>
                <strong>ตรวจสอบข้อมูลฝั่ง Server (PHP) ผ่านเรียบร้อย!</strong><br>
                หมายเหตุ: ข้อมูลด้านล่างเป็นการแสดงผลจากค่าที่ส่งมาทาง PHP เท่านั้น <strong>ยังไม่ได้บันทึกลงฐานข้อมูล (MySQL) จริง</strong>
              </div>
            </div>

            <div style="border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; margin-bottom: var(--space-5);">
              <table style="width: 100%; border-collapse: collapse; font-size: var(--font-size-sm);">
                <tbody>
                  <?php foreach ($submittedRows as $row): ?>
                    <tr style="border-bottom: 1px solid var(--color-border);">
                      <th style="text-align: left; padding: 0.75rem 1rem; background: var(--color-surface-alt); width: 35%; color: var(--color-text-muted); font-weight: 600;">
                        <?php echo e($row['label']); ?>
                      </th>
                      <td style="padding: 0.75rem 1rem; word-break: break-word;">
                        <?php echo nl2br(e($row['value'])); ?>
                      </td>
                    </tr>
                  <?php endforeach; ?>
                </tbody>
              </table>
            </div>

            <div class="btn-group">
              <a href="index.php" class="btn btn-primary">← กลับไปหน้าหลักระบบ</a>
            </div>
          <?php endif; ?>
        </div>
      </div>
    </main>
  </div>

</body>
</html>
