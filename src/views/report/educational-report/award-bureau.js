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
  ReportAccumulatedPayModel,
  ReportTraditionModel,
  AmphuresModel,
  ReportAwardModel,
  AwardModel
} from "../../../models/base"
import { Button, MultiSelect } from "primereact"
import html2canvas from "html2canvas"
import XLSX from "xlsx"
import jsPDF from "jspdf"
const studenet_model = new StudentModel()
const staff_model = new StaffModel()
const school_model = new SchoolModel()
const education_model = new EducationModel()
const title_model = new TitleModel()
const subject_model = new SubjectModel()
const position_model = new PositionModel()
const schoolGroup_model = new SchoolGroupModel()
const report_accumulated_pay_model = new ReportAccumulatedPayModel()
const report_tradition_model = new ReportTraditionModel()
const amphures_model = new AmphuresModel()
const report_award_model = new ReportAwardModel()
const award_model = new AwardModel()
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
      tradition_year: [],
      schoolGroup_select: "",
      graph: "bar",
      groupCheckSchool: [],
      selectSchool: [],
      selectYear: [],
      parcelObject: [],
      amphures: [],
      itemYaerContract: [],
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
      const tradition_year =
        await report_tradition_model.getReportTraditionYearBy()
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: 19,
      })
      let groupCheckSchool = await report_award_model.getReportAwardBureauBy()
      let award = await award_model.getAwardBy()

      const currentYear = new Date().getFullYear()
      let i = currentYear - 10
      for (i; i <= currentYear; i++) {
        this.state.itemYaerContract.push({
          id: (i + 543),
          name: "ปี " + (i + 543),
        })
      }
      this.setState({
        enumBudget: titleData.eNum.enum_budget,
        enumTempleType: titleData.eNum.enum_temple_type,
        student: student.data,
        checked: this.state.checked,
        checked1: this.state.checked1,
        checked2: this.state.checked2,
        school: school.data,
        education: education.data,
        subject: subject.data,
        position: position.data,
        tradition_year: tradition_year.data,
        amphures: amphures.data,
        groupCheckSchool: groupCheckSchool.data,
        uuids: groupCheckSchool.data[0].uuids,
        award: award.data,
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
      let groupCheckSchool = await report_award_model.getReportAwardBureauBy({
        year: e,
      })
      this.setState({
        selectSchool: groupCheckSchool.data,
      })
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  _onSubmit = async (e) => {
    e.preventDefault()
    const awardBureauObject = {
      checkYearData: this.state.checkYearData,
    }
    try {
      let groupCheckSchool = await report_award_model.getReportAwardBureauBy({
        awardBureauObject,
      })
      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
        },
        () => { }
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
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

  exportExcel = async (new_award_data) => {
    const award_data = new_award_data.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), [])
    this.setState({ loading: true }, async () => {
      let award_export = await award_model.getAwardBy({ award_in: award_data })
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["รายงานข้อมูลผลงาน กิจกรรม โครงการต่างๆของสำนักศึกษา ศาสนาและวัฒนธรรม ทุกปีงบประมาณ"], 
        ["ลำดับที่", "ชื่อโครงการ", "รางวัลที่ได้รับ", "วัน เดือน ปี ที่ได้รับ", "สถานที่จัดกิจกรรม", "รายละเอียด"],
      ]
      award_export.data?.forEach((item, idx) => {
        
        const row = [
          idx + 1,
          item.award_project_name,
          item.award_name,
          item.award_day,
          item.location,
          item.description,
        ]
        data.push(row)
      })
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานข้อมูลผลงาน กิจกรรม โครงการต่างๆของสำนักศึกษา ศาสนาและวัฒนธรรม ทุกปีงบประมาณ.xlsx")
      this.setState({ loading: false })
    })
  }

  handleTabClick = (item) => {
    // this.props.history.push(`/report/views-report/award-bureau/${item}`);
    this.props.history.push('/report/views-report/award-bureau', { receivedData: item });

  }
  render() {
    const documentStyle = getComputedStyle(document.documentElement)
    const textColor = documentStyle.getPropertyValue("--text-color")
    const textColorSecondary = documentStyle.getPropertyValue(
      "--text-color-secondary"
    )
    const surfaceBorder = documentStyle.getPropertyValue("--surface-border")
    const dataValues = Object.values(this.state.groupCheckSchool)
    const dataKeys = Object.keys(this.state.groupCheckSchool)
    const labels = dataKeys.map((key) => this.state.groupCheckSchool[key]?.award_year || "")
    const totalAwardData = dataValues.map((value) => value.total_award)
    const uuids = dataValues.map((value) => value.uuids)
    const dataLength = Math.max(...totalAwardData)
    const maxAspectRatio = 2
    // console.log('labels :>> ', labels);
    const options = {
      onClick: (evt, element) => {
        if (element.length > 0) {
          const datasetIndex = element[0].datasetIndex
          const dataIndex = element[0].index
          const clickedData = data.datasets[datasetIndex].data[dataIndex]
          const itemId = uuids[dataIndex]
          this.handleTabClick(itemId)
        }
      },

      indexAxis: "y",
      maintainAspectRatio: false,
      aspectRatio: 1,

      scales: {
        x: {
          min: 0,
          max: Math.ceil(Math.max(...totalAwardData) * 1.2),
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

    const data = {
      labels: labels,
      datasets: [
        {
          label: `จำนวนรางวัลสำนัก ฯ (รางวัล)`,
          backgroundColor: documentStyle.getPropertyValue("--green-500"),
          data: totalAwardData,
          maxBarThickness: 20,
          borderRadius: 5,
          borderWidth: 0,
        },
      ],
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
            รายงานข้อมูลรางวัลสำนักศึกษา ฯ
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลรางวัลสำนักศึกษา ฯ" className={"mt-1"}>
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
                  onClick={() => this.exportExcel(this.state.groupCheckSchool.map((item) => item.uuids))}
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
                <div id="chart-container">
                  <Chart
                    type={this.state.graph}
                    data={data}
                    options={options}
                  />
                </div>
              </FormGroup>
            </Col>
            <Col md={3}>
              <div className="card" style={{ padding: "1rem" }}>
                <Card>
                  <form onSubmit={this._onSubmit}>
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
