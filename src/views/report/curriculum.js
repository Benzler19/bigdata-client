import React, { Component } from "react"
import { Link, withRouter } from "react-router-dom"
// Inside your component function
import { Card, Chart, Dropdown, MultiSelect, Button } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap"
import {
  StudentModel,
  StaffModel,
  SchoolModel,
  EducationModel,
  TitleModel,
  SubjectModel,
  PositionModel,
  SchoolGroupModel,
  ReportStudentlModel,
  ReportSchedulelModel,
  ReportCurriculumModel,
  LearningSubGroupModel,
  CurriculumModel
} from "../../models/base"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import XLSX from "xlsx"
import abg from "../../assets/image/abg.png"

const studenet_model = new StudentModel()
const staff_model = new StaffModel()
const school_model = new SchoolModel()
const education_model = new EducationModel()
const title_model = new TitleModel()
const subject_model = new SubjectModel()
const position_model = new PositionModel()
const schoolGroup_model = new SchoolGroupModel()
const report_studentl_model = new ReportStudentlModel()
const report_schedulel_model = new ReportSchedulelModel()
const report_curriculum_model = new ReportCurriculumModel()
const learning_sub_group_model = new LearningSubGroupModel()
const curriculum_model = new CurriculumModel()

//New 352
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      student: [],
      loading: true,
      selectedCategories: [{ name: "Marketing", key: "M" }],
      school: [],
      school_select: "",
      education: [],
      education_select: "",
      subject: [],
      subject_select: "",
      position: [],
      position_select: "",
      schoolGroup: [],
      schoolGroup_select: "",
      graph: "bar",
      selectSchool: [],
      groupCheckSchool: [],
      report_schedulel: [],
      reportCurriculumData: [],
      check_parent_income: "",
      check_relationship_parent: "",
      check_student_status: "",
      check_learning_sub_group: "",
      itemYaerContract: [],
      checkYearData: [],
      yearNow: new Date().getFullYear() + 543,
      uuids: [],
    }
  }
  onCategoryChange = (e) => {
    const { selectedCategories } = this.state
    let updatedSelectedCategories = [...selectedCategories]

    if (e.checked) updatedSelectedCategories.push(e.value)
    else
      updatedSelectedCategories = updatedSelectedCategories.filter(
        (category) => category.key !== e.value.key
      )

    this.setState({ selectedCategories: updatedSelectedCategories })
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let student = await studenet_model.getStudentBy()
      let school = await school_model.getSchoolBy()
      let education = await education_model.getEducationBy()
      let titleData = await title_model.getTitleBy()
      let subject = await subject_model.getSubjectBy()
      let position = await position_model.getPositionBy()
      let schoolGroup = await schoolGroup_model.getSchoolGroupBySchool()
      let groupCheckSchool = await report_schedulel_model.getReportSchedulelBy()
      let reportSchedulelClass =
        await report_schedulel_model.getReportSchedulelClassRoomBy()
      let reportCurriculumData =
        await report_curriculum_model.getReportCurriculumBy()
      let learningSubGroupData =
        await learning_sub_group_model.getLearningSubGroupBy({
          yearNow: this.state.yearNow,
        })
      const currentYear = new Date().getFullYear() + 543
      let i = currentYear - 3
      for (i; i <= currentYear; i++) {
        this.state.itemYaerContract.push({
          id: i,
          name: "ปี " + i,
        })
      }
      this.setState({
        student: student.data,
        checked: this.state.checked,
        checked1: this.state.checked1,
        checked2: this.state.checked2,
        school: school.data,
        selectSchool: school.data,
        education: education.data,
        subject: subject.data,
        position: position.data,
        schoolGroup: schoolGroup.data,
        groupCheckSchool: groupCheckSchool.data,
        reportSchedulelClass: reportSchedulelClass.data,
        reportCurriculumData: reportCurriculumData.data,
        enumRelationshipParent: titleData.eNum.enum_student_relationship_parent,
        enumStudentParentIncome: titleData.eNum.enum_student_parent_income,
        enumStudentStatusOptions: titleData.eNum.student_status,
        enumProgram: titleData.eNum.enum_program,
        learningSubGroupData: learningSubGroupData.data,
      })
    })
  handleChange = (e) => {
    this.setState({
      checked: e.target.value,
    })
  }
  handleChange1 = (e) => {
    this.setState({
      checked1: e.target.value,
    })
  }
  handleChange2 = (e) => {
    this.setState({
      checked2: e.target.value,
    })
  }
  checkStaffContract = async (e) => {
    let staffContractData = await staff_model.getStaffBy({
      staff_contract: e,
    })
    this.setState({ count: staffContractData.data.length })
  }
  checkSchoolGroup = async (e) => {
    let groupCheckSchool = await report_studentl_model.getReportStudentlBy({
      data: e,
    })
    
    this.setState({
      selectSchool: groupCheckSchool.data,
  
    })
  }
  _onSubmit = async (e) => {
    e.preventDefault()
    const curriculumObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
      school_select: this.state.school_select,
      checkYearData: this.state.checkYearData,
      program: this.state.program,
    }
    // if (this.state.checkYearData == "") {
    //   curriculumObject.yearNow = this.state.yearNow
    // }
    try {
      let reportCurriculumData =
        await report_curriculum_model.getReportCurriculumBy(curriculumObject)
      this.setState(
        {
          reportCurriculumData: reportCurriculumData.data,
        },
        () => {
          this.updateChartData()
        }
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  handleTabClick = (item) => {
    this.props.history.push(`/report/views-report/curriculum/${item}`)
  }

  updateChartData = () => {
    const { groupCheckSchool, reportCurriculumData } = this.state
    const groups = [
      ...new Set(reportCurriculumData.map((item) => item.school_group_name)),
    ]
    const dataByGroup = groups.map((group) => {
      const dataForGroup = reportCurriculumData.filter(
        (item) => item.school_group_name === group
      )
      const dataForSchool = reportCurriculumData.filter(
        (item) => item.school_group_name === group
      )

      const labels = dataForGroup.map((item) => item.school_name)
      const total_sum = dataForSchool.map((item) => item.total_sum)
      const uuids = dataForGroup.map((item) => item.uuids)
      return {
        dataForSchool,
        group,
        labels,
        total_sum,
        uuids,
      }
    })

    return dataByGroup.map((data) => {
      const maxTotalAmount = Math.max(...data.total_sum)
      const adjustedMaxTotalAmount = Math.ceil(maxTotalAmount * 1.2)
      const maxTotalClassroom = Math.max(...data.total_sum)
      const adjustedMaxTotalClassroom = Math.ceil(maxTotalClassroom * 1.2)
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `จำนวนหลักสูตร (หลักสูตร)`,
            backgroundColor: "#1E90FF",
            data: data.total_sum,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
        ],
      }
      const options = {
        onClick: (evt, elements) => {
          if (elements.length > 0) {
            const datasetIndex = elements[0].datasetIndex
            const dataIndex = elements[0].index
            const clickedUuids = data.uuids[dataIndex]
            this.props.history.push('/report/views-report/curriculum', { receivedData: clickedUuids });
          }
        },
        indexAxis: "y",
        maintainAspectRatio: false,
        aspectRatio: 1,
        scales: {
          x: {
            min: 0,
            max:
              adjustedMaxTotalAmount < adjustedMaxTotalClassroom
                ? adjustedMaxTotalClassroom
                : adjustedMaxTotalAmount,
            ticks: {
              font: {
                weight: 500,
              },
              stepSize: 1,
              callback: (value, index, values) => {
                if (value > 0) {
                  return value.toFixed(0); // แสดงเป็นเลขจำนวนเต็ม
                } else {
                  return ''; // ไม่แสดงค่าที่เป็น 0
                }
              },
            },
            grid: {
              display: false,
              drawBorder: false,
            },
          },
          y: {
            ticks: {
              color: "black",
            },
            grid: {
              color: "#dee2e6",
              drawBorder: false,
            },
          },
        },
      }

      return (
        <div key={data.group}>
          <h3>{`${data.group}`}</h3>
          <Chart
            type={this.state.graph}
            data={dataObj}
            options={options}
            // onClick={(e) => this.handleTabClick(data.uuids)}
          />
        </div>
      )
    })
  }
  exportExcel = async (new_school_data) => {
    this.setState({ loading: true }, async () => {
      const curriculum_uuid = new_school_data.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), [])

      let curriculum_export = await curriculum_model.getCurriculumBy({ school_in: curriculum_uuid })
      let { education, learning_sub_group, position, enumProgram } = this.state
      const base64Img = btoa(new Uint8Array(abg).reduce((data, byte) => data + String.fromCharCode(byte), ''));
      console.log(base64Img)
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["รายงานสรุปผลข้อมูลหลักสูตรที่เปิดสอน"], 
        [
          "ลำดับที่",
          "ชื่อหลักสูตร",
          "แผนการเรียน",
          "จำนวนวิชา",
          "หน่วยกิตรวม",
          "ปีจัดหลักสูตร",
        ],
      ]

      curriculum_export.data?.forEach((item, idx) => {
        let program_name = (enumProgram.find((val) => item.program == val.id) || {}).name
        // let learning_sub_group_name = (
        //   learning_sub_group.find((val) => item.learning_sub_group_table_uuid == val.learning_sub_group_table_uuid) || {}
        // ).learning_sub_group_name
        const row = [
          idx + 1,
          item.curriculum_name, 
          program_name, 
          item.count_credit, 
          item.sum_credit, 
          item.curriculum_year, 
        ]
        data.push(row)
      })
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "exported-data.xlsx")
      this.setState({ loading: false })
    })
  }
  generatePDF = () => {
    const chartContainer = document.getElementById("chart-container")
    const nationality = this.state.nationality_select_name ?`สัญชาติ ${this.state.nationality_select_name}`:''
    const disability = this.state.disability_select_name || ""
    const scholarship = this.state.scholarship_select_name || ""
    const studentLeaving = this.state.studentLeaving_select_name ?`สถานะนักเรียน ${this.state.studentLeaving_select_name}`:''
    const budget_select_name = this.state.budget_select_name ?`รายได้ครอบครัว ${this.state.budget_select_name}`:''
    const value_to_display = `${nationality}${disability}${scholarship}${studentLeaving}${budget_select_name}`
    html2canvas(chartContainer).then((canvas) => {
      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF()
      const width = pdf.internal.pageSize.getWidth()
      const height = (canvas.height * width) / canvas.width
      const marginX = 20
      const marginY = 20

      const totalPages = Math.ceil(height / (pdf.internal.pageSize.getHeight() - 2 * marginY))

      let startY = marginY
      let remainingHeight = height

      const pageHeight = Math.min(remainingHeight, pdf.internal.pageSize.getHeight() - 2 * marginY)
      pdf.setFont("THSarabun", "normal")
      pdf.setFontSize(18)

      pdf.addImage(abg, "PNG", 90, 10, 30, 30)

      // Position the text below the image
      const textY = startY + 25 // Adjust this value to position the text as desired
      pdf.text("ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วน", 25, textY)
      pdf.text("จังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์", 65, textY + 10)
      pdf.text(`ข้อมูลสถิติรายงานหลักสูตรสถานศึกษา ${value_to_display}`, 25, textY + 20)

      pdf.addImage(imgData, "PNG", marginX, textY + 25, width - 2 * marginX, pageHeight - 30)

      startY += pageHeight + 2 * marginY
      remainingHeight -= pageHeight
      pdf.save("report.pdf")
    })
  }

  render() {

    return (
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to="/"
          >
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายงานหลักสูตรที่เปิดสอน
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานหลักสูตรที่เปิดสอน" className={"mt-1"}>
          <Row>
            <Col md={6}></Col>
            <Col md={4}>
              <span className="p-buttonset">
              <Button
                  type="button"
                  icon="pi pi-file-excel"
                  className="p-button-link"
                  label="Download Excel"
                  variant="outlined"
                  onClick={() => this.exportExcel(this.state.reportCurriculumData.map((item) => item.uuids))}
                />
                <Button
                  type="button"
                  icon="pi pi-download"
                  className="p-button-link"
                  label="Download PDF"
                  variant="outlined"
                  onClick={() => this.generatePDF()}
                />
              </span>
            </Col>
            <Col md={2}></Col>
            <Col md={9}>
              <FormGroup>
                <div id="chart-container">{this.updateChartData()}</div>
              </FormGroup>
            </Col>
            <Col md={3}>
              <form onSubmit={this._onSubmit}>
                <Card>
                  <MultiSelect
                    value={this.state.schoolGroup_select}
                    options={[
                      ...this.state.schoolGroup.map((option) => ({
                        label: option.school_group_name,
                        value: option.school_group_table_uuid,
                      })),
                    ]}
                    onChange={(e) => {
                      const selectedGroup = e.value === "all" ? "" : e.value
                      this.setState({
                        schoolGroup_select: selectedGroup,
                        school_select: "",
                      })
                      this.checkSchoolGroup(selectedGroup)
                    }}
                    placeholder="กลุ่มโรงเรียน"
                    className="p-inputtext-sm col-12 p-0"
                    style={{ height: "2.5rem" }}
                    filter
                    optionLabel="label"
                    optionValue="value"
                  />
                  <MultiSelect
                    value={this.state.school_select}
                    onChange={(e) => {
                      this.setState({
                        school_select: e.value,
                      })
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.selectSchool}
                    optionLabel="school_name"
                    optionValue="school_table_uuid"
                    placeholder="เลือกโรงเรียน"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  <MultiSelect
                    value={this.state.program}
                    onChange={(e) => {
                      this.setState({
                        program: e.value,
                      })
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.enumProgram}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="แผนการเรียน"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  <MultiSelect
                    value={this.state.checkYearData}
                    onChange={(e) => {
                      this.setState({
                        checkYearData: e.value,
                      })
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.itemYaerContract}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="ปี"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                    showClear
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      marginTop: "1rem",
                    }}
                  >
                    <Button type="" severity="info" label="ค้นหา" />
                  </div>
                </Card>
              </form>
            </Col>
          </Row>
        </Card>
      </>
    )
  }
}

export default withRouter(ViewComponent)
