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
  SchoolModel,
  EducationModel,
  SubjectModel,
  PositionModel,
  SchoolGroupModel,
  ParcelModel,
  ReportOnetModel,
  AcademicYearModel,
  OnetModel,
} from "../../models/base"
import { Button, MultiSelect } from "primereact"
import XLSX from 'xlsx'
import { Enum,Loading } from "../../component/customComponent"
const studenet_model = new StudentModel()
const school_model = new SchoolModel()
const education_model = new EducationModel()
const subject_model = new SubjectModel()
const position_model = new PositionModel()
const schoolGroup_model = new SchoolGroupModel()
const parcel_model = new ParcelModel()
const report_onet_model = new ReportOnetModel()
const academic_year_model = new AcademicYearModel()
const onet_model = new OnetModel()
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
      itemYaerContract: [],
      level_select: "มัธยมศึกษาปีที่ 3",
      level_onet_select: 1,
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
      let subject = await subject_model.getSubjectBy()
      let position = await position_model.getPositionBy()
      let schoolGroup = await schoolGroup_model.getSchoolGroupBySchool()
      let academic_year = await academic_year_model.getAcademicYearBy()
      let onet = await onet_model.getOnetBy()
      const currentYear = new Date().getFullYear() + 543
      let i = currentYear - 10
      for (i; i <= currentYear; i++) {
        this.state.itemYaerContract.push({
          id: i,
          name: "ปี " + i,
        })
      }
      let groupCheckSchool = await report_onet_model.getReportOnetBy({
        parcelObject: {
          level: "มัธยมศึกษาปีที่ 3",
          purchase_year: this.state.itemYaerContract[10].id
        },
      })
      this.setState({
        year_select: this.state.itemYaerContract[10].id,
        enumBudget: Enum.enum_budget,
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
        // uuids: groupCheckSchool.data[0].uuids,
        academic_year: academic_year.data,
        onet: onet.data,
        loading:false,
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
      level: this.state.level_select,
      purchase_year: this.state.year_select,
    }
    try {
      let groupCheckSchool = await report_onet_model.getReportOnetBy({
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
    this.props.history.push(`/report/views-report/onet/${item}`)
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
      const onet_table_uuid = dataForGroup.map((item) => item.onet_table_uuid)
      const onet_thai_m3 = dataForGroup.map((item) => item.onet_thai_m3)
      const onet_math_m3 = dataForGroup.map((item) => item.onet_math_m3)
      const onet_science_m3 = dataForGroup.map((item) => item.onet_science_m3)
      const onet_english_m3 = dataForGroup.map((item) => item.onet_english_m3)
      const onet_thai_m6 = dataForGroup.map((item) => item.onet_thai_m6)
      const onet_math_m6 = dataForGroup.map((item) => item.onet_math_m6)
      const onet_science_m6 = dataForGroup.map((item) => item.onet_science_m6)
      const onet_english_m6 = dataForGroup.map((item) => item.onet_english_m6)
      const onet_social_m6 = dataForGroup.map((item) => item.onet_social_m6)

      const onet_thai_province_m3 = dataForGroup.map(
        (item) => item.onet_thai_province_m3
      )
      const onet_math_province_m3 = dataForGroup.map(
        (item) => item.onet_math_province_m3
      )
      const onet_science_province_m3 = dataForGroup.map(
        (item) => item.onet_science_province_m3
      )
      const onet_english_province_m3 = dataForGroup.map(
        (item) => item.onet_english_province_m3
      )
      const onet_thai_province_m6 = dataForGroup.map(
        (item) => item.onet_thai_province_m6
      )
      const onet_math_province_m6 = dataForGroup.map(
        (item) => item.onet_math_province_m6
      )
      const onet_science_province_m6 = dataForGroup.map(
        (item) => item.onet_science_province_m6
      )
      const onet_english_province_m6 = dataForGroup.map(
        (item) => item.onet_english_province_m6
      )
      const onet_social_province_m6 = dataForGroup.map(
        (item) => item.onet_social_province_m6
      )

      const onet_thai_affiliation_m3 = dataForGroup.map(
        (item) => item.onet_thai_affiliation_m3
      )
      const onet_math_affiliation_m3 = dataForGroup.map(
        (item) => item.onet_math_affiliation_m3
      )
      const onet_science_affiliation_m3 = dataForGroup.map(
        (item) => item.onet_science_affiliation_m3
      )
      const onet_english_affiliation_m3 = dataForGroup.map(
        (item) => item.onet_english_affiliation_m3
      )
      const onet_thai_affiliation_m6 = dataForGroup.map(
        (item) => item.onet_thai_affiliation_m6
      )
      const onet_math_affiliation_m6 = dataForGroup.map(
        (item) => item.onet_math_affiliation_m6
      )
      const onet_science_affiliation_m6 = dataForGroup.map(
        (item) => item.onet_science_affiliation_m6
      )
      const onet_english_affiliation_m6 = dataForGroup.map(
        (item) => item.onet_english_affiliation_m6
      )
      const onet_social_affiliation_m6 = dataForGroup.map(
        (item) => item.onet_social_affiliation_m6
      )

      const onet_thai_country_m3 = dataForGroup.map(
        (item) => item.onet_thai_country_m3
      )
      const onet_math_country_m3 = dataForGroup.map(
        (item) => item.onet_math_country_m3
      )
      const onet_science_country_m3 = dataForGroup.map(
        (item) => item.onet_science_country_m3
      )
      const onet_english_country_m3 = dataForGroup.map(
        (item) => item.onet_english_country_m3
      )
      const onet_thai_country_m6 = dataForGroup.map(
        (item) => item.onet_thai_country_m6
      )
      const onet_math_country_m6 = dataForGroup.map(
        (item) => item.onet_math_country_m6
      )
      const onet_science_country_m6 = dataForGroup.map(
        (item) => item.onet_science_country_m6
      )
      const onet_english_country_m6 = dataForGroup.map(
        (item) => item.onet_english_country_m6
      )
      const onet_social_country_m6 = dataForGroup.map(
        (item) => item.onet_social_country_m6
      )
      return {
        group,
        labels,
        onet_table_uuid,
        onet_thai_m3,
        onet_math_m3,
        onet_science_m3,
        onet_english_m3,
        onet_thai_m6,
        onet_math_m6,
        onet_science_m6,
        onet_english_m6,
        onet_social_m6,

        onet_thai_province_m3,
        onet_math_province_m3,
        onet_science_province_m3,
        onet_english_province_m3,
        onet_thai_province_m6,
        onet_math_province_m6,
        onet_science_province_m6,
        onet_english_province_m6,
        onet_social_province_m6,

        onet_thai_affiliation_m3,
        onet_math_affiliation_m3,
        onet_science_affiliation_m3,
        onet_english_affiliation_m3,
        onet_thai_affiliation_m6,
        onet_math_affiliation_m6,
        onet_science_affiliation_m6,
        onet_english_affiliation_m6,
        onet_social_affiliation_m6,

        onet_thai_country_m3,
        onet_math_country_m3,
        onet_science_country_m3,
        onet_english_country_m3,
        onet_thai_country_m6,
        onet_math_country_m6,
        onet_science_country_m6,
        onet_english_country_m6,
        onet_social_country_m6,
      }
    })

    return dataByGroup.map((data) => {
      const documentStyle = getComputedStyle(document.documentElement)
      const textColor = documentStyle.getPropertyValue("--text-color")
      const textColorSecondary = documentStyle.getPropertyValue(
        "--text-color-secondary"
      )
      const surfaceBorder = documentStyle.getPropertyValue("--surface-border")
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: "ภาษาไทย (คะแนน)",
            backgroundColor: documentStyle.getPropertyValue("--blue-500"),
            data:
              this.state.level_onet_select === 1
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_thai_m3
                  : data.onet_thai_m6
                : this.state.level_onet_select === 2
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_thai_province_m3
                  : data.onet_thai_province_m6
                : this.state.level_onet_select === 3
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_thai_affiliation_m3
                  : data.onet_thai_affiliation_m6
                : this.state.level_onet_select === 4
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_thai_country_m3
                  : data.onet_thai_country_m6
                : null,
            maxBarThickness: 20,
            borderRadius: 5,
          },
          {
            label: "คณิตศาสตร์ (คะแนน)",
            backgroundColor: documentStyle.getPropertyValue("--green-500"),
            data:
              this.state.level_onet_select === 1
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_math_m3
                  : data.onet_math_m6
                : this.state.level_onet_select === 2
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_math_province_m3
                  : data.onet_math_province_m6
                : this.state.level_onet_select === 3
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_math_affiliation_m3
                  : data.onet_math_affiliation_m6
                : this.state.level_onet_select === 4
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_math_country_m3
                  : data.onet_math_country_m6
                : null,
            maxBarThickness: 20,
            borderRadius: 5,
          },
          {
            label: "วิทยาศาสตร์ (คะแนน) ",
            backgroundColor: documentStyle.getPropertyValue("--yellow-500"),
            data:
              this.state.level_onet_select === 1
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_science_m3
                  : data.onet_science_m6
                : this.state.level_onet_select === 2
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_science_province_m3
                  : data.onet_science_province_m6
                : this.state.level_onet_select === 3
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_science_affiliation_m3
                  : data.onet_science_affiliation_m6
                : this.state.level_onet_select === 4
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_science_country_m3
                  : data.onet_science_country_m6
                : null,
            maxBarThickness: 20,
            borderRadius: 5,
          },
          {
            label: "ภาษาอังกฤษ (คะแนน)",
            backgroundColor: documentStyle.getPropertyValue("--red-500"),
            data:
              this.state.level_onet_select === 1
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_english_m3
                  : data.onet_english_m6
                : this.state.level_onet_select === 2
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_english_province_m3
                  : data.onet_english_province_m6
                : this.state.level_onet_select === 3
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_english_affiliation_m3
                  : data.onet_english_affiliation_m6
                : this.state.level_onet_select === 4
                ? this.state.level_select === "มัธยมศึกษาปีที่ 3"
                  ? data.onet_english_country_m3
                  : data.onet_english_country_m6
                : null,
            maxBarThickness: 20,
            borderRadius: 5,
          },
          ...(this.state.level_select === "มัธยมศึกษาปีที่ 6"
            ? [
                {
                  label: "สังคม",
                  backgroundColor:
                    documentStyle.getPropertyValue("--purple-500"),
                  data:
                    this.state.level_onet_select === 1
                      ? data.onet_science_m6
                      : this.state.level_onet_select === 2
                      ? data.onet_science_province_m6
                      : this.state.level_onet_select === 3
                      ? data.onet_science_affiliation_m6
                      : this.state.level_onet_select === 4
                      ? data.onet_science_country_m6
                      : null,
                  maxBarThickness: 20,
                  borderRadius: 5,
                },
              ]
            : []),
        ],
      }
      const dataValues = Object.values(this.state.groupCheckSchool)
      const dataKeys = Object.keys(this.state.groupCheckSchool)
      const labels = dataKeys.map((key) => this.state.groupCheckSchool[key]?.award_year || "")
      const totalAwardData = dataValues.map((value) => value.total_award)
      const uuids = dataValues.map((value) => value.uuids)
      const dataLength = Math.max(...totalAwardData)
      const maxAspectRatio = 2

      const options = {
        onClick: (evt, elements) => {
          if (elements.length > 0) {
            const datasetIndex = elements[0].datasetIndex
            const dataIndex = elements[0].index
            const clickedUuids = data.onet_table_uuid[dataIndex]
            const itemId = uuids[dataIndex]
            this.props.history.push('/report/views-report/onet', { receivedData: clickedUuids });

          }
        },
        indexAxis: "y",
        maintainAspectRatio: false,
        aspectRatio: 1,
        scales: {
          x: {
            min: 0,
            max: 100,
            ticks: {
              font: {
                weight: 500,
              },
              // stepSize: 1,
              // maxDecimalPlaces: 0, // กำหนดให้ไม่แสดงทศนิยม
              // callback: (value, index, values) => {
              //   return value.toFixed(0); // แสดงเป็นเลขจำนวนเต็ม
              // },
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
            // onClick={(e) => this.handleTabClick(data.onet_table_uuid)}
          />
        </div>
      )
    })
  }
  exportExcel = async (new_onet_data) => {
    const onet_data = new_onet_data
      .filter((item) => item !== null && item !== undefined) 
      .reduce((result, item) => result.concat(item.split(",")), []);
  
    this.setState({ loading: true }, async () => {
      let onet_export = await onet_model.getOnetBy({ onet_in: onet_data });
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["รายงานข้อมูลผลการเรียนของนักเรียน การวัดผลการสอบระดับชาติ ONET"], 
        ["ลำดับที่", "โรงเรียน", "กลุ่มโรงเรียน", "ระดับชั้น", "ปีการศึกษา", "วิชาภาษาไทย", "วิชาคณิตศาสตร์", "วิชาวิทยาศาสตร์", "วิชาอังกฤษ", "วิชาภาษาไทย", "วิชาคณิตศาสตร์", "วิชาวิทยาศาสตร์", "วิชาอังกฤษ", "วิชาสังคมศึกษา"]
      ];
  
      onet_export.data?.forEach((item, idx) => {
        const row = [
          idx + 1,
          item.school_name,
          item.runno,
          item.year_class_name,
          item.academic_year_name,
          item.onet_thai_country_m3,
          item.onet_math_country_m3,
          item.onet_science_country_m3,
          item.onet_english_country_m3,
          item.onet_thai_country_m6,
          item.onet_math_country_m6,
          item.onet_science_country_m6,
          item.onet_english_country_m6,
          item.onet_social_country_m6,
        ];
        data.push(row);
      });
  
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  
       // Save the workbook to an Excel file
       XLSX.writeFile(wb, "รายงานข้อมูลผลการเรียนของนักเรียน การวัดผลการสอบระดับชาติ ONET.xlsx")
       this.setState({ loading: false })
    });
  };
  
  
  render() {
    const level = [
      {
        label: "มัธยมศึกษาปีที่ 3",
        value: "มัธยมศึกษาปีที่ 3",
      },
      {
        label: "มัธยมศึกษาปีที่ 6",
        value: "มัธยมศึกษาปีที่ 6",
      },
    ]

    const level_onet = [
      {
        label: "ระดับโรงเรียน",
        value: 1,
      },
      {
        label: "ระดับจังหวัด",
        value: 2,
      },
      {
        label: "ระดับสังกัด",
        value: 3,
      },
      {
        label: "ระดับชาติ",
        value: 4,
      },
    ]
    return (
      <>
      <Loading show = {this.state.loading}/>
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
            รายงานคะแนน ONET
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานคะแนน ONET" className={"mt-1"}>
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
                    <Dropdown
                      value={this.state.level_onet_select}
                      onChange={(e) => {
                        this.setState({ level_onet_select: e.value })
                      }}
                      options={level_onet}
                      optionLabel="label"
                      optionValue="value"
                      placeholder="ระดับ"
                      className="p-inputtext-sm col-12 p-0 my-1"
                      style={{ height: "2.5rem" }}
                      filter
                      // multiple
                    />
                    <Dropdown
                      value={this.state.level_select}
                      onChange={(e) => {
                        this.setState({ level_select: e.value })
                      }}
                      options={level}
                      optionLabel="label"
                      optionValue="value"
                      placeholder="ระดับชั้น"
                      className="p-inputtext-sm col-12 p-0 my-1"
                      style={{ height: "2.5rem" }}
                      filter
                      // multiple
                    />
                    <Dropdown
                      value={this.state.year_select}
                      onChange={(e) => {
                        this.setState({ year_select: e.value })
                      }}
                      options={this.state.itemYaerContract}
                      optionLabel="name"
                      optionValue="id"
                      placeholder="ปีการศึกษา"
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
