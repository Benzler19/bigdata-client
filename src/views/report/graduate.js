import React, { Component } from "react"
import { Link, withRouter } from "react-router-dom"
// Inside your component function
import { Card, Chart, Dropdown } from "primereact"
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
  ReportAwardModel,
  ReportGraduateModel,
} from "../../models/base"
import { Button, MultiSelect } from "primereact"
import ReportGraduate from "../../models/base/report-graduate.model"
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
const report_award_model = new ReportAwardModel()
const report_graduate_model = new ReportGraduateModel()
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
      groupCheckSchool: [],
      selectSchool: [],
      selectYear: [],
      parcelObject: [],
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
      let groupCheckSchool = await report_graduate_model.getReportGraduateBy()
      this.setState({
        enumBudget: titleData.eNum.enum_budget,
        student: student.data,
        checked: this.state.checked,
        checked1: this.state.checked1,
        checked2: this.state.checked2,
        school: school.data,
        education: education.data,
        subject: subject.data,
        position: position.data,
        schoolGroup: schoolGroup.data,
        groupCheckSchool: groupCheckSchool.data,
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

  checkSchoolGroup = async (e) => {
    try {
      let groupCheckSchool = await report_award_model.getReportAwardBy({
        data: e,
      })
      this.setState({
        selectSchool: groupCheckSchool.data,
      })
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  checkAssetSchool = async (e) => {
    try {
      let selectYear = await report_award_model.getReportAwardYear({
        data: e,
      })
      this.setState({
        selectYear: selectYear.data,
      })
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  checkAssetSchoolByYear = async (e) => {
    try {
      let groupCheckSchool = await report_award_model.getReportAwardYear({
        purchase_year: e.purchase_year,
      })

      this.setState({
        groupCheckSchool: groupCheckSchool.data,
      })
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  _onSubmit = async (e) => {
    e.preventDefault()
    const parcelObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
      purchase_year: this.state.year_select,
    }
    try {
      let groupCheckSchool = await report_graduate_model.getReportGraduateBy({
        parcelObject,
      })
   

      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
        },
        () => {
          this.updateChartData()
        }
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  handleTabClick = () => {
    this.props.history.push(`/student-move-out/view`)
  }

  updateChartData = () => {
    const { groupCheckSchool } = this.state

    const groups = [
      ...new Set(groupCheckSchool.map((item) => item.school_group_name)),
    ]
    const dataByGroup = groups.map((group) => {
      const dataForGroup = groupCheckSchool.filter(
        (item) => item.school_group_name === group
      )
      const labels = dataForGroup.map((item) => item.school_name)
      const total_graduate_ton = dataForGroup.map(
        (item) => item.total_graduate_ton
      )
      const total_graduate_plai = dataForGroup.map(
        (item) => item.total_graduate_plai
      )
      const total_event = dataForGroup.map((item) => item.total_event)
      return {
        group,
        labels,
        total_graduate_ton,
        total_graduate_plai,
        total_event,
      }
    })

    return dataByGroup.map((data) => {
      const maxTotalTon = Math.max(...data.total_graduate_ton)
      const adjustedMaxTon = Math.ceil(maxTotalTon * 1.2)
      const maxTotalPlai = Math.max(...data.total_graduate_plai)
      const adjustedMaxPlai = Math.ceil(maxTotalPlai * 1.2)
      const maxAxisValue = Math.max(adjustedMaxPlai, adjustedMaxTon)
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `ม.ต้น`,
            backgroundColor: "green",
            data: data.total_graduate_ton,
            maxBarThickness: 20, 
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `ม.ปลาย`,
            backgroundColor: "#213CFF",
            data: data.total_graduate_plai,
            maxBarThickness: 20, 
            borderRadius: 5,
            borderWidth: 0,
          },
        ],
      }

      const options = {
        indexAxis: "y",
        maintainAspectRatio: false,
        aspectRatio: 1,
        scales: {
          x: {
            min: 0,
            max: maxAxisValue,
            ticks: {
              font: {
                weight: 500,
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
            onClick={this.handleTabClick}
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
    const currentYear = new Date().getFullYear()
    let i = currentYear - 10
    let itemYaerContract = []
    for (i; i <= currentYear + 10; i++) {
      itemYaerContract.push({
        id: i,
        name: "ปี " + i,
      })
    }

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
            รายงานข้อมูลนักเรียนที่เรียนจบ
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลนักเรียนที่เรียนจบ" className={"mt-1"}>
          <Row>
            <Col md={6}></Col>
            <Col md={4}>
              <span className="p-buttonset">
                <Button
                  type="button"
                  icon="pi pi-download"
                  className="p-button-link"
                  label="download"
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
              <div className="card" style={{ padding: "1rem" }}>
                <Card>
                  <form onSubmit={this._onSubmit}>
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
                          year_select: "",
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
                          year_select: "",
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
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <Button
                        type=""
                        severity="info"
                        className="m-1"
                        label="ค้นหา"
                      />
                    </div>
                  </form>
                </Card>
              </div>
            </Col>
          </Row>
        </Card>
      </>
    )
  }
}

export default withRouter(ViewComponent)
