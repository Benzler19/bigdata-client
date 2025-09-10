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
  SubjectModel,
  PositionModel,
  SchoolGroupModel,
  ReportStudentlModel,
  ReportSchedulelModel,
  ReportPurPlanModel,
  PurPlanModel
} from "../../models"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import { Loading,Enum } from "../../component/customComponent"
import XLSX from "xlsx"
const studenet_model = new StudentModel()
const staff_model = new StaffModel()
const school_model = new SchoolModel()
const education_model = new EducationModel()
const subject_model = new SubjectModel()
const position_model = new PositionModel()
const schoolGroup_model = new SchoolGroupModel()
const report_studentl_model = new ReportStudentlModel()
const report_schedulel_model = new ReportSchedulelModel()
const report_pur_plan_model = new ReportPurPlanModel()
const pur_plan_model = new PurPlanModel()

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
      itemYaerContract: [],
      checkYearData: [],
      reportPurPlanData: [],
      checkBudgetData: "",
      yearNow: new Date().getFullYear() + 543,
      uuids: [],
    }
  }
  onCategoryChange = (e) => {
    const { selectedCategories } = this.state
    let updatedSelectedCategories = [...selectedCategories]

    if (e.checked) updatedSelectedCategories.push(e.value)
    else updatedSelectedCategories = updatedSelectedCategories.filter((category) => category.key !== e.value.key)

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
      let subject = await subject_model.getSubjectBy()
      let position = await position_model.getPositionBy()
      let schoolGroup = await schoolGroup_model.getSchoolGroupBySchool()
      let groupCheckSchool = await report_schedulel_model.getReportSchedulelBy()
      let reportSchedulelClass = await report_schedulel_model.getReportSchedulelClassRoomBy()
      let reportPurPlanData = await report_pur_plan_model.getReportPurPlanBy({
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
        eNumBudget: Enum.enum_budget,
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
        reportSchedulelClass: reportSchedulelClass.data,
        reportPurPlanData: reportPurPlanData.data,
        uuids: groupCheckSchool.data[0].uuids,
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
    const purPlanObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
      nationality: this.state.nationality_select,
      disability: this.state.disability_select,
      student_status: this.state.student_status_select,
      school_select: this.state.school_select,
      checkYearData: this.state.checkYearData,
      checkBudgetData: this.state.checkBudgetData,
    }
    if (this.state.checkYearData == "") {
      purPlanObject.yearNow = this.state.yearNow
    }
    try {
      let groupCheckSchool = await report_schedulel_model.getReportSchedulelBy({
        purPlanObject,
      })
      let reportSchedulelClass = await report_schedulel_model.getReportSchedulelClassRoomBy({
        purPlanObject,
      })

      let reportPurPlanData = await report_pur_plan_model.getReportPurPlanBy(purPlanObject)
      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
          reportSchedulelClass: reportSchedulelClass.data,
          reportPurPlanData: reportPurPlanData.data,
          // uuids: reportPurPlanData.data[0].uuids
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
    this.props.history.push(`/report/views-report/pur-plan/${item}`)
  }

  updateChartData = () => {
    const { groupCheckSchool, reportPurPlanData } = this.state
    const groups = [...new Set(reportPurPlanData.map((item) => item.school_group_name))]
    const dataByGroup = groups.map((group) => {
      const dataForGroup = reportPurPlanData.filter((item) => item.school_group_name === group)
      const dataForSchool = reportPurPlanData.filter((item) => item.school_group_name === group)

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
            label: `จำนวนจัดทำแผนการจัดหาพัสดุ (แผน)`,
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
            // this.props.history.push(
            //   `/report/views-report/pur-plan/${clickedUuids}`
            // )
            this.props.history.push("/report/views-report/pur-plan", { receivedData: clickedUuids })
          }
        },
        indexAxis: "y",
        maintainAspectRatio: false,
        aspectRatio: 1,
        scales: {
          x: {
            min: 0,
            max: adjustedMaxTotalAmount < adjustedMaxTotalClassroom ? adjustedMaxTotalClassroom : adjustedMaxTotalAmount,
            ticks: {
              font: {
                weight: 500,
              },
              stepSize: 1,
              callback: (value, index, values) => {
                if (value > 0) {
                  return value.toFixed(0) // แสดงเป็นเลขจำนวนเต็ม
                } else {
                  return "" // ไม่แสดงค่าที่เป็น 0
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

  generatePDF = () => {
    const chartContainer = document.getElementById("chart-container")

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
      pdf.addImage(imgData, "PNG", marginX, startY, width - 2 * marginX, pageHeight)

      startY += pageHeight + 2 * marginY
      remainingHeight -= pageHeight

      pdf.save("report.pdf")
    })
  }

  exportExcel = async (data) => {
    const pur_plan_uuid = data.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), [])
    this.setState({ loading: true }, async () => {
      let pur_plan = await pur_plan_model.getPurPlanBy({uuids: pur_plan_uuid,})
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"],
        ["ข้อมูลการจัดทำแผนจัดหาพัสดุตามข้อบัญญัติงบประมาณรายจ่ายประจำปี"],
        [""],
        ["ลำดับที่", "ชื่อโครงการ", "โรงเรียน", "ปีงบประมาณ", "หมวดการจ่าย", "หน่วยงานเจ้าของเงิน", "ฝ่ายงาน", "ประเภทรายจ่าย", "วิธีสรรหา", "งบประมาณ","คาดว่าจะจ้าง"],
      ]
      pur_plan.data?.forEach((item, idx) => {
        let pay_group = (Enum.enum_pur_plan_type.find((val) => item.pay_group == val.id) || {}).name

        const row = [
          idx + 1,
          item.project_name,
          item.school_name,
          item.fiscal_year,
          pay_group,
          item.owner_of_money ,
          item.department,
          item.pay_type,
          item.recruitment_method,
          item.budget.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","),
          item.expected_date,
        ]
        data.push(row)
      })
      var wscols = [
        {wch:7},
        {wch:18},
        {wch:20},
        {wch:12},
        {wch:13},
        {wch:18},
        {wch:12},
        {wch:18},
        {wch:12},
        {wch:10},
        {wch:14},
    ];
    
    
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      ws['!cols'] = wscols;
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานสรุปผลข้อมูลนักเรียนที่ได้รับทุนการศึกษา.xlsx")
      this.setState({ loading: false })
    })
  }

  render() {
    return (
      <>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายงานข้อมูลการจัดทำแผนการจัดหาพัสดุ
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลการจัดทำแผนการจัดหาพัสดุ" className={"mt-1"}>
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
                  onClick={() => 
                    this.exportExcel(this.state.reportPurPlanData.map((item) => item.uuids))
                  }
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
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.checkBudgetData}
                    options={this.state.eNumBudget}
                    onChange={(e) =>
                      this.setState({
                        checkBudgetData: e.target.value,
                      })
                    }
                    optionValue="id"
                    optionLabel="name"
                    placeholder="งบประมาณ"
                    required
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
