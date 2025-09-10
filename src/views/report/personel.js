import React, { useRef } from "react";
import { Link, withRouter } from "react-router-dom";
// Inside your component function
import styled from "styled-components";
import { Card, Chart, Dropdown, Button, MultiSelect, Dialog } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Enum, Loading } from "../../component/customComponent";
import { Col, FormGroup, Row } from "reactstrap";
import XLSX from "xlsx";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import abg from "../../assets/image/abg.png";
import "../../assets/fonts/THSarabun-normal";
import {
  StudentModel,
  StaffModel,
  SchoolModel,
  EducationModel,
  SubjectModel,
  PositionModel,
  SchoolGroupModel,
  ParcelModel,
  ReportPersonelModel,
  LearningSubGroupModel,
} from "../../models";
const studenet_model = new StudentModel();
const staff_model = new StaffModel();
const school_model = new SchoolModel();
const education_model = new EducationModel();
const subject_model = new SubjectModel();
const position_model = new PositionModel();
const schoolGroup_model = new SchoolGroupModel();
const parcel_model = new ParcelModel();
const report_personel_model = new ReportPersonelModel();
const learningSubGroup_model = new LearningSubGroupModel();
const check_year_term = localStorage.getItem("check_year_term");
const check_year =
  check_year_term != "" && check_year_term != null && check_year_term != undefined && check_year_term != "undefined"
    ? check_year_term.substring(0, 4)
    : "";
const check_term =
  check_year_term != "" && check_year_term != null && check_year_term != undefined && check_year_term != "undefined"
    ? check_year_term.substring(5, check_year_term.length)
    : "";

class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.chartRef = React.createRef();
    this.state = {
      student: [],
      loading: true,
      selectedCategories: [{ name: "Marketing", key: "M" }],
      school: [],
      school_select: "",
      education: [],
      learning_sub_group: [],
      education_select: "",
      subject: [],
      subject_select: "",
      position: [],
      position_select: "",
      schoolGroup: [],
      schoolGroup_select: "",
      graph: "bar",
      groupCheckSchool: [],
      staff: [],
      itemYaerContract: [],
      uuids: [],
      schoolGroup_select_name: "",
      school_select_name: "",
      nationality_select_name: "",
      major_name_selected: "",
      education_select_name: "",
      position_select_name: "",
      employment_type_select_name: "",
      learning_group_select_name: "",
      retire_select_name: "",
      amount_personel: [],
      amount_retire: [],
      amount_move: [],
      amount_group_subject: [],
      chartDataSubjectGroup: [],
      chartOptionsSubjectGroup: [],
      chartOptionsPosition: [],
      chartDataPosition: [],
      amount_position: [],
      FilterData: false,
    };
  }

  onCategoryChange = (e) => {
    const { selectedCategories } = this.state;
    let updatedSelectedCategories = [...selectedCategories];

    if (e.checked) updatedSelectedCategories.push(e.value);
    else updatedSelectedCategories = updatedSelectedCategories.filter((category) => category.key !== e.value.key);

    this.setState({ selectedCategories: updatedSelectedCategories });
  };

  async componentDidMount() {
    this._fetchData();
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      const year = check_year != "" && check_year != null ? check_year : new Date().getFullYear() + 543;
      let student = await studenet_model.getStudentBy();
      let school = await school_model.getSchoolBy();
      let education = await education_model.getEducationBy();
      let subject = await subject_model.getSubjectBy();
      let position = await position_model.getPositionBy();
      let schoolGroup = await schoolGroup_model.getSchoolGroupBySchool();
      let groupCheckSchool = await report_personel_model.getReportPersonelBy();
      let amount_personel = await report_personel_model.getReportPersonelAmountPersonelBy();
      let amount_retire = await report_personel_model.getReportPersonelAmountRetireBy({ retire: year });
      let amount_move = await report_personel_model.getReportPersonelAmountMoveBy();
      let amount_group_subject = await report_personel_model.getReportPersonelAmountGroupSubjectBy();
      let amount_position = await report_personel_model.getReportPersonelAmountPositionBy();
      let learningSubGroup = await learningSubGroup_model.getLearningSubGroupBy();
      let staff = await staff_model.getStaffBy();
      const currentYear = new Date().getFullYear();
      let i = currentYear;
      for (i; i <= currentYear + 4; i++) {
        this.state.itemYaerContract.push({
          id: i + 543,
          name: "ปี " + (i + 543),
        });
      }
      const uniqueStaff = [...new Set(staff.data.map((option) => option.major))];
      const staffOptions = uniqueStaff.map((major) => ({
        label: major,
        value: major,
      }));
      const filteredStaff = staffOptions.filter((option) => option.label !== null && option.value !== null);

      this.setState({
        year:year,
        learning_sub_group: learningSubGroup.data,
        enumNationality: Enum.enum_nationality,
        enumPersonnelType: Enum.enum_personnel_type,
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
        learningSubGroup: learningSubGroup.data,
        staff: filteredStaff,
        // uuids: groupCheckSchool.data[0].uuids,
        loading: false,
        amount_personel: amount_personel.data[0],
        amount_retire: amount_retire.data[0],
        amount_move: amount_move.data[0],
        amount_group_subject: amount_group_subject.data,
        amount_position: amount_position.data,
      });
    });

  handleChange = (e) => {
    this.setState({
      checked: e.target.value,
    });
  };
  handleChange1 = (e) => {
    this.setState({
      checked1: e.target.value,
    });
  };
  handleChange2 = (e) => {
    this.setState({
      checked2: e.target.value,
    });
  };
  checkStaffContract = async (e) => {
    let staffContractData = await staff_model.getStaffBy({
      staff_contract: e,
    });
    this.setState({ count: staffContractData.data.length });
  };

  checkSchoolGroup = async (e) => {
    try {
      let groupCheckSchool = await parcel_model.getAmountAssetBy({
        data: e,
      });
      this.setState({
        // groupCheckSchool: groupCheckSchool.data,
        selectSchool: groupCheckSchool.data,
      });
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  checkAssetSchool = async (e) => {
    try {
      let selectYear = await parcel_model.getAssetSchoolYear({
        data: e,
      });
      this.setState({
        // groupCheckSchool: groupCheckSchool.data,
        selectYear: selectYear.data,
      });
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  _onSubmit = async (e) => {
    e.preventDefault();
    const parcelObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
      nationality: this.state.nationality_select,
      education: this.state.education_select,
      position: this.state.position_select,
      employmentType: this.state.employment_type_select,
      learningGroup: this.state.learning_group_select,
      family: this.state.family,
      major: this.state.major,
      retire: this.state.retire_select,
    };
    try {
      let groupCheckSchool = await report_personel_model.getReportPersonelBy({
        parcelObject,
      });
      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
        },
        () => {
          this.updateChartData();
        }
      );
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  chartSubjectGroup = () => {
    const { chartDataSubjectGroup, chartOptionsSubjectGroup, amount_group_subject } = this.state;

    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue("--text-color");
    const textColorSecondary = documentStyle.getPropertyValue("--text-color-secondary");
    const surfaceBorder = documentStyle.getPropertyValue("--surface-border");
    const labels = amount_group_subject.map((item) => {
      let modifiedLabel = item.learning_sub_group_name;
      if (modifiedLabel.includes("กลุ่มสาระการเรียนรู้วิชา")) {
        modifiedLabel = modifiedLabel.replace("กลุ่มสาระการเรียนรู้วิชา", "").trim();
      }
      return modifiedLabel;
    });
    const dataValues = amount_group_subject.map((item) => item.count_learning_sub_group);
    const data = {
      labels: labels,
      datasets: [
        {
          type: "bar",
          label: "จำนวน",
          backgroundColor: documentStyle.getPropertyValue("#28b4ac"),
          data: dataValues,
        },
      ],
    };
    if (dataValues.length === 1) {
      data.datasets[0].barThickness = 50;
    }

    const options = {
      onClick: (evt, elements) => {
        if (elements.length > 0) {
          const dataIndex = elements[0].index;
          const clickedUuids = amount_group_subject[dataIndex].uuids;
          this.props.history.push("/report/views-report/personel", {
            uuids: clickedUuids,
          });
        }
      },
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      plugins: {
        tooltips: {
          mode: "index",
          intersect: false,
        },
        legend: {
          labels: {
            color: textColor,
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
          },
        },
        y: {
          stacked: true,
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
          },
        },
      },
    };

    return <Chart type={this.state.graph} data={data} options={options} />;
  };

  chartPosition = () => {
    const { chartDataPosition, chartOptionsPosition, amount_position } = this.state;

    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue("--text-color");
    const textColorSecondary = documentStyle.getPropertyValue("--text-color-secondary");
    const surfaceBorder = documentStyle.getPropertyValue("--surface-border");
    const labelsPosition = amount_position.map((item) => item.position_name);
    const dataPositionValues = amount_position.map((item) => item.count_position);
    const dataPosition = {
      labels: labelsPosition,
      datasets: [
        {
          type: "bar",
          label: "จำนวน",
          backgroundColor: documentStyle.getPropertyValue("#28b4ac"),
          data: dataPositionValues,
        },
      ],
    };
    if (dataPositionValues.length === 1) {
      dataPosition.datasets[0].barThickness = 50;
    }

    const options = {
      onClick: (evt, elements) => {
        if (elements.length > 0) {
          const dataIndex = elements[0].index;
          const clickedUuids = amount_position[dataIndex].uuids;
          this.props.history.push("/report/views-report/personel", {
            uuids: clickedUuids,
          });
        }
      },
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      plugins: {
        tooltips: {
          mode: "index",
          intersect: false,
        },
        legend: {
          labels: {
            color: textColor,
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
          },
        },
        y: {
          stacked: true,
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
          },
        },
      },
    };

    return <Chart type={this.state.graph} data={dataPosition} options={options} />;
  };

  generatePDF = () => {
    const chartContainer = document.getElementById("chart-container");
    let {
      schoolGroup_select_name,
      school_select_name,
      nationality_select_name,
      education_select_name,
      major_name_selected,
      position_select_name,
      employment_type_select_name,
      learning_group_select_name,
      retire_select_name,
    } = this.state;
    const schoolGroup = schoolGroup_select_name || "";
    const school = school_select_name || "";
    const nationality = nationality_select_name ? `สัญชาติ ${nationality_select_name}` : "";
    const education = education_select_name || "";
    const major = major_name_selected || "";
    const position = position_select_name ? `ตำแหน่ง ${position_select_name}` : "";
    const employee_type = employment_type_select_name ? `ประเภท ${employment_type_select_name}` : "";
    const learning_group = learning_group_select_name || "";
    const retire = retire_select_name ? `ปีที่เกษียนตามอายุราชกาล ${retire_select_name}` : "";
    const value_to_display = `${schoolGroup}${school}${nationality}${education}${major}${position}${employee_type}${learning_group}${learning_group}${retire}`;
    html2canvas(chartContainer).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF();
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;
      const marginX = 20;
      const marginY = 20;

      const totalPages = Math.ceil(height / (pdf.internal.pageSize.getHeight() - 2 * marginY));

      let startY = marginY;
      let remainingHeight = height;

      const pageHeight = Math.min(remainingHeight, pdf.internal.pageSize.getHeight() - 2 * marginY);
      pdf.setFont("THSarabun", "normal");
      pdf.setFontSize(18);

      pdf.addImage(abg, "PNG", 90, 10, 30, 30);

      // Position the text below the image
      const textY = startY + 25; // Adjust this value to position the text as desired
      pdf.text("ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วน", 25, textY);
      pdf.text("จังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์", 65, textY + 10);
      pdf.text(`ข้อมูลสถิติรายงานหลักสูตรสถานศึกษา ${value_to_display}`, 25, textY + 20);

      pdf.addImage(imgData, "PNG", marginX, textY + 25, width - 2 * marginX, pageHeight - 30);

      startY += pageHeight + 2 * marginY;
      remainingHeight -= pageHeight;
      pdf.save("report.pdf");
    });
  };

  exportExcel = async (new_school_data) => {
    this.setState({ loading: true }, async () => {
      const staff_uuid = new_school_data.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), []);

      let staff_export = await staff_model.getStaffBy({
        school_in: staff_uuid,
      });
      let { education, learning_sub_group, position } = this.state;
      const base64Img = btoa(new Uint8Array(abg).reduce((data, byte) => data + String.fromCharCode(byte), ""));
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"],
        ["รายงานบุคลากร "],
        [
          "ลำดับที่",
          "คำนำหน้า",
          "ชื่อ",
          "นามสกุล",
          "โรงเรียน",
          "สัญชาติ",
          "วิชาเอก",
          "วุฒิ",
          "ตำแหน่ง",
          "ประเภทบุคลากร",
          "กลุ่มสาระ",
          "ปีที่เกษียนตามอายุราชการ",
        ],
      ];
      staff_export.data?.forEach((item, idx) => {
        // let education_find = education.find((val) => item.education_table_uuid == val.education_table_uuid)
        // let education_name =
        //   education_find?.educational_qualification !== undefined && education_find?.educational_qualification === ""
        //     ? education_find?.educational_qualification
        //     : ""
        let education_name = (education.find((val) => item.education_table_uuid == val.education_table_uuid) || {}).educational_qualification;
        // let position_name = (position.find((val) => item.education_table_uuid == val.education_table_uuid) || {}).educational_qualification
        let learning_sub_group_name = (
          learning_sub_group.find((val) => item.learning_sub_group_table_uuid == val.learning_sub_group_table_uuid) || {}
        ).learning_sub_group_name;
        // let nationality = (Enum.enum_nationality.find((val) => item.nationality === val.name) || {}).name !== undefined ?
        //     (Enum.enum_nationality.find((val) => item.nationality === val.name) || {}).name :'ไทย'
        const row = [
          idx + 1, // Replace with the actual property name for "ลำดับที่"
          item.title_name, // Replace with the actual property name for "คำนำหน้า"
          item.first_name, // Replace with the actual property name for "ชื่อ"
          item.last_name, // Replace with the actual property name for "นามสกุล"
          item.school_name, // Replace with the actual property name for "โรงเรียน"
          item.nationality == "1" ? "ไทย" : item.nationality, // Replace with the actual property name for "สัญชาติ"
          item.major, // Replace with the actual property name for "วิชาเอก"
          education_name, // Replace with the actual property name for "วุฒิ"
          item.position_name, // Replace with the actual property name for "ตำแหน่ง"
          item.ingredient === "personel" ? "ข้าราชการ" : "บุคลากรทางการ", // Replace with the actual property name for "ประเภทบุคลากร"
          learning_sub_group_name, // Replace with the actual property name for "กลุ่มสาระ"
          this.calculate60thBirthday(item.birthday), // Replace with the actual property name for "วันที่กระเกษียนตามอายุราชกาล"
        ];
        data.push(row);
      });
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "exported-data.xlsx");
      this.setState({ loading: false });
    });
  };
  calculate60thBirthday = (inputDate) => {
    // Parse the input date in yyyy--mm--dd format
    const inputDateParts = inputDate.split("-");
    if (inputDateParts.length !== 3) {
      return "";
    }

    const year = parseInt(inputDateParts[0], 10);
    const month = parseInt(inputDateParts[1], 10) - 1; // Month is zero-based
    const day = parseInt(inputDateParts[2], 10);

    // Create a Date object for the input date
    const inputDateObj = new Date(year, month, day);

    // Calculate the 60th birthday date by adding 60 years to the input date
    inputDateObj.setFullYear(year + 60);
    // const thaiMonths = [
    //   "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    //   "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
    // ];

    const thaiYear = inputDateObj.getFullYear();
    // const thaiMonth = thaiMonths[inputDateObj.getMonth()];
    // const thaiDay = inputDateObj.getDate();
    // Format the result in yyyy--mm--dd format

    return thaiYear;
  };

  handleChartClick = (event) => {
    const chartRef = this.chartRef.current;

    if (chartRef) {
      const chartInstance = chartRef.getChart();
      if (chartInstance) {
        const activePoints = chartInstance.getElementsAtEventForMode(event, "nearest", { intersect: true }, false, (elements) => elements);

        if (activePoints.length > 0) {
          const datasetIndex = activePoints[0]._datasetIndex;
          const dataIndex = activePoints[0]._index;

          const dataset = chartInstance.data.datasets[datasetIndex];
          if (dataset) {
            const selectedData = dataset.data[dataIndex];
          }
        }
      }
    }
  };

  ftschoolgroup = (item) => {
    this.setState({}, async () => {
      let school = await school_model.getSchoolBy({
        school_group_table_uuid_all: item,
      });
      this.setState({
        school_group_table_uuid_all: item,
        school: school.data,
      });
    });
  };

  fetchStudentData = () => {
    this.setState({ loading: true }, async () => {
      const { school_group_table_uuid_all, school_table_uuid_all, year, } = this.state;
      let dataToPass = {};
      
      if (school_group_table_uuid_all != "" && school_group_table_uuid_all != null) {
        dataToPass.school_group_table_uuid_all = school_group_table_uuid_all;
      }
      if (school_table_uuid_all != "" && school_table_uuid_all != null) {
        dataToPass.school_table_uuid_all = school_table_uuid_all;
      }
      if (year != "" && year != null) {
        dataToPass.retire = year;
      }

      let amount_personel = await report_personel_model.getReportPersonelAmountPersonelBy(dataToPass);
      let amount_retire = await report_personel_model.getReportPersonelAmountRetireBy(dataToPass);
      let amount_move = await report_personel_model.getReportPersonelAmountMoveBy(dataToPass);
      let amount_group_subject = await report_personel_model.getReportPersonelAmountGroupSubjectBy(dataToPass);
      let amount_position = await report_personel_model.getReportPersonelAmountPositionBy(dataToPass);
      this.setState({
        amount_personel: amount_personel.data[0],
        amount_retire: amount_retire.data[0],
        amount_move: amount_move.data[0],
        amount_group_subject: amount_group_subject.data,
        amount_position: amount_position.data,
        loading: false,
      });
    });
  };

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายงานข้อมูลบุคลากร
          </Typography>
        </Breadcrumbs>

        {/* <Card title="รายงานข้อมูลบุคลากร" className={"mt-1"}> */}
        <Row style={{ marginTop: "20px" }}>
          <Col md={6}>
            <Button
              label="กรองข้อมูล"
              style={{ height: "2.5rem" }}
              className={" p-inputtext-sm ml-2"}
              icon="pi pi-search"
              severity="warning"
              onClick={(e) => this.setState({ FilterData: true })}
            />
            <Dialog
              header="กรองข้อมูลบุคลากร"
              visible={this.state.FilterData}
              style={{ width: "50%" }}
              onHide={() =>
                this.setState({
                  FilterData: false,
                })
              }
            >
              <Row>
                <Col md={12}>
                  <Row>
                    <Col md={6}>
                      <label className="font-bold block mb-2">กลุ่มโรงเรียน</label>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <MultiSelect
                          style={{ height: "2.5rem" }}
                          className={"p-0 p-inputtext-sm  mr-2 col-12"}
                          value={this.state.school_group_table_uuid_all || ""}
                          onChange={(e) => {
                            this.setState({
                              school_group_table_uuid_all: e.value,
                            });

                            this.ftschoolgroup(e.value);
                          }}
                          options={this.state.schoolGroup}
                          optionLabel="school_group_name"
                          // optionLabel={(option) => {option.year_class_name}}
                          optionValue="school_group_table_uuid"
                          placeholder="กลุ่มโรงเรียน"
                          showClear
                          filter
                        />
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <label className="font-bold block mb-2">โรงเรียน</label>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <MultiSelect
                          style={{ height: "2.5rem" }}
                          className={"p-0 p-inputtext-sm  mr-2 col-12"}
                          value={this.state.school_table_uuid_all || ""}
                          onChange={(e) => {
                            this.setState({
                              school_table_uuid_all: e.value,
                            });
                          }}
                          options={this.state.school}
                          optionLabel="school_name"
                          // optionLabel={(option) => {option.year_class_name}}
                          optionValue="school_table_uuid"
                          placeholder="โรงเรียน"
                          showClear
                          filter
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <div
                style={{
                  display: "flex",
                  marginTop: "2rem",
                  justifyContent: "end",
                }}
              >
                <Button
                  type="submit"
                  severity="success"
                  className={"m-1"}
                  label="บันทึก"
                  onClick={(e) => {
                    this.setState({
                      FilterData: false,
                    });
                    this.fetchStudentData();
                    // this.fetchStudentDataByGroup();
                  }}
                />
                <Button
                  type=""
                  severity="danger"
                  className={"m-1"}
                  label="ยกเลิก"
                  onClick={(e) => {
                    this.setState({
                      FilterData: false,
                    });
                  }}
                />
              </div>
            </Dialog>
          </Col>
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
              {/* <Button
                  type="button"
                  icon="pi pi-file-pdf"
                  className="p-button-link"
                  label="PDFdownload"
                  variant="outlined"
                  onClick={() => this.generatePDF()}
                /> */}
            </span>
          </Col>
          <Col md={2}>
            {/* <CustomDropdown
                  value={this.state.retire_select}
                  onChange={(e) => {
                    this.setState({
                      retire_select: e.target.value,
                      retire_select_name: e.target.value,
                    })
                  }}
                  options={this.state.itemYaerContract}
                  optionLabel="name"
                  optionValue="id"
                  placeholder="ปี"
                  className="p-inputtext-sm col-12 p-0 my-1"
                  style={{ height: "2.5rem" }}
                  filter
                /> */}
          </Col>
          <Col md={4}>
            <Card
              title="ครู/บุคลากร"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
              }}
              subTitle={`${this.state.amount_personel.total_staff ? this.state.amount_personel.total_staff : 0}`}
              onClick={(event) => this.props.history.push("/report/views-report/personel", { uuids: this.state.amount_personel.uuids })}
            ></Card>
          </Col>
          <Col md={4}>
            <Card
              title="เกษียณอายุราชการ"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
              }}
              subTitle={`${this.state.amount_retire.total_staff ? this.state.amount_retire.total_staff : 0}`}
              onClick={(event) => this.props.history.push("/report/views-report/personel", { uuids: this.state.amount_retire.uuids })}
            ></Card>
          </Col>
          <Col md={4}>
            <Card
              title="การย้าย"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
              }}
              subTitle={`${this.state.amount_move.total_staff ? this.state.amount_move.total_staff : 0}`}
              onClick={(event) => this.props.history.push("/report/views-report/personel", { uuids: this.state.amount_move.uuids })}
            ></Card>
          </Col>
        </Row>

        <Row style={{ marginTop: "20px" }}>
          <Col md={6}>
            <Card title="กลุ่มสาระ">
              <div id="chart-container">{this.chartSubjectGroup()}</div>
            </Card>
          </Col>
          <Col md={6}>
            <Card title="ตำแหน่ง">
              <div id="chart-container">{this.chartPosition()}</div>
            </Card>
          </Col>
        </Row>
        {/* </Card> */}
      </>
    );
  }
}

export default withRouter(ViewComponent);
const CustomDropdown = styled(Dropdown)`
  .p-dropdown-label.p-inputtext.p-placeholder {
    font-size: 16px !important;
  }
`;
