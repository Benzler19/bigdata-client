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
  ReportStudentNeedHelpModel,
} from "../../models/base"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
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
const report_student_need_help_model = new ReportStudentNeedHelpModel()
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
      reportStudentNeedHelpData: [],
      check_parent_income: "",
      check_relationship_parent: "",
      check_student_status: "",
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
      let reportStudentNeedHelpData =
        await report_student_need_help_model.getReportStudentNeedHelpBy()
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
        reportStudentNeedHelpData: reportStudentNeedHelpData.data,
        enumRelationshipParent: titleData.eNum.enum_student_relationship_parent,
        enumStudentParentIncome: titleData.eNum.enum_student_parent_income,
        enumStudentStatusOptions: titleData.eNum.student_status,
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
    const studentNeedHelpObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
      school_select: this.state.school_select,
      check_parent_income: this.state.check_parent_income,
      check_relationship_parent: this.state.check_relationship_parent,
      check_student_status: this.state.check_student_status,
    }
    try {
      let reportStudentNeedHelpData =
        await report_student_need_help_model.getReportStudentNeedHelpBy(
          studentNeedHelpObject
        )
      this.setState(
        {
          reportStudentNeedHelpData: reportStudentNeedHelpData.data,
        },
        () => {
          this.updateChartData()
        }
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  updateChartData = () => {
    const { groupCheckSchool, reportStudentNeedHelpData } = this.state
    const groups = [
      ...new Set(
        reportStudentNeedHelpData.map((item) => item.school_group_name)
      ),
    ]
    const dataByGroup = groups.map((group) => {
      const dataForGroup = reportStudentNeedHelpData.filter(
        (item) => item.school_group_name === group
      )
      const dataForSchool = reportStudentNeedHelpData.filter(
        (item) => item.school_group_name === group
      )

      const labels = dataForGroup.map((item) => item.school_name)
      const total_student = dataForSchool.map((item) => item.total_student)
      const uuids = dataForGroup.map((item) => item.uuids)
      return {
        dataForSchool,
        group,
        labels,
        total_student,
        uuids,
      }
    })

    return dataByGroup.map((data) => {
      const maxTotalAmount = Math.max(...data.total_student)
      const adjustedMaxTotalAmount = Math.ceil(maxTotalAmount * 1.2)
      const maxTotalClassroom = Math.max(...data.total_student)
      const adjustedMaxTotalClassroom = Math.ceil(maxTotalClassroom * 1.2)
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `จำนวนนักเรียนต้องการความช่วยเหลือ (คน)`,
            backgroundColor: "#1E90FF",
            data: data.total_student,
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
            this.props.history.push("/report/views-report/student-need-help", {
              receivedData: clickedUuids,
            })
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
          />
        </div>
      )
    })
  }

  generatePDF = () => {
    const chartContainer = document.getElementById("chart-container")

    html2canvas(chartContainer).then((canvas) => {
      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF()
      const width = pdf.internal.pageSize.getWidth()
      const height = (canvas.height * width) / canvas.width

      const marginX = 20
      const marginY = 20

      const totalPages = Math.ceil(
        height / (pdf.internal.pageSize.getHeight() - 2 * marginY)
      )

      let startY = marginY
      let remainingHeight = height

      const pageHeight = Math.min(
        remainingHeight,
        pdf.internal.pageSize.getHeight() - 2 * marginY
      )
      pdf.addImage(
        imgData,
        "PNG",
        marginX,
        startY,
        width - 2 * marginX,
        pageHeight
      )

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
            รายงานประเมินสถานะนักเรียนต้องการความช่วยเหลือ
          </Typography>
        </Breadcrumbs>
        <Card
          title="รายงานประเมินสถานะนักเรียนต้องการความช่วยเหลือ"
          className={"mt-1"}
        >
          <Row>
            <Col md={6}></Col>
            <Col md={4}>
              <span className="p-buttonset">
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
                  <Dropdown
                    value={this.state.check_student_status}
                    onChange={(e) => {
                      this.setState({
                        check_student_status: e.value,
                      })
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.enumStudentStatusOptions}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="สถานภาพนักเรียน"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    showClear
                    filter
                  />
                  <Dropdown
                    value={this.state.check_parent_income}
                    onChange={(e) => {
                      this.setState({
                        check_parent_income: e.value,
                      })
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.enumStudentParentIncome}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="เลือกรายได้ครอบครัว"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    showClear
                    filter
                  />
                  <Dropdown
                    value={this.state.check_relationship_parent}
                    onChange={(e) => {
                      this.setState({
                        check_relationship_parent: e.value,
                      })
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.enumRelationshipParent}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="สถานภาพบิดา-มารดา"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    showClear
                    filter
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
