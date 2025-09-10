import React, { Component } from "react"
import { Link, withRouter } from "react-router-dom"
// Inside your component function
import {
  Card,
  Chart,
  Dropdown,
  Button,
  MultiSelect,
  Checkbox,
} from "primereact"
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
} from "../../../models/base"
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
      chartData: {},
      chartOptions: {},
      all: false,
      man: false,
      female: false,
      rows: [],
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
    this.chartDataPie()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      this.setState({
        checked: this.state.checked,
        checked1: this.state.checked1,
        checked2: this.state.checked2,
      })
    })
  rows = [
    {
      label: "ศาสนาพุทธ",
      man: 48.23,
      female: 51.53,
    },
    {
      label: "ศาสนาคริสต์",
      man: 0.08,
      female: 0.1,
    },
    {
      label: "อิสลาม",
      man: 0.02,
      female: 0.03,
    },
    {
      label: "ซิกส์",
      man: 0.0006,
      female: 0.001,
    },
    {
      label: "ฮินดู",
      man: 0.001,
      female: 0.0006,
    },
    {
      label: "อื่น ๆ",
      man: 0.009,
      female: 0.0079,
    },
  ]
  chartDataPie() {
    const documentStyle = getComputedStyle(document.documentElement)
    const labels = []
    const dataValues = []
    const backgroundColors = []
    const hoverBackgroundColors = []

    const colors = [
      "--blue-500",
      "--yellow-500",
      "--green-500",
      "--red-500",
      "--purple-500",
      "--orange-500",
      "--pink-500",
    ]

    let colorIndex = 0
    for (const row of this.rows) {
      labels.push(row.label)
      if (this.state.all) {
        dataValues.push(row.man + row.female)
        backgroundColors.push(
          documentStyle.getPropertyValue(colors[colorIndex])
        )
        hoverBackgroundColors.push(
          documentStyle.getPropertyValue(colors[colorIndex])
        )
      } else if (this.state.man) {
        dataValues.push(row.man)
        backgroundColors.push(
          documentStyle.getPropertyValue(colors[colorIndex])
        )
        hoverBackgroundColors.push(
          documentStyle.getPropertyValue(colors[colorIndex])
        )
      } else if (this.state.female) {
        dataValues.push(row.female)
        backgroundColors.push(
          documentStyle.getPropertyValue(colors[colorIndex])
        )
        hoverBackgroundColors.push(
          documentStyle.getPropertyValue(colors[colorIndex])
        )
      } else {
        dataValues.push(row.man + row.female)
        backgroundColors.push(
          documentStyle.getPropertyValue(colors[colorIndex])
        )
        hoverBackgroundColors.push(
          documentStyle.getPropertyValue(colors[colorIndex])
        )
      }
      colorIndex = (colorIndex + 1) % colors.length
    }
    const data = {
      labels: labels,
      datasets: [
        {
          data: dataValues,
          backgroundColor: backgroundColors,
          hoverBackgroundColor: hoverBackgroundColors,
        },
      ],
    }
    const options = {
      plugins: {
        legend: {
          labels: {
            usePointStyle: true,
          },
        },
      },
      // tooltip: {
      //   callbacks: {
      //     label: function(context) {
      //       const dataIndex = context.dataIndex;
      //       const label = labels[dataIndex];
      //       const dataValue = parseFloat(dataValues[dataIndex]);
      //       return `${label}: ${dataValue.toFixed(2)} %`;
      //     },
      //   },
      // },
    }

    this.setState({
      chartData: data,
      chartOptions: options,
    })
  }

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
    const parcelObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
      purchase_year: this.state.year_select,
    }

    try {
      let groupCheckSchool = await report_studentl_model.getReportStudentlBy({
        parcelObject,
      })

      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
        },
        () => {}
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  onAllChange = (e) => {
    if (e.checked === true) {
      this.setState(
        {
          all: e.checked,
          man: e.checked ? true : this.state.man,
          female: e.checked ? true : this.state.female,
        },
        () => {
          this.chartDataPie()
        }
      )
    } else {
      this.setState(
        {
          all: "",
          man: "",
          female: "",
        },
        () => {
          this.chartDataPie()
        }
      )
    }
  }

  onManChange = (e) => {
    this.setState(
      {
        man: e.checked,
        all: e.checked && this.state.female,
      },
      () => {
        this.chartDataPie()
      }
    )
  }

  onFemaleChange = (e) => {
    this.setState(
      {
        female: e.checked,
        all: e.checked && this.state.man,
      },
      () => {
        this.chartDataPie()
      }
    )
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
            รายงานข้อมูลการนับถือศาสนา
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลการนับถือศาสนา" className={"mt-1"}>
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
            <Col md={9} className="d-flex justify-content-center">
              <FormGroup>
                <div id="chart-container">
                  <Chart
                    type="pie"
                    data={this.state.chartData}
                    options={this.state.chartOptions}
                    className="w-full md:w-30rem"
                  />
                </div>
              </FormGroup>
            </Col>
            <Col md={3}>
              <form onSubmit={this._onSubmit}>
                <Card>
                  <div style={{ textAlign: "center" }}>
                    <label>เพศ</label>
                  </div>
                  <div className="flex flex-wrap justify-content-center gap-3">
                    <div className="flex align-items-center">
                      <Checkbox
                        inputId="ingredient1"
                        name="all"
                        value="all"
                        onChange={this.onAllChange}
                        checked={this.state.all}
                      />
                      <label htmlFor="ingredient1" className="ml-2">
                        ทั้งหมด
                      </label>
                    </div>
                    <div className="flex align-items-center">
                      <Checkbox
                        inputId="ingredient2"
                        name="man"
                        value="man"
                        onChange={this.onManChange}
                        checked={this.state.man}
                      />
                      <label htmlFor="ingredient2" className="ml-2">
                        ชาย
                      </label>
                    </div>
                    <div className="flex align-items-center">
                      <Checkbox
                        inputId="ingredient3"
                        name="female"
                        value="female"
                        onChange={this.onFemaleChange}
                        checked={this.state.female}
                      />
                      <label htmlFor="ingredient3" className="ml-2">
                        หญิง
                      </label>
                    </div>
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
