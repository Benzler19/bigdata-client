import React, { Component } from "react"
import { Link, withRouter } from "react-router-dom"
// Inside your component function
import { Card, Chart, Dropdown } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading, Enum } from "../../component/customComponent"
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
  ParcelModel,
  AssetModel
} from "../../models"
import { Button, MultiSelect } from "primereact"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import XLSX from "xlsx"
const asset_model = new AssetModel()
const studenet_model = new StudentModel()
const school_model = new SchoolModel()
const education_model = new EducationModel()
const title_model = new TitleModel()
const subject_model = new SubjectModel()
const position_model = new PositionModel()
const schoolGroup_model = new SchoolGroupModel()
const parcel_model = new ParcelModel()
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
      uuids: [],
      itemYaerContract: [],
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
      let titleData = await title_model.getTitleBy()
      let subject = await subject_model.getSubjectBy()
      let position = await position_model.getPositionBy()
      let schoolGroup = await schoolGroup_model.getSchoolGroupBySchool()
      let groupCheckSchool = await parcel_model.getAsset()
      const currentYear = new Date().getFullYear()
      let i = currentYear - 9
      for (i; i <= currentYear; i++) {
        this.state.itemYaerContract.push({
          id: i + 543,
          name: "ปี " + (i + 543),
        })
      }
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
      let groupCheckSchool = await parcel_model.getAmountAssetBy({
        data: e,
      })
      this.setState({
        // groupCheckSchool: groupCheckSchool.data,
        selectSchool: groupCheckSchool.data,
      })
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  checkAssetSchool = async (e) => {
    try {
      let selectYear = await parcel_model.getAssetSchoolYear({
        data: e,
      })
      this.setState({
        // groupCheckSchool: groupCheckSchool.data,
        selectYear: selectYear.data,
      })
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  checkAssetSchoolByYear = async (e) => {
    try {
      let groupCheckSchool = await parcel_model.getAssetSchoolByYear({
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
      let groupCheckSchool = await parcel_model.getAsset({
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
  handleTabClick = (item) => {
    this.props.history.push(`/report/views-report/parcel/${item}`)
  }

  updateChartData = () => {
    const { groupCheckSchool } = this.state

    const groups = [...new Set(groupCheckSchool.map((item) => item.school_group_name))]
    const dataByGroup = groups.map((group) => {
      const dataForGroup = groupCheckSchool.filter((item) => item.school_group_name === group)
      const labels = dataForGroup.map((item) => item.school_name)
      const totalAmounts = dataForGroup.map((item) => item.total_amount)
      const uuids = dataForGroup.map((item) => item.uuids)
      return {
        group,
        labels,
        totalAmounts,
        uuids,
      }
    })

    return dataByGroup.map((data) => {
      const maxTotalAmount = Math.max(...data.totalAmounts)
      const adjustedMaxTotalAmount = Math.ceil(maxTotalAmount * 1.2)
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `จำนวนพัสดุและทรัพย์สิน (หน่วย)`,
            backgroundColor: "green",
            data: data.totalAmounts,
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
            //   `/report/views-report/parcel/${clickedUuids}`
            // )
            this.props.history.push("/report/views-report/parcel", { receivedData: clickedUuids })
          }
        },
        indexAxis: "y",
        maintainAspectRatio: false,
        aspectRatio: 1,
        scales: {
          x: {
            min: 0,
            max: adjustedMaxTotalAmount,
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
  revertDate = (data)=>{
    if(data != '' && data != undefined){
    const parts = data.split('-');
    const format_date = `${parts[2]}/${parts[1]}/${parts[0]}`
    return format_date
    }
    else{
      return ''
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
    const asset_uuids = data.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), [])
    this.setState({ loading: true }, async () => {
      let asset = await asset_model.getAssetBy({ uuids: asset_uuids })
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"],
        ["ข้อมูลจำนวนพัสดุ ของโรงเรียนในสังกัดองค์การบริหารส่วนจังหวัดนคราชสีมา "],
        [""],
        [
          "ลำดับที่",
          "รหัสทรัพย์สิน",
          "ชื่อสินทรัพย์",
          "ที่ตั้ง",
          "จำนวน",
          "แหล่งที่มางบประมาณ",
          "ผู้รับผิดชอบ",
          "วันที่จัดซื้อ",
        ],
      ]
      asset.data?.forEach((item, idx) => {
        let pay_group = (Enum.enum_pur_plan_type.find((val) => item.pay_group == val.id) || {}).name

        const row = [
          idx + 1,
          `${item.asset_code_school}-${item.asset_code_name}-${item.asset_code_year}-${item.asset_code_no}`,
          item.asset_name,
          item.asset_position,
          item.amount,
          item.asset_budget_source,
          item.staff_edu_name,
          this.revertDate(item.purchase_date),
        ]
        data.push(row)
      })
      var wscols = [
        { wch: 7 },
        { wch: 18 },
        { wch: 25 },
        { wch: 12 },
        { wch: 13 },
        { wch: 18 },
        { wch: 12 },
        { wch: 18 },
        { wch: 18 },
      ]
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      ws["!cols"] = wscols
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานข้อมูลพัสดุและทรัพย์สิน.xlsx")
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

    const options = {
      onClick: (evt, element) => {
        if (element.length > 0) {
          const datasetIndex = element[0].datasetIndex
          const dataIndex = element[0].index
          const clickedData = data.datasets[datasetIndex].data[dataIndex]
          this.props.history.push(`/student/view`)
        }
      },
      indexAxis: "y",
      maintainAspectRatio: false,
      aspectRatio: 0.8,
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
    const dataValues = Object.values(this.state.groupCheckSchool)
    const dataKeys = Object.keys(this.state.groupCheckSchool)
    const labels = dataKeys.map((key) => this.state.groupCheckSchool[key]?.school_name || "")
    const assetData = dataValues.map((value) => value.total_amount)

    const { groupCheckSchool, schoolGroup_select, school_select } = this.state
    const isSchoolGroupSelected = schoolGroup_select !== null
    const selectedSchool = groupCheckSchool.find((school) => school.school_table_uuid === school_select)

    const data = {
      labels: labels,
      datasets: [
        {
          label: "จำนวนพัสดุและสินทรัพย์สิน",
          backgroundColor: "green",
          data: assetData,
        },
      ],
    }

    return (
      <>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายงานข้อมูลพัสดุและทรัพย์สิน
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลพัสดุและทรัพย์สิน" className={"mt-1"}>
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
                        this.checkAssetSchool(e.value)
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
                      value={this.state.year_select}
                      onChange={(e) => {
                        this.setState({ year_select: e.value })
                      }}
                      options={this.state.itemYaerContract}
                      optionLabel="name"
                      optionValue="id"
                      placeholder="ปี"
                      className="p-inputtext-sm col-12 p-0 my-1"
                      style={{ height: "2.5rem" }}
                      filter
                      // multiple
                    />
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <Button type="" severity="info" className="m-1" label="ค้นหา" />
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
