const accessMenu = ({ PERMISSIONS }) => {
  const master = [],
    course = [],
    measurement = [],
    estimate = [],
    schudule = [],
    summary = [],
    transcript = [],
    test_result = [],
    // assessment = [],
    teacher = [],
    teacher_class = [],
    campus = [],
    user = [],
    student = [],
    student_manage = [],
    staff = [],
    staff_move = [],
    staff_discharge = [],
    org_chart = [],
    asset = [],
    award = [],
    report = [],
    upload = [],
    report_data = [],
    report_school = [],
    record = []

  const _checkPermission = (data) => {
    const permission = PERMISSIONS.find((item) => item.menu_name === data && item.permission_view === 1)
    if (permission !== undefined) {
      return true
    } else {
      return false
    }
  }

  //#region -----------------user-------------------
  // if (_checkPermission() ) {
  //   user.push({
  //     tag: "NavItem",
  //     name: "แผนผังองค์กร",
  //     to: "/organize-chart/view",
  //   })
  // }
  // if (_checkPermission() ) {
  //   user.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลกลุ่มสาระการเรียนรู้",
  //     to: "/learning-sub-group/view",
  //   })
  // }
  //#endregion
  //#region -----------------Master-------------------
  if (_checkPermission()) {
    master.push({
      tag: "NavItem",
      name: "testA_checkPermission() ",
      to: "/upload/view",
    })
  }
  //#endregion

  //#region ----------campus------------------

  if (_checkPermission("รายละเอียดสถานศึกษา")) {
    campus.push({
      tag: "NavItem",
      name: "รายละเอียดสถานศึกษา",
      to: "/school/view",
    })
  }
  if (_checkPermission("อาคารและห้องเรียน")) {
    campus.push({
      tag: "NavItem",
      name: "อาคารและห้องเรียน",
      to: "/building/view",
    })
  }
  if (_checkPermission("ข้อมูลปีการศึกษา")) {
    campus.push({
      tag: "NavItem",
      name: "ข้อมูลปีการศึกษา",
      to: "/academic-year/view",
    })
  }
  if (_checkPermission("ข้อมูลชั้นเรียน")) {
    campus.push({
      tag: "NavItem",
      name: "ข้อมูลชั้นเรียน",
      to: "/year-class/view",
    })
  }
  if (_checkPermission("การจัดการห้องเรียน")) {
    campus.push({
      tag: "NavItem",
      name: "การจัดการห้องเรียน",
      to: "/classroom/view",
    })
  }
  if (_checkPermission("ข้อมูลก่อสร้างของโรงเรียน")) {
    campus.push({
      tag: "NavItem",
      name: "ข้อมูลก่อสร้างของโรงเรียน",
      to: "/construction-info",
    })
  }
  //#endregion

  //#region ----------user------------------
  if (_checkPermission("การจัดการผู้ใช้")) {
    user.push({
      tag: "NavItem",
      name: "การจัดการผู้ใช้",
      to: "/user/view",
    })
  }
  if (_checkPermission("การจัดการสิทธิ์")) {
    user.push({
      tag: "NavItem",
      name: "การจัดการสิทธิ์",
      to: "/permission/view",
    })
  }
  if (_checkPermission("ประวัติการเข้าสู่ระบบ")) {
    user.push({
      tag: "NavItem",
      name: "ประวัติการเข้าสู่ระบบ",
      to: "/loglogin/view",
    })
  }
  //#endregion

  //#region ----------student------------------
  if (_checkPermission("ข้อมูลนักเรียนปัจจุบัน")) {
    student.push({
      tag: "NavItem",
      name: "ข้อมูลนักเรียนปัจจุบัน",
      to: "/student/view",
    })
  }
  if (_checkPermission("ข้อมูลนักเรียนสมัครใหม่")) {
    student.push({
      tag: "NavItem",
      name: "ข้อมูลนักเรียนสมัครใหม่",
      to: "/student-new/view",
    })
  }
  if (_checkPermission("ข้อมูลนักเรียนประจำห้อง")) {
    student.push({
      tag: "NavItem",
      name: "ข้อมูลนักเรียนประจำห้อง",
      to: "/student/view",
    })
  }
  //#endregion
  //#region ----------student-manage------------------
  if (_checkPermission("ข้อมูลนักเรียนย้ายเข้า")) {
    student_manage.push({
      tag: "NavItem",
      name: "ข้อมูลนักเรียนย้ายเข้า",
      to: "/student-move-in/view",
    })
  }
  if (_checkPermission("ข้อมูลนักเรียนย้ายออก")) {
    student_manage.push({
      tag: "NavItem",
      name: "ข้อมูลนักเรียนย้ายออก",
      to: "/student-move-out/view",
    })
  }
  if (_checkPermission("ข้อมูลนักเรียนออกจากโรงเรียน")) {
    student_manage.push({
      tag: "NavItem",
      name: "ข้อมูลนักเรียนออกจากโรงเรียน",
      to: "/student-leaved/view",
    })
  }
  //#endregion

  //#region ----------staff------------------
  if (_checkPermission("ข้อมูลบุคลากรปัจจุบัน")) {
    staff.push({
      tag: "NavItem",
      name: "ข้อมูลบุคลากรปัจจุบัน",
      to: "/staff/view",
    })
  }

  if (_checkPermission("ข้อมูลบุคลากรเข้าใหม่")) {
    staff.push({
      tag: "NavItem",
      name: "ข้อมูลบุคลากรเข้าใหม่",
      to: "/staff-new/view",
    })
  }
  // if (_checkPermission("ตำแหน่ง") ) {
  //   staff.push({
  //     tag: "NavItem",
  //     name: "ตำแหน่ง",
  //     to: "/position/view",
  //   })
  // }
  //#endregion
  //#region ----------staff-move------------------
  if (_checkPermission("ข้อมูลบุคลากรย้ายเข้า")) {
    staff_move.push({
      tag: "NavItem",
      name: "ข้อมูลบุคลากรย้ายเข้า",
      to: "/staff-move-in/view",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรย้ายออก")) {
    staff_move.push({
      tag: "NavItem",
      name: "ข้อมูลบุคลากรย้ายออก",
      to: "/staff-move-out/view",
    })
  }
  //#endregion
  //#region ----------staff-discharge------------------
  if (_checkPermission("ข้อมูลบุคลากรลาออก")) {
    staff_discharge.push({
      tag: "NavItem",
      name: "ข้อมูลบุคลากรลาออก",
      to: "/staff-resign/view",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรเกษียณ")) {
    staff_discharge.push({
      tag: "NavItem",
      name: "ข้อมูลบุคลากรเกษียณ",
      to: "/staff-retire/view",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรที่ออกไปแล้ว")) {
    staff_discharge.push({
      tag: "NavItem",
      name: "ข้อมูลบุคลากรที่ออกไปแล้ว",
      to: "/staff-leaved/view",
    })
  }
  //#endregion
  //#region ----------org_chart------------------
  if (_checkPermission("แผนผังองค์กร")) {
    org_chart.push({
      tag: "NavItem",
      name: "แผนผังองค์กร",
      to: "/organize-chart/view",
    })
  }
  if (_checkPermission("กำหนดโครงสร้างผังองค์กร")) {
    org_chart.push({
      tag: "NavItem",
      name: "กำหนดโครงสร้างผังองค์กร",
      to: "/organize-chart",
    })
  }
  // if (_checkPermission("เพิ่มบุคลากรผังองค์กร") ) {
  //   org_chart.push({
  //     tag: "NavItem",
  //     name: "เพิ่มบุคลากรผังองค์กร",
  //     to: "/org-chart",
  //   })
  // }
  //#endregion

  //#region -----------------Course-------------------//

  if (_checkPermission("วิชา")) {
    course.push({
      tag: "NavItem",
      name: "วิชา",
      to: "/subject/view",
    })
  }
  if (_checkPermission("กิจกรรมพัฒนาผู้เรียน")) {
    course.push({
      tag: "NavItem",
      name: "กิจกรรมพัฒนาผู้เรียน",
      to: "/activity/view",
    })
  }
  if (_checkPermission("กลุ่มสาระการเรียนรู้")) {
    course.push({
      tag: "NavItem",
      name: "กลุ่มสาระการเรียนรู้",
      to: "/learning-sub-group/view",
    })
  }
  if (_checkPermission("หลักสูตรแผนการเรียน")) {
    course.push({
      tag: "NavItem",
      name: "หลักสูตรแผนการเรียน",
      to: "/curriculum/view",
    })
  }
  // if (_checkPermission("ลงทะเบียนนักเรียน") ) {
  //   course.push({
  //     tag: "NavItem",
  //     name: "ลงทะเบียนนักเรียน",
  //     to: "/warning",
  //   })
  // }
  //#endregion
  //#region -----------------schudule-------------------//

  if (_checkPermission("ตารางเรียน")) {
    schudule.push({
      tag: "NavItem",
      name: "ตารางเรียน",
      to: "/schedule-student/view",
    })
  }
  if (_checkPermission("ตารางเรียน")) {
    schudule.push({
      tag: "NavItem",
      name: "ตารางเวลา",
      to: "/schedule-time/view",
    })
  }
  // if (_checkPermission("ตารางสอน") ) {
  //   schudule.push({
  //     tag: "NavItem",
  //     name: "ตารางสอน",
  //     to: "/warning",
  //   })
  // }
  if (_checkPermission("ตารางการใช้ห้องเรียน")) {
    schudule.push({
      tag: "NavItem",
      name: "ตารางการใช้ห้องเรียน",
      to: "/room-usage-schedule",
    })
  }
  if (_checkPermission("ปฏิทินการเรียนการสอน")) {
    schudule.push({
      tag: "NavItem",
      name: "ปฏิทินการเรียนการสอน",
      to: "/academic-calendar",
    })
  }
  if (_checkPermission("ตารางกิจกรรม")) {
    schudule.push({
      tag: "NavItem",
      name: "ตารางกิจกรรม",
      to: "/event-schedule",
    })
  }
  //#endregion
  //#region -----------------measurement-------------------//
  if (_checkPermission("ตัวชี้วัดและการเรียนรู้แกนกลาง")) {
    measurement.push({
      tag: "NavItem",
      name: "ตัวชี้วัดและการเรียนรู้แกนกลาง",
      to: "/measurement-central/view",
    })
  }
  if (_checkPermission("คุณลักษณะอันพึงประสงค์")) {
    measurement.push({
      tag: "NavItem",
      name: "คุณลักษณะอันพึงประสงค์",
      to: "/desirable-characteristics/view",
    })
  }
  if (_checkPermission("การอ่านคิดวิเคราะห์")) {
    measurement.push({
      tag: "NavItem",
      name: "การอ่านคิดวิเคราะห์",
      to: "/analysis/view",
    })
  }

  //#endregion
  //#region -----------------estimate-------------------//

  // if (_checkPermission("คุณลักษณะอันพึงประสงค์") ) {
  //   estimate.push({
  //     tag: "NavItem",
  //     name: "คุณลักษณะอันพึงประสงค์",
  //     to: "/desirable-characteristics/view",
  //   })
  // }
  // if (_checkPermission("การอ่านคิดวิเคราะห์") ) {
  //   estimate.push({
  //     tag: "NavItem",
  //     name: "การอ่านคิดวิเคราะห์",
  //     to: "/analysis/view",
  //   })
  // }
  if (_checkPermission("ระดับผลการเรียน")) {
    estimate.push({
      tag: "NavItem",
      name: "ระดับผลการเรียน",
      to: "/criterion/view",
    })
  }
  //#endregion
  //#region -----------------summary-------------------//ƒ
  if (_checkPermission("คะแนนการเรียน-สอบ")) {
    summary.push({
      tag: "NavItem",
      name: "คะแนนการเรียน-สอบ",
      to: "/grade/score/view",
    })
  }
  // if (_checkPermission("ผลกิจกรรมพัฒนาผู้เรียน") ) {
  //   summary.push({
  //     tag: "NavItem",
  //     name: "ผลกิจกรรมพัฒนาผู้เรียน",
  //     to: "/warning",
  //   })
  // }
  // if (_checkPermission("ผลคุณลักษณะอันพึงประสงค์") ) {
  //   summary.push({
  //     tag: "NavItem",
  //     name: "ผลคุณลักษณะอันพึงประสงค์",
  //     to: "/warning",
  //   })
  //  }
  // if (_checkPermission("ผลการอ่านคิดวิเคราะห์") ) {
  //   summary.push({
  //     tag: "NavItem",
  //     name: "ผลการอ่านคิดวิเคราะห์",
  //     to: "/warning",
  //   })
  // }
  // if (_checkPermission("เวลาเข้าเรียน") ) {
  //   summary.push({
  //     tag: "NavItem",
  //     name: "เวลาเข้าเรียน",
  //     to: "/class-time",
  //   })
  // }

  //#endregion
  //#region -----------------transcript-------------------//
  if (_checkPermission("ออกหลักฐานการศึกษา")) {
    transcript.push({
      tag: "NavItem",
      name: "ระเบียน-ปพ.1",
      to: "/export-evidence/pp1",
    })
  }
  if (_checkPermission("ออกหลักฐานการศึกษา")) {
    transcript.push({
      tag: "NavItem",
      name: "ใบวุฒิ-ปพ.2",
      to: "/export-evidence/pp2",
    })
  }
  if (_checkPermission("ออกหลักฐานการศึกษา")) {
    transcript.push({
      tag: "NavItem",
      name: "ปพ.3",
      to: "/export-evidence/pp3",
    })
  }
  // if (_checkPermission("ปพ.4") ) {
  //   transcript.push({
  //     tag: "NavItem",
  //     name: "ปพ.4",
  //     to: "/export-evidence/pp4",
  //   })
  // }
  if (_checkPermission("ออกหลักฐานการศึกษา")) {
    transcript.push({
      tag: "NavItem",
      name: "สมุด-ปพ.5",
      to: "/export-evidence/pp5",
    })
  }
  if (_checkPermission("ออกหลักฐานการศึกษา")) {
    transcript.push({
      tag: "NavItem",
      name: "ปพ.6",
      to: "/export-evidence/pp6",
    })
  }
  if (_checkPermission("ออกหลักฐานการศึกษา")) {
    transcript.push({
      tag: "NavItem",
      name: "ใบรับรอง-ปพ.7",
      to: "/export-evidence/pp7",
    })
  }
  if (_checkPermission("ออกหลักฐานการศึกษา")) {
    transcript.push({
      tag: "NavItem",
      name: "ใบรับรอง-ปพ.8",
      to: "/export-evidence/pp8",
    })
  }
  if (_checkPermission("ระเบียนสะสม")) {
    transcript.push({
      tag: "NavItem",
      name: "ระเบียนสะสม",
      to: "/cumulative",
    })
  }
  //#endregion
  //#region -----------------test_result-------------------//
  if (_checkPermission("ผลการศึกษาประจำห้อง")) {
    test_result.push({
      tag: "NavItem",
      name: "ผลการศึกษาประจำห้อง",
      to: "/grade/score",
    })
  }
  if (_checkPermission("ผลการศึกษา")) {
    test_result.push({
      tag: "NavItem",
      name: "ผลการศึกษา",
      to: "/score-student",
    })
  }
  // if (_checkPermission("รายชื่อนักเรียน-มส") ) {
  //   test_result.push({
  //     tag: "NavItem",
  //     name: "รายชื่อนักเรียน-มส",
  //     to: "/warning",
  //   })
  // }
  // if (_checkPermission("รายชื่่อนักเรียน-ไม่ผ่าน") ) {
  //   test_result.push({
  //     tag: "NavItem",
  //     name: "รายชื่อนักเรียน-ไม่ผ่าน",
  //     to: "/warning",
  //   })
  // }
  // if (_checkPermission("ผลคะแนนสอบซ่อม") ) {
  //   test_result.push({
  //     tag: "NavItem",
  //     name: "ผลคะแนนสอบซ่อม",
  //     to: "/warning",
  //   })
  // }
  if (_checkPermission("ONET/GPA")) {
    test_result.push({
      tag: "NavItem",
      name: "ONET/GPA",
      to: "/onet-gpa",
    })
  }
  //#endregion
  //#region -----------------assessment-------------------//
  // if (_checkPermission("สมรรถนะผู้เรียน") ) {
  //   assessment.push({
  //     tag: "NavItem",
  //     name: "สมรรถนะผู้เรียน",
  //     to: "/assessment",
  //   })
  // }
  // if (_checkPermission("การประเมินตนเอง") ) {
  //   assessment.push({
  //     tag: "NavItem",
  //     name: "การประเมินตนเอง",
  //     to: "/warning",
  //   })
  // }
  // if (_checkPermission("การประเมินโดยครู") ) {
  //   assessment.push({
  //     tag: "NavItem",
  //     name: "การประเมินโดยครู",
  //     to: "/warning",
  //   })
  // }
  // if (_checkPermission("สรุปผลการประเมิน") ) {
  //   assessment.push({
  //     tag: "NavItem",
  //     name: "สรุปผลการประเมิน",
  //     to: "/warning",
  //   })
  // }
  //#endregion
  //#region -----------------teacher-------------------//
  if (_checkPermission("ตารางสอน")) {
    teacher.push({
      tag: "NavItem",
      name: "ตารางสอน",
      to: "/teacher-schudule/view",
    })
  }
  if (_checkPermission("บันทึกเวลาเรียน")) {
    teacher.push({
      tag: "NavItem",
      name: "บันทึกเวลาเรียน",
      to: "/class-time/view",
    })
  }
  if (_checkPermission("บันทึกผลการเรียน")) {
    teacher.push({
      tag: "NavItem",
      name: "บันทึกผลการเรียน",
      to: "/grade-record/view-staff",
    })
  }
  if (_checkPermission("บันทึกผลกิจกรรม")) {
    teacher.push({
      tag: "NavItem",
      name: "บันทึกผลกิจกรรม",
      to: "/activity-record/view-staff",
    })
  }
  if (_checkPermission("บันทึกผลการอ่าน คิดวิเคราะห์ และเขียน")) {
    teacher.push({
      tag: "NavItem",
      name: "บันทึกผลการอ่าน คิดวิเคราะห์ และเขียน",
      to: "/ability-to-study/view-staff",
    })
  }
  if (_checkPermission("บันทึกผลคุณลักษณะอันพึงประสงค์")) {
    teacher.push({
      tag: "NavItem",
      name: "บันทึกผลคุณลักษณะอันพึงประสงค์",
      to: "/desired-characteristics/view-staff",
    })
  }
  if (_checkPermission("บันทึกผลโครงสร้างรายวิชา")) {
    teacher.push({
      tag: "NavItem",
      name: "บันทึกผลโครงสร้างรายวิชา",
      to: "/subject-structure/view-staff",
    })
  }
  //#endregion
  //#region ----------------teacher_class-------------------//
  if (_checkPermission("นักเรียนมา-ลา-ขาด")) {
    teacher_class.push({
      tag: "NavItem",
      name: "นักเรียนมา-ลา-ขาด",
      to: "/homeroom-teacher-check-name",
    })
  }
  if (_checkPermission("รายชื่อนักเรียน")) {
    teacher_class.push({
      tag: "NavItem",
      name: "รายชื่อนักเรียน",
      to: "/list-student",
    })
  }
  // if (_checkPermission("คะแนน onet") ) {
  //   teacher_class.push({
  //     tag: "NavItem",
  //     name: "คะแนน onet",
  //     to: "/onet-score",
  //   })
  // }
  // if (_checkPermission("ประเมินการอ่าน คิดวิเคราะห์ และเขียน") ) {
  //   teacher_class.push({
  //     tag: "NavItem",
  //     name: "ประเมินการอ่าน คิดวิเคราะห์ และเขียน",
  //     to: "/ratw",
  //   })
  // }
  // if (_checkPermission("ประเมินคุณลักษณะอันพึงประสงค์") ) {
  //   teacher_class.push({
  //     tag: "NavItem",
  //     name: "ประเมินคุณลักษณะอันพึงประสงค์",
  //     to: "/warning",
  //   })
  // }
  // if (_checkPermission("ประเมินการอ่าน-คิด-วิเคราะห์") ) {
  //   teacher_class.push({
  //     tag: "NavItem",
  //     name: "ประเมินการอ่าน-คิด-วิเคราะห์",
  //     to: "/warning",
  //   })
  // }
  // if (_checkPermission("ข้อมูล-ปพ.6") ) {
  //   teacher_class.push({
  //     tag: "NavItem",
  //     name: "ข้อมูล-ปพ.6",
  //     to: "/warning",
  //   })
  // }
  //#endregion

  //#region ----------------report-school-------------------//
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลบุคลากรทางการศึกษา",
      to: "/report/personel",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลการจัดการเรียนการสอน",
      to: "/report/schedule",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลผลสอบ ONET",
      to: "/report/onet",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลคะแนน GPA",
      to: "/report/gpa",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลนักเรียน",
      to: "/report/student",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "จำนวนนักเรียนความสามารถพิเศษ",
      to: "/report/talen",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "รายงานประเมินสถานะนักเรียนต้องการความช่วยเหลือ",
      to: "/report/student-need-help",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลแต่งตั้งคณะกรรมการ",
      to: "/report/announcement",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลพัสดุและทรัพย์สิน",
      to: "/report/parcel",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลการก่อสร้างของโรงเรียน",
      to: "/report/construction-info",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลการจัดหาพัสดุ",
      to: "/report/procurement-plan",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลการจัดสรรงบประมาณ",
      to: "/report/budget-allocation",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลค่าสาธารณูปโภค",
      to: "/report/public-utilities",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "รายงานข้อมูลการใช้เงินสะสม",
      to: "/report/accumulated-pay",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "การประกันคุณภาพการศึกษา",
      to: "/report/insurance",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ประกันคุณภาพภายนอก สมศ.",
      to: "/report/insurance-sms",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "หลักสูตรที่เปิดสอน",
      to: "/report/curriculum",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "รายงานการถอดบทเรียน",
      to: "/report/lesson-learned",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลการจัดอบรมครู",
      to: "/report/train",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "ข้อมูลรางวัลและผลงานโรงเรียน",
      to: "/report/award-school",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "รายงานข้อมูลแหล่งเรียนรู้",
      to: "/report/learning-res",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "รายงานข้อมูลการจัดทำแผนการจัดหาพัสดุ",
      to: "/report/pur-plan",
    })
  }
  if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา")) {
    report_school.push({
      tag: "NavItem",
      name: "รายงานอัตรากำลังครู",
      to: "/report/thacher-power-rate",
    })
  }

  //#endregion

  //#region ----------------report-data-------------------//
  if (_checkPermission("งานประเพณี")) {
    report_data.push({
      tag: "NavItem",
      name: "งานประเพณี",
      to: "/tradition",
    })
  }
  if (_checkPermission("รายชื่อวัดในจังหวัด")) {
    report_data.push({
      tag: "NavItem",
      name: "รายชื่อวัดในจังหวัด",
      to: "/temple",
    })
  }
  if (_checkPermission("ข้อมูลประกาศแต่งตั้งคณะกรรมการสถานศึกษาขั้นพื้นฐาน")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อมูลประกาศแต่งตั้งคณะกรรมการสถานศึกษาขั้นพื้นฐาน",
      to: "/announce-of-bec",
    })
  }
  if (_checkPermission("ข้อมูลการจัดทำแผนการจัดหาพัสดุ")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อมูลการจัดทำแผนการจัดหาพัสดุ",
      to: "/pur-plan",
    })
  }
  if (_checkPermission("ข้อมูลการจัดสรรงบประมาณโรงเรียน")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อมูลการจัดสรรงบประมาณโรงเรียน",
      to: "/school-budget",
    })
  }
  if (_checkPermission("การเบิกโอนจ่ายแก้ไขเปลี่ยนแปลงงบประมาณ")) {
    report_data.push({
      tag: "NavItem",
      name: "การเบิกโอนจ่ายแก้ไขเปลี่ยนแปลงงบประมาณ",
      to: "/withdraw-budget",
    })
  }
  if (_checkPermission("ข้อมูลแหล่งเรียนรู้")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อมูลแหล่งเรียนรู้",
      to: "/learning-res",
    })
  }
  if (_checkPermission("ข้อมูลการใช้จ่ายเงินสะสม")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อมูลการใช้จ่ายเงินสะสม",
      to: "/accumulated-pay",
    })
  }
  if (_checkPermission("เพิ่มข้อมูลการจัดอบรมครู/บุคลากร")) {
    report_data.push({
      tag: "NavItem",
      name: "เพิ่มข้อมูลการจัดอบรมครู/บุคลากร",
      to: "/training",
    })
  }
  if (_checkPermission("ข้อมูลชื่อศูนย์พัฒนาวิชาการฯ")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อมูลชื่อศูนย์พัฒนาวิชาการฯ",
      to: "/aca-cen-basic",
    })
  }
  if (_checkPermission("ข้อบัญญัติงบประมาณรายจ่ายประจำปี")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อบัญญัติงบประมาณรายจ่ายประจำปี",
      to: "/comman-bud-year",
    })
  }
  if (_checkPermission("ข้อมูลสาธารณูปโภค")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อมูลสาธารณูปโภค",
      to: "/public-utilities",
    })
  }
  if (_checkPermission("ข้อมูลแผนพัฒนาการศึกษา")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อมูลแผนพัฒนาการศึกษา",
      to: "/edu-dev-plan",
    })
  }
  if (_checkPermission("ข้อมูลปฏิบัติงาน")) {
    report_data.push({
      tag: "NavItem",
      name: "ข้อมูลปฏิบัติงาน",
      to: "/performance",
    })
  }
  if (_checkPermission("รางวัลสำนัก ฯ")) {
    report_data.push({
      tag: "NavItem",
      name: "รางวัลสำนัก ฯ",
      to: "/edu-office-reward",
    })
  }
  if (_checkPermission("ศาสนา")) {
    report_data.push({
      tag: "NavItem",
      name: "ศาสนา",
      to: "/religion",
    })
  }

  // if (_checkPermission("ข้อมูลรางวัลสำนัก ฯ") ) {
  //   report_data.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลรางวัลสำนัก ฯ",
  //     to: "/comman-bud-year",
  //   })
  // }

  //#endregion

  //#region ----------------asset-------------------//
  if (_checkPermission("ข้อมูลสินทรัพย์")) {
    asset.push({
      tag: "NavItem",
      name: "ข้อมูลสินทรัพย์",
      to: "/asset/view",
    })
  }
  if (_checkPermission("ข้อมูลสินทรัพย์ของสำนักศึกษา")) {
    asset.push({
      tag: "NavItem",
      name: "ข้อมูลสินทรัพย์ของสำนักศึกษา",
      to: "/asset-edu/view",
    })
  }
  if (_checkPermission("การจัดสรรงบประมาณโรงเรียน")) {
    asset.push({
      tag: "NavItem",
      name: "การจัดสรรงบประมาณโรงเรียน",
      to: "/school-budget/view",
    })
  }
  //#endregion

  //#region ----------------award-------------------//
  if (_checkPermission("รางวัลโรงเรียน")) {
    award.push({
      tag: "NavItem",
      name: "รางวัลโรงเรียน",
      to: "/award-school/view",
    })
  }
  if (_checkPermission("กิจกรรมที่โรงเรียนเข้าร่วม")) {
    award.push({
      tag: "NavItem",
      name: "กิจกรรมที่โรงเรียนเข้าร่วม",
      to: "/event-school",
    })
  }
  if (_checkPermission("รางวัลบุคลากร")) {
    award.push({
      tag: "NavItem",
      name: "รางวัลบุคลากร",
      to: "/award-staff/view",
    })
  }
  if (_checkPermission("รางวัลนักเรียน")) {
    award.push({
      tag: "NavItem",
      name: "รางวัลนักเรียน",
      to: "/award-student/view",
    })
  }
  if (_checkPermission("เครื่องราชอิสริยาภรณ์")) {
    award.push({
      tag: "NavItem",
      name: "เครื่องราชอิสริยาภรณ์",
      to: "/insignia/view",
    })
  }
  if (_checkPermission("ทุนการศึกษา")) {
    award.push({
      tag: "NavItem",
      name: "ทุนการศึกษา",
      to: "/scholarship/view",
    })
  }
  //#endregion

  //#region ----------------report-------------------//
  // if (_checkPermission("ข้อมูลบุคลากรทางการศึกษา") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลบุคลากรทางการศึกษา",
  //     to: "/report/personel",
  //   })
  // }
  // if (_checkPermission("ข้อมูลการจัดการเรียนการสอน") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลการจัดการเรียนการสอน",
  //     to: "/report/schedule",
  //   })
  // }
  // if (_checkPermission("ข้อมูลผลสอบ ONET") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลผลสอบ ONET",
  //     to: "/report/onet",
  //   })
  // }
  // if (_checkPermission("ข้อมูลคะแนน GPA") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลคะแนน GPA",
  //     to: "/report/gpa",
  //   })
  // }
  // if (_checkPermission("ข้อมูลนักเรียน") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลนักเรียน",
  //     to: "/report/student",
  //   })
  // }
  // if (_checkPermission("จำนวนนักเรียนที่เรียนจบ") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "จำนวนนักเรียนที่เรียนจบ",
  //     to: "/report/graduate",
  //   })
  // }
  // if (_checkPermission("จำนวนนักเรียนที่ศึกษาต่อ") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "จำนวนนักเรียนที่ศึกษาต่อ",
  //     to: "/report/further-study",
  //   })
  // }
  // if (_checkPermission("จำนวนนักเรียนความสามารถพิเศษ") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "จำนวนนักเรียนความสามารถพิเศษ",
  //     to: "/report/talen",
  //   })
  // }
  // if (_checkPermission("รายงานประเมินสถานะนักเรียนต้องการความช่วยเหลือ") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "รายงานประเมินสถานะนักเรียนต้องการความช่วยเหลือ",
  //     to: "/report/student-need-help",
  //   })
  // }
  //#endregion

  //#region ----------------education-report-------------------//
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "รายงานสำนัก",
      to: "/educational-report/bureau-report",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "โรงเรียน",
      to: "/educational-report/school",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "งบประมาณและทรัพย์สิน",
      to: "/educational-report/asset",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "ประกันคุณภาพ",
      to: "/educational-report/quality-assurance",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "ข้อมูลด้านประเพณี ศิลปะและวัฒนธรรม",
      to: "/educational-report/studentOffice",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "ข้อมูลวัด",
      to: "/educational-report/temple-list",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "ข้อมูลศูนย์พัฒนาวิชาการ",
      to: "/educational-report/aca-cen-basic",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "ข้อมูลการนับถือศาสนา",
      to: "/educational-report/religion",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "ประเพณีท้องถิ่น ร่วมกับหน่วยงานภายนอก ",
      to: "/educational-report/cultural-information",
    })
  }
  // if (_checkPermission("รายงานสำนักการศึกษา") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลศูนย์พัฒนาวิชาการ",
  //     to: "/aca-cen-basic",
  //   })
  // }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "ข้อมูลรางวัลสำนักศึกษา",
      to: "/educational-report/award-bureau",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "รายงานข้อบัญญัติงบประมาณรายจ่ายประจำปี",
      to: "/educational-report/comman-bud-year",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "รายงานข้อมูลแผนพัฒนาการศึกษา",
      to: "/educational-report/edu-dev-plan",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "รายงานปฏิบัติงาน",
      to: "/educational-report/performance",
    })
  }
  if (_checkPermission("รายงานสำนักการศึกษา")) {
    report.push({
      tag: "NavItem",
      name: "รายงานข้อมูลสินทรัพย์ของสำนักศึกษา",
      to: "/educational-report/asset-edu",
    })
  }
  //#endregion

  // if (_checkPermission("ข้อมูลแต่งตั้งคณะกรรมการ") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลแต่งตั้งคณะกรรมการ",
  //     to: "/report/announcement",
  //   })
  // }
  // if (_checkPermission("ข้อมูลพัสดุและทรัพย์สิน") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลพัสดุและทรัพย์สิน",
  //     to: "/report/parcel",
  //   })
  // }
  // if (_checkPermission("ข้อมูลการก่อสร้างของโรงเรียน") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลการก่อสร้างของโรงเรียน",
  //     to: "/report/construction-info",
  //   })
  // }
  // if (_checkPermission("ข้อมูลการจัดหาพัสดุ") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลการจัดหาพัสดุ",
  //     to: "/report/procurement-plan",
  //   })
  // }
  // if (_checkPermission("ข้อมูลการจัดสรรงบประมาณ") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลการจัดสรรงบประมาณ",
  //     to: "/report/budget-allocation",
  //   })
  // }
  // if (_checkPermission("ข้อมูลค่าสาธารนูปโภค") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลค่าสาธารนูปโภค",
  //     to: "/report/public-utilities",
  //   })
  // }
  // if (_checkPermission("ข้อมูลการใช้เงินสะสม") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "รายงานข้อมูลการใช้เงินสะสม",
  //     to: "/report/accumulated-pay",
  //   })
  // }

  // if (_checkPermission("ประกันคุณภาพการศึกษา") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "การประกันคุณภาพการศึกษา",
  //     to: "/report/insurance",
  //   })
  // }
  // if (_checkPermission("ประกันคุณภาพภายนอก สมศ.") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ประกันคุณภาพภายนอก สมศ.",
  //     to: "/report/insurance-sms",
  //   })
  // }
  // if (_checkPermission("หลักสูตรที่เปิดสอน") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "หลักสูตรที่เปิดสอน",
  //     to: "/report/curriculum",
  //   })
  // }
  // if (_checkPermission("รายงานการถอดบทเรียน") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "รายงานการถอดบทเรียน",
  //     to: "/report/lesson-learned",
  //   })
  // }
  // if (_checkPermission("ข้อมูลการจัดอบรมครู") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลการจัดอบรมครู",
  //     to: "/report/train",
  //   })
  // }

  // if (_checkPermission("ข้อมูลรางวัลและผลงานโรงเรียน") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "ข้อมูลรางวัลและผลงานโรงเรียน",
  //     to: "/report/award",
  //   })
  // }

  // if (_checkPermission("รายงานข้อมูลแหล่งเรียนรู้") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "รายงานข้อมูลแหล่งเรียนรู้",
  //     to: "/report/learning-res",
  //   })
  // }
  // if (_checkPermission("รายงานข้อมูลการจัดทำแผนการจัดหาพัสดุ") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "รายงานข้อมูลการจัดทำแผนการจัดหาพัสดุ",
  //     to: "/report/pur-plan",
  //   })
  // }

  // if (_checkPermission("รายงานอัตรากำลังครู") ) {
  //   report.push({
  //     tag: "NavItem",
  //     name: "รายงานอัตรากำลังครู",
  //     to: "/report/thacher-power-rate",
  //   })
  // }
  //#endregion

  //#region ----------------upload-------------------//
  if (_checkPermission("อัปโหลดบุคลากร")) {
    upload.push({
      tag: "NavItem",
      name: "อัปโหลดบุคลากร",
      to: "/upload-personal/view",
    })
  }
  if (_checkPermission("อัปโหลดข้อมูล")) {
    upload.push({
      tag: "NavItem",
      name: "อัปโหลดข้อมูลนักเรียน",
      to: "/upload/view",
    })
  }
  if (_checkPermission("uploadfile")) {
    upload.push({
      tag: "NavItem",
      name: "อัปโหลดไฟล์ทั่วไป",
      to: "/announce-of-bec/view",
    })
  }
  // if (_checkPermission("อัปโหลดไฟล์หลักสูตร") ) {
  //   upload.push({
  //     tag: "NavItem",
  //     name: "อัปโหลดไฟล์หลักสูตร",
  //     to: "/upload-curriculum/view",
  //   })
  // }
  if (_checkPermission("อัปโหลดไฟล์วิชา")) {
    upload.push({
      tag: "NavItem",
      name: "อัปโหลดไฟล์วิชา",
      to: "/upload-subject/view",
    })
  }
  // if (_checkPermission("บันทึกผลการประเมิน") ) {
  //   record.push({
  //     tag: "NavItem",
  //     name: "บันทึกผลการประเมิน",
  //     to: "/result-record/view",
  //   })
  // }

  //#endregion
  const main_menu = []
  const student_info = []
  const personnel = []
  const academic = []
  const asset_menu = []
  const award_menu = []
  const report_menu = []
  const upload_menu = []

  //#region ------------------asset_menu-----------------//
  if (asset.length) {
    asset_menu.push({
      title: "ข้อมูลทะเบียนทรัพย์สิน",
      title_item: [...asset],
    })
  }
  //#endregion
  //#region ------------------main_menu-----------------//
  if (campus.length) {
    main_menu.push({
      title: "ข้อมูลสถานศึกษา",
      title_item: [...campus],
    })
  }
  if (user.length) {
    main_menu.push({
      title: "ข้อมูลผู้ใช้",
      title_item: [...user],
    })
  }
  //#endregion
  //#region ------------------student_info-----------------//
  if (student.length) {
    student_info.push({
      title: "ข้อมูลนักเรียน",
      title_item: [...student],
    })
  }
  if (student_manage.length) {
    student_info.push({
      title: "ข้อมูลนักเรียน เข้า-ย้าย",
      title_item: [...student_manage],
    })
  }
  //#endregion
  //#region ------------------personnel-----------------//
  if (staff.length) {
    personnel.push({
      title: "ข้อมูลบุคลากร",
      title_item: [...staff],
    })
  }
  if (staff_move.length) {
    personnel.push({
      title: "ข้อมูลบุคลากร เข้า-ออก",
      title_item: [...staff_move],
    })
  }
  if (staff_discharge.length) {
    personnel.push({
      title: "ข้อมูลบุคลากรลาออก",
      title_item: [...staff_discharge],
    })
  }
  if (org_chart.length) {
    personnel.push({
      title: "ผังองค์กร",
      title_item: [...org_chart],
    })
  }
  //#endregion
  //#region ------------------academic-----------------//
  if (course.length) {
    academic.push({
      title: "หลักสูตร",
      title_item: [...course],
    })
  }
  if (measurement.length) {
    academic.push({
      title: "ดัชนีชี้วัด/ผลการเรียนรู้",
      title_item: [...measurement],
    })
  }
  if (schudule.length) {
    academic.push({
      title: "ตารางเวลา",
      title_item: [...schudule],
    })
  }
  if (estimate.length) {
    academic.push({
      title: "เกณฑ์ประเมินผล",
      title_item: [...estimate],
    })
  }
  if (summary.length) {
    academic.push({
      title: "ผลการเรียน",
      title_item: [...summary],
    })
  }
  if (transcript.length) {
    academic.push({
      title: "ออกหลักฐานการศึกษา",
      title_item: [...transcript],
    })
  }
  if (test_result.length) {
    academic.push({
      title: "แจ้งผลสอบ",
      title_item: [...test_result],
    })
  }
  // if (assessment.length) {
  //   academic.push({
  //     title: "ประเมินสถานะผู้เรียน",
  //     title_item: [...assessment],
  //   })
  // }
  if (teacher.length) {
    academic.push({
      title: "งานครูผู้สอน",
      title_item: [...teacher],
    })
  }
  if (teacher_class.length) {
    academic.push({
      title: "งานครูประจำชั้น",
      title_item: [...teacher_class],
    })
  }

  if (record.length) {
    academic.push({
      title: "บันทึกการประเมิน",
      title_item: [...record],
    })
  }

  //#endregion
  //#region ------------------award_menu-----------------//
  if (award.length) {
    award_menu.push({
      title: "ผลงาน",
      title_item: [...award],
    })
  }
  //#endregion
  //#region ------------------report_menu-----------------//
  if (report_school.length) {
    report_menu.push({
      title: "รายงานสถานศึกษา",
      title_item: [...report_school],
    })
  }
  if (report.length) {
    report_menu.push({
      title: "รายงานสำนักการศึกษา",
      title_item: [...report],
    })
  }
  if (report_data.length) {
    report_menu.push({
      title: "ข้อมูลการรายงาน",
      title_item: [...report_data],
    })
  }
  //#endregion
  //#region ------------------upload_menu-----------------//
  if (upload.length) {
    upload_menu.push({
      title: "อัปโหลด",
      title_item: [...upload],
    })
  }
  //#endregion

  const tabs = []
  if (main_menu.length) {
    tabs.push({
      title: "main_menu",
      tabs_item: [...main_menu],
    })
  }
  if (student_info.length) {
    tabs.push({
      title: "student_info",
      tabs_item: [...student_info],
    })
  }
  if (personnel.length) {
    tabs.push({
      title: "personnel",
      tabs_item: [...personnel],
    })
  }
  if (academic.length) {
    tabs.push({
      title: "academic",
      tabs_item: [...academic],
    })
  }
  if (asset_menu.length) {
    tabs.push({
      title: "asset_menu",
      tabs_item: [...asset_menu],
    })
  }
  if (award_menu.length) {
    tabs.push({
      title: "award_menu",
      tabs_item: [...award_menu],
    })
  }
  if (report_menu.length) {
    tabs.push({
      title: "report_menu",
      tabs_item: [...report_menu],
    })
  }
  if (upload_menu.length) {
    tabs.push({
      title: "upload_menu",
      tabs_item: [...upload_menu],
    })
  }
  return tabs
}

export default accessMenu
