import React, { Component } from "react"
import { Link, withRouter } from "react-router-dom"
// Inside your component function
import { Card, Chart, Dropdown, Button, MultiSelect } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import { Enum, Loading } from "../../component/customComponent"
import XLSX from "xlsx";
import dateFormat from "../../utils/date-format";
import abg from "../../assets/image/abg.png";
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
  ReportTalenModel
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
const report_talen_model = new ReportTalenModel()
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
      music_uuids: [],
      sport_uuids: [],
      communicate_uuids: [],
      art_uuids: [],
      etc_uuids: []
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
      let groupCheckSchool = await report_talen_model.getReportTalenBy()
      this.setState({
        enumNationality: titleData.eNum.enum_nationality,
        enumScholarship: titleData.eNum.enum_scholarship,
        enumStudentLeaving: titleData.eNum.enum_student_leaving,
        enumDisability: titleData.eNum.enum_disability,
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
        music_uuids: groupCheckSchool.data[0].music_uuids,
        sport_uuids: groupCheckSchool.data[0].sport_uuids,
        communicate_uuids: groupCheckSchool.data[0].communicate_uuids,
        art_uuids: groupCheckSchool.data[0].art_uuids,
        etc_uuids: groupCheckSchool.data[0].etc_uuids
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
    let groupCheckSchool = await report_talen_model.getReportTalenBy({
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
      talen: this.state.talen_select
    }
    try {
      let groupCheckSchool = await report_talen_model.getReportTalenBy({
        parcelObject,
      })

      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
          music_uuids: groupCheckSchool.data[0].music_uuids,
          sport_uuids: groupCheckSchool.data[0].sport_uuids,
          communicate_uuids: groupCheckSchool.data[0].communicate_uuids,
          art_uuids: groupCheckSchool.data[0].art_uuids,
          etc_uuids: groupCheckSchool.data[0].etc_uuids
        },
        () => {
          this.updateChartData()
        }
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  handleTabClick = (item, id) => {
    this.props.history.push('/report/views-report/talen', { receivedData: id,label:item });
    // this.props.history.push(`/report/views-report/talen/${id}/${item}`);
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
      const total_music = dataForGroup.map((item) => item.total_music)
      const total_sport = dataForGroup.map((item) => item.total_sport)
      const total_communicate = dataForGroup.map((item) => item.total_communicate)
      const total_art = dataForGroup.map((item) => item.total_art)
      const total_etc = dataForGroup.map((item) => item.total_etc)
      const music_uuids = dataForGroup.map((item) => item.music_uuids)
      const sport_uuids = dataForGroup.map((item) => item.sport_uuids)
      const communicate_uuids = dataForGroup.map((item) => item.communicate_uuids)
      const art_uuids = dataForGroup.map((item) => item.art_uuids)
      const etc_uuids = dataForGroup.map((item) => item.etc_uuids)
      const student_uuids = dataForGroup.map((item) => item.student_uuids);

      return {
        group,
        labels,
        total_music,
        total_sport,
        total_communicate,
        total_art,
        total_etc,
        music_uuids,
        sport_uuids,
        communicate_uuids,
        art_uuids,
        etc_uuids,
        student_uuids
      }
    })
    return dataByGroup.map((data) => {
        const documentStyle = getComputedStyle(document.documentElement)
        const textColor = documentStyle.getPropertyValue("--text-color")
        const textColorSecondary = documentStyle.getPropertyValue(
          "--text-color-secondary"
        )
        const surfaceBorder = documentStyle.getPropertyValue("--surface-border")
      const maxTotalAmount = Math.max(...data.total_music,...data.total_sport,...data.total_communicate, ...data.total_art,...data.total_etc)
      const adjustedMaxTotalAmount = Math.ceil(maxTotalAmount * 1.2)
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `ดนตรี (คน)`,
            id: data.music_uuids,
            backgroundColor: documentStyle.getPropertyValue("--blue-500"),
            data: data.total_music,
            maxBarThickness: 20, 
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `กีฬา (คน)`,
            id: data.sport_uuids,
            backgroundColor: documentStyle.getPropertyValue("--green-500"),
            data: data.total_sport,
            maxBarThickness: 20, 
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `สื่อสาร (คน)`,
            id: data.communicate_uuids,
            backgroundColor: documentStyle.getPropertyValue("--yellow-500"),
            data: data.total_communicate,
            maxBarThickness: 20, 
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `ศิลปะ (คน)`,
            id: data.art_uuids,
            backgroundColor: documentStyle.getPropertyValue("--red-500"),
            data: data.total_art,
            maxBarThickness: 20, 
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `อื่น ๆ (คน)`,
            id: data.etc_uuids,
            backgroundColor: documentStyle.getPropertyValue("--purple-500"),
            data: data.total_etc,
            maxBarThickness: 20, 
            borderRadius: 5,
            borderWidth: 0,
          },
        ],
      }
      const options = {
        onClick: (evt, elements) => {
          if (elements.length > 0) {
            const datasetIndex = elements[0].datasetIndex;
            const dataIndex = elements[0].index;
            const clickedMusicUuids = data.music_uuids[dataIndex];
            const clickedSportUuids = data.sport_uuids[dataIndex];
            const clickedCommunicateUuids = data.communicate_uuids[dataIndex];
            const clickedArtUuids = data.art_uuids[dataIndex];
            const clickedEctUuids = data.etc_uuids[dataIndex];
            const dataset = dataObj.datasets[datasetIndex];
            
            if(datasetIndex == 0){
              // <studentComponent clickedData={this.state.clickedData} />
              // this.props.history.push(`/report/views-report/student/${clickedStudentUuids}`);
              this.props.history.push('/report/views-report/talen', { receivedData: clickedMusicUuids,label :dataset.label});
            }
            else if(datasetIndex == 1){
              this.props.history.push('/report/views-report/talen', { receivedData: clickedSportUuids,label :dataset.label });
            }
            else if(datasetIndex == 2){
              this.props.history.push('/report/views-report/talen', { receivedData: clickedCommunicateUuids,label :dataset.label });
            }
            else if(datasetIndex == 3){
              this.props.history.push('/report/views-report/talen', { receivedData: clickedArtUuids,label :dataset.label });
            }
            else if(datasetIndex == 4){
              this.props.history.push('/report/views-report/talen', { receivedData: clickedEctUuids,label :dataset.label });
            }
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
          // plugins={[
          //   {
          //     beforeEvent: (chart, args, options) => {
          //       const event = args.event;
          //       const elements = chart.getElementsAtEventForMode(event, 'nearest', { intersect: true }, false);
          //       if (event.type === 'click' && elements.length > 0) {
          //         const element = elements[0];
          //         const datasetIndex = element.datasetIndex;
          //         const dataIndex = element.index;
          //         const dataset = dataObj.datasets[datasetIndex];
          //         const id = dataset.id;
          //         this.handleTabClick(dataset.label, id);
          //       }
          //     }
          //   }
          // ]}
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

  exportExcel = async (new_school_data) => {
    this.setState({ loading: true }, async () => {
      const uuid_check = new_school_data.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), []);

      let studenetData = await studenet_model.getStudentBy({ uuids: uuid_check });
      let { education, learning_sub_group, position } = this.state;
      // const base64Img = btoa(new Uint8Array(abg).reduce((data, byte) => data + String.fromCharCode(byte), ""));
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"],
        ["รายงานข้อมูลนักเรียนความสามารถพิเศษ"],
        ["ลำดับที่", "คำนำหน้า", "ชื่อจริง", "นามสกุล", "รหัสนักเรียน", "ชั้นเรียน", "ห้องเรียน", "แผนการเรียน", "โรงเรียน", "สัญชาติ", "ดนตรี", "กีฬา", "สื่อสาร", "ศิลปะ", "อื่นๆ",],
      ];
      if (studenetData.data != "" && studenetData.data != null) {
        studenetData.data?.forEach((item, idx) => {
          let nationality = (Enum.enum_nationality.find((val) => item.nationality == val.id) || {}).name
          let program = (Enum.enum_program.find((val) => item.program == val.id) || {}).name
          let sexShow = "";
          let sexType = "";
          if(item.birthday != "" && item.gender){
            let year = new Date().getFullYear() + 543;
            let month = new Date().getMonth() + 1;
            let numOfDay = new Date().getDate();
            let today = new Date(year + "-" + month + "-" + numOfDay);
            let pickdt = new Date(item.birthday);
      
            let timeDiff = Math.abs(today.getTime() - pickdt.getTime());
            let days = Math.floor(timeDiff / (1000 * 3600 * 24));
            let months = Math.floor(days / 30.44);
            let years = Math.floor(months / 12);
      
            if (item.gender === "1") {
              if (years >= "15") {
                sexShow = "นาย";
                sexType = "ชาย";
              } else {
                sexShow = "เด็กชาย";
                sexType = "ชาย";
              }
            } else if (item.gender === "2") {
              if (years >= "15") {
                sexShow = "นางสาว";
                sexType = "หญิง";
              } else {
                sexShow = "เด็กหญิง";
                sexType = "หญิง";
              }
            } else if (item.gender === "3") {
              sexShow = "ไม่ระบุเพศ";
              sexType = "ไม่ระบุ";
            }
          }

          const row = [
            idx + 1,
            sexShow,
            item.first_name,
            item.last_name,
            item.student_code,
            item.year_class_name,
            item.classroom_name,
            program,
            item.school_name,
            nationality,
            item.music,
            item.sport,
            item.communicate,
            item.art,
            item.etc,
          ];
          data.push(row);
        });
      }
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานข้อมูลนักเรียนความสามารถพิเศษ  นักเรียน.xlsx");
      this.setState({ loading: false });
    });
  };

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

    const data = {
      labels: [
        "โรงเรียน 1",
        "โรงเรียน 2",
        "โรงเรียน 3",
        "โรงเรียน 4",
        "โรงเรียน 5",
        "โรงเรียน 6",
        "โรงเรียน 7",
      ],
      datasets: [
        {
          label: "ชาย",
          backgroundColor: "#42A5F5",
          data: [this.state.count + 576, 324, 2455, 123, 544, 634, 4765],
        },
        {
          label: "หญิง",
          backgroundColor: "#FFA726",
          data: [this.state.count + 152, 2232, 3355, 424, 554, 644, 737],
        },
      ],
    }

  const talent = [
    { id: 0, value: "ดนตรี" },
    { id: 1, value: "กีฬา" },
    { id: 2, value: "การสื่อสาร" },
    { id: 3, value: "ศิลปะ" },
    { id: 4, value: "อื่นๆ" },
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
            รายงานข้อมูลนักเรียนความสามารถพิเศษ
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลนักเรียนความสามารถพิเศษ" className={"mt-1"}>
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
                  onClick={() => this.exportExcel(this.state.groupCheckSchool.map((item) => item.student_uuids))}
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
                    value={this.state.talen_select}
                    onChange={(e) =>
                      this.setState({ talen_select: e.target.value })
                    }
                    options={talent}
                    optionLabel="value"
                    optionValue="id"
                    placeholder="ความสามารถพิเศษ"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  /> */}
                     <div style={{ display: "flex", justifyContent: "center" }}>
                    <Button
                      type=""
                      severity="info"
                      className="m-1"
                      label="ค้นหา"
                    />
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
