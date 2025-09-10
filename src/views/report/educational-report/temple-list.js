import React from "react"
import { Link, withRouter } from "react-router-dom"
// Inside your component function
import { Card, Chart } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap"
import {
  StudentModel,
  SchoolModel,
  EducationModel,
  SubjectModel,
  PositionModel,
  ReportTraditionModel,
  AmphuresModel,
  ReportTempleModel,
  TempleModel
  
} from "../../../models"
import { Button, MultiSelect } from "primereact"
import { Enum,Loading } from "../../../component/customComponent"
import XLSX from 'xlsx'
const studenet_model = new StudentModel()
const school_model = new SchoolModel()
const education_model = new EducationModel()
const subject_model = new SubjectModel()
const position_model = new PositionModel()
const report_tradition_model = new ReportTraditionModel()
const amphures_model = new AmphuresModel()
const report_temple_model = new ReportTempleModel()
const temple_model = new TempleModel()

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
    this.chartDataPie()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let student = await studenet_model.getStudentBy()
      let school = await school_model.getSchoolBy()
      let education = await education_model.getEducationBy()
      let subject = await subject_model.getSubjectBy()
      let position = await position_model.getPositionBy()
      const tradition_year =
        await report_tradition_model.getReportTraditionYearBy()
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: 19,
      })
      let groupCheckSchool = await report_temple_model.getReportTempleBy()
      this.setState({
        enumBudget: Enum.enum_budget,
        enumTempleType: Enum.enum_temple_type,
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
        loading:false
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
      let groupCheckSchool = await report_temple_model.getReportTempleBy({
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
    const templeObject = {
        amphures: this.state.amphures_select,
        temple_type: this.state.temple_type_select,
    }
    try {
      let groupCheckSchool = await report_temple_model.getReportTempleBy({
        templeObject,
      })
      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
        },
        () => {
      
        }
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  chartDataPie() {
    const documentStyle = getComputedStyle(document.documentElement)
    const data = {
      labels: ["ศาสนาพุทธ", "ศาสนาคริสต์", "อิสลาม", "อื่น ๆ"],
      datasets: [
        {
          data: [1702, 325, 340, 1000],
          backgroundColor: [
            documentStyle.getPropertyValue("--blue-500"),
            documentStyle.getPropertyValue("--yellow-500"),
            documentStyle.getPropertyValue("--green-500"),
            documentStyle.getPropertyValue("--red-500"),
          ],
          hoverBackgroundColor: [
            documentStyle.getPropertyValue("--blue-400"),
            documentStyle.getPropertyValue("--yellow-400"),
            documentStyle.getPropertyValue("--green-400"),
            documentStyle.getPropertyValue("--red-500"),
          ],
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
    }

    this.setState({
      chartData: data,
      chartOptions: options,
    })
  }
  exportExcel = async (new_school_data) => {
    this.setState({ loading: true }, async () => {
      const temple = new_school_data.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), [])
      let temple_export = await temple_model.getTempleById({temple_in:temple})
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["รายงานรายชื่อวัดในจังหวัดนครราชสีมา"], 
        ["ลำดับที่", "ชื่อวัด", "ประเภทวัด", "อำเภอ", "ตำบล", "รายละเอียด"],
      ]
      temple_export.data?.forEach((item, idx) => {
        let temple_type =  (Enum.enum_temple_type.find(val => item.temple_type == val.id) ||{}).name

        const row = [
          idx + 1,
          item.temple_name,
          temple_type, 
          item.amphures_name, 
          item.tambons_name, 
          '', 
        ]
        data.push(row)
      })
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานรายชื่อวัดในจังหวัดนครราชสีมา.xlsx")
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
      (key) => this.state.groupCheckSchool[key]?.amphures_name || ""
    )
    const addressData = dataValues.map((value) => value.total_temple)
    const amphures_name = dataValues.map((value) => value.amphures_name)
    const uuids = dataValues.map((value) => value.uuids)
    const dataLength = Math.max(...addressData); 
    const maxAspectRatio = 2; 
    const options = {
      onClick: (evt, element) => {
        if (element.length > 0) {
          const datasetIndex = element[0].datasetIndex
          const dataIndex = element[0].index
          const clickedData = uuids[dataIndex]; 
          const amphuresName = amphures_name[dataIndex]; 
          // this.props.history.push(`/report/views-report/temple-list/${clickedData}/${amphuresName}`);
          this.props.history.push('/report/views-report/temple-list', { receivedData: clickedData,label:amphuresName });

        }
      },

      indexAxis: "y",
      maintainAspectRatio: false,
      aspectRatio: 0.4,
      
      scales: {
        x: {
          min: 0,
          max: Math.ceil(Math.max(...addressData) * 1.2),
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
          label: `จำนวนวัด (วัด)`,
          backgroundColor: "green",
          data: addressData,
          maxBarThickness: 20,
          borderRadius: 5,
          borderWidth: 0,
        },
      ],
    }

    return (
      <>
      <Loading show={this.state.loading}/>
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
            รายงานข้อมูลวัดในจังหวัดนครราชสีมา
          </Typography>
        </Breadcrumbs>
        <Card
          title="รายงานข้อมูลวัดในจังหวัดนครราชสีมา"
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
                  label="Download Excel"
                  variant="outlined"
                  onClick={() => this.exportExcel(this.state.groupCheckSchool.map(item => item.uuids))}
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
                      value={this.state.amphures_select}
                      onChange={(e) => {
                        this.setState({ amphures_select: e.value })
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
                    <MultiSelect
                      value={this.state.temple_type_select}
                      onChange={(e) => {
                        this.setState({ temple_type_select: e.value })
                      }}
                      options={this.state.enumTempleType}
                      optionLabel="name"
                      optionValue="id"
                      placeholder="ประเภทวัด"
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
