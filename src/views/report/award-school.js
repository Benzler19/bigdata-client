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
  EventModel,
  AwardModel,
} from "../../models/base"
import { Button, MultiSelect } from "primereact"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import XLSX from "xlsx"
import dateFormat from "../../utils/date-format"
import { Enum, Loading } from "../../component/customComponent"
import abg from "../../assets/image/abg.png"
const studenet_model = new StudentModel()
const staff_model = new StaffModel()
const school_model = new SchoolModel()
const education_model = new EducationModel()
const title_model = new TitleModel()
const subject_model = new SubjectModel()
const position_model = new PositionModel()
const schoolGroup_model = new SchoolGroupModel()
const report_award_model = new ReportAwardModel({})
const event_model = new EventModel()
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
      schoolGroup: [],
      schoolGroup_select: "",
      graph: "bar",
      groupCheckSchool: [],
      selectSchool: [],
      selectYear: [],
      parcelObject: [],
      school_table_uuid_award: [],
      school_table_uuid_event: [],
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
      let groupCheckSchool = await report_award_model.getReportAwardBy({
        parcelObject: {
          award_status: "1",
        },
      })
      let event = await report_award_model.getReportEventBy()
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
        event: event.data,
        school_table_uuid_award:
          groupCheckSchool.data[0].school_table_uuid,
        school_table_uuid_event:
          groupCheckSchool.data[0].school_table_uuid,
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
      award_status: "1",
    }
    try {
      let groupCheckSchool = await report_award_model.getReportAwardBy({
        parcelObject,
      })
      let event = await report_award_model.getReportEventBy({
        parcelObject,
      })
      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
          event: event.data,
          school_table_uuid_award:
            groupCheckSchool.data[0].school_table_uuid,
          school_table_uuid_event:
            groupCheckSchool.data[0].school_table_uuid,
        },
        () => {
          this.updateChartData()
        }
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }
  handleChartClick = (event, chartElement) => {
    if (
      !chartElement ||
      chartElement.length === 0 ||
      typeof chartElement[0].datasetIndex === "undefined"
    ) {
      console.error("Selected tab index or data index is undefined.")
      return
    }

    if (chartElement[0].datasetIndex === 0) {
      // this.props.history.push(`/award-school`);
    } else if (chartElement[0].datasetIndex === 1) {
      // this.props.history.push(`/event-school`);
    }
  }
  handleTabClick = ( id) => {
    // if(item == "จำนวนรางวัลทั้งหมด"){
    //   this.props.history.push(`/report/views-report/award-school/${id}`);
    // }else if(item == "จำนวนการเข้าร่วมกิจกรรม"){
    //   this.props.history.push(`/report/views-report/event-school/${id}`);
    // }
  }

  updateChartData = () => {
    const { groupCheckSchool, event } = this.state

    const groups = [
      ...new Set(groupCheckSchool.map((item) => item.school_group_name)),
    ]
    const dataByGroup = groups.map((group) => {
      const dataForGroup = groupCheckSchool.filter(
        (item) => item.school_group_name === group
      )
      const eventByGroup = event.filter(
        (item) => item.school_group_name === group
      )
      const labels = dataForGroup.map((item) => item.school_name)
      const total_award = dataForGroup.map((item) => item.total_award)
      const school_table_uuid_award = dataForGroup.map(
        (item) => item.school_table_uuid_award
      )
      const total_event = eventByGroup.map((item) => item.total_event)
      const school_table_uuid_event = eventByGroup.map(
        (item) => item.school_table_uuid_event
      )

      return {
        group,
        labels,
        total_award,
        total_event,
        school_table_uuid_award,
        school_table_uuid_event,
      }
    })

    return dataByGroup.map((data) => {
      const maxTotalAward = Math.max(...data.total_award)
      const adjustedMaxAward = Math.ceil(maxTotalAward * 1.2)
      const maxTotalEvent = Math.max(...data.total_event)
      const adjustedMaxEvent = Math.ceil(maxTotalEvent * 1.2)
      const maxAxisValue = Math.max(maxTotalAward, adjustedMaxEvent)
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `จำนวนรางวัลทั้งหมด (รางวัล)`,
            // id: data.school_table_uuid_award,
            backgroundColor: "green",
            data: data.total_award,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `จำนวนการเข้าร่วมกิจกรรม (ครั้ง)`,
            // id: data.school_table_uuid_event,
            backgroundColor: "#213CFF",
            data: data.total_event,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
        ],
      }
      // const maxFromData = Math.max(...this.state.parcelObject.map(item => item.total_amount));
      const options = {
        onClick: (evt, elements) => {
          if (elements.length > 0) {
            const datasetIndex = elements[0].datasetIndex;
            const dataIndex = elements[0].index;
            const clickedAwardUuids = data.school_table_uuid_award[dataIndex];
            const clickedEventUuids = data.school_table_uuid_event[dataIndex];
            if(datasetIndex == 0){
              // this.props.history.push(`/report/views-report/award-school/${clickedAwardUuids}`);
            this.props.history.push('/report/views-report/award-school', { receivedData: clickedAwardUuids });

            }
            else if(datasetIndex == 1){
              // this.props.history.push(`/report/views-report/event-school/${clickedEventUuids}`);
            this.props.history.push('/report/views-report/event-school', { receivedData: clickedEventUuids });

            }
          }
        },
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
            // onClick={(e) => this.handleTabClick(data.school_table_uuid_award)}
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

  
  exportExcel = async (new_data_award,new_data_event) => {
    this.setState({ loading: true }, async () => {
      const { education, learning_sub_group, position, event, groupCheckSchool, } = this.state
      const award_uuid = new_data_award.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), [])
      const event_uuid = new_data_event.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), [])
      let award_export = await award_model.getAwardBy({ uuids: award_uuid })
      let event_export = await event_model.getEventBy({ uuids: event_uuid })
      const school_group_name = event_export.data != "" && event_export.data ? event_export.data[0].school_group_name : + ""
      const school_name = event_export.data != "" && event_export.data ? event_export.data[0].school_name : + ""
      // const base64Img = btoa(new Uint8Array(abg).reduce((data, byte) => data + String.fromCharCode(byte), ''));
      // console.log(base64Img)
      const data = [
        ['ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์'],
        ['รายงานข้อมูลรางวัลและผลงานโรงเรียน  '],
        [
          "ลำดับที่",
          "ชื่อโครงการ/รหัสกิจกรรม",
          "ชื่อรางวัล",
          "วันที่รับรางวัล",
          "ผู้รับรางวัล",
          "ระดับชั้น",
          "ประเภทรางวัล",
        ],
      ]
      let coute = 0
      award_export.data?.forEach((item, idx) => {
        let award_type = (Enum.enum_award_school_type.find((val) => item.award_type == val.id) || {}).name
        coute += 1
        const row = [
          coute, 
          item.award_project_name, 
          item.award_name, 
          dateFormat.toFormat(item.award_day,"DD/MM/YYYY"),
          item.recipient, 
          item.year_class_name, 
          award_type, 
        ]
        data.push(row)
      })
      event_export.data?.forEach((item, idx) => {
        let event_type = (Enum.enum_event_type.find((val) => item.event_type == val.id) || {}).name
        coute += 1
        const row = [
          coute, 
          item.event_code, 
          item.event_name, 
          dateFormat.toFormat(item.start_date,"DD/MM/YYYY"), 
          item.school_name, 
          "",
          event_type, 
        ]
        data.push(row)
      })
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รางวัลโรงเรียน.xlsx")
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
    const labels = dataKeys.map(
      (key) => this.state.groupCheckSchool[key]?.school_name || ""
    )
    const assetData = dataValues.map((value) => value.total_amount)
    const { groupCheckSchool, schoolGroup_select, school_select } = this.state
    const isSchoolGroupSelected = schoolGroup_select !== null
    const selectedSchool = groupCheckSchool.find(
      (school) => school.school_table_uuid === school_select
    )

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
            รายงานข้อมูลรางวัลและผลงานโรงเรียน
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลรางวัลและผลงานโรงเรียน" className={"mt-1"}>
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
                  onClick={() => this.exportExcel(this.state.groupCheckSchool.map((item) => item.school_table_uuid_award), this.state.event.map((item) => item.school_table_uuid_event))}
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
                    {/* <MultiSelect
                      value={this.state.year_select}
                      onChange={(e) => {
                        this.setState({ year_select: e.value }) 
                    
                      }}
                      options={this.state.selectYear}
                      optionLabel="purchase_year_th"
                      optionValue="purchase_year" 
                      placeholder="ปี"
                      className="p-inputtext-sm col-12 p-0 my-1"
                      style={{ height: "2.5rem" }}
                      filter
                      // multiple 
                    /> */}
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
