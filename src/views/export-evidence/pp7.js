import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Button,
  InputText,
  DataTable,
  Column,
  Dropdown,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import dateFormat from "../../utils/date-format";
import { Loading } from "../../component/customComponent";
import { Row } from "reactstrap";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import imgGaruda from "../../assets/image/Garuda.jpg";
import imgonepointfive from "../../assets/image/onepointfive.jpg";
import { ExportPP7Model } from "../../models/export-evidence";
import {
  StudentModel,
  YearClassModel,
  AcademicYearModel,
  ParentModel
} from "../../models/base";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
const export_PP7_model = new ExportPP7Model();
const year_class_model = new YearClassModel();
const student_model = new StudentModel();
const academic_year_model = new AcademicYearModel();
const parent_model = new ParentModel();
pdfMake.vfs = pdfFonts.pdfMake.vfs;
pdfMake.fonts = {
  Roboto: {
    normal: "Roboto-Regular.ttf",
    bold: "Roboto-Medium.ttf",
    italics: "Roboto-Italic.ttf",
    bolditalics: "Roboto-MediumItalic.ttf",
  },
  Sarabun: {
    normal: "Sarabun-Regular.ttf",
    bold: "Sarabun-Bold.ttf",
    italics: "Sarabun-Italic.ttf",
    bolditalics: "Sarabun-BoldItalic.ttf",
  },
  THSarabunNew: {
    normal: "THSarabunNew.ttf",
    bold: "THSarabunNew-Bold.ttf",
    italics: "THSarabunNew-Italic.ttf",
    bolditalics: "THSarabunNew-BoldItalic.ttf",
  },
  THSarabun: {
    normal: "THSarabun Bold.ttf",
    bold: "THSarabunPSK-Bold.ttf",
    italics: "THSarabun Italic.ttf",
    bolditalics: "THSarabun Bold Italic.ttf",
  },
  Book_R: {
    normal: "Book_R-luX [2006].ttf",
  },
};

class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      selectedCustomers: [],
      MonthThai: [
        { id: 1, name: "มกราคม" },
        { id: 2, name: "กุมภาพันธ์" },
        { id: 3, name: "มีนาคม" },
        { id: 4, name: "เมษายน" },
        { id: 5, name: "พฤษภาคม" },
        { id: 6, name: "มิถุนายน" },
        { id: 7, name: "กรกฎาคม" },
        { id: 8, name: "สิงหาคม" },
        { id: 9, name: "กันยายน" },
        { id: 10, name: "ตุลาคม" },
        { id: 11, name: "พฤศจิกายน" },
        { id: 12, name: "ธันวาคม" },
      ],
      uuidCheckLoad: [],
      newDataPDF: [],
      year_class_table_uuid: "",
      academic_year_table_uuid: "",
      academic_year_term: "",
      year_show: [],
      graduation_date: "",
      graduation_day: "",
      graduation_month: "",
      graduation_year: "",
      pp_type: "",
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let exportPP7Data = await export_PP7_model.getExportPP7By();
      let yearClassData = await year_class_model.getYearClassBy();
      let academicYearData = await academic_year_model.getAcademicYearBy();
      // let year_now = new Date().getFullYear() + 543;
      // let month_now = new Date().getMonth() + 1;
      // let day_now = new Date().getDate();
      // let today = new Date(year_now + "-" + month_now + "-" + day_now);
      const date = new Date();
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear() + 543;
      const today = new Date(year + "-" + month + "-" + day);
      const month_check = dateFormat.toFormat(today, "MM");
      const monthShow = this.state.MonthThai.filter(
        (e) => e.id == parseInt(month_check)
      );

      let student = await student_model.getStudentBy({
        student_status: "1",
      });

      this.setState({
        exportPP7Data: exportPP7Data.data,
        yearClassData: yearClassData.data,
        academicYearData: academicYearData.data,
        student: student.data,
        day,
        month: monthShow[0].name,
        year,
        loading: false,
      });
    });

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await student_model.deleteStudentById({
            student_table_uuid: code,
          });
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this._fetchData();
            });
          } else {
            this.setState(
              {
                loading: false,
              },
              () => {
                Swal.fire({
                  title: "เกิดข้อผิดพลาด !",
                  text: "ไม่สามารถดำเนินการได้ !",
                  icon: "error",
                });
              }
            );
          }
        });
    });
  };
  _changeSelected(val, name) {
    var state = this.state;
    state[name] = val.value;
    this.setState({
      ...state,
    });
  }

  imageToBase64 = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const dataURL = canvas.toDataURL("image/jpeg"); // Change 'image/jpeg' to 'image/png' if your image format is PNG
        resolve(dataURL);
      };
      img.onerror = () => reject(new Error("Failed to load the image"));
      img.src = url;
    });
  };

  ftGrade = (item) => {
    let grade = "";
    if (item >= 80 && item <= 100) {
      grade = "4";
    } else if (item >= 75 && item < 80) {
      grade = "3.5";
    } else if (item >= 70 && item < 75) {
      grade = "3";
    } else if (item >= 65 && item < 70) {
      grade = "2.5";
    } else if (item >= 60 && item < 65) {
      grade = "2";
    } else if (item >= 55 && item < 60) {
      grade = "1.5";
    } else if (item >= 50 && item < 55) {
      grade = "1";
    } else if (item < 50 && item >= 0) {
      grade = "0";
    } else {
      grade = "0";
    }
    return grade;
  };

  PDF = async () => {
    let base64imgGrade = await this.imageToBase64(imgGaruda);
    let base64imgonepointfive = await this.imageToBase64(imgonepointfive);
    const months = [
      "มกราคม",
      "กุมภาพันธ์",
      "มีนาคม",
      "เมษายน",
      "พฤษภาคม",
      "มิถุนายน",
      "กรกฎาคม",
      "สิงหาคม",
      "กันยายน",
      "ตุลาคม",
      "พฤศจิกายน",
      "ธันวาคม",
    ];
    if (this.state.newDataPDF != "") {
      this.state.newDataPDF.map((e, index) => {
        var docDefinition = {
          pageSize: "A4",
          pageMargins: [60, 40, 40, 40],
          content: [
            {
              text: "ปพ.๗",
              alignment: "center",
              style: "headerContent",
              margin: [400, -20, 0, 0],
            },
            {
              image: base64imgGrade,
              width: 70,
              height: 80,
              margin: [0, 0, 0, 0],
              alignment: "center",
            },
            { text: "ใบรับรองผลการศึกษา", alignment: "center", style: "title" },
            {
              text: "โรงเรียน .............................................................................................................................................................",
              style: "header",
            },
            {
              text: "อำเภอ ........................................................................",
              style: "header",
            },
            {
              text: "จังหวัด .........................................................................",
              style: "header",
              margin: [235, -31.2, 0, 0],
            },
            {
              text: "ขอรับรองว่า ......................................................................................................................................................",
              style: "header",
            },
            {
              text: "เลขประจำตัว ................................................",
              style: "header",
            },
            {
              text: "เกิดวันที่ ........... ",
              style: "header",
              margin: [200, -31.2, 0, 0],
            },
            {
              text: "เดือน ..................................",
              style: "header",
              margin: [275, -31.2, 0, 0],
            },
            {
              text: "พ.ศ. .................",
              style: "header",
              margin: [400, -31.2, 0, 0],
            },
            {
              text: "ชื่อ-ชื่อสกุลบิดา ........................................................",
              style: "header",
            },
            {
              text: "ชื่อ-ชื่อสกุลมารดา ..........................................................",
              style: "header",
              margin: [230, -31.2, 0, 0],
            },
            { text: "มีสภาพทางการเรียน ดังนี้", style: "headerContent" },
            { text: "กำลังศึกษาชั้น", style: "headerContent" },
            {
              text: "มีคะแนนเฉลี่ยสะสม ............. ภาคเรียน .......................... ",
              style: "headerContent",
            },
            { text: "เป็นผู้มีความประพฤติ .........................", style: "headerContent" },
            { text: "ออกให้", style: "headerContent", margin: [80, 30, 0, 0] },
            {
              text: "ณ วันที่ ..................",
              style: "headerContent",
              margin: [115, -21, 0, 0],
            },
            {
              text: "เดือน ...................................",
              style: "headerContent",
              margin: [200, -21, 0, 0],
            },
            {
              text: "พ.ศ. ......................",
              style: "headerContent",
              margin: [320, -21, 0, 0],
            },
            {
              image: base64imgonepointfive,
              width: 90,
              height: 114,
              margin: [18, 45, 0, 0],
            },
            {
              text: "(ลงชื่อ)..................................................",
              style: "headerContent",
              margin: [0, 20, 0, 0],
            },
            {
              text: "(.................................................)",
              style: "headerContent",
              margin: [28, 0, 0, 0],
            },
            {
              text: "นายทะเบียน",
              style: "headerContent",
              margin: [63, 0, 0, 0],
            },
            {
              text: "(ลงชื่อ)..................................................",
              style: "headerContent",
              margin: [250, -170, 0, 0],
            },
            {
              text: "(.................................................)",
              style: "headerContent",
              margin: [278, 0, 0, 0],
            },
            // {text:'ตำแหน่ง ....................................', style: 'headerContent', margin: [270,0,0,0],},

            {
              text: "(ใบรับรองนี้กำหนดอายุ 120 วัน นับแต่วันออก)",
              style: "headerContent",
              alignment: "center",
              margin: [0, 210, 0, 0],
            },

            //data
            {
              text: `${
                e.school_name != "" && e.school_name != null
                  ? e.school_name.substring(8, e.school_name.length)
                  : "-"
              }`,
              style: "dataContent",
              margin: [60, -636, 0, 0],
            },
            {
              text: `${
                e.amphures_name != "" && e.amphures_name != null
                  ? e.amphures_name
                  : "-"
              }`,
              style: "dataContent",
              margin: [65, 0, 0, 0],
            },
            {
              text: `${
                e.provinces_name != "" && e.provinces_name != null
                  ? e.provinces_name
                  : "-"
              }`,
              style: "dataContent",
              margin: [290, -31.2, 0, 0],
            },
            {
              text: `${
                e.first_name != "" && e.first_name != null
                  ? e.sexShow + e.first_name
                  : "-"
              }  ${
                e.last_name != "" && e.last_name != null ? e.last_name : "-"
              }`,
              style: "dataContent",
              margin: [80, 0, 0, 0],
            },
            {
              text: `${
                e.student_code != "" && e.student_code != null
                  ? e.student_code
                  : "-"
              }`,
              style: "dataContent",
              margin: [80, 0, 0, 0],
            },
            {
              text: `${
                e.birthday != "" && e.birthday != null
                  ? parseInt(e.birthday.substring(8, e.birthday.length))
                  : "-"
              }`,
              style: "dataContent",
              margin: [250, -31.2, 0, 0],
            },
            {
              text: `${
                e.birthday != "" && e.birthday != null
                  ? months[parseInt(e.birthday.substring(5, 7)) - 1]
                  : "-"
              }`,
              style: "dataContent",
              margin: [320, -31.2, 0, 0],
            },
            {
              text: `${
                e.birthday != "" && e.birthday != null
                  ? parseInt(e.birthday.substring(0, 4))
                  : "-"
              }`,
              style: "dataContent",
              margin: [435, -31.2, 0, 0],
            },
            {
              text: `${
                e.name_parent_1 != "" && e.name_parent_1 != null
                  ? e.name_parent_1
                  : "-"
              }`,
              style: "dataContent",
              margin: [85, 0, 0, 0],
            },
            {
              text: `${
                e.name_parent_2 != "" && e.name_parent_2 != null
                  ? e.name_parent_2
                  : "-"
              }`,
              style: "dataContent",
              margin: [325, -31.2, 0, 0],
            },
            {
              text: `${
                e.year_class_name != "" && e.year_class_name != null
                  ? e.year_class_name
                  : "-"
              }`,
              style: "dataContent",
              margin: [60, 24, 0, 0],
            },
            {
              text: `${
                e.sum_grade_max != "" && e.sum_grade_max != null
                  ? e.sum_grade_max
                  : "-"
              }`,
              style: "dataContent",
              margin: [94, -13, 0, 0],
            },
            {
              text: `${
                e.end_academic_year != "" && e.end_academic_year != null
                  ? e.end_academic_year
                  : "-"
              }`,
              style: "dataContent",
              margin: [185, -31.5, 0, 0],
            },
            {
              text: `${this.state.behavior}`,
              style: "dataContent",
              margin: [100, -10, 0, 0],
            },
            {
              text: `${
                this.state.graduation_day != "" &&
                this.state.graduation_day !== undefined
                  ? parseInt(this.state.graduation_day)
                  : "-"
              }`,
              style: "dataContent",
              margin: [165, 17, 0, 0],
            },
            {
              text: `${
                this.state.graduation_month != "" &&
                this.state.graduation_month !== undefined
                  ? this.state.graduation_month
                  : "-"
              }`,
              style: "dataContent",
              margin: [250, -31.2, 0, 0],
            },
            {
              text: `${
                this.state.graduation_year != "" &&
                this.state.graduation_year !== undefined
                  ? this.state.graduation_year
                  : "-"
              }`,
              style: "dataContent",
              margin: [355, -31.2, 0, 0],
            },
            {
              text: `ตำแหน่ง ...............................................................`,
              style: "dataContent",
              margin: [230, 105, 0, 0],
            },
          ],
          styles: {
            title: {
              fontSize: 18,
              bold: true,
              lineHeight: 2,
            },
            header: {
              fontSize: 16,
              bold: true,
              lineHeight: 1.5,
            },
            headerContent: {
              fontSize: 16,
            },
            dataContent: {
              fontSize: 16,
              lineHeight: 1.5,
            },
            dataContentLink: {
              fontSize: 16,
              lineHeight: 0.85,
            },
          },
          defaultStyle: {
            // alignment: 'justify',
            font: "THSarabunNew",
          },
        };
        let ftCheckUUID = this.state.uuidCheckLoad.filter(
          (item) => item.student_table_uuid == e.student_table_uuid
        );

        if (
          // ((e.subjectShow_1 != "" && e.subjectShow_1 != null) ||
          //   (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null)) &&
          // e.group_name_show != "" &&
          // e.group_name_show != null &&
          // e.total_credit_group_show != "" &&
          // e.total_credit_group_show != null &&
          ftCheckUUID == ""
        ) {
          this.state.uuidCheckLoad.push({
            student_table_uuid: e.student_table_uuid,
          });
          let pdfDocGenerator = pdfMake.createPdf(docDefinition);
          pdfDocGenerator.download(
            `${e.student_code}-${e.first_name}-${e.last_name}` + "-ปพ7.pdf"
          );
          // pdfDocGenerator.open();
          // pdfDocGenerator.print();
        }
      });
    }
    this.setState({
      newDataPDF: [],
      uuidCheckLoad: [],
      selectedCustomers: [],
    });
  };

  _checkSubmit() {
    if (this.state.behavior == "" || this.state.behavior == undefined) {
      Swal.fire({
        title: "กรุณากรอกความประพฤติ !!!",
        icon: "warning",
      });
      return false;
    }
    if (
      this.state.graduation_date == "" ||
      this.state.graduation_date == undefined
    ) {
      Swal.fire({
        title: "กรุณาระบุวันที่ออกหนังสือ !!!",
        icon: "warning",
      });
      return false;
    } else {
      return true;
    }
  }

  exportPDF = async (rowData) => {
    this.setState({
      newDataPDF: rowData,
      uuidCheckLoad: [],
    });
    if (this._checkSubmit()) {
      if (rowData != "") {
        Swal.fire({
          title: "คุณแน่ใจหรือไม่ ?",
          text: "ออกใบรับรองผลการเรียน ปพ.7",
          icon: "warning",
          showCancelButton: true,
        }).then(({ value }) => {
          value &&
            this.setState({ loading: false }, async () => {
              if (rowData != "") {
                Swal.fire({
                  title: "ออกใบรับรองผลการเรียน ปพ.7 สำเร็จ !",
                  text: "",
                  icon: "success",
                  showConfirmButton: false,
                  timer: 3000,
                }).then((v) => {
                  if (rowData != "") {
                    rowData.map((item, index) => {
                      this.setState({ loading: true }, async () => {
                        let parentData = await parent_model.getParentBy({
                          ref_uuid:item.parent_table_uuid
                        })
                        parentData.data.map((row)=>{
                          if(row.parent_type == "1"){
                            this.state.newDataPDF[index]["name_parent_1"] = row.title+row.first_name +" "+row.last_name;

                          }
                          if(row.parent_type == "2"){
                            this.state.newDataPDF[index]["name_parent_2"] = row.title+row.first_name +" "+row.last_name;
                          }
                        })

                        let gradeData =
                          await export_PP7_model.getGradeStudentPP7By({
                            student_table_uuid: item.student_table_uuid,
                          });
                          
                        if (
                          (gradeData.data[0].subject_code != "" &&
                            gradeData.data[0].subject_code != null) ||
                          (gradeData.data[0].activity_name != "" &&
                            gradeData.data[0].activity_name != null)
                        ) {
                          // ปีการศึกษา
                          if (
                            this.state.year_show == "" ||
                            this.state.year_show == null
                          ) {
                            gradeData.data.forEach((e, index) => {
                              if (
                                this.state.year_show.indexOf(
                                  e.academic_year_name
                                ) < 0
                              ) {
                                this.state.year_show.push(e.academic_year_name);
                              }
                            });
                          }
                          
                          // ภาคเรียนสุดท้าย และเกรดเฉลี่ย
                          let academic_show = "";
                          let sum_grade_max = 0;
                          let sum_credit_max = 0;
                          if (academic_show == "") {
                            gradeData.data.forEach((e, index) => {
                              if (
                                e.subject_type != "" &&
                                e.subject_type != null &&
                                e.subject_type == 1
                              ) {
                                academic_show =
                                  e.academic_year_term +
                                  "/" +
                                  e.academic_year_name;
                                sum_grade_max =
                                  parseFloat(sum_grade_max) +
                                  parseFloat(this.ftGrade(e.total_score)) *
                                    parseFloat(e.credit);
                                sum_credit_max =
                                  parseFloat(sum_credit_max) +
                                  parseFloat(e.credit);
                              }
                            });
                            this.state.newDataPDF[index]["end_academic_year"] =
                              academic_show;
                            this.state.newDataPDF[index]["sum_grade_max"] =
                              parseFloat(
                                sum_grade_max / sum_credit_max
                              ).toFixed(2);
                          }
                        }

                        if (
                          item.birthday != "" &&
                          item.gender &&
                          gradeData != "" &&
                          gradeData != null
                        ) {
                          let year = new Date().getFullYear() + 543;
                          let month = new Date().getMonth() + 1;
                          let numOfDay = new Date().getDate();
                          let today = new Date(year + "-" + month + "-" + numOfDay);
                          let pickdt = new Date(item.birthday);

                          let timeDiff = Math.abs(
                            today.getTime() - pickdt.getTime()
                          );
                          let days = Math.floor(timeDiff / (1000 * 3600 * 24));
                          let months = Math.floor(days / 30.44);
                          let years = Math.floor(months / 12);
                          let sexShow = "";
                          let sexType = "";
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
                            sexShow = "";
                            sexType = "ไม่ระบุ";
                          }
                          this.state.newDataPDF[index]["sexShow"] = sexShow;
                        }

                        if (this.state.graduation_date != "") {
                          const { graduation_date } = this.state;
                          let monthGraduation = this.state.MonthThai.filter(
                            (e) =>
                              e.id == parseInt(graduation_date.substring(5, 7))
                          );
                          let date_graduation_date =
                            graduation_date.substring(
                              8,
                              graduation_date.length
                            ) +
                            " " +
                            monthGraduation[0].name +
                            " " +
                            graduation_date.substring(0, 4);
                          let graduation_day = graduation_date.substring(
                            8,
                            graduation_date.length
                          );
                          let graduation_month = monthGraduation[0].name;
                          let graduation_year = graduation_date.substring(0, 4);
                          this.setState({
                            graduation_date_show: date_graduation_date,
                            graduation_day,
                            graduation_month,
                            graduation_year,
                          });
                        }
                        this.setState(
                          {
                            gradeData: gradeData.data,
                            loading: false,
                          },
                          () => {
                            this.PDF();
                          }
                        );
                      });
                    });
                  }
                });
              } else {
                this.setState(
                  {
                    loading: false,
                  },
                  () => {
                    Swal.fire({
                      title: "เกิดข้อผิดพลาด !",
                      text: "กรุณาเลือกรายชื่อ !",
                      icon: "error",
                    });
                  }
                );
              }
            });
        });
        // rowData.forEach((e) => {

        // });
      }
    }
  };

  _fetchDataYearClassStudent = async (item) => {
    this.setState({ loading: true }, async () => {
      let exportPP7Data = await export_PP7_model.getExportPP7By({
        year_class_table_uuid: item,
      });
      this.setState({
        exportPP7Data: exportPP7Data.data,
        loading: false,
      });
    });
  };

  render() {
    let itemsPDF = [];
    if (this.state.selectedCustomers != "") {
      itemsPDF.push({
        label: "Download PDF1",
        icon: "",
        command: () => {
          this.exportPDF(this.state.selectedCustomers);
        },
      });
    }
    if (this.state.selectedCustomers != "") {
      itemsPDF.push({
        label: "Download PDF2",
        icon: "",
        command: () => {
          this.exportPDF(this.state.selectedCustomers);
        },
      });
    }
    const header = (
      <div className="flex align-items-center export-buttons">
        <span className="p-input-icon-left">
          <i className="pi pi-search mr-2" />
          <InputText
            className={"border-round-3xl mr-2"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>

        <Dropdown
          style={{ height: "2.5rem" }}
          className={"p-inputtext-sm  mr-2 ml-2"}
          value={this.state.year_class_table_uuid || ""}
          onChange={(e) => {
            this.setState({ year_class_table_uuid: e.target.value });
            this._fetchDataYearClassStudent(e.target.value);
          }}
          options={this.state.yearClassData}
          optionLabel="year_class_name"
          // optionLabel={(option) => {option.year_class_name}}
          optionValue="year_class_table_uuid"
          placeholder="ระดับชั้น"
          showClear
        />

        <InputText
          type="text"
          style={{ height: "2.5rem", width: "10rem" }}
          className={"p-inputtext-sm col-12 ml-2 mr-2"}
          inputid="locale-user"
          value={this.state.behavior || ""}
          onChange={(e) => this.setState({ behavior: e.target.value })}
          placeholder="ความประพฤติ"
        />

        <DatePicker
          value={dateFormat.toFormat(this.state.birthday, "DD/MM/YYYY")}
          style={{
            height: "2.5rem",
            width: "180px",
            backgroundColor: "white",
          }}
          className="p-inputtext-sm "
          calendar={thai}
          locale={thai_th}
          placeholder="วัน/เดือน/ปี ที่ออกหนังสือ"
          sort
          Single
          onOpenPickNewDate={false}
          monthYearSeparator="  |  "
          showOtherDays
          format="DD/MM/YYYY"
          containerStyle={{
            width: "180px",
          }}
          onChange={(e) => {
            this.setState({
              graduation_date: e?.format?.("YYYY-MM-DD"),
            });
          }}
          calendarPosition="bottom-center"
        />

        <Button
          label="ออกใบรับรองผลการเรียน ปพ.7"
          style={{ height: "2.5rem" }}
          className={" p-inputtext-sm ml-2"}
          icon="pi pi-download"
          severity="success"
          onClick={(e) => this.exportPDF(this.state.selectedCustomers)}
        />
        {/* <Link
          className={" ml-auto"}
          style={{ textDecoration: "none" }}
          to="/asset/insert"
        >
          <Button
            type="submit"
            label="เพิ่ม"
            severity="success"
            rounded
            size="small"
          />
        </Link> */}
      </div>
      // <div className="flex flex-wrap align-items-center justify-content-between">
      //   <span className="p-input-icon-left">
      //     <i className="pi pi-search" />
      //     <InputText
      //       className={"border-round-3xl"}
      //       type="search"
      //       onInput={(e) => this.setState({ global_filter: e.target.value })}
      //       placeholder="Search..."
      //     />
      //   </span>
      //   <span>
      //       <Button
      //         type="submit"
      //         className={""}
      //         label="โหลด"
      //         severity="success"
      //         size="small"
      //         onClick={e => this.exportPDF(this.state.selectedCustomers)}
      //       />
      //   </span>
      //   <span>
      //   </span>
      // </div>
    );

    const { permission_delete, permission_edit, permission_view } = this.state;
    let items = [];
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/student/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/student/update/${this.state.idSet}`);
        },
      });
    }
    if (permission_delete == "1") {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet);
        },
      });
    }

    const titleShowName = (rowData) => {
      let year = new Date().getFullYear() + 543;
      let month = new Date().getMonth() + 1;
      let numOfDay = new Date().getDate();
      let today = new Date(year + "-" + month + "-" + numOfDay);
      let pickdt = new Date(rowData.birthday);
      var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
      var days = Math.floor(timeDiff / (1000 * 3600 * 24));
      var months = Math.floor(days / 30.44);
      var years = Math.floor(months / 12);
      var sexShow = "";

      if (rowData.gender === "1") {
        if (years >= "15") {
          sexShow = "นาย";
        } else {
          sexShow = "เด็กชาย";
        }
      } else if (rowData.gender === "2") {
        if (years >= "15") {
          sexShow = "นางสาว";
        } else {
          sexShow = "เด็กหญิง";
        }
      } else if (rowData.gender === "3") {
        sexShow = "ไม่ระบุเพศ";
      }
      return sexShow;
    };

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.exportPP7Data ? (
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
              <Typography component="div">ออกหลักฐานการศึกษา</Typography>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ออกใบรับรองผลการเรียน ปพ.7
              </Typography>
            </Breadcrumbs>
            <Card title="ออกใบรับรองผลการเรียน ปพ.7" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.exportPP7Data}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  dataKey="student_table_uuid"
                  rowHover
                  selection={this.state.selectedCustomers}
                  selectionMode="checkbox"
                  onSelectionChange={(e) =>
                    this.setState({ selectedCustomers: e.value })
                  }
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column
                    selectionMode="multiple"
                    selectionAriaLabel="name"
                    headerStyle={{ width: "3em" }}
                  ></Column>
                  <Column field={titleShowName} header="คำนำหน้า"></Column>
                  <Column
                    field="student_code"
                    sortable
                    header="รหัสนักเรียน"
                  ></Column>
                  <Column
                    field="first_name"
                    sortable
                    header="ชื่อจริง"
                  ></Column>
                  <Column field="last_name" sortable header="นามสกุล"></Column>
                  <Column
                    field="classroom_name"
                    sortable
                    header="ห้องเรียน"
                  ></Column>
                  <Column
                    field="school_name"
                    sortable
                    header="โรงเรียน"
                  ></Column>
                  {/* <Column field="year_class" header="ชั้นเรียน"></Column>
                  <Column field="major" header="แผนการเรียน"></Column> */}
                  {/* <Column
                    field=""
                    header="การจัดการ"
                    body={(rowData) => (

                      <div>
                        <Menu
                          model={items}
                          popup
                          ref={(el) => (this.menu = el)}
                          id="popup_menu"
                        />
                        <Button
                          label=""
                          icon="pi pi-ellipsis-h"
                          className="p-button-sm p-button-outlined p-button-secondary"
                          style={{ height: "0.5rem", weight: "0.5rem" }}
                          onClick={(event) => {
                            this.menu.toggle(event)
                            this.setState({ idSet: rowData.student_table_uuid })
                          }}
                          aria-controls="popup_menu"
                          aria-haspopup
                        />
                      </div>
                    )}
                  /> */}
                </DataTable>
              </Row>
            </Card>
          </>
        ) : null}
      </>
    );
  }
}

export default ViewComponent;
