import React from "react";
import { Link, withRouter } from "react-router-dom";
import styled from "styled-components";
import { Card, Chart, Dropdown, Button, MultiSelect, Dialog } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Col, FormGroup, Row } from "reactstrap";

import {
  StudentModel,
  StaffModel,
  SchoolModel,
  EducationModel,
  SubjectModel,
  PositionModel,
  SchoolGroupModel,
  ReportStudentlModel,
  ReportOnetModel,
  ReportGpaModel,
  YearClassModel,
  ClassroomModel,
} from "../../models";
import XLSX from "xlsx";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Enum, Loading } from "../../component/customComponent";
import abg from "../../assets/image/abg.png";
import "../../assets/fonts/THSarabun-normal";
import ReactApexChart from "react-apexcharts";
const check_school_table_uuid = localStorage.getItem("check_school_table_uuid");
const year_class_model = new YearClassModel();
const classroom_model = new ClassroomModel();
const student_model = new StudentModel();
const staff_model = new StaffModel();
const school_model = new SchoolModel();
const education_model = new EducationModel();
const subject_model = new SubjectModel();
const position_model = new PositionModel();
const schoolGroup_model = new SchoolGroupModel();
const report_studentl_model = new ReportStudentlModel();
const report_onet_model = new ReportOnetModel();
const report_gpa_model = new ReportGpaModel();
class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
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
      uuids: [],
      education_select_name: "",
      subject_select_name: "",
      position_select_name: "",
      schoolGroup_select_name: "",
      school_select_name: "",
      scholarship_select_name: "",
      nationality_select_name: "",
      disability_select_name: "",
      scholarship_select_name: "",
      studentLeaving_select_name: "",
      budget_select_name: "",
      student_amount: [],
      student_talen: [],
      student_award: [],
      seriesOnetM3: [],
      seriesGPA: [],
      seriesOnetM6: [],
      CheckStudent: false,
      optionsOnetM3: {
        chart: {
          height: 350,
          type: "radialBar",
          events: {
            click: (chart, w, e) => {
              this.props.history.push("/report/views-report/onet", { type: 3 });
            },
          },
        },
        plotOptions: {
          radialBar: {
            dataLabels: {
              name: {
                fontSize: "22px",
              },
              value: {
                fontSize: "16px",
              },
              total: {
                show: true,
                label: "ม.3",
              },
            },
          },
        },
        labels: ["ภาษาไทย", "คณิตศาสตร์", "วิทยาศาสตร์", "ภาษาอังกฤษ"],
      },

      optionsOnetM6: {
        chart: {
          height: 350,
          type: "radialBar",
          events: {
            click: (chart, w, e) => {
              this.props.history.push("/report/views-report/onet", { type: 6 });
            },
          },
        },
        plotOptions: {
          radialBar: {
            dataLabels: {
              name: {
                fontSize: "22px",
              },
              value: {
                fontSize: "16px",
              },
              total: {
                show: true,
                label: "ม.6",
              },
            },
          },
        },
        labels: ["ภาษาไทย", "คณิตศาสตร์", "วิทยาศาสตร์", "ภาษาอังกฤษ", "สังคม"],
      },

      series_line: [{ name: "จำนวน", data: [] }],
      // line_id: [student_amount.uuids_student_new],

      options_line: {},

      series_defectiveness: [{ name: "จำนวน", data: [] }],
      options_defectiveness: {},

      series_scholarship: [{ name: "จำนวน", data: [] }],
      options_scholarship: {},

      options_gpa: {
        chart: {
          height: 350,
          type: "radialBar",
          events: {
            click: (chart, w, e) => {
              this.props.history.push("/report/views-report/gpa");
            },
          },
        },
        plotOptions: {
          radialBar: {
            startAngle: -135,
            endAngle: 225,
            hollow: {
              margin: 0,
              size: "70%",
              background: "#fff",
              image: undefined,
              imageOffsetX: 0,
              imageOffsetY: 0,
              position: "front",
              dropShadow: {
                enabled: true,
                top: 3,
                left: 0,
                blur: 4,
                opacity: 0.24,
              },
            },
            track: {
              background: "#fff",
              strokeWidth: "67%",
              margin: 0,
              dropShadow: {
                enabled: true,
                top: -3,
                left: 0,
                blur: 4,
                opacity: 0.35,
              },
            },

            dataLabels: {
              show: true,
              name: {
                offsetY: -10,
                show: true,
                color: "#888",
                fontSize: "17px",
              },
              value: {
                formatter: function (val) {
                  return parseFloat(val).toFixed(2);
                },
                color: "#111",
                fontSize: "36px",
                show: true,
              },
            },
          },
        },
        fill: {
          type: "gradient",
          gradient: {
            shade: "dark",
            type: "horizontal",
            shadeIntensity: 0.5,
            gradientToColors: ["#ff87d5"],
            inverseColors: true,
            opacityFrom: 1,
            opacityTo: 1,
            stops: [0, 100],
          },
        },
        stroke: {
          lineCap: "round",
        },
        labels: ["GPA"],
      },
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
      let student = await student_model.getStudentBy();
      let school = await school_model.getSchoolBy();
      let education = await education_model.getEducationBy();
      let subject = await subject_model.getSubjectBy();
      let position = await position_model.getPositionBy();
      let schoolGroup = await schoolGroup_model.getSchoolGroupBySchool();
      let groupCheckSchool = await report_studentl_model.getReportStudentlBy();
      let student_amount = await report_studentl_model.getReportStudentAmountBy();
      let student_talen = await report_studentl_model.getReportStudentTalenBy();
      let student_defectiveness = await report_studentl_model.getReportStudentDefectivenessBy();

      let student_scholarship = await report_studentl_model.getReportStudentScholarshipBy();
      let student_award = await report_studentl_model.getReportStudentAwardBy();
      let onet = await report_onet_model.getReportOnetAVGBy();
      let gpa = await report_gpa_model.getReportGpaChartBy();
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: school.school_table_uuid,
      });
      if (school.data != "" && school.data != null && school.data.length == 1) {
        this.ftschool(school.data[0].school_table_uuid);
      }
      this.setState({
        yearClassData: yearClassData.data,
        enumNationality: Enum.enum_nationality,
        enumScholarship: Enum.enum_scholarship,
        enumStudentLeaving: Enum.enum_student_leaving,
        enumDisability: Enum.enum_disability,
        studentStatus: Enum.enum_student_status,
        student: student.data,
        checked: this.state.checked,
        checked1: this.state.checked1,
        checked2: this.state.checked2,
        school: school.data,
        education: education.data,
        subject: subject.data,
        position: position.data,
        schoolGroup: schoolGroup.data,
        school_group_table_uuid:
          schoolGroup.data != "" && schoolGroup.data != null && schoolGroup.data.length == 1 ? schoolGroup.data[0].school_group_table_uuid : "",
        school_table_uuid: school.data != "" && school.data != null && school.data.length == 1 ? school.data[0].school_table_uuid : "",
        groupCheckSchool: groupCheckSchool.data,
        uuids: groupCheckSchool.data[0].uuids,
        loading: false,
        student_amount: student_amount.data[0],
        student_talen: student_talen.data[0],

        series_line: [
          {
            data: [
              student_talen.data[0].total_music,
              student_talen.data[0].total_sport,
              student_talen.data[0].total_communicate,
              student_talen.data[0].total_art,
              student_talen.data[0].total_etc,
            ],
          },
        ],
        student_defectiveness: student_defectiveness.data[0],
        series_defectiveness: [
          {
            data: [
              student_defectiveness.data[0].vision_total,
              student_defectiveness.data[0].heard_total,
              student_defectiveness.data[0].intelligence_total,
              student_defectiveness.data[0].physical_total,
              student_defectiveness.data[0].learn_total,
              student_defectiveness.data[0].behavior_total,
              student_defectiveness.data[0].communicate_total,
              student_defectiveness.data[0].autism_total,
              student_defectiveness.data[0].duplicate_total,
            ],
          },
        ],
        student_scholarship: student_scholarship.data[0],
        series_scholarship: [
          {
            data: [
              student_scholarship.data[0].total_scholarship_1,
              student_scholarship.data[0].total_scholarship_2,
              student_scholarship.data[0].total_scholarship_3,
              student_scholarship.data[0].total_scholarship_4,
            ],
          },
        ],
        onet: onet.data[0],
        seriesOnetM3: [
          onet.data[0].avg_onet_thai_m3 != "" && onet.data[0].avg_onet_thai_m3 != null ? onet.data[0].avg_onet_thai_m3 : 0,
          onet.data[0].avg_onet_math_m3 != "" && onet.data[0].avg_onet_math_m3 != null ? onet.data[0].avg_onet_math_m3 : 0,
          onet.data[0].avg_onet_science_m3 != "" && onet.data[0].avg_onet_science_m3 != null ? onet.data[0].avg_onet_science_m3 : 0,
          onet.data[0].avg_onet_english_m3 != "" && onet.data[0].avg_onet_english_m3 != null ? onet.data[0].avg_onet_english_m3 : 0,
        ],
        seriesOnetM6: [
          onet.data[0].avg_thai_m6 != "" && onet.data[0].avg_thai_m6 != null ? onet.data[0].avg_thai_m6 : 0,
          onet.data[0].avg_math_m6 != "" && onet.data[0].avg_math_m6 != null ? onet.data[0].avg_math_m6 : 0,
          onet.data[0].avg_science_m6 != "" && onet.data[0].avg_science_m6 != null ? onet.data[0].avg_science_m6 : 0,
          onet.data[0].avg_english_m6 != "" && onet.data[0].avg_english_m6 != null ? onet.data[0].avg_english_m6 : 0,
          onet.data[0].avg_social_m6 != "" && onet.data[0].avg_social_m6 != null ? onet.data[0].avg_social_m6 : 0,
        ],
        student_award: student_award.data[0],
        gpa: gpa.data[0],
        seriesGPA: [gpa.data[0].total_gpa],

        line_id: [
          student_talen.data[0].music_uuids,
          student_talen.data[0].sport_uuids,
          student_talen.data[0].communicate_uuids,
          student_talen.data[0].art_uuids,
          student_talen.data[0].etc_uuids,
        ],
        options_line: {
          chart: {
            type: "bar",
            height: 350,
            events: {
              click: (chart, w, e) => {
                if (e.dataPointIndex !== undefined) {
                  let data = this.state.line_id[e.dataPointIndex];
                  if (data != undefined) {
                    this.props.history.push("/report/views-report/student", {
                      receivedData: data,
                    });
                  }
                }
              },
            },
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              horizontal: true,
            },
          },
          dataLabels: {
            enabled: false,
          },
          xaxis: {
            categories: ["ดนตรี", "กีฬา", "สื่อสาร", "ศิลปะ", "อื่น ๆ"],
          },
        },
        defectiveness_id: [
          student_defectiveness.data[0].vision_uuids,
          student_defectiveness.data[0].heard_uuids,
          student_defectiveness.data[0].intelligence_uuids,
          student_defectiveness.data[0].physical_uuids,
          student_defectiveness.data[0].learn_uuids,
          student_defectiveness.data[0].behavior_uuids,
          student_defectiveness.data[0].communicate_uuids,
          student_defectiveness.data[0].autism_uuids,
          student_defectiveness.data[0].duplicate_uuids,
        ],
        options_defectiveness: {
          chart: {
            type: "bar",
            height: 350,
            events: {
              click: (chart, w, e) => {
                if (e.dataPointIndex !== undefined) {
                  let data = this.state.defectiveness_id[e.dataPointIndex];
                  if (data != undefined) {
                    this.props.history.push("/report/views-report/student", {
                      receivedData: data,
                    });
                  }
                }
              },
            },
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              horizontal: true,
            },
          },
          dataLabels: {
            enabled: false,
          },
          xaxis: {
            categories: [
              "ความพิการทางการมองเห็น",
              "ความพิการทางการได้ยิน",
              "ความพิการทางปัญญา",
              "ความพิการทางกายภาพ",
              "ความพิการทางการเรียนรู้",
              "ความพิการทางพฤติกรรม",
              "ความพิการทางการสื่อสาร",
              "ความพิการทางออทิสติก",
              "ความพิการซ้ำซ้อน",
            ],
          },
        },

        scholarship_id: [
          student_scholarship.data[0].scholarship_uuids_1,
          student_scholarship.data[0].scholarship_uuids_2,
          student_scholarship.data[0].scholarship_uuids_3,
          student_scholarship.data[0].scholarship_uuids_4,
        ],
        options_scholarship: {
          chart: {
            type: "bar",
            height: 350,
            events: {
              click: (chart, w, e) => {
                if (e.dataPointIndex !== undefined) {
                  let data = this.state.scholarship_id[e.dataPointIndex];
                  if (data != undefined) {
                    this.props.history.push("/report/views-report/student-scholarship", {
                      receivedData: data,
                    });
                  }
                }
              },
            },
          },
          plotOptions: {
            bar: {
              borderRadius: 4,
              horizontal: true,
            },
          },
          dataLabels: {
            enabled: false,
          },
          xaxis: {
            categories: ["ทุนพระราชทาน", "ทุนเสมอภาคทางการศึกษา (กสค.)", "กองทุนกู้ยืมเพื่อการศึกษา (กยศ.)", "อื่น ๆ"],
          },
        },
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
    let groupCheckSchool = await report_studentl_model.getReportStudentlBy({
      data: e,
    });

    this.setState({
      selectSchool: groupCheckSchool.data,
    });
  };
  _onSubmit = async (e) => {
    e.preventDefault();
    const school = this.state.school;
    const parcelObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
      purchase_year: this.state.year_select,
      nationality: this.state.nationality_select,
      disability: this.state.disability_select,
      scholarship: this.state.scholarship_select,
      studentLeaving: this.state.studentLeaving_select,
      budget: this.state.budget_select,
    };
    try {
      let groupCheckSchool = await report_studentl_model.getReportStudentlBy({
        parcelObject,
      });
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: school.school_table_uuid,
      });
      this.setState({
        groupCheckSchool: groupCheckSchool.data,
        yearClassData: yearClassData.data,
      });
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  generatePDF = () => {
    const chartContainer = document.getElementById("chart-container");
    const schoolGroup = this.state.schoolGroup_select_name || "";
    const nationality = this.state.nationality_select_name ? `สัญชาติ ${this.state.nationality_select_name}` : "";
    const school = this.state.school_select_name || "";
    const disability = this.state.disability_select_name || "";
    const scholarship = this.state.scholarship_select_name || "";
    const studentLeaving = this.state.studentLeaving_select_name ? `สถานะนักเรียน ${this.state.studentLeaving_select_name}` : "";
    const budget_select_name = this.state.budget_select_name ? `รายได้ครอบครัว ${this.state.budget_select_name}` : "";
    const value_to_display = `${schoolGroup}${nationality}${school}${disability}${scholarship}${studentLeaving}${budget_select_name}`;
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
    const student_data = new_school_data.filter((item) => item !== null).reduce((result, item) => result.concat(item.split(",")), []);
    this.setState({ loading: true }, async () => {
      let student_export = await student_model.getStudentBy({
        student_in: student_data,
      });
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"],
        ["รายงานสรุปผลข้อมูลนักเรียนที่ได้รับทุนการศึกษา อาทิเช่น ทุนพระราชทาน ทุนเสมอภาคทางการศึกษา กองทุนกู้ยืมเพื่อการศึกษา"],
        ["ลำดับที่", "คำนำหน้า", "ชื่อ", "นามสกุล", "โรงเรียน", "สัญชาติ", "ความต้องการพิเศษเรียนร่วม", "ความสามารถพิเศษ", "รายได้ครอบครัว", "ทุน"],
      ];
      student_export.data?.forEach((item, idx) => {
        let scholarship = (Enum.enum_scholarship.find((val) => item.scholarship == val.id) || {}).name;

        const row = [
          idx + 1,
          this.calculateAge(item.birthdate, item.gender),
          item.first_name,
          item.last_name,
          item.school_name,
          item.nationality == "1" ? "ไทย" : item.nationality,
          item.co_education,
          item.talent,
          item.student_parent_income,
          scholarship,
        ];
        data.push(row);
      });
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานสรุปผลข้อมูลนักเรียนที่ได้รับทุนการศึกษา.xlsx");
      this.setState({ loading: false });
    });
  };

  // fetchStudentData = async () => {
  //   let dataToPass = {};
  //   dataToPass.student_status = "1";
  //   if (year_class_table_uuid != "" && year_class_table_uuid != null) {
  //     dataToPass.year_class_table_uuid = year_class_table_uuid;
  //   }
  //   let student = await studenet_model.getStudentBy(dataToPass);
  //   this.setState({
  //     student: student.data,
  //   });
  // }
  calculateAge = (birthdate, gender) => {
    const birthDate = new Date(birthdate);
    const currentDate = new Date();
    const age = currentDate.getFullYear() - birthDate.getFullYear();
    // Check if the birthday for this year has occurred or not
    if (
      currentDate.getMonth() < birthDate.getMonth() ||
      (currentDate.getMonth() === birthDate.getMonth() && currentDate.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    let title = "";
    if (gender == "1") {
      age >= 15 ? (title = "นาย") : (title = "เด็กชาย");
    }
    if (gender == "2") {
      age >= 15 ? (title = "นางสาว") : (title = "เด็กหญิง");
    }

    return title;
  };

  handleChartClick = (chart, w, e) => {
    const dataIndex = e.dataPointIndex;
    const clickedId = chart.w.config.xaxis.categories[dataIndex].id;
  };

  getYearClass = async () => {
    const school = this.state.school;
    let yearClassData = await year_class_model.getYearClassBy({
      school_table_uuid: school.school_table_uuid,
    });
    this.setState({ yearClassData: yearClassData.data });
  };

  ftschoolgroup = (item) => {
    this.setState({}, async () => {
      let school = await school_model.getSchoolBy({
        school_group_table_uuid: item,
      });
      this.setState({
        school_group_table_uuid: item,
        school: school.data,
        school_table_uuid: "",
        year_class_table_uuid: "",
        classroom_table_uuid: "",
        group_year_class_select: "",
      });
    });
  };

  ftschool = (item) => {
    this.setState({}, async () => {
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: item,
      });
      this.setState({
        school_table_uuid: item,
        yearClassData: yearClassData.data,
        year_class_table_uuid: "",
        classroom_table_uuid: "",
        group_year_class_select: "",
      });
    });
  };

  ftclassroom = (item) => {
    this.setState({}, async () => {
      let classroomData = await classroom_model.getClassroomBy({
        year_class_table_uuid: item,
      });
      this.setState({
        year_class_table_uuid: item,
        classroomData: classroomData.data,
        classroom_table_uuid: "",
      });
    });
  };

  selectclassroomBygroup = (item) => {
    if (item) {
      let groupyearselect = [];
      item.map(async (item, rowIndex) => {
        let classroomData = await classroom_model.getClassroomBy({
          year_class_table_uuid: item,
        });
        groupyearselect.push(classroomData);
      });
      this.setState({
        year_class_table_uuid_all: item,
        groupyearclassselectData: groupyearselect,
      });
    }
  };

  fetchStudentData = () => {
    this.setState({ loading: true }, async () => {
      const { year_class_table_uuid, classroom_table_uuid, group_year_class_select, school_group_table_uuid, school_table_uuid } = this.state;
      let dataToPass = {};
      if (year_class_table_uuid != "" && year_class_table_uuid != null) {
        dataToPass.year_class_table_uuid = year_class_table_uuid;
      }
      if (classroom_table_uuid != "" && classroom_table_uuid != null) {
        dataToPass.classroom_table_uuid = classroom_table_uuid;
      }
      if (group_year_class_select != "" && group_year_class_select != null) {
        dataToPass.group_year_class_select = group_year_class_select;
      }
      if (school_group_table_uuid != "" && school_group_table_uuid != null) {
        dataToPass.school_group_table_uuid = school_group_table_uuid;
      }
      if (school_table_uuid != "" && school_table_uuid != null) {
        dataToPass.school_table_uuid = school_table_uuid;
      }

      let student_amount = await report_studentl_model.getReportStudentAmountBy(dataToPass);
      let gpa = await report_gpa_model.getReportGpaChartBy(dataToPass);
      let onet = await report_onet_model.getReportOnetAVGBy(dataToPass);
      let student_talen = await report_studentl_model.getReportStudentTalenBy(dataToPass);
      let student_defectiveness = await report_studentl_model.getReportStudentDefectivenessBy(dataToPass);
      let student_scholarship = await report_studentl_model.getReportStudentScholarshipBy(dataToPass);
      let student_award = await report_studentl_model.getReportStudentAwardBy(dataToPass);

      this.setState({
        student_amount: student_amount.data[0],
        gpa: gpa.data[0],
        seriesGPA: [gpa.data[0].total_gpa],
        onet: onet.data[0],
        seriesOnetM3: [
          onet.data[0].avg_onet_thai_m3 != "" && onet.data[0].avg_onet_thai_m3 != null ? onet.data[0].avg_onet_thai_m3 : 0,
          onet.data[0].avg_onet_math_m3 != "" && onet.data[0].avg_onet_math_m3 != null ? onet.data[0].avg_onet_math_m3 : 0,
          onet.data[0].avg_onet_science_m3 != "" && onet.data[0].avg_onet_science_m3 != null ? onet.data[0].avg_onet_science_m3 : 0,
          onet.data[0].avg_onet_english_m3 != "" && onet.data[0].avg_onet_english_m3 != null ? onet.data[0].avg_onet_english_m3 : 0,
        ],
        seriesOnetM6: [
          onet.data[0].avg_thai_m6 != "" && onet.data[0].avg_thai_m6 != null ? onet.data[0].avg_thai_m6 : 0,
          onet.data[0].avg_math_m6 != "" && onet.data[0].avg_math_m6 != null ? onet.data[0].avg_math_m6 : 0,
          onet.data[0].avg_science_m6 != "" && onet.data[0].avg_science_m6 != null ? onet.data[0].avg_science_m6 : 0,
          onet.data[0].avg_english_m6 != "" && onet.data[0].avg_english_m6 != null ? onet.data[0].avg_english_m6 : 0,
          onet.data[0].avg_social_m6 != "" && onet.data[0].avg_social_m6 != null ? onet.data[0].avg_social_m6 : 0,
        ],
        student_talen: student_talen.data[0],

        series_line: [
          {
            data: [
              student_talen.data[0].total_music,
              student_talen.data[0].total_sport,
              student_talen.data[0].total_communicate,
              student_talen.data[0].total_art,
              student_talen.data[0].total_etc,
            ],
          },
        ],
        line_id: [
          student_talen.data[0].music_uuids,
          student_talen.data[0].sport_uuids,
          student_talen.data[0].communicate_uuids,
          student_talen.data[0].art_uuids,
          student_talen.data[0].etc_uuids,
        ],
        student_defectiveness: student_defectiveness.data[0],
        series_defectiveness: [
          {
            data: [
              student_defectiveness.data[0].vision_total,
              student_defectiveness.data[0].heard_total,
              student_defectiveness.data[0].intelligence_total,
              student_defectiveness.data[0].physical_total,
              student_defectiveness.data[0].learn_total,
              student_defectiveness.data[0].behavior_total,
              student_defectiveness.data[0].communicate_total,
              student_defectiveness.data[0].autism_total,
              student_defectiveness.data[0].duplicate_total,
            ],
          },
        ],
        defectiveness_id: [
          student_defectiveness.data[0].vision_uuids,
          student_defectiveness.data[0].heard_uuids,
          student_defectiveness.data[0].intelligence_uuids,
          student_defectiveness.data[0].physical_uuids,
          student_defectiveness.data[0].learn_uuids,
          student_defectiveness.data[0].behavior_uuids,
          student_defectiveness.data[0].communicate_uuids,
          student_defectiveness.data[0].autism_uuids,
          student_defectiveness.data[0].duplicate_uuids,
        ],
        scholarship_id: [
          student_scholarship.data[0].scholarship_uuids_1,
          student_scholarship.data[0].scholarship_uuids_2,
          student_scholarship.data[0].scholarship_uuids_3,
          student_scholarship.data[0].scholarship_uuids_4,
        ],
        student_scholarship: student_scholarship.data[0],
        series_scholarship: [
          {
            data: [
              student_scholarship.data[0].total_scholarship_1,
              student_scholarship.data[0].total_scholarship_2,
              student_scholarship.data[0].total_scholarship_3,
              student_scholarship.data[0].total_scholarship_4,
            ],
          },
        ],
        student_award: student_award.data[0],
        loading: false,
      });
    });
  };

  render() {
    const currentYear = new Date().getFullYear();
    let i = currentYear - 10;
    let itemYaerContract = [];
    for (i; i <= currentYear + 10; i++) {
      itemYaerContract.push({
        id: i,
        name: "ปี " + i,
      });
    }
    let abc = this.state.student.reduce((accumulator, item, index) => {
      // ทำสิ่งที่ต้องการกับแต่ละ item เพื่อสร้างสตริงที่ต้องการให้ map
      let stringToAdd = item.student_table_uuid; // เพิ่มตัวแปรที่ต้องการแสดงในแต่ละรอบ

      if (index === 0) {
        return stringToAdd; // ถ้าเป็นรอบแรกให้คืนค่า stringToAdd เพื่อเป็นค่าเริ่มต้นของ accumulator
      } else {
        return accumulator + stringToAdd; // ถ้าไม่ใช่รอบแรกให้เพิ่ม stringToAdd ใน accumulator
      }
    }, ",");
    let result = this.state.student.map((item) => `''${item.student_table_uuid}''`).join(",");
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายงานข้อมูลนักเรียน
          </Typography>
        </Breadcrumbs>
        {/* <Card title="รายงานข้อมูลนักเรียน" className={"mt-1"}> */}
        <Row style={{ marginTop: "20px" }}>
          <Col md={6}>
            <Button
              label="กรองข้อมูล"
              style={{ height: "2.5rem" }}
              className={" p-inputtext-sm ml-2"}
              icon="pi pi-search"
              severity="warning"
              onClick={(e) => this.setState({ CheckStudent: true })}
              // disabled={check_school_table_uuid == "" || check_school_table_uuid == null || check_school_table_uuid == undefined || check_school_table_uuid == "undefined"}
            />
            <Dialog
              header="กรองข้อมูลนักเรียน"
              visible={this.state.CheckStudent}
              style={{ width: "50%" }}
              onHide={() =>
                this.setState({
                  CheckStudent: false,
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
                        <Dropdown
                          style={{ height: "2.5rem" }}
                          className={"p-0 p-inputtext-sm  mr-2 col-12"}
                          value={this.state.school_group_table_uuid || ""}
                          onChange={(e) => {
                            this.setState({
                              school_group_table_uuid: e.target.value,
                            });

                            this.ftschoolgroup(e.target.value);
                          }}
                          options={this.state.schoolGroup}
                          optionLabel="school_group_name"
                          // optionLabel={(option) => {option.year_class_name}}
                          optionValue="school_group_table_uuid"
                          placeholder="กลุ่มโรงเรียน"
                          showClear
                          filter
                          disabled={check_school_table_uuid == "" || check_school_table_uuid == null}
                        />
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <label className="font-bold block mb-2">โรงเรียน</label>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <Dropdown
                          style={{ height: "2.5rem" }}
                          className={"p-0 p-inputtext-sm  mr-2 col-12"}
                          value={this.state.school_table_uuid || ""}
                          onChange={(e) => {
                            this.setState({
                              school_table_uuid: e.target.value,
                            });

                            this.ftschool(e.target.value);
                          }}
                          options={this.state.school}
                          optionLabel="school_name"
                          // optionLabel={(option) => {option.year_class_name}}
                          optionValue="school_table_uuid"
                          placeholder="โรงเรียน"
                          showClear
                          filter
                          // disabled={this.state.group_year_class_select != "" && this.state.group_year_class_select != null}
                        />
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <label className="font-bold block mb-2">ระดับชั้น</label>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <Dropdown
                          style={{ height: "2.5rem" }}
                          className={"p-0 p-inputtext-sm  mr-2 col-12"}
                          value={this.state.year_class_table_uuid || ""}
                          onChange={(e) => {
                            this.setState({
                              year_class_table_uuid: e.target.value,
                              classroom_table_uuid: e.target.value,
                            });
                            if (e.target.value === "" || e.target.value === null || e.target.value === undefined || e.target.value === "undefined") {
                              this.setState({ classroom_table_uuid: null });
                            }
                            this.ftclassroom(e.target.value);
                          }}
                          options={this.state.yearClassData}
                          optionLabel="year_class_name"
                          // optionLabel={(option) => {option.year_class_name}}
                          optionValue="year_class_table_uuid"
                          placeholder="ระดับชั้น"
                          showClear
                          disabled={
                            this.state.school_table_uuid == "" ||
                            this.state.school_table_uuid == null ||
                            this.state.school_table_uuid == undefined ||
                            this.state.school_table_uuid == "undefined" ||
                            (this.state.group_year_class_select != "" && this.state.group_year_class_select != null)
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <label className="font-bold block mb-2">ห้องเรียน</label>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <Dropdown
                          style={{ height: "2.5rem" }}
                          className={"p-0 p-inputtext-sm  mr-2 col-12"}
                          value={this.state.classroom_table_uuid || ""}
                          onChange={(e) => {
                            this.setState({
                              classroom_table_uuid: e.target.value,
                            });
                          }}
                          options={this.state.classroomData}
                          optionLabel="classroom_name"
                          // optionLabel={(option) => {option.year_class_name}}
                          optionValue="classroom_table_uuid"
                          placeholder="ห้องเรียน"
                          showClear
                          disabled={
                            this.state.year_class_table_uuid == "" ||
                            this.state.year_class_table_uuid == null ||
                            this.state.year_class_table_uuid == undefined ||
                            this.state.year_class_table_uuid == "undefined"
                          }
                        />
                      </FormGroup>
                    </Col>

                    <Col md={12}>
                      <label className="font-bold block mb-2">ระดับชั้นแบบกลุ่ม</label>
                    </Col>
                    <Col md={12}>
                      <FormGroup>
                        <MultiSelect
                          value={this.state.group_year_class_select}
                          onChange={(e) => {
                            this.setState({
                              group_year_class_select: e.value,
                              year_class_table_uuid: "",
                              classroom_table_uuid: "",
                            });
                            this.selectclassroomBygroup(e.target.value);
                          }}
                          className={"p-0 p-inputtext-sm  mr-2 col-12"}
                          options={this.state.yearClassData}
                          optionLabel="year_class_name"
                          optionValue="year_class_table_uuid"
                          display="chip"
                          placeholder="เลือกระดับชั้น"
                          maxSelectedLabels={3}
                          showClear
                          disabled={
                            this.state.school_table_uuid == "" ||
                            this.state.school_table_uuid == null ||
                            this.state.school_table_uuid == undefined ||
                            this.state.school_table_uuid == "undefined"
                          }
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
                      CheckStudent: false,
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
                      CheckStudent: false,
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
                  label="download PDF"
                  variant="outlined"
                  onClick={() => this.generatePDF()}
                /> */}
            </span>
          </Col>
        </Row>
        <Row style={{ marginTop: "20px" }}>
          <Col md={4}>
            <Card
              title="จำนวนนักเรียนทั้งหมด"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle={`${this.state.student_amount.total_student_all ? this.state.student_amount.total_student_all : 0}`}
              onClick={(event) =>
                this.props.history.push("/report/views-report/student", {
                  receivedData: this.state.student_amount.uuids_student_all,
                })
              }
            ></Card>
          </Col>
          <Col md={4}>
            <Card
              title="จำนวนนักเรียนชาย"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle={`${this.state.student_amount.total_student_all_man ? this.state.student_amount.total_student_all_man : 0}`}
              onClick={(event) =>
                this.props.history.push("/report/views-report/student", {
                  receivedData: this.state.student_amount.uuids_student_all_man,
                })
              }
            ></Card>
          </Col>
          <Col md={4}>
            <Card
              title="จำนวนนักเรียนหญิง"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle={`${this.state.student_amount.total_student_all_female ? this.state.student_amount.total_student_all_female : 0}`}
              onClick={(event) =>
                this.props.history.push("/report/views-report/student", {
                  receivedData: this.state.student_amount.uuids_student_all_female,
                })
              }
            ></Card>
          </Col>
        </Row>

        <Row style={{ marginTop: "20px" }}>
          <Col md={3}>
            <Card
              title="การรับนักเรียน"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle={`${this.state.student_amount.total_student_new ? this.state.student_amount.total_student_new : 0}`}
              onClick={(event) =>
                this.props.history.push("/report/views-report/student", {
                  receivedData: this.state.student_amount.uuids_student_new,
                })
              }
            ></Card>
          </Col>
          <Col md={3}>
            <Card
              title="สำเร็จการศึกษา"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle={`${this.state.student_amount.total_student_finish ? this.state.student_amount.total_student_finish : 0}`}
              onClick={(event) =>
                this.props.history.push("/report/views-report/student", {
                  receivedData: this.state.student_amount.uuids_student_finish,
                })
              }
            ></Card>
          </Col>
          <Col md={3}>
            <Card
              title="ศึกษาต่อ"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle={`${this.state.student_amount.total_student_continuing ? this.state.student_amount.total_student_continuing : 0}`}
              onClick={(event) =>
                this.props.history.push("/report/views-report/student", {
                  receivedData: this.state.student_amount.uuids_student_continuing,
                })
              }
            ></Card>
          </Col>
          <Col md={3}>
            <Card
              title="ออกกลางคัน"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle={`${this.state.student_amount.total_student_drop_out ? this.state.student_amount.total_student_drop_out : 0}`}
              onClick={(event) =>
                this.props.history.push("/report/views-report/student", {
                  receivedData: this.state.student_amount.uuids_student_drop_out,
                })
              }
            ></Card>
          </Col>
        </Row>

        <Row style={{ marginTop: "20px" }}>
          <Col md={4}>
            <Card
              title="GPA"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
              }}
            >
              <div id="chart">
                {this.state.seriesGPA != "" && this.state.seriesGPA != null ? (
                  <ReactApexChart options={this.state.options_gpa} series={this.state.seriesGPA} type="radialBar" height={250} />
                ) : null}
              </div>
            </Card>
          </Col>
          <Col md={4}>
            <Card
              title="O-NET ม.3"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
              }}
            >
              <div id="chart">
                <ReactApexChart options={this.state.optionsOnetM3} series={this.state.seriesOnetM3} type="radialBar" height={250} />
              </div>
            </Card>
          </Col>
          <Col md={4}>
            <Card
              title="O-NET ม.6"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
              }}
              // onClick={(event) => this.props.history.push("/report/views-report/personel",{ receivedData: this.state.amount_move.uuids})}
            >
              <div id="chart">
                <ReactApexChart options={this.state.optionsOnetM6} series={this.state.seriesOnetM6} type="radialBar" height={250} />
              </div>
            </Card>
          </Col>
        </Row>

        <Row style={{ marginTop: "20px" }}>
          <Col md={4}>
            <Card title="ความสามารถพิเศษ">
              <div id="chart">
                <ReactApexChart options={this.state.options_line} series={this.state.series_line} type="bar" height={350} />
              </div>
            </Card>
          </Col>
          <Col md={4}>
            <Card title="เด็กพิเศษ">
              <div id="chart">
                <ReactApexChart options={this.state.options_defectiveness} series={this.state.series_defectiveness} type="bar" height={350} />
              </div>
            </Card>
          </Col>
          <Col md={4}>
            <Card title="ทุนการศึกษา">
              <div id="chart">
                <ReactApexChart options={this.state.options_scholarship} series={this.state.series_scholarship} type="bar" height={350} />
              </div>
            </Card>
          </Col>
        </Row>
        <Typography variant="h4" gutterBottom>
          รางวัล
        </Typography>
        <Row>
          <Col md={3}>
            <Card
              title={`${this.state.student_award.music_total ? this.state.student_award.music_total : 0}`}
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle="ดนตรี"
              onClick={(event) =>
                this.props.history.push("/report/views-report/award-student", {
                  receivedData: this.state.student_award.music_uuids,
                })
              }
            >
              {/* {this.state.student_award.music_total} */}
            </Card>
          </Col>
          <Col md={3}>
            <Card
              title={`${this.state.student_award.sport_total ? this.state.student_award.sport_total : 0}`}
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle="กีฬา"
              onClick={(event) =>
                this.props.history.push("/report/views-report/award-student", {
                  receivedData: this.state.student_award.sport_uuids,
                })
              }
            ></Card>
          </Col>
          <Col md={3}>
            <Card
              title={`${this.state.student_award.activity_total ? this.state.student_award.activity_total : 0}`}
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle="กิจกรรม"
              onClick={(event) =>
                this.props.history.push("/report/views-report/award-student", {
                  receivedData: this.state.student_award.activity_uuids,
                })
              }
            ></Card>
          </Col>
          <Col md={3}>
            <Card
              title={`${this.state.student_award.academic_total ? this.state.student_award.academic_total : 0}`}
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                height: "150px",
                cursor: "pointer",
              }}
              subTitle="วิชาการ"
              onClick={(event) =>
                this.props.history.push("/report/views-report/award-student", {
                  receivedData: this.state.student_award.academic_uuids,
                })
              }
            ></Card>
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
