import React from "react"
import Swal from "sweetalert2"
import { Link } from "react-router-dom"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Card, Dropdown, Button, InputText, DataTable, Column } from "primereact"
import { Col, FormGroup, Row } from "reactstrap"
import { SchoolModel, StudentModel, YearClassModel } from "../../../models"
import { ExcelReader, Loading } from "../../../component/customComponent"
import ExportExcel from "../component/export-excel"

const school_model = new SchoolModel()
const student_model = new StudentModel()
const year_class_model = new YearClassModel()

class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      json_data: [],
      time_sequence: "",
      school_name: "",
      file_format: "",
      file_type: "",
      school: [],
      disable: true,
      existing_students: [],
    }

    // กำหนด required fields ที่ต้องมีใน Excel
    this.requiredFields = [
      'no',
      'province',
      'district',
      'apt',
      'org_code',
      'school',
      'school_ID',
      'student_code',
      'gender',
      'title_name',
      'first_name',
      'last_name',
      'birthday',
      'nationality',
      'ethnicity',
      'religion',
      'id_card',
      'start_date',
      'year_class',
      'class_room',
      'program',
      'subject_type',
      'height',
      'weight',
      'student_status',
      'music',
      'sport',
      'art',
      'communicate',
      'etc',
      'vision_defectiveness',
      'heard_defectiveness',
      'intelligence_defectiveness',
      'physical_defectiveness',
      'learn_defectiveness',
      'communicate_defectiveness',
      'behavior_defectiveness',
      'autism_defectivenesss',
      'duplicate_defectiveness',
      'title',
      'first_name1',
      'last_name1',
      'religion1',
      'job1',
      'income1',
      'tel',
      'title2',
      'first_name2',
      'last_name2',
      'religion2',
      'job2',
      'income2',
      'tel2',
      'parent_related',
      'title3',
      'first_name3',
      'last_name3',
      'religion3',
      'job3',
      'income3',
      'parent_type',
      'tel3',
      'entitled_tuition_fee',
      'treatment_entitled_fee',
      'house_no',
      'village_no',
      'road',
      'sub_district_name',
      'district_name',
      'province_name',
      'post',
      'house_no1',
      'village_no1',
      'road1',
      'sub_district_name1',
      'district_name1',
      'province_name1',
      'post1'
    ]
  }

  async componentDidMount() {
    this._fetchData()
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let school = await school_model.getSchoolBy()
      let yearClass = await year_class_model.getYearClassBy()
      this.setState({
        // disable: yearClass.data.length > 5 ? false : true,
        disable: false,
        school: school.data,
        school_name: school.data.length == 1 ? school.data[0] : "",
        loading: false,
      })
    })

  _handleSchoolChange = async (value) => {
    this.setState({ loading: true, school_name: value })
    try {
      const students = await student_model.getStudentBySchool(value.school_table_uuid)
      this.setState({
        existing_students: students.data || [],
        loading: false
      })
    } catch (error) {
      console.error("Error fetching students:", error)
      this.setState({ loading: false })
    }
  }

  // เพิ่มฟังก์ชันตรวจสอบ fields
  _validateFields = (data) => {
    if (!data || !data.data || data.data.length === 0) {
      return {
        isValid: false,
        message: "ไม่พบข้อมูลในไฟล์ Excel"
      }
    }

    const excelFields = Object.keys(data.data[0])
    const missingFields = this.requiredFields.filter(field => !excelFields.includes(field))
    const extraFields = excelFields.filter(field => !this.requiredFields.includes(field))

    if (missingFields.length > 0 || extraFields.length > 0) {
      let message = ""

      if (missingFields.length > 0) {
        message += `Fields ที่จำเป็นแต่ไม่พบในไฟล์: ${missingFields.join(", ")}\n\n`
      }

      if (extraFields.length > 0) {
        message += `Fields ที่มีในไฟล์แต่ไม่ตรงกับระบบ: ${extraFields.join(", ")}`
      }

      return {
        isValid: false,
        message: message
      }
    }

    return {
      isValid: true
    }
  }

  _checkDuplicateIDCards = (data) => {
    // ตรวจสอบ ID Cards ที่ซ้ำกันในไฟล์ Excel
    const idCards = data.map(item => item.id_card?.trim())
    const duplicateIDs = idCards.filter((item, index) => {
      return item && idCards.indexOf(item) !== index
    })

    // ถ้าพบ ID Cards ที่ซ้ำกันในไฟล์ Excel
    if (duplicateIDs.length > 0) {
      const uniqueDuplicates = [...new Set(duplicateIDs)]
      const duplicateRows = uniqueDuplicates.map(id => {
        const rows = data
          .map((item, index) => item.id_card?.trim() === id ? index + 1 : null)
          .filter(row => row !== null)
        return `<div style="margin-bottom: 8px;">
          <strong>เลขบัตรประชาชน:</strong> ${id}<br/>
          <strong>พบในแถวที่:</strong> ${rows.join(", ")}
        </div>`
      })

      return {
        hasDuplicates: true,
        type: 'excel',
        duplicates: uniqueDuplicates,
        message: `<div style="text-align: left;">
          <h4 style="color: #d32f2f; margin-bottom: 16px;">พบเลขบัตรประชาชนซ้ำในไฟล์ Excel</h4>
          ${duplicateRows.join("")}
          <div style="margin-top: 16px; color: #d32f2f;">
            กรุณาตรวจสอบและแก้ไขข้อมูลในไฟล์ Excel ก่อนอัปโหลดอีกครั้ง
          </div>
        </div>`
      }
    }

    // ตรวจสอบ ID Cards ที่ซ้ำกับในฐานข้อมูล
    const existingIDCards = this.state.existing_students.map(student => student.id_card?.trim())
    const duplicatesWithDB = data.filter(item => {
      const idCard = item.id_card?.trim()
      return idCard && existingIDCards.includes(idCard)
    })

    if (duplicatesWithDB.length > 0) {
      const duplicateDetails = duplicatesWithDB.map(item => {
        const existingStudent = this.state.existing_students.find(
          student => student.id_card?.trim() === item.id_card?.trim()
        )
        return `<div style="margin-bottom: 12px;">
          <strong>เลขบัตรประชาชน:</strong> ${item.id_card}<br/>
          <strong>ข้อมูลในไฟล์ Excel:</strong> ${item.title_name}${item.first_name} ${item.last_name}<br/>
          <strong>ข้อมูลในระบบ:</strong> ${existingStudent.title_name}${existingStudent.first_name} ${existingStudent.last_name}
        </div>`
      })

      return {
        hasDuplicates: true,
        type: 'database',
        duplicates: duplicatesWithDB.map(item => item.id_card),
        message: `<div style="text-align: left;">
          <h4 style="color: #d32f2f; margin-bottom: 16px;">พบเลขบัตรประชาชนที่มีอยู่แล้วในระบบ</h4>
          ${duplicateDetails.join("")}
          <div style="margin-top: 16px;">
            <div style="color: #d32f2f; margin-bottom: 8px;">
              ไม่สามารถอัปโหลดข้อมูลได้เนื่องจาก:
            </div>
            <ul style="margin: 0; padding-left: 20px;">
              <li>มีข้อมูลนักเรียนในระบบแล้ว</li>
              <li>กรุณาตรวจสอบและแก้ไขข้อมูลในไฟล์ Excel</li>
              <li>หากต้องการแก้ไขข้อมูลนักเรียน กรุณาใช้เมนูแก้ไขข้อมูลนักเรียน</li>
            </ul>
          </div>
        </div>`
      }
    }

    return { hasDuplicates: false }
  }

  _trimExcelData = (data) => {
    return data.map(row => {
      const trimmedRow = {}
      Object.keys(row).forEach(key => {
        const trimmedKey = key.trim()
        const value = row[key]
        trimmedRow[trimmedKey] = typeof value === 'string' ? value.trim() : value
      })
      return trimmedRow
    })
  }

  _handleSubmit = async (event) => {
    event.preventDefault()

    if (!this._checkSubmit()) {
      return
    }

    this.setState({ loading: true })

    try {
      const trimmedData = {
        ...this.state.json_data,
        data: this._trimExcelData(this.state.json_data.data)
      }

      // ตรวจสอบ fields
      const fieldValidation = this._validateFields(trimmedData)
      if (!fieldValidation.isValid) {
        this.setState({ loading: false })
        await Swal.fire({
          title: "พบข้อผิดพลาดของ Fields!",
          text: fieldValidation.message,
          icon: "error",
          confirmButtonText: "ตกลง"
        })
        return
      }

      // ตรวจสอบข้อมูลซ้ำ
      const duplicateCheck = this._checkDuplicateIDCards(trimmedData.data)
      if (duplicateCheck.hasDuplicates) {
        this.setState({ loading: false })
        await Swal.fire({
          title: duplicateCheck.type === 'database' ?
            "ไม่สามารถอัปโหลดข้อมูลได้" : "พบข้อมูลซ้ำในไฟล์ Excel!",
          html: duplicateCheck.message,
          icon: "error",
          confirmButtonText: "ตกลง",
          width: '800px'
        })
        return
      }

      const res = await student_model.insertStudentLEC({
        school_table_uuid: this.state.school_name.school_table_uuid,
        lec: trimmedData.data,
        create_by: "system" // หรือ user id จริง
      })

      this.setState({ loading: false })

      if (res.require) {
        await Swal.fire({
          title: "บันทึกข้อมูลสำเร็จ",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        })
        window.location.reload()
      } else {
        
        let errorMessage = "พบข้อมูลซ้ำในระบบ กรุณาตรวจสอบเลขบัตรประชาชนอีกครั้ง"
        if (res.err?.code === 'ER_DUP_ENTRY') {
          errorMessage = `พบเลขบัตรประชาชนซ้ำในระบบ ได้แก่ ${res.err?.details}`
        }
        await Swal.fire({
          title: "เกิดข้อผิดพลาด!",
          text: errorMessage,
          icon: "error",
          confirmButtonText: "ตกลง"
        })
      }
    } catch (error) {
      console.error("Error in submission:", error)
      this.setState({ loading: false })
      let errorMessage = "เกิดข้อผิดพลาดในการประมวลผล"
      if (error.response?.data?.err?.code === 'ER_DUP_ENTRY') {
        errorMessage = "พบข้อมูลซ้ำในระบบ กรุณาตรวจสอบเลขบัตรประชาชนอีกครั้ง"
      }
      await Swal.fire({
        title: "เกิดข้อผิดพลาด",
        text: errorMessage,
        icon: "error",
        confirmButtonText: "ตกลง"
      })
    }
  }

  _checkSubmit() {
    if (this.state.json_data == "" && this.state.json_data.length === 0) {
      Swal.fire({
        title: "กรุณาเลือกไฟล์ !!!",
        icon: "warning",
      })
      return false
    } else if (this.state.school_name === "") {
      Swal.fire({
        title: "กรุณาระบุชื่อโรงเรียน !!",
        icon: "warning",
      })
      return false
    } else {
      return true
    }
  }

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
    const format_options = [
      { value: "1", label: "LEC" },
    ]
    const type_options = [
      { value: "1", label: "excel" },
      { value: "2", label: "pdf" },
    ]
    const time_options = [
      { value: "1", label: "ภาคเรียนที่ 1" },
      { value: "2", label: "ภาคเรียนที่ 2" },
      { value: "3", label: "ภาคเรียนที่ 3" },
      { value: "4", label: "ภาคเรียนที่ 4" },
    ]
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl p-inputtext-sm"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
      </div>
    )

    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            อัปโหลดข้อมูลนักเรียน
          </Typography>
        </Breadcrumbs>
        <Card title={`อัปโหลดข้อมูลนักเรียน`} subTitle={<hr />} className={"mb-3"}>
          <Row>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label>เลือกไฟล์</label>
                    <ExcelReader
                      disable={this.state.disable}
                      onFinish={(data) => {
                        this.setState({ json_data: data })
                      }}
                    />
                    <label className="text-red-500 text-sm">* โปรดกรอกข้อมูลชั้นเรียน และ ห้องเรียน ก่อนอัปโหลดข้อมูล</label>
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label>โรงเรียน</label>
                    <Dropdown
                      className={" col-12 md:col-6  p-0 "}
                      value={this.state.school_name}
                      style={{ height: "2.4rem" }}
                      onChange={(e) => this._handleSchoolChange(e.target.value)}
                      options={this.state.school}
                      optionLabel="school_name"
                      placeholder="เลือกโรงเรียน"
                      filter
                      disabled={this.state.school.length == 1}
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <br />
                    <ExportExcel />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
        {this.state?.json_data.data != "" ? (
          <Card title={`ข้อมูลตัวอย่าง`}>
            <DataTable
              value={this.state?.json_data.data}
              tableStyle={{ minWidth: "50rem" }}
              paginator
              rows={5}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state?.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column field="no" header="ลำดับ"></Column>
              <Column field="title_name" header="คำนำหน้า"></Column>
              <Column field="first_name" header="ชื่อจริง"></Column>
              <Column field="last_name" header="นามสกุล"></Column>
              <Column field="id_card" header="เลขบัตรประชาชน"></Column>
              <Column field="year_class" header="ชั้นปี"></Column>
              <Column field="class_room" header="ห้องเรียน"></Column>
              <Column field="tel3" header="เบอร์ผู้ปกครอง"></Column>
            </DataTable>
          </Card>
        ) : null}
        <div
          style={{
            display: "flex",
            justifyContent: "end",
          }}
        >
          <Button type="submit" severity="success" className={"m-1"} label="เพิ่มข้อมูล" onClick={(e) => this._handleSubmit(e)} />
          <Button type="" severity="danger" className={"m-1"} label="ยกเลิก" onClick={() => this.props.history.goBack()} />
        </div>
      </>
    )
  }
}

export default ViewComponent