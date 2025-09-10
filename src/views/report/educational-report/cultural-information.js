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
  TraditionModel,
} from "../../../models/base"
import XLSX from "xlsx";
import { Enum } from "../../../component/customComponent"
import { Button, MultiSelect } from "primereact"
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
const report_accumulated_pay_model = new ReportAccumulatedPayModel()
const report_tradition_model = new ReportTraditionModel()
const amphures_model = new AmphuresModel()
const tradition_model = new TraditionModel()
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
      let groupCheckSchool = await report_tradition_model.getReportTraditionBy({agency : 2})
      this.setState({
        // enumBudget: titleData.eNum.enum_budget,
        enumAgency: Enum.enum_agency_tradition_type,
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
      let groupCheckSchool = await report_tradition_model.getReportTraditionBy({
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
    const traditionObject = {
      tradition_year: this.state.schoolGroup_select,
      tradition_month: this.state.school_select,
      amphures_id: this.state.year_select,
    }
    try {
      let groupCheckSchool = await report_tradition_model.getReportTraditionBy({
        traditionObject,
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
      const total_amount = dataForGroup.map((item) => item.total_amount)
      return {
        group,
        labels,
        total_amount,
      }
    })

    return dataByGroup.map((data) => {
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `รายงานการรวบรวมข้อมูลศิลปะวัฒนธรรม ประเพณีท้องถิ่น (${data.group})`,
            backgroundColor: "green",
            data: data.total_amount,
            maxBarThickness: 20, 
            borderRadius: 5,
            borderWidth: 0,
          },
        ],
      }
      // const maxFromData = Math.max(...this.state.parcelObject.map(item => item.total_amount));

      const options = {
        indexAxis: "y",
        maintainAspectRatio: false,
        aspectRatio: 1,
        scales: {
          x: {
            min: 0,
            max: 1500000,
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
          <Chart type={this.state.graph} data={dataObj} options={options} />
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

  exportExcel = async (new_school_data) => {
    const cultural_data = new_school_data.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), [])
    this.setState({ loading: true }, async () => {
      let cultural_information_export = await tradition_model.getTraditionBy({ cultural_in: cultural_data,agency : 2 })
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        [`รายงานข้อมูลงานประเพณีของท้องถิ่นที่จังหวัดประกาศให้เป็นงานประเพณี ข้อมูลประเพณีท้องถิ่นร่วมกับหน่วยงานภายนอก ปีที่ประกาศ ${cultural_information_export.data[0].tradition_date.substring(0, 4)} เดือน ทุกเดือน อำเภอ ทุกอำเภอ`],[], 
        ["ลำดับที่", "ชื่องานประเพณี", "อำเภอ", "วัน/เดือน/ปี เริ่มจัดงาน", "วันเดือนปี สิ้นสุดการจัดงาน", "ประกาศเมื่อ", "หน่วยงานที่รับผิดชอบ", "ประชุมครั้งที่", "รายละเอียด"],
      ]
      const dataValues = Object.values(this.state.groupCheckSchool)
      const amphures_name = dataValues.map((value) => value.name_th)
      cultural_information_export.data?.forEach((item, idx) => {

        let agency = (Enum.enum_agency_tradition_type.find((val) => item.agency == val.id) || {}).name
        const row = [
          idx + 1,
          item.tradition_name,
          amphures_name,
          item.tradition_date,
          item.tradition_end_date,
          item.announce_date,
          agency,
          item.tradition_meet_no,
          item.description,
        ]
        data.push(row)
      })
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data)
      ws["!cols"] = [{ wch: 10 }, { wch: 30 },{ wch: 20 }, { wch: 15 },{ wch: 15 }, { wch: 15 },{ wch: 20 }, { wch: 15 },{ wch: 15 }];
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานการรวบรวมข้อมูลประเพณีท้องถิ่นร่วมกับหน่วยงานภายนอก.xlsx")
      this.setState({ loading: false })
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
    const dataValues = Object.values(this.state.groupCheckSchool)
    const dataKeys = Object.keys(this.state.groupCheckSchool)
    const labels = dataKeys.map(
      (key) => this.state.groupCheckSchool[key]?.name_th || ""
    )
    const assetData = dataValues.map((value) => value.count_t)
    const uuids = dataValues.map((value) => value.uuids)
    const amphures_name = dataValues.map((value) => value.name_th)
    const sumAssetData = assetData.reduce((total, value) => total + value, 0)
    const { groupCheckSchool, schoolGroup_select, school_select } = this.state
    const isSchoolGroupSelected = schoolGroup_select !== null
    const selectedSchool = groupCheckSchool.find(
      (school) => school.school_table_uuid === school_select
    )
    const options = {
      onClick: (evt, element) => {
        if (element.length > 0) {
          const datasetIndex = element[0].datasetIndex
          const dataIndex = element[0].index
          const clickedData = uuids[dataIndex]; 
          const amphuresName = amphures_name[dataIndex]; 
          // this.props.history.push(`/report/views-report/cultural-information/${clickedData}/${amphuresName}`)
          this.props.history.push('/report/views-report/cultural-information', { receivedData: clickedData,label:amphuresName });

        }
      },
      indexAxis: "y",
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      scales: {
        x: {
          min: 0,
          max: Math.ceil(Math.max(...assetData)* 1.2),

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
          label: `จำนวนข้อมูลประเพณีท้องถิ่น`,
          backgroundColor: "green",
          data: assetData,
          barThickness: 30,
          borderRadius: 5,
          borderWidth: 0,
        },
      ],
    }
    const mount = [
      {
        label: "มกราคม",
        value: "1",
      },
      {
        label: "กุมภาพันธ์",
        value: "2",
      },
      {
        label: "มีนาคม",
        value: "3",
      },
      {
        label: "เมษายน",
        value: "4",
      },
      {
        label: "พฤษภาคม",
        value: "5",
      },
      {
        label: "มิถุนายน",
        value: "6",
      },
      {
        label: "กรกฎาคม",
        value: "7",
      },
      {
        label: "สิงหาคม",
        value: "8",
      },
      {
        label: "กันยายน",
        value: "9",
      },
      {
        label: "ตุลาคม",
        value: "10",
      },
      {
        label: "พฤศจิกายน",
        value: "11",
      },
      {
        label: "ธันวาคม",
        value: "12",
      },
    ]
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
          รายงานการรวบรวมข้อมูลประเพณีท้องถิ่นร่วมกับหน่วยงานภายนอก
          </Typography>
        </Breadcrumbs>
        <Card
          title="รายงานการรวบรวมข้อมูลประเพณีท้องถิ่นร่วมกับหน่วยงานภายนอก "
          className={"mt-1"}
        >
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
                      value={this.state.schoolGroup_select}
                      options={[
                        ...this.state.tradition_year.map((option) => ({
                          label: option.tradition_year_th,
                          value: option.tradition_year,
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
                      placeholder="ปี"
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
                      }}
                      options={mount}
                      optionLabel="label"
                      optionValue="value"
                      placeholder="เดือน"
                      className="p-inputtext-sm col-12 p-0 my-1"
                      style={{ height: "2.5rem" }}
                      filter
                    />
                    <MultiSelect
                      value={this.state.year_select}
                      onChange={(e) => {
                        this.setState({ year_select: e.value })
                      }}
                      options={this.state.amphures}
                      optionLabel="name_th"
                      optionValue="id"
                      placeholder="อำเภอ"
                      className="p-inputtext-sm col-12 p-0 my-1"
                      style={{ height: "2.5rem" }}
                      filter
                      // multiple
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
