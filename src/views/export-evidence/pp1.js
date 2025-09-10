import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu, Dropdown, Dialog } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import { Col, FormGroup, Input, Row } from "reactstrap";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import x34 from "../../assets/image/3x4.jpg";
import Garuda from "../../assets/image/Garuda.jpg";
import imgCredit from "../../assets/image/credit.jpg";
import imgGrade from "../../assets/image/grade.jpg";
import imgHourtime from "../../assets/image/hourtime.jpg";
import imgResults from "../../assets/image/results.jpg";
import imgTotalcredits from "../../assets/image/totalcredits.jpg";
import imgGPA from "../../assets/image/GPA.jpg";
import { ExportPP1Model } from "../../models/export-evidence";
import { YearClassModel, ParentModel, TitleModel } from "../../models/base";
const export_PP1_model = new ExportPP1Model();
const year_class_model = new YearClassModel();
const parent_model = new ParentModel();
const title_model = new TitleModel();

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
    normal: "THSarabun.ttf",
    bold: "THSarabun-Bold.ttf",
    italics: "THSarabun-Italic.ttf",
    bolditalics: "THSarabun-BoldItalic.ttf",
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
      newDataStudent: [],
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
      year_show: [],
      uuidCheckLoad: [],
      group_subject_show: [
        { id: 1, name: "ภาษาไทย" },
        { id: 2, name: "คณิตศาสตร์" },
        { id: 3, name: "วิทยาศาสตร์และเทคโนโลยี" },
        { id: 4, name: "สังคมศึกษา ศาสนา และวัฒนธรรม" },
        { id: 5, name: "สุขศึกษาและพลศึกษา" },
        { id: 6, name: "ศิลปะ" },
        { id: 7, name: "การงานอาชีพ" },
        { id: 8, name: "ภาษาต่างประเทศ" },
      ],
      sum_total_group: [],
      group_name:
        "ภาษาไทย\nคณิตศาสตร์\nวิทยาศาตร์และเทคโนโลยี\nสังคมศึกษา ศาสนา และวัฒนธรรม\nสุขศึกษาและพลศึกษา\nศิลปะ\nการงานอาชีพ\nภาษาต่างประเทศ\n",
      BCeck: false,
      BCeckStudent: false,
      // basic_credit: 0,
      // detail_credit: 0,
      // sum_credit: 0,
      approve_date: "",
      leave_school_date: "",
      reason_leaving_school: [
        { id: 1, name: "จบการศึกษาระดับประถมศึกษา" },
        { id: 2, name: "จบการศึกษาภาคบังคับ" },
        { id: 3, name: "จบการศึกษาขั้นพื้นฐาน" },
        { id: 4, name: "ศึกษาต่อสถานศึกษาอื่น" },
      ],
      reason_leaving_school_id: "",
      export_status: [
        { id: 1, name: "ฉบับตัวจริง" },
        { id: 2, name: "ฉบับสำเนา" },
        { id: 3, name: "สำหรับสมัครเรียน" },
      ],
      export_status_id: "",
      check_curriculum: [],
      data_check_student_end: [
        { id: "0", name: "ยังไม่จบการศึกษา" },
        { id: "1", name: "จบการศึกษา" },
      ],
      id_check_student_end: "",
      semester_data: [
        { id: 1, name: "4 ภาคเรียน" },
        { id: 2, name: "5 ภาคเรียน" },
      ],
      check_semester_id: "",
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let exportPP1Data = await export_PP1_model.getExportPP1By();
      let yearClassData = await year_class_model.getYearClassBy();
      let titleData = await title_model.getTitleBy();
      let year_now = new Date().getFullYear() + 543;
      let month_now = new Date().getMonth() + 1;
      let day_now = new Date().getDate();
      let today = new Date(year_now + "-" + month_now + "-" + day_now);
      this.setState({
        exportPP1Data: exportPP1Data.data,
        yearClassData: yearClassData.data,
        enumNationality: titleData.eNum.enum_nationality,
        newDataStudent: [],
        uuidCheckLoad: [],
        selectedCustomers: [],
        yearNowEnd: dateFormat.toFormat(today, "YYYY"),
        year_class_table_uuid: "",
        // basic_credit: 0,
        // detail_credit: 0,
        // sum_credit: 0,
        approve_date: "",
        leave_school_date: "",
        reason_leaving_school_id: "",
        export_status_id: "",
        check_semester_id: "",
        loading: false,
      });
    });

  _changeSelected(val, name) {
    let state = this.state;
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
    } else if (item == "ร") {
      grade = "ร";
    } else if (item == "มส") {
      grade = "มส";
    } else {
      grade = "0";
    }
    return grade;
  };

  PDF = async () => {
    let base64prof = await this.imageToBase64(x34);
    let base64Garuda = await this.imageToBase64(Garuda);
    let base64imgCredit = await this.imageToBase64(imgCredit);
    let base64imgGrade = await this.imageToBase64(imgGrade);
    let base64imgHourtime = await this.imageToBase64(imgHourtime);
    let base64imgResults = await this.imageToBase64(imgResults);
    let base64imgTotalcredits = await this.imageToBase64(imgTotalcredits);
    let base64imgGPA = await this.imageToBase64(imgGPA);
    if (
      this.state.newDataStudent != ""
      // &&
      // ((this.state.newDataStudent[0].subjectShow_1 != "" && this.state.newDataStudent[0].subjectShow_1 != null) ||
      //   (this.state.newDataStudent[0].subjectDetailShow_1 != "" &&
      //     this.state.newDataStudent[0].subjectDetailShow_1 != null)) &&
      // this.state.newDataStudent[0].group_name_show != "" &&
      // this.state.newDataStudent[0].group_name_show != null
    ) {
      if (this.state.export_status_id == 1) {
        this.state.newDataStudent.forEach(async (e, index) => {
          let docDefinition = {
            pageSize: "A4",
            pageMargins: [20, 20, 20, 20],
            content: [
              // ด้านหน้า
              {
                text: "โรงเรียน..........................................................................................................................................................................................................",
                style: "fontheader",
                bold: true,
                margin: [0, 80, 0, 0],
              },
              {
                text: "สังกัด..............................................................................................................................................................................................................",
                style: "fontheader",
                // margin: [0,-13,0,0],
                bold: true,
              },
              {
                text: "ตำบล/แขวง.................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อ..............................................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "อำเภอ/เขต...................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อสกุล.......................................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "จังหวัด.........................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เลขประจำตัวนักเรียน.................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "สำนักงานเขตพื้นที่การศึกษา........................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เลขประจำตัวประชาชน.............................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "วันเข้าเรียน..................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เกิดวันที่.....................เดือน............................พ.ศ......................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "โรงเรียนเดิม.................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เพศ......................สัญชาติ..........................ศาสนา.....................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "จังหวัด.........................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อ-ชื่อสกุลบิดา..........................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "ชั้นเรียนสุดท้าย............................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อ-ชื่อสกุลมารดา......................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                image: base64prof,
                width: 90,
                height: 110,
                margin: [460, -125, 0, 0],
              },
              {
                text: "ผลการเรียนรายวิชา",
                alignment: "center",
                margin: [0, 20, 0, 0],
                fontSize: 14,
                bold: true,
              },
              {
                style: "fontheader",
                widths: "auto",
                table: {
                  style: "fontcontent",
                  widths: ["*", 10, 10, "*", 10, 10, "*", 10, 10],
                  heights: [30, 470, 60],
                  bold: true,
                  body: [
                    [
                      {
                        text: "รหัส / รายวิชา",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: this.state.reason_leaving_school_id != 4 ? base64imgCredit : base64imgHourtime,
                        width: this.state.reason_leaving_school_id != 4 ? 8 : 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgGrade,
                        width: 8,
                        height: 28,
                        margin: [0, 1, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "รหัส / รายวิชา",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: this.state.reason_leaving_school_id != 4 ? base64imgCredit : base64imgHourtime,
                        width: this.state.reason_leaving_school_id != 4 ? 8 : 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgGrade,
                        width: 8,
                        height: 28,
                        margin: [0, 1, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "รหัส / รายวิชา",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: this.state.reason_leaving_school_id != 4 ? base64imgCredit : base64imgHourtime,
                        width: this.state.reason_leaving_school_id != 4 ? 8 : 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgGrade,
                        width: 8,
                        height: 28,
                        margin: [0, 1, 0, 0],
                        alignment: "center",
                      },
                    ],
                    [
                      {
                        text: [
                          {
                            text: `${(e.subjectShow_1 != "" && e.subjectShow_1 != null) || (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[0] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                  : "1") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_1 != "" && e.subjectShow_1 != null) || (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null)
                              ? "ภาคเรียนที่ 1\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_1 != "" && e.subjectShow_1 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_1 != "" && e.subjectShow_1 != null
                              ? e.subjectShow_1 + (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null ? "" : "\n\n\n")
                              : ""
                              }`,
                          },
                          {
                            text: `${e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null ? e.subjectDetailShow_1 + "\n\n\n" : ""}`,
                          },
                          {
                            text: `${(e.subjectShow_2 != "" && e.subjectShow_2 != null) || (e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[0] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                  : "1") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_2 != "" && e.subjectShow_2 != null) || (e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null)
                              ? "ภาคเรียนที่ 2\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_2 != "" && e.subjectShow_2 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_2 != "" && e.subjectShow_2 != null ? e.subjectShow_2 : ""}`,
                          },
                          {
                            text: `${e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null ? e.subjectDetailShow_2 + "\n\n\n" : ""}`,
                          },

                          // {
                          //   text: "ปีการศึกษา " + this.state.year_show[0] + " ชั้นมัธยมศึกษาปีที่ 1\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 1\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          // text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n\n\n",
                          // },

                          // {
                          //   text: "ปีการศึกษา " + this.state.year_show[0] + " ชั้นมัธยมศึกษาปีที่ 1\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 2\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1",
                          // },
                        ],
                        style: "fontData",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_1 != "" && e.creditShow_1 != null
                                ? "\n\n" + e.creditShow_1 + (e.creditDetailShow_1 != "" && e.creditDetailShow_1 != null ? "" : "\n\n\n\n")
                                : ""
                              : e.studyHours_1 != "" && e.studyHours_1 != null
                                ? "\n\n" + e.studyHours_1 + (e.studyHourstDetailShow_1 != "" && e.studyHourstDetailShow_1 != null ? "" : "\n\n\n\n")
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_1 != "" && e.creditDetailShow_1 != null
                                ? "\n" + (e.creditShow_1 != "" && e.creditShow_1 != null ? "" : "\n") + e.creditDetailShow_1 + "\n\n\n\n"
                                : ""
                              : e.studyHourstDetailShow_1 != "" && e.studyHourstDetailShow_1 != null
                                ? "\n" + (e.studyHours_1 != "" && e.studyHours_1 != null ? "" : "\n") + e.studyHourstDetailShow_1 + "\n\n\n\n"
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_2 != "" && e.creditShow_2 != null
                                ? "\n\n" + e.creditShow_2
                                : "\n"
                              : e.studyHours_2 != "" && e.studyHours_2 != null
                                ? "\n\n" + e.studyHours_2
                                : "\n"
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_2 != "" && e.creditDetailShow_2 != null
                                ? "\n" + e.creditDetailShow_2
                                : ""
                              : e.studyHourstDetailShow_2 != "" && e.studyHourstDetailShow_2 != null
                                ? "\n" + e.studyHourstDetailShow_2
                                : ""
                              }`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        // text: [
                        //   {
                        //     text: "\n\n\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5",
                        //     style: "fontData",
                        //   },
                        //   {
                        //     text: "\n\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5",
                        //     style: "fontData",
                        //   },
                        //   {
                        //     text: "\n\n\n\n\n\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5",
                        //     style: "fontData",
                        //   },
                        //   {
                        //     text: "\n\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5\n1.5",
                        //     style: "fontData",
                        //   },
                        // ],
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${e.gradeShow_1 != "" && e.gradeShow_1 != null
                              ? "\n\n" + e.gradeShow_1 + (e.gradeDetailShow_1 != "" && e.gradeDetailShow_1 != null ? "" : "\n\n\n\n")
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_1 != "" && e.gradeDetailShow_1 != null
                              ? "\n" + (e.gradeShow_1 != "" && e.gradeShow_1 != null ? "" : "\n") + e.gradeDetailShow_1 + "\n\n\n\n"
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeShow_2 != "" && e.gradeShow_2 != null ? "\n\n" + e.gradeShow_2 : "\n"}`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_2 != "" && e.gradeDetailShow_2 != null ? "\n" + e.gradeDetailShow_2 : ""}`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        // text: [
                        //   {
                        //     text: "\n\n\n4\n4\n4\n4\n4\n4\n4\n4\n4\n4",
                        //     style: "fontData",
                        //   },
                        //   {
                        //     text: "\n\n4\n4\n4\n4\n4\n4\n4",
                        //     style: "fontData",
                        //   },
                        //   {
                        //     text: "\n\n\n\n\n\n4\n4\n4\n4\n4\n4\n4\n4\n4\n4",
                        //     style: "fontData",
                        //   },
                        //   {
                        //     text: "\n\n4\n4\n4\n4\n4\n4\n4",
                        //     style: "fontData",
                        //   },
                        // ],
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${(e.subjectShow_3 != "" && e.subjectShow_3 != null) || (e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[1] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_3 != "" && e.subjectShow_3 != null) || (e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null)
                              ? "ภาคเรียนที่ 1\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_3 != "" && e.subjectShow_3 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_3 != "" && e.subjectShow_3 != null
                              ? e.subjectShow_3 + (e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null ? "" : "\n\n\n")
                              : ""
                              }`,
                          },
                          {
                            text: `${e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null ? e.subjectDetailShow_3 + "\n\n\n" : ""}`,
                          },
                          {
                            text: `${(e.subjectShow_4 != "" && e.subjectShow_4 != null) || (e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[1] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_4 != "" && e.subjectShow_4 != null) || (e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null)
                              ? "ภาคเรียนที่ 2\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_4 != "" && e.subjectShow_4 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_4 != "" && e.subjectShow_4 != null ? e.subjectShow_4 : ""}`,
                          },
                          {
                            text: `${e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null ? e.subjectDetailShow_4 + "\n\n\n" : ""}`,
                          },

                          // {
                          //   text: "ปีการศึกษา 2564 ชั้นมัธยมศึกษาปีที่ 2\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 1\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n\n\n",
                          // },
                          // {
                          //   text: "ปีการศึกษา 2564 ชั้นมัธยมศึกษาปีที่ 2\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 2\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1",
                          // },
                        ],
                        style: "fontData",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_3 != "" && e.creditShow_3 != null
                                ? "\n\n" + e.creditShow_3 + (e.creditDetailShow_3 != "" && e.creditDetailShow_3 != null ? "" : "\n\n\n\n")
                                : ""
                              : e.studyHours_3 != "" && e.studyHours_3 != null
                                ? "\n\n" + e.studyHours_3 + (e.studyHourstDetailShow_3 != "" && e.studyHourstDetailShow_3 != null ? "" : "\n\n\n\n")
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_3 != "" && e.creditDetailShow_3 != null
                                ? "\n" + (e.creditShow_3 != "" && e.creditShow_3 != null ? "" : "\n") + e.creditDetailShow_3 + "\n\n\n\n"
                                : ""
                              : e.studyHourstDetailShow_3 != "" && e.studyHourstDetailShow_3 != null
                                ? "\n" + (e.studyHours_3 != "" && e.studyHours_3 != null ? "" : "\n") + e.studyHourstDetailShow_3 + "\n\n\n\n"
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_4 != "" && e.creditShow_4 != null
                                ? "\n\n" + e.creditShow_4
                                : "\n"
                              : e.studyHours_4 != "" && e.studyHours_4 != null
                                ? "\n\n" + e.studyHours_4
                                : "\n"
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_4 != "" && e.creditDetailShow_4 != null
                                ? "\n" + e.creditDetailShow_4
                                : ""
                              : e.studyHourstDetailShow_4 != "" && e.studyHourstDetailShow_4 != null
                                ? "\n" + e.studyHourstDetailShow_4
                                : ""
                              }`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${e.gradeShow_3 != "" && e.gradeShow_3 != null
                              ? "\n\n" + e.gradeShow_3 + (e.gradeDetailShow_3 != "" && e.gradeDetailShow_3 != null ? "" : "\n\n\n\n")
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_3 != "" && e.gradeDetailShow_3 != null
                              ? "\n" + (e.gradeShow_3 != "" && e.gradeShow_3 != null ? "" : "\n") + e.gradeDetailShow_3 + "\n\n\n\n"
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeShow_4 != "" && e.gradeShow_4 != null ? "\n\n" + e.gradeShow_4 : "\n"}`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_4 != "" && e.gradeDetailShow_4 != null ? "\n" + e.gradeDetailShow_4 : ""}`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${(e.subjectShow_5 != "" && e.subjectShow_5 != null) || (e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[2] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_5 != "" && e.subjectShow_5 != null) || (e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null)
                              ? "ภาคเรียนที่ 1\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_5 != "" && e.subjectShow_5 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_5 != "" && e.subjectShow_5 != null
                              ? e.subjectShow_5 + (e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null ? "" : "\n\n\n")
                              : ""
                              }`,
                          },
                          {
                            text: `${e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null ? e.subjectDetailShow_5 + "\n\n\n" : ""}`,
                          },
                          {
                            text: `${(e.subjectShow_6 != "" && e.subjectShow_6 != null) || (e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[2] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_6 != "" && e.subjectShow_6 != null) || (e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null)
                              ? "ภาคเรียนที่ 2\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_6 != "" && e.subjectShow_6 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_6 != "" && e.subjectShow_6 != null ? e.subjectShow_6 : ""}`,
                          },
                          {
                            text: `${e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null ? e.subjectDetailShow_6 + "\n\n\n" : ""}`,
                          },

                          // {
                          //   text: "ปีการศึกษา 2565 ชั้นมัธยมศึกษาปีที่ 3\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 1\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n\n\n",
                          // },
                          // {
                          //   text: "ปีการศึกษา 2565 ชั้นมัธยมศึกษาปีที่ 3\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 2  \n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1",
                          // },
                        ],
                        style: "fontData",
                      },
                      {
                        text: [
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_5 != "" && e.creditShow_5 != null
                                ? "\n\n" + e.creditShow_5 + (e.creditDetailShow_5 != "" && e.creditDetailShow_5 != null ? "" : "\n\n\n\n")
                                : ""
                              : e.studyHours_5 != "" && e.studyHours_5 != null
                                ? "\n\n" + e.studyHours_5 + (e.studyHourstDetailShow_5 != "" && e.studyHourstDetailShow_5 != null ? "" : "\n\n\n\n")
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_5 != "" && e.creditDetailShow_5 != null
                                ? "\n" + (e.creditShow_5 != "" && e.creditShow_5 != null ? "" : "\n") + e.creditDetailShow_5 + "\n\n\n\n"
                                : ""
                              : e.studyHourstDetailShow_5 != "" && e.studyHourstDetailShow_5 != null
                                ? "\n" + (e.studyHours_5 != "" && e.studyHours_5 != null ? "" : "\n") + e.studyHourstDetailShow_5 + "\n\n\n\n"
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_6 != "" && e.creditShow_6 != null
                                ? "\n\n" + e.creditShow_6
                                : "\n"
                              : e.studyHours_6 != "" && e.studyHours_6 != null
                                ? "\n\n" + e.studyHours_6
                                : "\n"
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_6 != "" && e.creditDetailShow_6 != null
                                ? "\n" + e.creditDetailShow_6
                                : ""
                              : e.studyHourstDetailShow_6 != "" && e.studyHourstDetailShow_6 != null
                                ? "\n" + e.studyHourstDetailShow_6
                                : ""
                              }`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${e.gradeShow_5 != "" && e.gradeShow_5 != null
                              ? "\n\n" + e.gradeShow_5 + (e.gradeDetailShow_5 != "" && e.gradeDetailShow_5 != null ? "" : "\n\n\n\n")
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_5 != "" && e.gradeDetailShow_5 != null
                              ? "\n" + (e.gradeShow_5 != "" && e.gradeShow_5 != null ? "" : "\n") + e.gradeDetailShow_5 + "\n\n\n\n"
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeShow_6 != "" && e.gradeShow_6 != null ? "\n\n" + e.gradeShow_6 : "\n"}`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_6 != "" && e.gradeDetailShow_6 != null ? "\n" + e.gradeDetailShow_6 : ""}`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                    ],
                    [
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {
                        text: "(.......................................................................)\nนายทะเบียน",
                        margin: [0, 22, 0, 0],
                        alignment: "center",
                        colSpan: 3,
                      },
                      {},
                      {},
                    ],
                  ],
                },
              },
              {
                text: `${e.school_name != "" && e.school_name != null ? e.school_name.substring(8, e.school_name.length) : "-"}`,
                margin: [55, -732, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: "องค์การบริหารส่วนจังหวัดนครราชสีมา",
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.tambons_name != "" && e.tambons_name != null ? e.tambons_name : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.first_name != "" && e.first_name != null ? e.titleStudent + e.first_name : "-"}`,
                margin: [285, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.amphures_name != "" && e.amphures_name != null ? e.amphures_name : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.last_name != "" && e.last_name != null ? e.last_name : "-"}`,
                margin: [285, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.provinces_name != "" && e.provinces_name != null ? e.provinces_name : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.student_code != "" && e.student_code != null ? e.student_code : "-"}`,
                margin: [330, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.area != "" && e.area != null ? e.area : "-"}`,
                margin: [100, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.id_card != "" && e.id_card != null ? e.id_card : "-"}`,
                margin: [330, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.date_start != "" && e.date_start != null ? e.date_start : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.birthday != "" && e.birthday != null ? parseInt(e.birthday.substring(8, e.birthday.length)) : "-"}`,
                margin: [285, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.monthShow != "" && e.monthShow != null ? e.monthShow : "-"}`,
                margin: [335, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.birthday != "" && e.birthday != null ? e.birthday.substring(0, 4) : "-"}`,
                margin: [410, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.school_original != "" && e.school_original != null ? e.school_original : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.sexStudent != "" && e.sexStudent != null ? e.sexStudent : "-"}`,
                margin: [265, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.nationalityShow != "" && e.nationalityShow != null ? e.nationalityShow : "-"}`,
                margin: [333, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.religion != "" && e.religion != null ? e.religion : "-"}`,
                margin: [405, -13.5, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.province_school_original != "" && e.province_school_original != null ? e.province_school_original : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.name_parent_1 != "" && e.name_parent_1 != null ? e.name_parent_1 : "-"}`,
                margin: [320, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.year_class_name != "" && e.year_class_name != null ? e.year_class_name : "-"}`,
                margin: [65, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.name_parent_2 != "" && e.name_parent_2 != null ? e.name_parent_2 : "-"}`,
                margin: [320, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },

              // ด้านหลัง  .substring(0, 4)
              {
                text: "ผลการประเมินกิจกรรมพัฒนาผู้เรียน",
                fontSize: 14,
                alignment: "center",
                bold: true,
                pageBreak: "before",
                margin: [0, 45, 0, 5],
              },
              {
                widths: "auto",
                table: {
                  widths: [137.4, 10, 10, 137.4, 10, 10, 137.5, 10, 10],
                  heights: ["auto", 200],
                  body: [
                    [
                      {
                        text: "กิจกรรม",
                        fontSize: 14,
                        bold: true,
                        alignment: "center",
                        margin: [0, 3, 0, 0],
                      },
                      {
                        image: base64imgHourtime,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgResults,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "กิจกรรม",
                        fontSize: 14,
                        bold: true,
                        alignment: "center",
                        margin: [0, 3, 0, 0],
                      },
                      {
                        image: base64imgHourtime,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgResults,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "กิจกรรม",
                        fontSize: 14,
                        bold: true,
                        alignment: "center",
                        margin: [0, 3, 0, 0],
                      },
                      {
                        image: base64imgHourtime,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgResults,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                    ],
                    [
                      {
                        text: [
                          {
                            text: `${this.state.year_show[0] != "" && this.state.year_show[0] != null &&
                              e.activityShow_1 != "" && e.activityShow_1 != null ?
                              "ปีการศึกษา " + this.state.year_show[0] : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_1 != "" && e.activityShow_1 != null ? "\nภาคเรียนที่ 1" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_1 != "" && e.activityShow_1 != null ? e.activityShow_1 : ""}`,
                          },
                          {
                            text: `${e.activityShow_2 != "" && e.activityShow_2 != null
                              ? e.activityShow_1 != "" && e.activityShow_1 != null
                                ? "\n\nภาคเรียนที่ 2"
                                : "\nภาคเรียนที่ 2"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_2 != "" && e.activityShow_2 != null ? e.activityShow_2 : ""}`,
                          },
                        ],
                        style: "fontBackData",
                      },
                      {
                        text: [
                          {
                            text: `${e.hr_amountShow_1 != "" && e.hr_amountShow_1 != null ? "\n" + e.hr_amountShow_1 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.hr_amountShow_2 != "" && e.hr_amountShow_2 != null
                              ? e.hr_amountShow_1 != "" && e.hr_amountShow_1 != null
                                ? "\n\n" + e.hr_amountShow_2
                                : "\n" + e.hr_amountShow_2
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${e.activityScoreShow_1 != "" && e.activityScoreShow_1 != null ? "\n" + e.activityScoreShow_1 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.activityScoreShow_2 != "" && e.activityScoreShow_2 != null
                              ? e.activityScoreShow_1 != "" && e.activityScoreShow_1 != null
                                ? "\n\n" + e.activityScoreShow_2
                                : "\n" + e.activityScoreShow_2
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${this.state.year_show[1] != "" && this.state.year_show[1] != null &&
                              e.activityShow_3 != "" && e.activityShow_3 != null ?
                              "ปีการศึกษา " + this.state.year_show[1] : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_3 != "" && e.activityShow_3 != null ? "\nภาคเรียนที่ 1" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_3 != "" && e.activityShow_3 != null ? e.activityShow_3 : ""}`,
                          },
                          {
                            text: `${e.activityShow_4 != "" && e.activityShow_4 != null
                              ? e.activityShow_3 != "" && e.activityShow_3 != null
                                ? "\n\nภาคเรียนที่ 2"
                                : "\nภาคเรียนที่ 2"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_4 != "" && e.activityShow_4 != null ? e.activityShow_4 : ""}`,
                          },
                        ],
                        style: "fontBackData",
                      },
                      {
                        text: [
                          {
                            text: `${e.hr_amountShow_3 != "" && e.hr_amountShow_3 != null ? "\n" + e.hr_amountShow_3 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.hr_amountShow_4 != "" && e.hr_amountShow_4 != null
                              ? e.hr_amountShow_3 != "" && e.hr_amountShow_3 != null
                                ? "\n\n" + e.hr_amountShow_4
                                : "\n" + e.hr_amountShow_4
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${e.activityScoreShow_3 != "" && e.activityScoreShow_3 != null ? "\n" + e.activityScoreShow_3 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.activityScoreShow_4 != "" && e.activityScoreShow_4 != null
                              ? e.activityScoreShow_3 != "" && e.activityScoreShow_3 != null
                                ? "\n\n" + e.activityScoreShow_4
                                : "\n" + e.activityScoreShow_4
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${this.state.year_show[2] != "" && this.state.year_show[2] != null &&
                              e.activityShow_5 != "" && e.activityShow_5 != null ?
                              "ปีการศึกษา " + this.state.year_show[2] : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_5 != "" && e.activityShow_5 != null ? "\nภาคเรียนที่ 1" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_5 != "" && e.activityShow_5 != null ? e.activityShow_5 : ""}`,
                          },
                          {
                            text: `${e.activityShow_6 != "" && e.activityShow_6 != null
                              ? e.activityShow_5 != "" && e.activityShow_5 != null
                                ? "\n\nภาคเรียนที่ 2"
                                : "\nภาคเรียนที่ 2"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_6 != "" && e.activityShow_6 != null ? e.activityShow_6 : ""}`,
                          },
                        ],
                        style: "fontBackData",
                      },
                      {
                        text: [
                          {
                            text: `${e.hr_amountShow_5 != "" && e.hr_amountShow_5 != null ? "\n" + e.hr_amountShow_5 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.hr_amountShow_6 != "" && e.hr_amountShow_6 != null
                              ? e.hr_amountShow_5 != "" && e.hr_amountShow_5 != null
                                ? "\n\n" + e.hr_amountShow_6
                                : "\n" + e.hr_amountShow_6
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${e.activityScoreShow_5 != "" && e.activityScoreShow_5 != null ? "\n" + e.activityScoreShow_5 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.activityScoreShow_6 != "" && e.activityScoreShow_6 != null
                              ? e.activityScoreShow_5 != "" && e.activityScoreShow_5 != null
                                ? "\n\n" + e.activityScoreShow_6
                                : "\n" + e.activityScoreShow_6
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                    ],
                  ],
                },
              },
              {
                widths: "auto",
                margin: [0, 5, 0, 0],
                table: {
                  widths: [302, 50, "auto", 72, "auto", "auto", "auto", 17],
                  heights: [
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                  ],
                  body: [
                    [
                      {
                        text: "สรุปผลการประเมิน",
                        alignment: "center",
                        style: "fontBackData",
                        bold: true,
                        rowSpan: 2,
                      },
                      {
                        text: "ผลการตัดสิน",
                        style: "fontBackData",
                        bold: true,
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: "กลุ่มสาระการเรียนรู้",
                        style: "fontBackData",
                        bold: true,
                        alignment: "center",
                        margin: [0, 10, 0, 15],
                        rowSpan: 3,
                        colSpan: 2,
                      },
                      {},
                      {
                        image: base64imgTotalcredits,
                        width: 16,
                        height: 26,
                        margin: [0, 5, 0, 0],
                        alignment: "center",
                        rowSpan: 3,
                        colSpan: 3,
                      },
                      {},
                      {},
                      {
                        image: base64imgGPA,
                        width: 17,
                        height: 28,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                        rowSpan: 3,
                      },
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [
                      {
                        ol: [
                          {
                            text: [
                              {
                                text: "จำนวนหน่วยกิตรายวิชาพื้นฐานที่เรียน............................................",
                              },
                              {
                                text: "ได้.........................................\n",
                              },
                              {
                                text: "จำนวนหน่วยกิตรายวิชาเพิ่มเติมที่เรียน...........................................",
                              },
                              {
                                text: "ได้..........................................",
                              },
                            ],
                            style: "fontBackData",
                          },
                          {
                            text: [
                              {
                                text: "ผลการประเมินการอ่าน คิดวิเคราะห์ และเขียน..............................",
                                style: "fontBackData",
                              },
                              {
                                text: "ได้.........................................",
                                style: "fontBackData",
                              },
                            ],
                          },
                          {
                            text: [
                              {
                                text: "ผลการประเมินคุณลักษณะอันพึงประสงค์.......................................",
                                style: "fontBackData",
                              },
                              {
                                text: "ได้.........................................",
                                style: "fontBackData",
                              },
                            ],
                          },
                          {
                            text: [
                              {
                                text: "ผลการประเมินกิจกรรมพัฒนาผู้เรียน...............................................",
                                style: "fontBackData",
                              },
                              {
                                text: "ได้.........................................",
                                style: "fontBackData",
                              },
                            ],
                          },
                        ],
                        style: "fontBackData",
                        rowSpan: 2,
                      },
                      {
                        text: ".........................\n.........................\n.........................\n.........................\n.........................",
                        rowSpan: 2,
                        style: "fontBackData",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [
                      {},
                      {},
                      {
                        text: `${e.group_name_show != "" && e.group_name_show != null ? e.group_name_show : ""}`,
                        colSpan: 2,
                        rowSpan: 5,
                        fontSize: 10,
                      },
                      {},
                      {
                        text: `${e.total_credit_group_show != "" && e.total_credit_group_show != null
                          ? e.total_credit_group_show.substring(1, e.total_credit_group_show.length)
                          : ""
                          }`,
                        rowSpan: 5,
                        colSpan: 3,
                        alignment: "center",
                        fontSize: 10,
                      },
                      {},
                      {},
                      {
                        text: `${e.total_grade_group_show != "" && e.total_grade_group_show != null
                          ? e.total_grade_group_show.substring(1, e.total_grade_group_show.length)
                          : ""
                          }`,
                        rowSpan: 5,
                        alignment: "center",
                        fontSize: 10,
                      },
                    ],
                    [
                      {
                        text: [
                          {
                            text: "วันอนุมัติการจบ.................................................................................................................................................\n",
                          },
                          {
                            text: "วันออกจากโรงเรียน...........................................................................................................................................\n",
                          },
                          {
                            text: "สาเหตุการออกจากโรงเรียน...............................................................................................................................\n",
                          },
                        ],
                        style: "fontBackData",
                        rowSpan: 2,
                        colSpan: 2,
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [
                      {
                        text: "ผลการทดสอบระดับชาติ\n\n\n\n\n\n\n",
                        rowSpan: 4,
                        colSpan: 2,
                        bold: true,
                        style: "fontBackData",
                        alignment: "center",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [
                      {},
                      {},
                      {
                        text: `${this.state.reason_leaving_school_id != 4 ? "ผลการเรียนเฉลี่ยตลอดการศึกษา" : "ผลการเรียนรวมเฉลี่ย"}   `,
                        colSpan: 2,
                        fontSize: 10,
                        alignment: "center",
                        bold: true,
                      },
                      {},
                      {
                        text: `${e.totalSum_credit != "" && e.totalSum_credit != null ? e.totalSum_credit : ""}`,
                        colSpan: 3,
                        alignment: "center",
                        fontSize: 10,
                      },
                      {},
                      {},
                      {
                        text: `${e.sum_grade_max != "" && e.sum_grade_max != null
                          ? e.sum_grade_max != "" && e.sum_grade_max != null
                            ? isNaN(e.sum_grade_max)
                              ? ""
                              : e.sum_grade_max
                            : ""
                          : ""
                          }`,

                        alignment: "center",
                        fontSize: 10,
                      },
                    ],
                    [
                      {},
                      {},
                      {
                        text: [
                          {
                            text: "\n\n\n\n(............................................................)\n",
                          },
                          { text: "นายทะเบียน\n\n\n\n" },
                          {
                            text: "(............................................................)\n\n\n",
                          },
                          {
                            text: "วันที่.........................................................",
                          },
                        ],
                        colSpan: 6,
                        rowSpan: 4,
                        alignment: "center",
                        style: "fontBackData",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [
                      {
                        text: [
                          {
                            text: "สัดส่วนผลการเรียนและผลการทดสอบระดับชาติ\n",
                            alignment: "center",
                            bold: true,
                            style: "fontBackData",
                          },
                          {
                            text: "1. ร้อยละ................ของผลการเรียนเฉลี่ยตลอดการศึกษา                                      = .............................\n",
                          },
                          {
                            text: "2. ร้อยละ................ของผลการทดสอบทางการศึกษาระดับชาติขั้นพื้นฐาน                  = .............................\n",
                          },
                          {
                            text: "ผลการเรียนเฉลี่ยนรวม                                                                               = .............................\n",
                          },
                        ],
                        rowSpan: 2,
                        colSpan: 2,
                        style: "fontBackData",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [
                      {
                        text: [
                          {
                            text: "เกณฑ์การประเมินของสถานศึกษา\n",
                            alignment: "center",
                            bold: true,
                            style: "fontBackData",
                          },
                          {
                            text: "เกณฑ์การจบศึกษาระดับมัธยมศึกษาตอนต้น\n",
                            bold: true,
                          },
                          {
                            text:
                              "1. ผู้เรียนเรียนรายวิชาพื้นฐาน " +
                              parseFloat(e.total_creditSum).toFixed(1) +
                              " หน่วยกิต และรายวิชาเพิ่มเติมไม่น้อยกว่า " +
                              parseFloat(e.total_creditSumDetail).toFixed(1) +
                              " หน่วยกิต\n",
                          },
                          {
                            text:
                              "2. ผู้เรียนต้องได้หน่วยกิตตลอดหลักสูตรไม่น้อยกว่า " +
                              parseFloat(e.total_creditSum + e.total_creditSumDetail).toFixed(1) +
                              " หน่วยกิต โดยเป็นรายวิชาพื้นฐาน " +
                              parseFloat(e.total_creditSum).toFixed(1) +
                              " หน่วยกิต\nและรายวิชาเพิ่มเติมไม่น้อยกว่า " +
                              parseFloat(e.total_creditSumDetail).toFixed(1) +
                              " หน่วยกิต\n",
                          },
                          {
                            text: "3. ผู้เรียนต้องมีผลการประเมินการอ่าน คิดวิเคราะห์และเขียน ได้ระดับคุณภาพดีเยี่ยม หรือดี หรือผ่าน\n",
                          },
                          {
                            text: "4. ผู้เรียนต้องประเมินคุณลักษณะอันพึงประสงค์ ได้ระดับคุณภาพดีเยี่ยม หรือดี หรือผ่าน\n",
                          },
                          {
                            text: '5. ผู้เรียนต้องปฏิบัติกิจกรรมพัฒนาผู้เรียน และมีผลการประเมินกิจกรรม "ผ" ในทุกกิจกรรมพัฒนาผู้เรียน\n',
                          },
                          {
                            text: "คำอธิบายระดับผลการเรียนรายวิชา\n",
                            bold: true,
                          },
                          {
                            text: "4    หมายถึง    ดีเยี่ยม                                     2     หมายถึง    ปานกลาง\n",
                          },
                          {
                            text: "3.5  หมายถึง    ดีมาก                                      1.5   หมายถึง    พอใช้\n",
                          },
                          {
                            text: "3    หมายถึง    ดี                                           1      หมายถึง    ผ่านเกณฑ์ขั้นต่ำ\n",
                          },
                          {
                            text: "2.5  หมายถึง    ค่อนข้างดี                                 0      หมายถึง    ต่ำกว่าเกณฑ์\n\n",
                          },
                        ],
                        rowSpan: 5,
                        colSpan: 2,
                        style: "fontBackData",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [
                      {},
                      {},
                      {
                        text:
                          "หมายเหตุ     " +
                          `${this.state.export_status_id != "" && this.state.export_status_id == 2
                            ? e.exportStatus + "\n\n\n\n\n\n\n\n\n\n\n"
                            : "\n\n\n\n\n\n\n\n\n\n\n"
                          }`,
                        colSpan: 6,
                        rowSpan: 4,
                        style: "fontBackData",
                        bold: true,
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                  ],
                },
              },
              {
                text: `${e.total_creditSum != "" && e.total_creditSum != null ? parseFloat(e.total_creditSum).toFixed(1) : "-"}`,
                margin: [180, -469, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${(e.total_credit != "" && e.total_credit != null) || e.total_credit == 0 ? parseFloat(e.total_credit).toFixed(1) : "-"}`,
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${((e.total_credit != "" && e.total_credit != null) || e.total_credit == 0) && e.total_creditSum != "" && e.total_creditSum != null
                  ? e.total_credit >= e.total_creditSum
                    ? "ผ่าน"
                    : "ไม่ผ่าน"
                  : "-"
                  }`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${e.total_creditSumDetail != "" && e.total_creditSumDetail != null ? parseFloat(e.total_creditSumDetail).toFixed(1) : "-"}`,
                margin: [180, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${(e.total_creditDetail != "" && e.total_creditDetail != null) || e.total_creditDetail == 0
                  ? parseFloat(e.total_creditDetail).toFixed(1)
                  : "-"
                  }`,
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${((e.total_creditDetail != "" && e.total_creditDetail != null) || e.total_creditDetail == 0) &&
                  e.total_creditSumDetail != "" &&
                  e.total_creditSumDetail != null
                  ? e.total_creditDetail >= e.total_creditSumDetail
                    ? "ผ่าน"
                    : "ไม่ผ่าน"
                  : "-"
                  }`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `-`,
                margin: [180, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: (() => {
                  switch (this.state.maxScoreReadAnalysis) {
                    case 0:
                      return "ไม่ผ่าน";
                    case 1:
                      return "ผ่าน";
                    case 2:
                      return "ดี";
                    case 3:
                      return "ดีเยี่ยม";

                    default:
                      return "-";
                  }
                })(),
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${this.state.maxScoreReadAnalysis != "" && this.state.maxScoreReadAnalysis != null
                  ? this.state.maxScoreReadAnalysis != 0
                    ? "ผ่าน"
                    : "ไผ่ผ่าน"
                  : "-"
                  }`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `-`,
                margin: [180, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: (() => {
                  switch (this.state.maxScoreCharacteristics) {
                    case 0:
                      return "ไม่ผ่าน";
                    case 1:
                      return "ผ่าน";
                    case 2:
                      return "ดี";
                    case 3:
                      return "ดีเยี่ยม";

                    default:
                      return "-";
                  }
                })(),
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${this.state.maxScoreCharacteristics != "" && this.state.maxScoreCharacteristics != null
                  ? this.state.maxScoreCharacteristics != 0
                    ? "ผ่าน"
                    : "ไผ่ผ่าน"
                  : "-"
                  }`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [180, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${e.status_activity != "" && e.status_activity != null ? e.status_activity : "-"}`,
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${e.status_activity != "" && e.status_activity != null ? e.status_activity : "-"}`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${this.state.id_check_student_end == "1"
                  ? e.approve_date != "" && e.approve_date != null
                    ? this._formatDateThai(e.approve_date)
                    : "-"
                  : "-"
                  }`,
                // text: `${e.approve_date != "" ? this._formatDateThai(e.approve_date) : "-"}`,
                margin: [130, 5, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${this.state.id_check_student_end == "1"
                  ? this._formatDateThai(e.approve_date)
                  : this.state.leave_school_date != "" && this.state.leave_school_date != null
                    ? this._formatDateThai(this.state.leave_school_date)
                    : "-"
                  }`,
                // text: `${this.state.leave_school_date != "" ? this._formatDateThai(this.state.leave_school_date) : "-"}`,
                margin: [130, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${e.schoolEnd != "" && e.schoolEnd != null
                  ? e.total_credit >= e.total_creditSum && e.total_creditDetail >= e.total_creditSumDetail
                    ? e.schoolEnd
                    : "ไม่จบการศึกษา"
                  : "-"
                  }`,
                margin: [130, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [50, 116, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [310, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [50, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [310, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [310, 0, 0, 0],
                style: "fontBackData",
              },
            ],
            styles: {
              header: {
                fontSize: 18,
              },
              fontheader: {
                fontSize: 12,
              },
              fontcontent: {
                fontSize: 12,
                lineHeight: 0.9,
              },
              fontData: {
                fontSize: 10,
                lineHeight: 0.9,
              },
              fontBackData: {
                fontSize: 12,
                lineHeight: 1,
              },
              verticalText: {
                // Apply any other styles to customize the appearance of the rotated text
                rotation: 180,
              },
            },
            defaultStyle: {
              // alignment: 'justify',
              font: "THSarabun",
            },
          };

          let ftCheckUUID = this.state.uuidCheckLoad.filter((item) => item.student_table_uuid == e.student_table_uuid);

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
            // pdfDocGenerator.download(`${e.student_code}-${e.first_name}-${e.last_name}` + "-ปพ1.pdf");
            pdfDocGenerator.open();
            // pdfDocGenerator.print();
          }
          // if ((index + 1) == this.state.newDataStudent.length && this.state.uuidCheckLoad != "" && this.state.uuidCheckLoad != null) {
          //   let res = await export_PP1_model.updateExportStudentStatusBy({
          //     studentObject: this.state.uuidCheckLoad,
          //   }).then((v) => {
          //     this._fetchData();
          //   });
          // }
        });
      } else if (this.state.export_status_id == 2) {
        this.state.newDataStudent.forEach(async (e, index) => {
          let docDefinition = {
            pageSize: "A4",
            pageMargins: [20, 20, 20, 20],
            content: [
              // ด้านหน้า
              {
                text: "โรงเรียน..........................................................................................................................................................................................................",
                style: "fontheader",
                bold: true,
                margin: [0, 80, 0, 0],
              },
              {
                text: "สังกัด..............................................................................................................................................................................................................",
                style: "fontheader",
                // margin: [0,-13,0,0],
                bold: true,
              },
              {
                text: "ตำบล/แขวง.................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อ..............................................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "อำเภอ/เขต...................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อสกุล.......................................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "จังหวัด.........................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เลขประจำตัวนักเรียน.................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "สำนักงานเขตพื้นที่การศึกษา........................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เลขประจำตัวประชาชน.............................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "วันเข้าเรียน..................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เกิดวันที่.....................เดือน............................พ.ศ......................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "โรงเรียนเดิม.................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เพศ......................สัญชาติ..........................ศาสนา.....................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "จังหวัด.........................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อ-ชื่อสกุลบิดา..........................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "ชั้นเรียนสุดท้าย............................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อ-ชื่อสกุลมารดา......................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                image: base64prof,
                width: 90,
                height: 110,
                margin: [460, -125, 0, 0],
              },
              {
                text: "ผลการเรียนรายวิชา",
                alignment: "center",
                margin: [0, 20, 0, 0],
                fontSize: 14,
                bold: true,
              },
              {
                style: "fontheader",
                widths: "auto",
                table: {
                  style: "fontcontent",
                  widths: ["*", 10, 10, "*", 10, 10, "*", 10, 10],
                  heights: [30, 470, 60],
                  bold: true,
                  body: [
                    [
                      {
                        text: "รหัส / รายวิชา",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: this.state.reason_leaving_school_id != 4 ? base64imgCredit : base64imgHourtime,
                        width: this.state.reason_leaving_school_id != 4 ? 8 : 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgGrade,
                        width: 8,
                        height: 28,
                        margin: [0, 1, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "รหัส / รายวิชา",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: this.state.reason_leaving_school_id != 4 ? base64imgCredit : base64imgHourtime,
                        width: this.state.reason_leaving_school_id != 4 ? 8 : 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgGrade,
                        width: 8,
                        height: 28,
                        margin: [0, 1, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "รหัส / รายวิชา",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: this.state.reason_leaving_school_id != 4 ? base64imgCredit : base64imgHourtime,
                        width: this.state.reason_leaving_school_id != 4 ? 8 : 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgGrade,
                        width: 8,
                        height: 28,
                        margin: [0, 1, 0, 0],
                        alignment: "center",
                      },
                    ],
                    [
                      {
                        text: [
                          {
                            text: `${(e.subjectShow_1 != "" && e.subjectShow_1 != null) || (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[0] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                  : "1") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_1 != "" && e.subjectShow_1 != null) || (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null)
                              ? "ภาคเรียนที่ 1\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_1 != "" && e.subjectShow_1 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_1 != "" && e.subjectShow_1 != null
                              ? e.subjectShow_1 + (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null ? "" : "\n\n\n")
                              : ""
                              }`,
                          },
                          {
                            text: `${e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null ? e.subjectDetailShow_1 + "\n\n\n" : ""}`,
                          },
                          {
                            text: `${(e.subjectShow_2 != "" && e.subjectShow_2 != null) || (e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[0] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                  : "1") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_2 != "" && e.subjectShow_2 != null) || (e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null)
                              ? "ภาคเรียนที่ 2\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_2 != "" && e.subjectShow_2 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_2 != "" && e.subjectShow_2 != null ? e.subjectShow_2 : ""}`,
                          },
                          {
                            text: `${e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null ? e.subjectDetailShow_2 + "\n\n\n" : ""}`,
                          },

                          // {
                          //   text: "ปีการศึกษา " + this.state.year_show[0] + " ชั้นมัธยมศึกษาปีที่ 1\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 1\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          // text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n\n\n",
                          // },

                          // {
                          //   text: "ปีการศึกษา " + this.state.year_show[0] + " ชั้นมัธยมศึกษาปีที่ 1\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 2\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1",
                          // },
                        ],
                        style: "fontData",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_1 != "" && e.creditShow_1 != null
                                ? "\n\n" + e.creditShow_1 + (e.creditDetailShow_1 != "" && e.creditDetailShow_1 != null ? "" : "\n\n\n\n")
                                : ""
                              : e.studyHours_1 != "" && e.studyHours_1 != null
                                ? "\n\n" + e.studyHours_1 + (e.studyHourstDetailShow_1 != "" && e.studyHourstDetailShow_1 != null ? "" : "\n\n\n\n")
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_1 != "" && e.creditDetailShow_1 != null
                                ? "\n" + (e.creditShow_1 != "" && e.creditShow_1 != null ? "" : "\n") + e.creditDetailShow_1 + "\n\n\n\n"
                                : ""
                              : e.studyHourstDetailShow_1 != "" && e.studyHourstDetailShow_1 != null
                                ? "\n" + (e.studyHours_1 != "" && e.studyHours_1 != null ? "" : "\n") + e.studyHourstDetailShow_1 + "\n\n\n\n"
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_2 != "" && e.creditShow_2 != null
                                ? "\n\n" + e.creditShow_2
                                : "\n"
                              : e.studyHours_2 != "" && e.studyHours_2 != null
                                ? "\n\n" + e.studyHours_2
                                : "\n"
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_2 != "" && e.creditDetailShow_2 != null
                                ? "\n" + e.creditDetailShow_2
                                : ""
                              : e.studyHourstDetailShow_2 != "" && e.studyHourstDetailShow_2 != null
                                ? "\n" + e.studyHourstDetailShow_2
                                : ""
                              }`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${e.gradeShow_1 != "" && e.gradeShow_1 != null
                              ? "\n\n" + e.gradeShow_1 + (e.gradeDetailShow_1 != "" && e.gradeDetailShow_1 != null ? "" : "\n\n\n\n")
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_1 != "" && e.gradeDetailShow_1 != null
                              ? "\n" + (e.gradeShow_1 != "" && e.gradeShow_1 != null ? "" : "\n") + e.gradeDetailShow_1 + "\n\n\n\n"
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeShow_2 != "" && e.gradeShow_2 != null ? "\n\n" + e.gradeShow_2 : "\n"}`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_2 != "" && e.gradeDetailShow_2 != null ? "\n" + e.gradeDetailShow_2 : ""}`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${(e.subjectShow_3 != "" && e.subjectShow_3 != null) || (e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[1] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_3 != "" && e.subjectShow_3 != null) || (e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null)
                              ? "ภาคเรียนที่ 1\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_3 != "" && e.subjectShow_3 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_3 != "" && e.subjectShow_3 != null
                              ? e.subjectShow_3 + (e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null ? "" : "\n\n\n")
                              : ""
                              }`,
                          },
                          {
                            text: `${e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null ? e.subjectDetailShow_3 + "\n\n\n" : ""}`,
                          },
                          {
                            text: `${(e.subjectShow_4 != "" && e.subjectShow_4 != null) || (e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[1] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_4 != "" && e.subjectShow_4 != null) || (e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null)
                              ? "ภาคเรียนที่ 2\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_4 != "" && e.subjectShow_4 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_4 != "" && e.subjectShow_4 != null ? e.subjectShow_4 : ""}`,
                          },
                          {
                            text: `${e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null ? e.subjectDetailShow_4 + "\n\n\n" : ""}`,
                          },

                          // {
                          //   text: "ปีการศึกษา 2564 ชั้นมัธยมศึกษาปีที่ 2\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 1\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n\n\n",
                          // },
                          // {
                          //   text: "ปีการศึกษา 2564 ชั้นมัธยมศึกษาปีที่ 2\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 2\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1",
                          // },
                        ],
                        style: "fontData",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_3 != "" && e.creditShow_3 != null
                                ? "\n\n" + e.creditShow_3 + (e.creditDetailShow_3 != "" && e.creditDetailShow_3 != null ? "" : "\n\n\n\n")
                                : ""
                              : e.studyHours_3 != "" && e.studyHours_3 != null
                                ? "\n\n" + e.studyHours_3 + (e.studyHourstDetailShow_3 != "" && e.studyHourstDetailShow_3 != null ? "" : "\n\n\n\n")
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_3 != "" && e.creditDetailShow_3 != null
                                ? "\n" + (e.creditShow_3 != "" && e.creditShow_3 != null ? "" : "\n") + e.creditDetailShow_3 + "\n\n\n\n"
                                : ""
                              : e.studyHourstDetailShow_3 != "" && e.studyHourstDetailShow_3 != null
                                ? "\n" + (e.studyHours_3 != "" && e.studyHours_3 != null ? "" : "\n") + e.studyHourstDetailShow_3 + "\n\n\n\n"
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_4 != "" && e.creditShow_4 != null
                                ? "\n\n" + e.creditShow_4
                                : "\n"
                              : e.studyHours_4 != "" && e.studyHours_4 != null
                                ? "\n\n" + e.studyHours_4
                                : "\n"
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_4 != "" && e.creditDetailShow_4 != null
                                ? "\n" + e.creditDetailShow_4
                                : ""
                              : e.studyHourstDetailShow_4 != "" && e.studyHourstDetailShow_4 != null
                                ? "\n" + e.studyHourstDetailShow_4
                                : ""
                              }`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${e.gradeShow_3 != "" && e.gradeShow_3 != null
                              ? "\n\n" + e.gradeShow_3 + (e.gradeDetailShow_3 != "" && e.gradeDetailShow_3 != null ? "" : "\n\n\n\n")
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_3 != "" && e.gradeDetailShow_3 != null
                              ? "\n" + (e.gradeShow_3 != "" && e.gradeShow_3 != null ? "" : "\n") + e.gradeDetailShow_3 + "\n\n\n\n"
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeShow_4 != "" && e.gradeShow_4 != null ? "\n\n" + e.gradeShow_4 : "\n"}`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_4 != "" && e.gradeDetailShow_4 != null ? "\n" + e.gradeDetailShow_4 : ""}`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${(e.subjectShow_5 != "" && e.subjectShow_5 != null) || (e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[2] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_5 != "" && e.subjectShow_5 != null) || (e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null)
                              ? "ภาคเรียนที่ 1\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_5 != "" && e.subjectShow_5 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_5 != "" && e.subjectShow_5 != null
                              ? e.subjectShow_5 + (e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null ? "" : "\n\n\n")
                              : ""
                              }`,
                          },
                          {
                            text: `${e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null ? e.subjectDetailShow_5 + "\n\n\n" : ""}`,
                          },
                          {
                            text: `${(e.subjectShow_6 != "" && e.subjectShow_6 != null) || (e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[2] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_6 != "" && e.subjectShow_6 != null) || (e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null)
                              ? "ภาคเรียนที่ 2\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_6 != "" && e.subjectShow_6 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_6 != "" && e.subjectShow_6 != null ? e.subjectShow_6 : ""}`,
                          },
                          {
                            text: `${e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null ? e.subjectDetailShow_6 + "\n\n\n" : ""}`,
                          },

                          // {
                          //   text: "ปีการศึกษา 2565 ชั้นมัธยมศึกษาปีที่ 3\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 1\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n\n\n",
                          // },
                          // {
                          //   text: "ปีการศึกษา 2565 ชั้นมัธยมศึกษาปีที่ 3\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 2  \n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1",
                          // },
                        ],
                        style: "fontData",
                      },
                      {
                        text: [
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_5 != "" && e.creditShow_5 != null
                                ? "\n\n" + e.creditShow_5 + (e.creditDetailShow_5 != "" && e.creditDetailShow_5 != null ? "" : "\n\n\n\n")
                                : ""
                              : e.studyHours_5 != "" && e.studyHours_5 != null
                                ? "\n\n" + e.studyHours_5 + (e.studyHourstDetailShow_5 != "" && e.studyHourstDetailShow_5 != null ? "" : "\n\n\n\n")
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_5 != "" && e.creditDetailShow_5 != null
                                ? "\n" + (e.creditShow_5 != "" && e.creditShow_5 != null ? "" : "\n") + e.creditDetailShow_5 + "\n\n\n\n"
                                : ""
                              : e.studyHourstDetailShow_5 != "" && e.studyHourstDetailShow_5 != null
                                ? "\n" + (e.studyHours_5 != "" && e.studyHours_5 != null ? "" : "\n") + e.studyHourstDetailShow_5 + "\n\n\n\n"
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_6 != "" && e.creditShow_6 != null
                                ? "\n\n" + e.creditShow_6
                                : "\n"
                              : e.studyHours_6 != "" && e.studyHours_6 != null
                                ? "\n\n" + e.studyHours_6
                                : "\n"
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_6 != "" && e.creditDetailShow_6 != null
                                ? "\n" + e.creditDetailShow_6
                                : ""
                              : e.studyHourstDetailShow_6 != "" && e.studyHourstDetailShow_6 != null
                                ? "\n" + e.studyHourstDetailShow_6
                                : ""
                              }`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: [
                          {
                            text: `${e.gradeShow_5 != "" && e.gradeShow_5 != null
                              ? "\n\n" + e.gradeShow_5 + (e.gradeDetailShow_5 != "" && e.gradeDetailShow_5 != null ? "" : "\n\n\n\n")
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_5 != "" && e.gradeDetailShow_5 != null
                              ? "\n" + (e.gradeShow_5 != "" && e.gradeShow_5 != null ? "" : "\n") + e.gradeDetailShow_5 + "\n\n\n\n"
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeShow_6 != "" && e.gradeShow_6 != null ? "\n\n" + e.gradeShow_6 : "\n"}`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_6 != "" && e.gradeDetailShow_6 != null ? "\n" + e.gradeDetailShow_6 : ""}`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 2,
                      },
                    ],
                    [
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {
                        text: "(.......................................................................)\nนายทะเบียน",
                        margin: [0, 22, 0, 0],
                        alignment: "center",
                        colSpan: 3,
                      },
                      {},
                      {},
                    ],
                  ],
                },
              },
              {
                text: `${e.school_name != "" && e.school_name != null ? e.school_name.substring(8, e.school_name.length) : "-"}`,
                margin: [55, -732, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: "องค์การบริหารส่วนจังหวัดนครราชสีมา",
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.tambons_name != "" && e.tambons_name != null ? e.tambons_name : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.first_name != "" && e.first_name != null ? e.titleStudent + e.first_name : "-"}`,
                margin: [285, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.amphures_name != "" && e.amphures_name != null ? e.amphures_name : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.last_name != "" && e.last_name != null ? e.last_name : "-"}`,
                margin: [285, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.provinces_name != "" && e.provinces_name != null ? e.provinces_name : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.student_code != "" && e.student_code != null ? e.student_code : "-"}`,
                margin: [330, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.area != "" && e.area != null ? e.area : "-"}`,
                margin: [100, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.id_card != "" && e.id_card != null ? e.id_card : "-"}`,
                margin: [330, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.date_start != "" && e.date_start != null ? e.date_start : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.birthday != "" && e.birthday != null ? parseInt(e.birthday.substring(8, e.birthday.length)) : "-"}`,
                margin: [285, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.monthShow != "" && e.monthShow != null ? e.monthShow : "-"}`,
                margin: [335, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.birthday != "" && e.birthday != null ? e.birthday.substring(0, 4) : "-"}`,
                margin: [410, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.school_original != "" && e.school_original != null ? e.school_original : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.sexStudent != "" && e.sexStudent != null ? e.sexStudent : "-"}`,
                margin: [265, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.nationalityShow != "" && e.nationalityShow != null ? e.nationalityShow : "-"}`,
                margin: [333, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.religion != "" && e.religion != null ? e.religion : "-"}`,
                margin: [405, -13.5, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.province_school_original != "" && e.province_school_original != null ? e.province_school_original : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.name_parent_1 != "" && e.name_parent_1 != null ? e.name_parent_1 : "-"}`,
                margin: [320, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.year_class_name != "" && e.year_class_name != null ? e.year_class_name : "-"}`,
                margin: [65, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.name_parent_2 != "" && e.name_parent_2 != null ? e.name_parent_2 : "-"}`,
                margin: [320, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                image: `${this.state.export_status_id == 2 ? base64Garuda : base64Garuda}`,
                width: 45,
                height: 50,
                margin: [0, -210, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 2 ? "ระเบียนแสดงผลการเรียนหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน " + e.head_pp_type : ""}`,
                fontSize: 16,
                bold: true,
                margin: [75, -40, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 2
                  ? "ปพ.1 : " +
                  e.pp_type +
                  "             ชุดที่......................................................เลขที่......................................................"
                  : ""
                  }`,
                fontSize: 14,
                bold: true,
                margin: [75, 10, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 2 ? (e.number_data != "" && e.number_data != null ? e.number_data : "-") : ""}`,
                fontSize: 24,
                bold: true,
                margin: [210, -27, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 2 ? (e.number_no1 != "" && e.number_no1 != null ? e.number_no1 : "-") : ""}`,
                fontSize: 24,
                bold: true,
                margin: [350, -26.4, 0, 0],
              },

              // ด้านหลัง  .substring(0, 4)
              {
                text: "ผลการประเมินกิจกรรมพัฒนาผู้เรียน",
                fontSize: 14,
                alignment: "center",
                bold: true,
                pageBreak: "before",
                margin: [0, 45, 0, 5],
              },
              {
                widths: "auto",
                table: {
                  widths: [137.4, 10, 10, 137.4, 10, 10, 137.5, 10, 10],
                  heights: ["auto", 200],
                  body: [
                    [
                      {
                        text: "กิจกรรม",
                        fontSize: 14,
                        bold: true,
                        alignment: "center",
                        margin: [0, 3, 0, 0],
                      },
                      {
                        image: base64imgHourtime,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgResults,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "กิจกรรม",
                        fontSize: 14,
                        bold: true,
                        alignment: "center",
                        margin: [0, 3, 0, 0],
                      },
                      {
                        image: base64imgHourtime,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgResults,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "กิจกรรม",
                        fontSize: 14,
                        bold: true,
                        alignment: "center",
                        margin: [0, 3, 0, 0],
                      },
                      {
                        image: base64imgHourtime,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgResults,
                        width: 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                    ],
                    [
                      {
                        text: [
                          {
                            text: `${this.state.year_show[0] != "" && this.state.year_show[0] != null &&
                              e.activityShow_1 != "" && e.activityShow_1 != null ?
                              "ปีการศึกษา " + this.state.year_show[0] : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_1 != "" && e.activityShow_1 != null ? "\nภาคเรียนที่ 1" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_1 != "" && e.activityShow_1 != null ? e.activityShow_1 : ""}`,
                          },
                          {
                            text: `${e.activityShow_2 != "" && e.activityShow_2 != null
                              ? e.activityShow_1 != "" && e.activityShow_1 != null
                                ? "\n\nภาคเรียนที่ 2"
                                : "\nภาคเรียนที่ 2"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_2 != "" && e.activityShow_2 != null ? e.activityShow_2 : ""}`,
                          },
                        ],
                        style: "fontBackData",
                      },
                      {
                        text: [
                          {
                            text: `${e.hr_amountShow_1 != "" && e.hr_amountShow_1 != null ? "\n" + e.hr_amountShow_1 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.hr_amountShow_2 != "" && e.hr_amountShow_2 != null
                              ? e.hr_amountShow_1 != "" && e.hr_amountShow_1 != null
                                ? "\n\n" + e.hr_amountShow_2
                                : "\n" + e.hr_amountShow_2
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${e.activityScoreShow_1 != "" && e.activityScoreShow_1 != null ? "\n" + e.activityScoreShow_1 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.activityScoreShow_2 != "" && e.activityScoreShow_2 != null
                              ? e.activityScoreShow_1 != "" && e.activityScoreShow_1 != null
                                ? "\n\n" + e.activityScoreShow_2
                                : "\n" + e.activityScoreShow_2
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${this.state.year_show[1] != "" && this.state.year_show[1] != null &&
                              e.activityShow_3 != "" && e.activityShow_3 != null ?
                              "ปีการศึกษา " + this.state.year_show[1] : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_3 != "" && e.activityShow_3 != null ? "\nภาคเรียนที่ 1" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_3 != "" && e.activityShow_3 != null ? e.activityShow_3 : ""}`,
                          },
                          {
                            text: `${e.activityShow_4 != "" && e.activityShow_4 != null
                              ? e.activityShow_3 != "" && e.activityShow_3 != null
                                ? "\n\nภาคเรียนที่ 2"
                                : "\nภาคเรียนที่ 2"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_4 != "" && e.activityShow_4 != null ? e.activityShow_4 : ""}`,
                          },
                        ],
                        style: "fontBackData",
                      },
                      {
                        text: [
                          {
                            text: `${e.hr_amountShow_3 != "" && e.hr_amountShow_3 != null ? "\n" + e.hr_amountShow_3 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.hr_amountShow_4 != "" && e.hr_amountShow_4 != null
                              ? e.hr_amountShow_3 != "" && e.hr_amountShow_3 != null
                                ? "\n\n" + e.hr_amountShow_4
                                : "\n" + e.hr_amountShow_4
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${e.activityScoreShow_3 != "" && e.activityScoreShow_3 != null ? "\n" + e.activityScoreShow_3 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.activityScoreShow_4 != "" && e.activityScoreShow_4 != null
                              ? e.activityScoreShow_3 != "" && e.activityScoreShow_3 != null
                                ? "\n\n" + e.activityScoreShow_4
                                : "\n" + e.activityScoreShow_4
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${this.state.year_show[2] != "" && this.state.year_show[2] != null &&
                              e.activityShow_5 != "" && e.activityShow_5 != null ?
                              "ปีการศึกษา " + this.state.year_show[2] : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_5 != "" && e.activityShow_5 != null ? "\nภาคเรียนที่ 1" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_5 != "" && e.activityShow_5 != null ? e.activityShow_5 : ""}`,
                          },
                          {
                            text: `${e.activityShow_6 != "" && e.activityShow_6 != null
                              ? e.activityShow_5 != "" && e.activityShow_5 != null
                                ? "\n\nภาคเรียนที่ 2"
                                : "\nภาคเรียนที่ 2"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.activityShow_6 != "" && e.activityShow_6 != null ? e.activityShow_6 : ""}`,
                          },
                        ],
                        style: "fontBackData",
                      },
                      {
                        text: [
                          {
                            text: `${e.hr_amountShow_5 != "" && e.hr_amountShow_5 != null ? "\n" + e.hr_amountShow_5 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.hr_amountShow_6 != "" && e.hr_amountShow_6 != null
                              ? e.hr_amountShow_5 != "" && e.hr_amountShow_5 != null
                                ? "\n\n" + e.hr_amountShow_6
                                : "\n" + e.hr_amountShow_6
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                      {
                        text: [
                          {
                            text: `${e.activityScoreShow_5 != "" && e.activityScoreShow_5 != null ? "\n" + e.activityScoreShow_5 : ""}`,
                            style: "fontBackData",
                          },
                          {
                            text: `${e.activityScoreShow_6 != "" && e.activityScoreShow_6 != null
                              ? e.activityScoreShow_5 != "" && e.activityScoreShow_5 != null
                                ? "\n\n" + e.activityScoreShow_6
                                : "\n" + e.activityScoreShow_6
                              : ""
                              }`,
                            style: "fontBackData",
                          },
                        ],
                      },
                    ],
                  ],
                },
              },
              {
                widths: "auto",
                margin: [0, 5, 0, 0],
                table: {
                  widths: [302, 50, "auto", 72, "auto", "auto", "auto", 17],
                  heights: [
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                    "auto",
                  ],
                  body: [
                    [
                      {
                        text: "สรุปผลการประเมิน",
                        alignment: "center",
                        style: "fontBackData",
                        bold: true,
                        rowSpan: 2,
                      },
                      {
                        text: "ผลการตัดสิน",
                        style: "fontBackData",
                        bold: true,
                        alignment: "center",
                        rowSpan: 2,
                      },
                      {
                        text: "กลุ่มสาระการเรียนรู้",
                        style: "fontBackData",
                        bold: true,
                        alignment: "center",
                        margin: [0, 10, 0, 15],
                        rowSpan: 3,
                        colSpan: 2,
                      },
                      {},
                      {
                        image: base64imgTotalcredits,
                        width: 16,
                        height: 26,
                        margin: [0, 5, 0, 0],
                        alignment: "center",
                        rowSpan: 3,
                        colSpan: 3,
                      },
                      {},
                      {},
                      {
                        image: base64imgGPA,
                        width: 17,
                        height: 28,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                        rowSpan: 3,
                      },
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [
                      {
                        ol: [
                          {
                            text: [
                              {
                                text: "จำนวนหน่วยกิตรายวิชาพื้นฐานที่เรียน............................................",
                              },
                              {
                                text: "ได้.........................................\n",
                              },
                              {
                                text: "จำนวนหน่วยกิตรายวิชาเพิ่มเติมที่เรียน...........................................",
                              },
                              {
                                text: "ได้..........................................",
                              },
                            ],
                            style: "fontBackData",
                          },
                          {
                            text: [
                              {
                                text: "ผลการประเมินการอ่าน คิดวิเคราะห์ และเขียน..............................",
                                style: "fontBackData",
                              },
                              {
                                text: "ได้.........................................",
                                style: "fontBackData",
                              },
                            ],
                          },
                          {
                            text: [
                              {
                                text: "ผลการประเมินคุณลักษณะอันพึงประสงค์.......................................",
                                style: "fontBackData",
                              },
                              {
                                text: "ได้.........................................",
                                style: "fontBackData",
                              },
                            ],
                          },
                          {
                            text: [
                              {
                                text: "ผลการประเมินกิจกรรมพัฒนาผู้เรียน...............................................",
                                style: "fontBackData",
                              },
                              {
                                text: "ได้.........................................",
                                style: "fontBackData",
                              },
                            ],
                          },
                        ],
                        style: "fontBackData",
                        rowSpan: 2,
                      },
                      {
                        text: ".........................\n.........................\n.........................\n.........................\n.........................",
                        rowSpan: 2,
                        style: "fontBackData",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [
                      {},
                      {},
                      {
                        text: `${e.group_name_show != "" && e.group_name_show != null ? e.group_name_show : ""}`,
                        colSpan: 2,
                        rowSpan: 5,
                        fontSize: 10,
                      },
                      {},
                      {
                        text: `${e.total_credit_group_show != "" && e.total_credit_group_show != null
                          ? e.total_credit_group_show.substring(1, e.total_credit_group_show.length)
                          : ""
                          }`,
                        rowSpan: 5,
                        colSpan: 3,
                        alignment: "center",
                        fontSize: 10,
                      },
                      {},
                      {},
                      {
                        text: `${e.total_grade_group_show != "" && e.total_grade_group_show != null
                          ? e.total_grade_group_show.substring(1, e.total_grade_group_show.length)
                          : ""
                          }`,
                        rowSpan: 5,
                        alignment: "center",
                        fontSize: 10,
                      },
                    ],
                    [
                      {
                        text: [
                          {
                            text: "วันอนุมัติการจบ.................................................................................................................................................\n",
                          },
                          {
                            text: "วันออกจากโรงเรียน...........................................................................................................................................\n",
                          },
                          {
                            text: "สาเหตุการออกจากโรงเรียน...............................................................................................................................\n",
                          },
                        ],
                        style: "fontBackData",
                        rowSpan: 2,
                        colSpan: 2,
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [
                      {
                        text: "ผลการทดสอบระดับชาติ\n\n\n\n\n\n\n",
                        rowSpan: 4,
                        colSpan: 2,
                        bold: true,
                        style: "fontBackData",
                        alignment: "center",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [
                      {},
                      {},
                      {
                        text: `${this.state.reason_leaving_school_id != 4 ? "ผลการเรียนเฉลี่ยตลอดการศึกษา" : "ผลการเรียนรวมเฉลี่ย"}   `,
                        colSpan: 2,
                        fontSize: 10,
                        alignment: "center",
                        bold: true,
                      },
                      {},
                      {
                        text: `${e.totalSum_credit != "" && e.totalSum_credit != null ? e.totalSum_credit : ""}`,
                        colSpan: 3,
                        alignment: "center",
                        fontSize: 10,
                      },
                      {},
                      {},
                      {
                        text: `${e.sum_grade_max != "" && e.sum_grade_max != null
                          ? e.sum_grade_max != "" && e.sum_grade_max != null
                            ? isNaN(e.sum_grade_max)
                              ? ""
                              : e.sum_grade_max
                            : ""
                          : ""
                          }`,

                        alignment: "center",
                        fontSize: 10,
                      },
                    ],
                    [
                      {},
                      {},
                      {
                        text: [
                          {
                            text: "\n\n\n\n(............................................................)\n",
                          },
                          { text: "นายทะเบียน\n\n\n\n" },
                          {
                            text: "(............................................................)\n\n\n",
                          },
                          {
                            text: "วันที่.........................................................",
                          },
                        ],
                        colSpan: 6,
                        rowSpan: 4,
                        alignment: "center",
                        style: "fontBackData",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [
                      {
                        text: [
                          {
                            text: "สัดส่วนผลการเรียนและผลการทดสอบระดับชาติ\n",
                            alignment: "center",
                            bold: true,
                            style: "fontBackData",
                          },
                          {
                            text: "1. ร้อยละ................ของผลการเรียนเฉลี่ยตลอดการศึกษา                                      = .............................\n",
                          },
                          {
                            text: "2. ร้อยละ................ของผลการทดสอบทางการศึกษาระดับชาติขั้นพื้นฐาน                  = .............................\n",
                          },
                          {
                            text: "ผลการเรียนเฉลี่ยนรวม                                                                               = .............................\n",
                          },
                        ],
                        rowSpan: 2,
                        colSpan: 2,
                        style: "fontBackData",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [
                      {
                        text: [
                          {
                            text: "เกณฑ์การประเมินของสถานศึกษา\n",
                            alignment: "center",
                            bold: true,
                            style: "fontBackData",
                          },
                          {
                            text: "เกณฑ์การจบศึกษาระดับมัธยมศึกษาตอนต้น\n",
                            bold: true,
                          },
                          {
                            text:
                              "1. ผู้เรียนเรียนรายวิชาพื้นฐาน " +
                              parseFloat(e.total_creditSum).toFixed(1) +
                              " หน่วยกิต และรายวิชาเพิ่มเติมไม่น้อยกว่า " +
                              parseFloat(e.total_creditSumDetail).toFixed(1) +
                              " หน่วยกิต\n",
                          },
                          {
                            text:
                              "2. ผู้เรียนต้องได้หน่วยกิตตลอดหลักสูตรไม่น้อยกว่า " +
                              parseFloat(e.total_creditSum + e.total_creditSumDetail).toFixed(1) +
                              " หน่วยกิต โดยเป็นรายวิชาพื้นฐาน " +
                              parseFloat(e.total_creditSum).toFixed(1) +
                              " หน่วยกิต\nและรายวิชาเพิ่มเติมไม่น้อยกว่า " +
                              parseFloat(e.total_creditSumDetail).toFixed(1) +
                              " หน่วยกิต\n",
                          },
                          {
                            text: "3. ผู้เรียนต้องมีผลการประเมินการอ่าน คิดวิเคราะห์และเขียน ได้ระดับคุณภาพดีเยี่ยม หรือดี หรือผ่าน\n",
                          },
                          {
                            text: "4. ผู้เรียนต้องประเมินคุณลักษณะอันพึงประสงค์ ได้ระดับคุณภาพดีเยี่ยม หรือดี หรือผ่าน\n",
                          },
                          {
                            text: '5. ผู้เรียนต้องปฏิบัติกิจกรรมพัฒนาผู้เรียน และมีผลการประเมินกิจกรรม "ผ" ในทุกกิจกรรมพัฒนาผู้เรียน\n',
                          },
                          {
                            text: "คำอธิบายระดับผลการเรียนรายวิชา\n",
                            bold: true,
                          },
                          {
                            text: "4    หมายถึง    ดีเยี่ยม                                     2     หมายถึง    ปานกลาง\n",
                          },
                          {
                            text: "3.5  หมายถึง    ดีมาก                                      1.5   หมายถึง    พอใช้\n",
                          },
                          {
                            text: "3    หมายถึง    ดี                                           1      หมายถึง    ผ่านเกณฑ์ขั้นต่ำ\n",
                          },
                          {
                            text: "2.5  หมายถึง    ค่อนข้างดี                                 0      หมายถึง    ต่ำกว่าเกณฑ์\n\n",
                          },
                        ],
                        rowSpan: 5,
                        colSpan: 2,
                        style: "fontBackData",
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [
                      {},
                      {},
                      {
                        text:
                          "หมายเหตุ     " +
                          `${this.state.export_status_id != "" && this.state.export_status_id == 2
                            ? e.exportStatus + "\n\n\n\n\n\n\n\n\n\n\n"
                            : "\n\n\n\n\n\n\n\n\n\n\n"
                          }`,
                        colSpan: 6,
                        rowSpan: 4,
                        style: "fontBackData",
                        bold: true,
                      },
                      {},
                      {},
                      {},
                      {},
                      {},
                    ],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                    [{}, {}, {}, {}, {}, {}, {}, {}],
                  ],
                },
              },
              {
                text: `${e.total_creditSum != "" && e.total_creditSum != null ? parseFloat(e.total_creditSum).toFixed(1) : "-"}`,
                margin: [180, -469, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${(e.total_credit != "" && e.total_credit != null) || e.total_credit == 0 ? parseFloat(e.total_credit).toFixed(1) : "-"}`,
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${((e.total_credit != "" && e.total_credit != null) || e.total_credit == 0) && e.total_creditSum != "" && e.total_creditSum != null
                  ? e.total_credit >= e.total_creditSum
                    ? "ผ่าน"
                    : "ไม่ผ่าน"
                  : "-"
                  }`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${e.total_creditSumDetail != "" && e.total_creditSumDetail != null ? parseFloat(e.total_creditSumDetail).toFixed(1) : "-"}`,
                margin: [180, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${(e.total_creditDetail != "" && e.total_creditDetail != null) || e.total_creditDetail == 0
                  ? parseFloat(e.total_creditDetail).toFixed(1)
                  : "-"
                  }`,
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${((e.total_creditDetail != "" && e.total_creditDetail != null) || e.total_creditDetail == 0) &&
                  e.total_creditSumDetail != "" &&
                  e.total_creditSumDetail != null
                  ? e.total_creditDetail >= e.total_creditSumDetail
                    ? "ผ่าน"
                    : "ไม่ผ่าน"
                  : "-"
                  }`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `-`,
                margin: [180, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: (() => {
                  switch (this.state.maxScoreReadAnalysis) {
                    case 0:
                      return "ไม่ผ่าน";
                    case 1:
                      return "ผ่าน";
                    case 2:
                      return "ดี";
                    case 3:
                      return "ดีเยี่ยม";

                    default:
                      return "-";
                  }
                })(),
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${this.state.maxScoreReadAnalysis != "" && this.state.maxScoreReadAnalysis != null
                  ? this.state.maxScoreReadAnalysis != 0
                    ? "ผ่าน"
                    : "ไผ่ผ่าน"
                  : "-"
                  }`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `-`,
                margin: [180, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: (() => {
                  switch (this.state.maxScoreCharacteristics) {
                    case 0:
                      return "ไม่ผ่าน";
                    case 1:
                      return "ผ่าน";
                    case 2:
                      return "ดี";
                    case 3:
                      return "ดีเยี่ยม";

                    default:
                      return "-";
                  }
                })(),
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${this.state.maxScoreCharacteristics != "" && this.state.maxScoreCharacteristics != null
                  ? this.state.maxScoreCharacteristics != 0
                    ? "ผ่าน"
                    : "ไผ่ผ่าน"
                  : "-"
                  }`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [180, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${e.status_activity != "" && e.status_activity != null ? e.status_activity : "-"}`,
                margin: [255, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${e.status_activity != "" && e.status_activity != null ? e.status_activity : "-"}`,
                margin: [330, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${this.state.id_check_student_end == "1"
                  ? e.approve_date != "" && e.approve_date != null
                    ? this._formatDateThai(e.approve_date)
                    : "-"
                  : "-"
                  }`,
                // text: `${e.approve_date != "" ? this._formatDateThai(e.approve_date) : "-"}`,
                margin: [130, 5, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${this.state.id_check_student_end == "1"
                  ? this._formatDateThai(e.approve_date)
                  : this.state.leave_school_date != "" && this.state.leave_school_date != null
                    ? this._formatDateThai(this.state.leave_school_date)
                    : "-"
                  }`,
                // text: `${this.state.leave_school_date != "" ? this._formatDateThai(this.state.leave_school_date) : "-"}`,
                margin: [130, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${e.schoolEnd != "" && e.schoolEnd != null
                  ? e.total_credit >= e.total_creditSum && e.total_creditDetail >= e.total_creditSumDetail
                    ? e.schoolEnd
                    : "ไม่จบการศึกษา"
                  : "-"
                  }`,
                margin: [130, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [50, 116, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [310, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [50, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [310, -13.2, 0, 0],
                style: "fontBackData",
              },
              {
                text: "-",
                margin: [310, 0, 0, 0],
                style: "fontBackData",
              },
              {
                text: `${this.state.export_status_id == 2
                  ? "ปพ.1 : " +
                  e.pp_type +
                  "             ชุดที่......................................................เลขที่......................................................"
                  : ""
                  }`,
                fontSize: 14,
                bold: true,
                alignment: "center",
                margin: [0, -580, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 2 ? (e.number_data != "" && e.number_data != null ? e.number_data : "-") : ""}`,
                fontSize: 24,
                bold: true,
                margin: [230, -27, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 2 ? (e.number_no1 != "" && e.number_no1 != null ? e.number_no1 : "-") : ""}`,
                fontSize: 24,
                bold: true,
                margin: [370, -26.4, 0, 0],
              },
            ],
            styles: {
              header: {
                fontSize: 18,
              },
              fontheader: {
                fontSize: 12,
              },
              fontcontent: {
                fontSize: 12,
                lineHeight: 0.9,
              },
              fontData: {
                fontSize: 10,
                lineHeight: 0.9,
              },
              fontBackData: {
                fontSize: 12,
                lineHeight: 1,
              },
              verticalText: {
                // Apply any other styles to customize the appearance of the rotated text
                rotation: 180,
              },
            },
            defaultStyle: {
              // alignment: 'justify',
              font: "THSarabun",
            },
          };

          let ftCheckUUID = this.state.uuidCheckLoad.filter((item) => item.student_table_uuid == e.student_table_uuid);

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
            // pdfDocGenerator.download(`${e.student_code}-${e.first_name}-${e.last_name}` + "-ปพ1.pdf");
            pdfDocGenerator.open();
            // pdfDocGenerator.print();
          }
          // if ((index + 1) == this.state.newDataStudent.length && this.state.uuidCheckLoad != "" && this.state.uuidCheckLoad != null) {
          //   let res = await export_PP1_model.updateExportStudentStatusBy({
          //     studentObject: this.state.uuidCheckLoad,
          //   }).then((v) => {
          //     this._fetchData();
          //   });
          // }
        });
      } else if (this.state.export_status_id == 3) {
        this.state.newDataStudent.forEach(async (e, index) => {
          let docDefinition = {
            pageSize: "A4",
            pageMargins: [20, 20, 20, 20],
            content: [
              // ด้านหน้า
              {
                text: "โรงเรียน..........................................................................................................................................................................................................",
                style: "fontheader",
                bold: true,
                margin: [0, 80, 0, 0],
              },
              {
                text: "สังกัด..............................................................................................................................................................................................................",
                style: "fontheader",
                // margin: [0,-13,0,0],
                bold: true,
              },
              {
                text: "ตำบล/แขวง.................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อ..............................................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "อำเภอ/เขต...................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อสกุล.......................................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "จังหวัด.........................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เลขประจำตัวนักเรียน.................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "สำนักงานเขตพื้นที่การศึกษา........................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เลขประจำตัวประชาชน.............................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "วันเข้าเรียน..................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เกิดวันที่.....................เดือน............................พ.ศ......................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "โรงเรียนเดิม.................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "เพศ......................สัญชาติ..........................ศาสนา.....................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "จังหวัด.........................................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อ-ชื่อสกุลบิดา..........................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                text: "ชั้นเรียนสุดท้าย............................................................................................",
                style: "fontheader",
                bold: true,
              },
              {
                text: "ชื่อ-ชื่อสกุลมารดา......................................................................",
                style: "fontheader",
                bold: true,
                margin: [240, -13, 0, 0],
              },
              {
                image: base64prof,
                width: 90,
                height: 110,
                margin: [460, -125, 0, 0],
              },
              {
                text: "ผลการเรียนรายวิชา",
                alignment: "center",
                margin: [0, 20, 0, 0],
                fontSize: 14,
                bold: true,
              },
              {
                style: "fontheader",
                widths: "auto",
                table: {
                  style: "fontcontent",
                  widths: ["*", 10, 10, "*", 10, 10, "*", 15, 15],
                  heights: [30, 380, 30, 80, 15],
                  bold: true,
                  body: [
                    [
                      {
                        text: "รหัส / รายวิชา",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: this.state.reason_leaving_school_id != 4 ? base64imgCredit : base64imgHourtime,
                        width: this.state.reason_leaving_school_id != 4 ? 8 : 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgGrade,
                        width: 8,
                        height: 28,
                        margin: [0, 1, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "รหัส / รายวิชา",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: this.state.reason_leaving_school_id != 4 ? base64imgCredit : base64imgHourtime,
                        width: this.state.reason_leaving_school_id != 4 ? 8 : 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgGrade,
                        width: 8,
                        height: 28,
                        margin: [0, 1, 0, 0],
                        alignment: "center",
                      },
                      {
                        text: "รหัส / รายวิชา",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: this.state.reason_leaving_school_id != 4 ? base64imgCredit : base64imgHourtime,
                        width: this.state.reason_leaving_school_id != 4 ? 8 : 14,
                        height: 26,
                        margin: [0, 2, 0, 0],
                        alignment: "center",
                      },
                      {
                        image: base64imgGrade,
                        width: 8,
                        height: 28,
                        margin: [0, 1, 0, 0],
                        alignment: "center",
                      },
                    ],
                    [
                      {
                        text: [
                          {
                            text: `${(e.subjectShow_1 != "" && e.subjectShow_1 != null) || (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[0] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                  : "1") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_1 != "" && e.subjectShow_1 != null) || (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null)
                              ? "ภาคเรียนที่ 1\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_1 != "" && e.subjectShow_1 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_1 != "" && e.subjectShow_1 != null
                              ? e.subjectShow_1 + (e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null ? "" : "\n\n\n")
                              : ""
                              }`,
                          },
                          {
                            text: `${e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_1 != "" && e.subjectDetailShow_1 != null ? e.subjectDetailShow_1 + "\n\n\n" : ""}`,
                          },
                          {
                            text: `${(e.subjectShow_2 != "" && e.subjectShow_2 != null) || (e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[0] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 1)
                                  : "1") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_2 != "" && e.subjectShow_2 != null) || (e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null)
                              ? "ภาคเรียนที่ 2\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_2 != "" && e.subjectShow_2 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_2 != "" && e.subjectShow_2 != null ? e.subjectShow_2 : ""}`,
                          },
                          {
                            text: `${e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_2 != "" && e.subjectDetailShow_2 != null ? e.subjectDetailShow_2 + "\n\n\n" : ""}`,
                          },

                          // {
                          //   text: "ปีการศึกษา " + this.state.year_show[0] + " ชั้นมัธยมศึกษาปีที่ 1\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 1\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          // text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n\n\n",
                          // },

                          // {
                          //   text: "ปีการศึกษา " + this.state.year_show[0] + " ชั้นมัธยมศึกษาปีที่ 1\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 2\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1",
                          // },
                        ],
                        style: "fontData",
                        rowSpan: 4,
                      },
                      {
                        text: [
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_1 != "" && e.creditShow_1 != null
                                ? "\n\n" + e.creditShow_1 + (e.creditDetailShow_1 != "" && e.creditDetailShow_1 != null ? "" : "\n\n\n\n")
                                : ""
                              : e.studyHours_1 != "" && e.studyHours_1 != null
                                ? "\n\n" + e.studyHours_1 + (e.studyHourstDetailShow_1 != "" && e.studyHourstDetailShow_1 != null ? "" : "\n\n\n\n")
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_1 != "" && e.creditDetailShow_1 != null
                                ? "\n" + (e.creditShow_1 != "" && e.creditShow_1 != null ? "" : "\n") + e.creditDetailShow_1 + "\n\n\n\n"
                                : ""
                              : e.studyHourstDetailShow_1 != "" && e.studyHourstDetailShow_1 != null
                                ? "\n" + (e.studyHours_1 != "" && e.studyHours_1 != null ? "" : "\n") + e.studyHourstDetailShow_1 + "\n\n\n\n"
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_2 != "" && e.creditShow_2 != null
                                ? "\n\n" + e.creditShow_2
                                : "\n"
                              : e.studyHours_2 != "" && e.studyHours_2 != null
                                ? "\n\n" + e.studyHours_2
                                : "\n"
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_2 != "" && e.creditDetailShow_2 != null
                                ? "\n" + e.creditDetailShow_2
                                : ""
                              : e.studyHourstDetailShow_2 != "" && e.studyHourstDetailShow_2 != null
                                ? "\n" + e.studyHourstDetailShow_2
                                : ""
                              }`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 4,
                      },
                      {
                        text: [
                          {
                            text: `${e.gradeShow_1 != "" && e.gradeShow_1 != null
                              ? "\n\n" + e.gradeShow_1 + (e.gradeDetailShow_1 != "" && e.gradeDetailShow_1 != null ? "" : "\n\n\n\n")
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_1 != "" && e.gradeDetailShow_1 != null
                              ? "\n" + (e.gradeShow_1 != "" && e.gradeShow_1 != null ? "" : "\n") + e.gradeDetailShow_1 + "\n\n\n\n"
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeShow_2 != "" && e.gradeShow_2 != null ? "\n\n" + e.gradeShow_2 : "\n"}`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_2 != "" && e.gradeDetailShow_2 != null ? "\n" + e.gradeDetailShow_2 : ""}`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 4,
                      },
                      {
                        text: [
                          {
                            text: `${(e.subjectShow_3 != "" && e.subjectShow_3 != null) || (e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[1] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_3 != "" && e.subjectShow_3 != null) || (e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null)
                              ? "ภาคเรียนที่ 1\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_3 != "" && e.subjectShow_3 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_3 != "" && e.subjectShow_3 != null
                              ? e.subjectShow_3 + (e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null ? "" : "\n\n\n")
                              : ""
                              }`,
                          },
                          {
                            text: `${e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_3 != "" && e.subjectDetailShow_3 != null ? e.subjectDetailShow_3 + "\n\n\n" : ""}`,
                          },
                          {
                            text: `${(e.subjectShow_4 != "" && e.subjectShow_4 != null) || (e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[1] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 2)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_4 != "" && e.subjectShow_4 != null) || (e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null)
                              ? "ภาคเรียนที่ 2\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_4 != "" && e.subjectShow_4 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_4 != "" && e.subjectShow_4 != null ? e.subjectShow_4 : ""}`,
                          },
                          {
                            text: `${e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_4 != "" && e.subjectDetailShow_4 != null ? e.subjectDetailShow_4 + "\n\n\n" : ""}`,
                          },

                          // {
                          //   text: "ปีการศึกษา 2564 ชั้นมัธยมศึกษาปีที่ 2\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 1\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n\n\n",
                          // },
                          // {
                          //   text: "ปีการศึกษา 2564 ชั้นมัธยมศึกษาปีที่ 2\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 2\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1",
                          // },
                        ],
                        style: "fontData",
                        rowSpan: 4,
                      },
                      {
                        text: [
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_3 != "" && e.creditShow_3 != null
                                ? "\n\n" + e.creditShow_3 + (e.creditDetailShow_3 != "" && e.creditDetailShow_3 != null ? "" : "\n\n\n\n")
                                : ""
                              : e.studyHours_3 != "" && e.studyHours_3 != null
                                ? "\n\n" + e.studyHours_3 + (e.studyHourstDetailShow_3 != "" && e.studyHourstDetailShow_3 != null ? "" : "\n\n\n\n")
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_3 != "" && e.creditDetailShow_3 != null
                                ? "\n" + (e.creditShow_3 != "" && e.creditShow_3 != null ? "" : "\n") + e.creditDetailShow_3 + "\n\n\n\n"
                                : ""
                              : e.studyHourstDetailShow_3 != "" && e.studyHourstDetailShow_3 != null
                                ? "\n" + (e.studyHours_3 != "" && e.studyHours_3 != null ? "" : "\n") + e.studyHourstDetailShow_3 + "\n\n\n\n"
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_4 != "" && e.creditShow_4 != null
                                ? "\n\n" + e.creditShow_4
                                : "\n"
                              : e.studyHours_4 != "" && e.studyHours_4 != null
                                ? "\n\n" + e.studyHours_4
                                : "\n"
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_4 != "" && e.creditDetailShow_4 != null
                                ? "\n" + e.creditDetailShow_4
                                : ""
                              : e.studyHourstDetailShow_4 != "" && e.studyHourstDetailShow_4 != null
                                ? "\n" + e.studyHourstDetailShow_4
                                : ""
                              }`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 4,
                      },
                      {
                        text: [
                          {
                            text: `${e.gradeShow_3 != "" && e.gradeShow_3 != null
                              ? "\n\n" + e.gradeShow_3 + (e.gradeDetailShow_3 != "" && e.gradeDetailShow_3 != null ? "" : "\n\n\n\n")
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_3 != "" && e.gradeDetailShow_3 != null
                              ? "\n" + (e.gradeShow_3 != "" && e.gradeShow_3 != null ? "" : "\n") + e.gradeDetailShow_3 + "\n\n\n\n"
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeShow_4 != "" && e.gradeShow_4 != null ? "\n\n" + e.gradeShow_4 : "\n"}`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_4 != "" && e.gradeDetailShow_4 != null ? "\n" + e.gradeDetailShow_4 : ""}`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                        rowSpan: 4,
                      },
                      {
                        text: [
                          {
                            text: `${(e.subjectShow_5 != "" && e.subjectShow_5 != null) || (e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[2] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_5 != "" && e.subjectShow_5 != null) || (e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null)
                              ? "ภาคเรียนที่ 1\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_5 != "" && e.subjectShow_5 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_5 != "" && e.subjectShow_5 != null
                              ? e.subjectShow_5 + (e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null ? "" : "\n\n\n")
                              : ""
                              }`,
                          },
                          {
                            text: `${e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_5 != "" && e.subjectDetailShow_5 != null ? e.subjectDetailShow_5 + "\n\n\n" : ""}`,
                          },
                          {
                            text: `${(e.subjectShow_6 != "" && e.subjectShow_6 != null) || (e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null)
                              ? "ปีการศึกษา " +
                              this.state.year_show[2] +
                              " " +
                              e.yearName +
                              " " +
                              (parseInt(e.yearNow) > 1 && parseInt(e.yearNow) <= 3
                                ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                : parseInt(e.yearNow) > 4 && parseInt(e.yearNow) <= 6
                                  ? parseInt(e.yearNow) - (parseInt(this.state.year_show.length) - 3)
                                  : "2") +
                              "\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${(e.subjectShow_6 != "" && e.subjectShow_6 != null) || (e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null)
                              ? "ภาคเรียนที่ 2\n"
                              : ""
                              }`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_6 != "" && e.subjectShow_6 != null ? "รายวิชาพื้นฐาน\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectShow_6 != "" && e.subjectShow_6 != null ? e.subjectShow_6 : ""}`,
                          },
                          {
                            text: `${e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null ? "รายวิชาเพิ่มเติม\n" : ""}`,
                            bold: true,
                          },
                          {
                            text: `${e.subjectDetailShow_6 != "" && e.subjectDetailShow_6 != null ? e.subjectDetailShow_6 + "\n\n\n" : ""}`,
                          },

                          // {
                          //   text: "ปีการศึกษา 2565 ชั้นมัธยมศึกษาปีที่ 3\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 1\n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n\n\n",
                          // },
                          // {
                          //   text: "ปีการศึกษา 2565 ชั้นมัธยมศึกษาปีที่ 3\n",
                          //   bold: true,
                          // },
                          // { text: "ภาคเรียนที่ 2  \n", bold: true },
                          // { text: "รายวิชาพื้นฐาน\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\n",
                          // },
                          // { text: "รายวิชาเพิ่มเติม\n", bold: true },
                          // {
                          //   text: "ท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1\nท21101 ภาษาไทย1",
                          // },
                        ],
                        style: "fontData",
                      },
                      {
                        text: [
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_5 != "" && e.creditShow_5 != null
                                ? "\n\n" + e.creditShow_5 + (e.creditDetailShow_5 != "" && e.creditDetailShow_5 != null ? "" : "\n\n\n\n")
                                : ""
                              : e.studyHours_5 != "" && e.studyHours_5 != null
                                ? "\n\n" + e.studyHours_5 + (e.studyHourstDetailShow_5 != "" && e.studyHourstDetailShow_5 != null ? "" : "\n\n\n\n")
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_5 != "" && e.creditDetailShow_5 != null
                                ? "\n" + (e.creditShow_5 != "" && e.creditShow_5 != null ? "" : "\n") + e.creditDetailShow_5 + "\n\n\n\n"
                                : ""
                              : e.studyHourstDetailShow_5 != "" && e.studyHourstDetailShow_5 != null
                                ? "\n" + (e.studyHours_5 != "" && e.studyHours_5 != null ? "" : "\n") + e.studyHourstDetailShow_5 + "\n\n\n\n"
                                : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditShow_6 != "" && e.creditShow_6 != null
                                ? "\n\n" + e.creditShow_6
                                : "\n"
                              : e.studyHours_6 != "" && e.studyHours_6 != null
                                ? "\n\n" + e.studyHours_6
                                : "\n"
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${this.state.reason_leaving_school_id != 4
                              ? e.creditDetailShow_6 != "" && e.creditDetailShow_6 != null
                                ? "\n" + e.creditDetailShow_6
                                : ""
                              : e.studyHourstDetailShow_6 != "" && e.studyHourstDetailShow_6 != null
                                ? "\n" + e.studyHourstDetailShow_6
                                : ""
                              }`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                      },
                      {
                        text: [
                          {
                            text: `${e.gradeShow_5 != "" && e.gradeShow_5 != null
                              ? "\n\n" + e.gradeShow_5 + (e.gradeDetailShow_5 != "" && e.gradeDetailShow_5 != null ? "" : "\n\n\n\n")
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_5 != "" && e.gradeDetailShow_5 != null
                              ? "\n" + (e.gradeShow_5 != "" && e.gradeShow_5 != null ? "" : "\n") + e.gradeDetailShow_5 + "\n\n\n\n"
                              : ""
                              }`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeShow_6 != "" && e.gradeShow_6 != null ? "\n\n" + e.gradeShow_6 : "\n"}`,
                            style: "fontData",
                          },
                          {
                            text: `${e.gradeDetailShow_6 != "" && e.gradeDetailShow_6 != null ? "\n" + e.gradeDetailShow_6 : ""}`,
                            style: "fontData",
                          },
                        ],
                        alignment: "center",
                      },
                    ],
                    [
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {
                        text: "กลุ่มสาระการเรียนรู้",
                        fontSize: 14,
                        alignment: "center",
                        bold: true,
                        margin: [0, 5.5, 0, 0],
                      },
                      {
                        image: base64imgTotalcredits,
                        width: 14,
                        height: 28,
                      },
                      {
                        image: base64imgGPA,
                        width: 14,
                        height: 28,
                      },
                    ],
                    [
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {
                        text: `${e.group_name_show != "" && e.group_name_show != null ? e.group_name_show : ""}`,
                        fontSize: 10,
                      },
                      {
                        text: `${e.total_credit_group_show != "" && e.total_credit_group_show != null
                          ? e.total_credit_group_show.substring(1, e.total_credit_group_show.length)
                          : ""
                          }`,
                        fontSize: 10,
                        alignment: "center",
                      },
                      {
                        text: `${e.total_grade_group_show != "" && e.total_grade_group_show != null
                          ? e.total_grade_group_show.substring(1, e.total_grade_group_show.length)
                          : ""
                          }`,
                        fontSize: 10,
                        alignment: "center",
                      },
                    ],
                    [
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {
                        text: `${this.state.reason_leaving_school_id != 4 ? "ผลการเรียนเฉลี่ยตลอดการศึกษา" : "ผลการเรียนรวมเฉลี่ย"}   `,
                        fontSize: 12,
                        alignment: "center",
                        bold: true,
                      },
                      {
                        text: `${e.totalSum_credit != "" && e.totalSum_credit != null ? e.totalSum_credit : ""}`,
                        alignment: "center",
                        fontSize: 10,
                      },
                      {
                        text: `${e.sum_grade_max != "" && e.sum_grade_max != null
                          ? e.sum_grade_max != "" && e.sum_grade_max != null
                            ? isNaN(e.sum_grade_max)
                              ? ""
                              : e.sum_grade_max
                            : ""
                          : ""
                          }`,
                        alignment: "center",
                        fontSize: 10,
                      },
                    ],
                  ],
                },
              },
              {
                text: `${e.school_name != "" && e.school_name != null ? e.school_name.substring(8, e.school_name.length) : "-"}`,
                margin: [55, -726, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: "องค์การบริหารส่วนจังหวัดนครราชสีมา",
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.tambons_name != "" && e.tambons_name != null ? e.tambons_name : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.first_name != "" && e.first_name != null ? e.titleStudent + e.first_name : "-"}`,
                margin: [285, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.amphures_name != "" && e.amphures_name != null ? e.amphures_name : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.last_name != "" && e.last_name != null ? e.last_name : "-"}`,
                margin: [285, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.provinces_name != "" && e.provinces_name != null ? e.provinces_name : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.student_code != "" && e.student_code != null ? e.student_code : "-"}`,
                margin: [330, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.area != "" && e.area != null ? e.area : "-"}`,
                margin: [100, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.id_card != "" && e.id_card != null ? e.id_card : "-"}`,
                margin: [330, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.date_start != "" && e.date_start != null ? e.date_start : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.birthday != "" && e.birthday != null ? parseInt(e.birthday.substring(8, e.birthday.length)) : "-"}`,
                margin: [285, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.monthShow != "" && e.monthShow != null ? e.monthShow : "-"}`,
                margin: [335, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.birthday != "" && e.birthday != null ? e.birthday.substring(0, 4) : "-"}`,
                margin: [410, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.school_original != "" && e.school_original != null ? e.school_original : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.sexStudent != "" && e.sexStudent != null ? e.sexStudent : "-"}`,
                margin: [265, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.nationalityShow != "" && e.nationalityShow != null ? e.nationalityShow : "-"}`,
                margin: [333, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.religion != "" && e.religion != null ? e.religion : "-"}`,
                margin: [405, -13.5, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.province_school_original != "" && e.province_school_original != null ? e.province_school_original : "-"}`,
                margin: [55, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.name_parent_1 != "" && e.name_parent_1 != null ? e.name_parent_1 : "-"}`,
                margin: [320, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.year_class_name != "" && e.year_class_name != null ? e.year_class_name : "-"}`,
                margin: [65, 0, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                text: `${e.name_parent_2 != "" && e.name_parent_2 != null ? e.name_parent_2 : "-"}`,
                margin: [320, -13, 0, 0],
                fontSize: 12,
                bold: true,
              },
              {
                image: `${this.state.export_status_id == 3 ? base64Garuda : base64Garuda}`,
                width: 45,
                height: 50,
                margin: [0, -210, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 3 ? "ระเบียนแสดงผลการเรียนหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน " + e.head_pp_type : ""}`,
                fontSize: 16,
                bold: true,
                margin: [75, -40, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 3
                  ? "ปพ.1 : " +
                  e.pp_type +
                  "             ชุดที่......................................................เลขที่......................................................"
                  : ""
                  }`,
                fontSize: 14,
                bold: true,
                margin: [75, 10, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 3 ? (e.number_data != "" && e.number_data != null ? e.number_data : "-") : ""}`,
                fontSize: 24,
                bold: true,
                margin: [210, -27, 0, 0],
              },
              {
                text: `${this.state.export_status_id == 3 ? (e.number_no1 != "" && e.number_no1 != null ? e.number_no1 : "-") : ""}`,
                fontSize: 24,
                bold: true,
                margin: [350, -26.4, 0, 0],
              },
            ],
            styles: {
              header: {
                fontSize: 18,
              },
              fontheader: {
                fontSize: 12,
              },
              fontcontent: {
                fontSize: 12,
                lineHeight: 0.9,
              },
              fontData: {
                fontSize: 10,
                lineHeight: 0.9,
              },
              fontBackData: {
                fontSize: 12,
                lineHeight: 1,
              },
              verticalText: {
                // Apply any other styles to customize the appearance of the rotated text
                rotation: 180,
              },
            },
            defaultStyle: {
              // alignment: 'justify',
              font: "THSarabun",
            },
          };

          let ftCheckUUID = this.state.uuidCheckLoad.filter((item) => item.student_table_uuid == e.student_table_uuid);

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
            // pdfDocGenerator.download(`${e.student_code}-${e.first_name}-${e.last_name}` + "-ปพ1.pdf");
            pdfDocGenerator.open();
            // pdfDocGenerator.print();
          }
          // if ((index + 1) == this.state.newDataStudent.length && this.state.uuidCheckLoad != "" && this.state.uuidCheckLoad != null) {
          //   let res = await export_PP1_model.updateExportStudentStatusBy({
          //     studentObject: this.state.uuidCheckLoad,
          //   }).then((v) => {
          //     this._fetchData();
          //   });
          // }
        });
      }
    }
    this.setState({
      newDataStudent: [],
      uuidCheckLoad: [],
      selectedCustomers: [],
      // basic_credit: 0,
      // detail_credit: 0,
      // sum_credit: 0,
      approve_date: "",
      leave_school_date: "",
      reason_leaving_school_id: "",
      export_status_id: "",
      check_semester_id: "",
    });
  };

  _formatDateThai = (item) => {
    if (item) {
      let year = new Date().getFullYear() + 543;
      let month = new Date().getMonth() + 1;
      let numOfDay = new Date().getDate();
      let today = new Date(year + "-" + month + "-" + numOfDay);

      let month_start = this.state.MonthThai.filter((e) => e.id == parseInt(item.substring(5, 7)));
      let day_start = item.substring(8, item.length);
      let year_start = item.substring(0, 4);

      return parseInt(day_start) + " " + month_start[0].name + " " + year_start;
    }
  };

  exportPDF = async (rowData) => {
    this.setState({
      newDataStudent: rowData,
      uuidCheckLoad: [],
      group_name:
        "ภาษาไทย\nคณิตศาสตร์\nวิทยาศาตร์และเทคโนโลยี\nสังคมศึกษา ศาสนา และวัฒนธรรม\nสุขศึกษาและพลศึกษา\nศิลปะ\nการงานอาชีพ\nภาษาต่างประเทศ\n",
    });
    let base64prof = await this.imageToBase64(x34);
    let base64Garuda = await this.imageToBase64(Garuda);
    let base64imgCredit = await this.imageToBase64(imgCredit);
    let base64imgGrade = await this.imageToBase64(imgGrade);
    let base64imgHourtime = await this.imageToBase64(imgHourtime);
    let base64imgResults = await this.imageToBase64(imgResults);
    let base64imgTotalcredits = await this.imageToBase64(imgTotalcredits);
    let base64imgGPA = await this.imageToBase64(imgGPA);
    if (
      rowData != "" &&
      (this.state.leave_school_date != "" || this.state.id_check_student_end == "1") &&
      this.state.id_check_student_end != "" &&
      this.state.id_check_student_end != null &&
      ((this.state.check_semester_id == "" && this.state.export_status_id != 3) || this.state.check_semester_id != "")
      // &&
      // this.state.basic_credit !== 0 &&
      // this.state.sum_credit !== 0
    ) {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันออกระเบียน ปพ.1",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            if (
              rowData != "" &&
              (this.state.leave_school_date != "" || this.state.id_check_student_end == "1") &&
              this.state.export_status_id != "" &&
              this.state.id_check_student_end != "" &&
              this.state.id_check_student_end != null &&
              ((this.state.check_semester_id == "" && this.state.export_status_id != 3) || this.state.check_semester_id != "")
            ) {
              Swal.fire({
                title: "ออกระเบียน ปพ.1 สำเร็จ !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 3000,
              }).then((v) => {
                if (rowData != "") {
                  rowData.forEach(async (item, index) => {
                    this.setState(
                      {
                        loading: true,
                      },
                      async () => {
                        let gradeData = await export_PP1_model.getGradeStudentBy({
                          student_table_uuid: item.student_table_uuid,
                        });
                        let parentData = await parent_model.getParentBy({
                          ref_uuid: item.parent_table_uuid,
                        });
                        parentData.data.map((row) => {
                          if (row.parent_type == "1") {
                            this.state.newDataStudent[index]["name_parent_1"] = row.title + row.first_name + " " + row.last_name;
                          }
                          if (row.parent_type == "2") {
                            this.state.newDataStudent[index]["name_parent_2"] = row.title + row.first_name + " " + row.last_name;
                          }
                        });
                        // หน่วยกิตหลักสูตร
                        if (gradeData != "" && gradeData != null) {
                          if (this.state.check_curriculum == "" || this.state.check_curriculum == null) {
                            gradeData.data.forEach((e, index) => {
                              if (
                                this.state.check_curriculum.indexOf(e.curriculum_table_uuid) < 0 &&
                                e.curriculum_table_uuid != "" &&
                                e.curriculum_table_uuid != null
                              ) {
                                this.state.check_curriculum.push(e.curriculum_table_uuid);
                              }
                            });
                          }
                        }
                        let curriculumData = [];
                        if (this.state.check_curriculum != "" && this.state.check_curriculum != null) {
                          curriculumData = await export_PP1_model.getCheckCreditCurriculumby({
                            CheckCreditObject: this.state.check_curriculum,
                          });
                        }

                        if (curriculumData != "" && curriculumData != null) {
                          let credit_curriculum = 0;
                          let credit_curriculum_detail = 0;
                          curriculumData.data.map((e, i) => {
                            if (e.sum_credit != "" && e.sum_credit != null) {
                              credit_curriculum = credit_curriculum + parseFloat(e.sum_credit);
                            }
                            if (e.sum_credit_detail != "" && e.sum_credit_detail != null) {
                              credit_curriculum_detail = credit_curriculum_detail + parseFloat(e.sum_credit_detail);
                            }
                          });

                          this.state.newDataStudent[index]["credit_curriculum"] = parseFloat(credit_curriculum).toFixed(0);
                          this.state.newDataStudent[index]["credit_curriculum_detail"] = parseFloat(credit_curriculum_detail).toFixed(0);
                          this.state.newDataStudent[index]["total_credit_curriculum"] = parseFloat(
                            credit_curriculum + credit_curriculum_detail
                          ).toFixed(0);
                        }
                        let readAnalysisAndCharacteristics = await export_PP1_model.getReadAnalysisAndCharacteristics({
                          student_table_uuid: item.student_table_uuid,
                        });

                        if (readAnalysisAndCharacteristics.require) {
                          const data = readAnalysisAndCharacteristics.data;

                          // แปลงค่า read_analysis ในแต่ละออบเจกต์เป็นคะแนน
                          const scoresReadAnalysis = data.map((item) => {
                            switch (item.read_analysis) {
                              case "ไม่ผ่าน":
                                return 0;
                              case "ผ่าน":
                                return 1;
                              case "ดี":
                                return 2;
                              case "ดีเยี่ยม":
                                return 3;
                            }
                          });
                          const scoresCharacteristics = data.map((item) => {
                            switch (item.characteristics) {
                              case "ไม่ผ่าน":
                                return 0;
                              case "ผ่าน":
                                return 1;
                              case "ดี":
                                return 2;
                              case "ดีเยี่ยม":
                                return 3;
                            }
                          });
                          const filteredScoresReadAnalysis = scoresReadAnalysis.filter((score) => typeof score !== "undefined");
                          const filteredScoresCharacteristics = scoresCharacteristics.filter((score) => typeof score !== "undefined");

                          // หาค่าที่นิยม ReadAnalysis
                          const counterReadAnalysis = new Map();
                          filteredScoresReadAnalysis.map((item, index) => {
                            counterReadAnalysis.set(item, (counterReadAnalysis.get(item) || 0) + 1);
                          });
                          const sortedReadAnalysis = Array.from(counterReadAnalysis.entries()).sort((a, b) => b[1] - a[1]);
                          let mostPopularReadAnalysis = 0;
                          let highestCountReadAnalysis = 0;
                          sortedReadAnalysis.forEach(([number, count]) => {
                            if (count >= highestCountReadAnalysis) {
                              highestCountReadAnalysis = count;
                              mostPopularReadAnalysis = number;
                            }
                          });

                          // หาค่าที่นิยม Characteristics
                          const counterCharacteristics = new Map();
                          filteredScoresCharacteristics.map((item, index) => {
                            counterCharacteristics.set(item, (counterCharacteristics.get(item) || 0) + 1);
                          });
                          const sortedCharacteristics = Array.from(counterCharacteristics.entries()).sort((a, b) => b[1] - a[1]);
                          let mostPopularCharacteristics = 0;
                          let highestCountCharacteristics = 0;
                          sortedCharacteristics.forEach(([number, count]) => {
                            if (count >= highestCountCharacteristics) {
                              highestCountCharacteristics = count;
                              mostPopularCharacteristics = number;
                            }
                          });

                          // const maxScoreReadAnalysis = Math.max(...filteredScoresReadAnalysis);
                          // const maxScoreCharacteristics = Math.max(...filteredScoresCharacteristics);

                          this.setState({
                            maxScoreReadAnalysis: mostPopularReadAnalysis,
                            maxScoreCharacteristics: mostPopularCharacteristics,
                          });
                        }
                        this.state.newDataStudent[index]["group_name_show"] = `${this.state.group_name != "" && this.state.group_name != null ? this.state.group_name : ""
                          }`;

                        if (item.start_date != "" && item.start_date != null) {
                          let month_start = this.state.MonthThai.filter((e) => e.id == parseInt(item.start_date.substring(5, 7)));
                          let day_start = item.start_date.substring(8, item.birthday.length);
                          let year_start = item.start_date.substring(0, 4);

                          this.state.newDataStudent[index]["date_start"] = parseInt(day_start) + " " + month_start[0].name + " " + year_start;
                        }

                        if (
                          (gradeData.data[0].subject_code != "" && gradeData.data[0].subject_code != null) ||
                          (gradeData.data[0].activity_name != "" && gradeData.data[0].activity_name != null)
                        ) {
                          // ผลการเรียน
                          let subjectShow_1 = "";
                          let subjectShow_2 = "";
                          let subjectShow_3 = "";
                          let subjectShow_4 = "";
                          let subjectShow_5 = "";
                          let subjectShow_6 = "";
                          let gradeShow_1 = "";
                          let gradeShow_2 = "";
                          let gradeShow_3 = "";
                          let gradeShow_4 = "";
                          let gradeShow_5 = "";
                          let gradeShow_6 = "";
                          let creditShow_1 = "";
                          let creditShow_2 = "";
                          let creditShow_3 = "";
                          let creditShow_4 = "";
                          let creditShow_5 = "";
                          let creditShow_6 = "";
                          let studyHours_1 = "";
                          let studyHours_2 = "";
                          let studyHours_3 = "";
                          let studyHours_4 = "";
                          let studyHours_5 = "";
                          let studyHours_6 = "";
                          let subjectDetailShow_1 = "";
                          let subjectDetailShow_2 = "";
                          let subjectDetailShow_3 = "";
                          let subjectDetailShow_4 = "";
                          let subjectDetailShow_5 = "";
                          let subjectDetailShow_6 = "";
                          let gradeDetailShow_1 = "";
                          let gradeDetailShow_2 = "";
                          let gradeDetailShow_3 = "";
                          let gradeDetailShow_4 = "";
                          let gradeDetailShow_5 = "";
                          let gradeDetailShow_6 = "";
                          let creditDetailShow_1 = "";
                          let creditDetailShow_2 = "";
                          let creditDetailShow_3 = "";
                          let creditDetailShow_4 = "";
                          let creditDetailShow_5 = "";
                          let creditDetailShow_6 = "";
                          let studyHourstDetailShow_1 = "";
                          let studyHourstDetailShow_2 = "";
                          let studyHourstDetailShow_3 = "";
                          let studyHourstDetailShow_4 = "";
                          let studyHourstDetailShow_5 = "";
                          let studyHourstDetailShow_6 = "";
                          let total_grade = 0;
                          let total_credit = 0;
                          let total_creditSum = 0;
                          let total_gradeDetail = 0;
                          let total_creditSumDetail = 0;
                          let total_creditDetail = 0;

                          // กิจกรรม
                          let activityShow_1 = "";
                          let activityShow_2 = "";
                          let activityShow_3 = "";
                          let activityShow_4 = "";
                          let activityShow_5 = "";
                          let activityShow_6 = "";
                          let hr_amountShow_1 = "";
                          let hr_amountShow_2 = "";
                          let hr_amountShow_3 = "";
                          let hr_amountShow_4 = "";
                          let hr_amountShow_5 = "";
                          let hr_amountShow_6 = "";
                          let activityScoreShow_1 = "";
                          let activityScoreShow_2 = "";
                          let activityScoreShow_3 = "";
                          let activityScoreShow_4 = "";
                          let activityScoreShow_5 = "";
                          let activityScoreShow_6 = "";

                          // ปีการศึกษา
                          if (this.state.year_show == "" || this.state.year_show == null) {
                            gradeData.data.forEach((e, index) => {
                              if (this.state.year_show.indexOf(e.academic_year_name) < 0) {
                                this.state.year_show.push(e.academic_year_name);
                              }
                            });
                          }

                          // กลุ่มสาระการเรียนรู้
                          // if (this.state.group_subject_show == "" || this.state.group_subject_show == null) {
                          //   gradeData.data.forEach((e, index) => {
                          //     if (this.state.group_subject_show.indexOf(e.learning_sub_group_name) < 0 && e.period_type == 1) {
                          //       this.state.group_subject_show.push(e.learning_sub_group_name);
                          //       group_name += "\n" + e.learning_sub_group_name.substring(24, e.learning_sub_group_name.length);
                          //       this.setState({
                          //         group_name: (this.state.group_name +=
                          //           "\n" + e.learning_sub_group_name.substring(24, e.learning_sub_group_name.length)),
                          //       });
                          //     }
                          //   });
                          // }
                          this.state.group_subject_show.forEach((event, key1) => {
                            gradeData.data.forEach(async (item1, index) => {
                         // ผลวิชาเรียน
                              if (item1.period_type == 1) {
                                // console.log('event.name',event.name.substring(0, 5) )
                                // console.log('learning_sub_group_name', item1.learning_sub_group_name.substring(24, 29))
                                if (event.name == item1.learning_sub_group_name) {
                                  if (this.state.year_show[0] == item1.academic_year_name && item1.academic_year_term == "1") {
                                    if (item1.subject_type == 1) {
                                      subjectShow_1 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeShow_1 += "\n" + this.ftGrade(item1.total_score);
                                      creditShow_1 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHours_1 += "\n" + item1.study_hours;
                                      total_grade = total_grade + parseFloat(this.ftGrade(item1.total_score));

                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSum = total_creditSum + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_credit = total_credit + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 2) {
                                      subjectDetailShow_1 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_1 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_1 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_1 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));

                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 3) {
                                      subjectDetailShow_1 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_1 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_1 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_1 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));

                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    }
                                  } else if (this.state.year_show[0] == item1.academic_year_name && item1.academic_year_term == "2") {
                                    if (item1.subject_type == 1) {
                                      subjectShow_2 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeShow_2 += "\n" + this.ftGrade(item1.total_score);
                                      creditShow_2 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHours_2 += "\n" + item1.study_hours;
                                      total_grade = total_grade + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSum = total_creditSum + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_credit = total_credit + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 2) {
                                      subjectDetailShow_2 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_2 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_2 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_2 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 3) {
                                      subjectDetailShow_2 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_2 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_2 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_2 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    }
                                  } else if (this.state.year_show[1] == item1.academic_year_name && item1.academic_year_term == "1") {
                                    if (item1.subject_type == 1) {
                                      subjectShow_3 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeShow_3 += "\n" + this.ftGrade(item1.total_score);
                                      creditShow_3 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHours_3 += "\n" + item1.study_hours;
                                      total_grade = total_grade + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSum = total_creditSum + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_credit = total_credit + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 2) {
                                      subjectDetailShow_3 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_3 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_3 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_3 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 3) {
                                      subjectDetailShow_3 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_3 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_3 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_3 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    }
                                  } else if (this.state.year_show[1] == item1.academic_year_name && item1.academic_year_term == "2") {
                                    if (item1.subject_type == 1) {
                                      subjectShow_4 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeShow_4 += "\n" + this.ftGrade(item1.total_score);
                                      creditShow_4 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHours_4 += "\n" + item1.study_hours;
                                      total_grade = total_grade + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSum = total_creditSum + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_credit = total_credit + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 2) {
                                      subjectDetailShow_4 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_4 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_4 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_4 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 3) {
                                      subjectDetailShow_4 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_4 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_4 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_4 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    }
                                  } else if (
                                    this.state.year_show[2] == item1.academic_year_name &&
                                    item1.academic_year_term == "1" &&
                                    (this.state.check_semester_id == "" || this.state.check_semester_id > 1)
                                  ) {
                                    if (item1.subject_type == 1) {
                                      subjectShow_5 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeShow_5 += "\n" + this.ftGrade(item1.total_score);
                                      creditShow_5 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHours_5 += "\n" + item1.study_hours;
                                      total_grade = total_grade + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSum = total_creditSum + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_credit = total_credit + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 2) {
                                      subjectDetailShow_5 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_5 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_5 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_5 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 3) {
                                      subjectDetailShow_5 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_5 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_5 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_5 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    }
                                  } else if (
                                    this.state.year_show[2] == item1.academic_year_name &&
                                    item1.academic_year_term == "2" &&
                                    (this.state.check_semester_id == "" || this.state.check_semester_id > 2)
                                  ) {
                                    if (item1.subject_type == 1) {
                                      subjectShow_6 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeShow_6 += "\n" + this.ftGrade(item1.total_score);
                                      creditShow_6 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHours_6 += "\n" + item1.study_hours;
                                      total_grade = total_grade + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSum = total_creditSum + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_credit = total_credit + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 2) {
                                      subjectDetailShow_6 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_6 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_6 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_6 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    } else if (item1.subject_type == 3) {
                                      subjectDetailShow_6 += item1.subject_code + " " + item1.subject_name + "\n";
                                      gradeDetailShow_6 += "\n" + this.ftGrade(item1.total_score);
                                      creditDetailShow_6 += "\n" + parseFloat(item1.credit).toFixed(1);
                                      studyHourstDetailShow_6 += "\n" + item1.study_hours;
                                      total_gradeDetail = total_gradeDetail + parseFloat(this.ftGrade(item1.total_score));
                                      // if (this.ftGrade(item1.total_score) > 0) {
                                      total_creditSumDetail = total_creditSumDetail + parseFloat(item1.credit);
                                      // }
                                      if (
                                        parseFloat(this.ftGrade(item1.total_score)) != 0 &&
                                        this.ftGrade(item1.total_score) != "มส" &&
                                        this.ftGrade(item1.total_score) != "ร"
                                      ) {
                                        total_creditDetail = total_creditDetail + parseFloat(item1.credit);
                                      }
                                    }
                                  }
                                }
                              }
                            });
                          });

                          gradeData.data.forEach(async (item1, index) => {
                            // ผลกิจกรรม
                            if (item1.period_type == 2) {
                              if (this.state.year_show[0] == item1.academic_year_name && item1.academic_year_term == "1") {
                                hr_amountShow_1 += "\n" + item1.hr_amount;
                                activityScoreShow_1 += "\n" + item1.total_score;
                                if (item1.activity_name.substring(0, 7) == "กิจกรรม") {
                                  activityShow_1 += "\n" + item1.activity_name.substring(7, item1.activity_name.length);
                                } else {
                                  activityShow_1 += "\n" + item1.activity_name;
                                }
                              } else if (this.state.year_show[0] == item1.academic_year_name && item1.academic_year_term == "2") {
                                hr_amountShow_2 += "\n" + item1.hr_amount;
                                activityScoreShow_2 += "\n" + item1.total_score;
                                if (item1.activity_name.substring(0, 7) == "กิจกรรม") {
                                  activityShow_2 += "\n" + item1.activity_name.substring(7, item1.activity_name.length);
                                } else {
                                  activityShow_2 += "\n" + item1.activity_name;
                                }
                              } else if (this.state.year_show[1] == item1.academic_year_name && item1.academic_year_term == "1") {
                                hr_amountShow_3 += "\n" + item1.hr_amount;
                                activityScoreShow_3 += "\n" + item1.total_score;
                                if (item1.activity_name.substring(0, 7) == "กิจกรรม") {
                                  activityShow_3 += "\n" + item1.activity_name.substring(7, item1.activity_name.length);
                                } else {
                                  activityShow_3 += "\n" + item1.activity_name;
                                }
                              } else if (this.state.year_show[1] == item1.academic_year_name && item1.academic_year_term == "2") {
                                hr_amountShow_4 += "\n" + item1.hr_amount;
                                activityScoreShow_4 += "\n" + item1.total_score;
                                if (item1.activity_name.substring(0, 7) == "กิจกรรม") {
                                  activityShow_4 += "\n" + item1.activity_name.substring(7, item1.activity_name.length);
                                } else {
                                  activityShow_4 += "\n" + item1.activity_name;
                                }
                              } else if (
                                this.state.year_show[2] == item1.academic_year_name &&
                                item1.academic_year_term == "1" &&
                                (this.state.check_semester_id == "" || this.state.check_semester_id > 1)
                              ) {
                                hr_amountShow_5 += "\n" + item1.hr_amount;
                                activityScoreShow_5 += "\n" + item1.total_score;
                                if (item1.activity_name.substring(0, 7) == "กิจกรรม") {
                                  activityShow_5 += "\n" + item1.activity_name.substring(7, item1.activity_name.length);
                                } else {
                                  activityShow_5 += "\n" + item1.activity_name;
                                }
                              } else if (
                                this.state.year_show[2] == item1.academic_year_name &&
                                item1.academic_year_term == "2" &&
                                (this.state.check_semester_id == "" || this.state.check_semester_id > 2)
                              ) {
                                hr_amountShow_6 += "\n" + item1.hr_amount;
                                activityScoreShow_6 += "\n" + item1.total_score;
                                if (item1.activity_name.substring(0, 7) == "กิจกรรม") {
                                  activityShow_6 += "\n" + item1.activity_name.substring(7, item1.activity_name.length);
                                } else {
                                  activityShow_6 += "\n" + item1.activity_name;
                                }
                              }
                            }
                          });

                          // ส่วนผลการเรียน พื้นฐาน
                          this.state.newDataStudent[index]["subjectShow_1"] = subjectShow_1;
                          this.state.newDataStudent[index]["subjectShow_2"] = subjectShow_2;
                          this.state.newDataStudent[index]["subjectShow_3"] = subjectShow_3;
                          this.state.newDataStudent[index]["subjectShow_4"] = subjectShow_4;
                          this.state.newDataStudent[index]["subjectShow_5"] = subjectShow_5;
                          this.state.newDataStudent[index]["subjectShow_6"] = subjectShow_6;
                          this.state.newDataStudent[index]["gradeShow_1"] = gradeShow_1;
                          this.state.newDataStudent[index]["gradeShow_2"] = gradeShow_2;
                          this.state.newDataStudent[index]["gradeShow_3"] = gradeShow_3;
                          this.state.newDataStudent[index]["gradeShow_4"] = gradeShow_4;
                          this.state.newDataStudent[index]["gradeShow_5"] = gradeShow_5;
                          this.state.newDataStudent[index]["gradeShow_6"] = gradeShow_6;
                          this.state.newDataStudent[index]["creditShow_1"] = creditShow_1;
                          this.state.newDataStudent[index]["creditShow_2"] = creditShow_2;
                          this.state.newDataStudent[index]["creditShow_3"] = creditShow_3;
                          this.state.newDataStudent[index]["creditShow_4"] = creditShow_4;
                          this.state.newDataStudent[index]["creditShow_5"] = creditShow_5;
                          this.state.newDataStudent[index]["creditShow_6"] = creditShow_6;
                          this.state.newDataStudent[index]["studyHours_1"] = studyHours_1;
                          this.state.newDataStudent[index]["studyHours_2"] = studyHours_2;
                          this.state.newDataStudent[index]["studyHours_3"] = studyHours_3;
                          this.state.newDataStudent[index]["studyHours_4"] = studyHours_4;
                          this.state.newDataStudent[index]["studyHours_5"] = studyHours_5;
                          this.state.newDataStudent[index]["studyHours_6"] = studyHours_6;

                          // ส่วนผลการเรียน เพิ่มเติม
                          this.state.newDataStudent[index]["subjectDetailShow_1"] = subjectDetailShow_1;
                          this.state.newDataStudent[index]["subjectDetailShow_2"] = subjectDetailShow_2;
                          this.state.newDataStudent[index]["subjectDetailShow_3"] = subjectDetailShow_3;
                          this.state.newDataStudent[index]["subjectDetailShow_4"] = subjectDetailShow_4;
                          this.state.newDataStudent[index]["subjectDetailShow_5"] = subjectDetailShow_5;
                          this.state.newDataStudent[index]["subjectDetailShow_6"] = subjectDetailShow_6;
                          this.state.newDataStudent[index]["gradeDetailShow_1"] = gradeDetailShow_1;
                          this.state.newDataStudent[index]["gradeDetailShow_2"] = gradeDetailShow_2;
                          this.state.newDataStudent[index]["gradeDetailShow_3"] = gradeDetailShow_3;
                          this.state.newDataStudent[index]["gradeDetailShow_4"] = gradeDetailShow_4;
                          this.state.newDataStudent[index]["gradeDetailShow_5"] = gradeDetailShow_5;
                          this.state.newDataStudent[index]["gradeDetailShow_6"] = gradeDetailShow_6;
                          this.state.newDataStudent[index]["creditDetailShow_1"] = creditDetailShow_1;
                          this.state.newDataStudent[index]["creditDetailShow_2"] = creditDetailShow_2;
                          this.state.newDataStudent[index]["creditDetailShow_3"] = creditDetailShow_3;
                          this.state.newDataStudent[index]["creditDetailShow_4"] = creditDetailShow_4;
                          this.state.newDataStudent[index]["creditDetailShow_5"] = creditDetailShow_5;
                          this.state.newDataStudent[index]["creditDetailShow_6"] = creditDetailShow_6;
                          this.state.newDataStudent[index]["studyHourstDetailShow_1"] = studyHourstDetailShow_1;
                          this.state.newDataStudent[index]["studyHourstDetailShow_2"] = studyHourstDetailShow_2;
                          this.state.newDataStudent[index]["studyHourstDetailShow_3"] = studyHourstDetailShow_3;
                          this.state.newDataStudent[index]["studyHourstDetailShow_4"] = studyHourstDetailShow_4;
                          this.state.newDataStudent[index]["studyHourstDetailShow_5"] = studyHourstDetailShow_5;
                          this.state.newDataStudent[index]["studyHourstDetailShow_6"] = studyHourstDetailShow_6;

                          // เกรดหน่วยกิตรวม
                          this.state.newDataStudent[index]["total_grade"] = total_grade;
                          this.state.newDataStudent[index]["total_credit"] = total_credit;
                          this.state.newDataStudent[index]["total_gradeDetail"] = total_gradeDetail;
                          this.state.newDataStudent[index]["total_creditDetail"] = total_creditDetail;
                          this.state.newDataStudent[index]["total_creditSum"] = total_creditSum;
                          this.state.newDataStudent[index]["total_creditSumDetail"] = total_creditSumDetail;
                          this.state.newDataStudent[index]["totalSum_credit"] = total_creditSum + total_creditSumDetail;

                          // ผลโดยรวมกิจกรรม
                          this.state.newDataStudent[index]["activityShow_1"] = activityShow_1;
                          this.state.newDataStudent[index]["activityShow_2"] = activityShow_2;
                          this.state.newDataStudent[index]["activityShow_3"] = activityShow_3;
                          this.state.newDataStudent[index]["activityShow_4"] = activityShow_4;
                          this.state.newDataStudent[index]["activityShow_5"] = activityShow_5;
                          this.state.newDataStudent[index]["activityShow_6"] = activityShow_6;
                          this.state.newDataStudent[index]["hr_amountShow_1"] = hr_amountShow_1;
                          this.state.newDataStudent[index]["hr_amountShow_2"] = hr_amountShow_2;
                          this.state.newDataStudent[index]["hr_amountShow_3"] = hr_amountShow_3;
                          this.state.newDataStudent[index]["hr_amountShow_4"] = hr_amountShow_4;
                          this.state.newDataStudent[index]["hr_amountShow_5"] = hr_amountShow_5;
                          this.state.newDataStudent[index]["hr_amountShow_6"] = hr_amountShow_6;
                          this.state.newDataStudent[index]["activityScoreShow_1"] = activityScoreShow_1;
                          this.state.newDataStudent[index]["activityScoreShow_2"] = activityScoreShow_2;
                          this.state.newDataStudent[index]["activityScoreShow_3"] = activityScoreShow_3;
                          this.state.newDataStudent[index]["activityScoreShow_4"] = activityScoreShow_4;
                          this.state.newDataStudent[index]["activityScoreShow_5"] = activityScoreShow_5;
                          this.state.newDataStudent[index]["activityScoreShow_6"] = activityScoreShow_6;
                        }

                        if (
                          (this.state.group_subject_show != "" && gradeData.data[0].subject_code != "" && gradeData.data[0].subject_code != null) ||
                          (this.state.group_subject_show != "" && gradeData.data[0].activity_name != "" && gradeData.data[0].activity_name != null)
                        ) {
                          let total_credit_group_show = "";
                          let total_grade_group_show = "";
                          let check_status_activity = "ผ่าน";
                          let sum_grade_max = 0;
                          let sum_credit_max = 0;
                          this.state.group_subject_show.forEach((item1, index1) => {
                            let sum_total_group = 0;
                            let sum_total_grade = 0;
                            gradeData.data.forEach((item2, index2) => {
                              if (item2.period_type == 1) {
                                if (item1.name == item2.learning_sub_group_name) {
                                  if (this.state.year_show[0] == item2.academic_year_name && item2.academic_year_term == "1") {
                                    sum_total_group = parseFloat(sum_total_group) + parseFloat(item2.credit);
                                    sum_total_grade =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_total_grade);

                                    sum_grade_max =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_grade_max);
                                    sum_credit_max = parseFloat(sum_credit_max) + parseFloat(item2.credit);
                                  } else if (this.state.year_show[0] == item2.academic_year_name && item2.academic_year_term == "2") {
                                    sum_total_group = parseFloat(sum_total_group) + parseFloat(item2.credit);
                                    sum_total_grade =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_total_grade);

                                    sum_grade_max =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_grade_max);
                                    sum_credit_max = parseFloat(sum_credit_max) + parseFloat(item2.credit);
                                  } else if (this.state.year_show[1] == item2.academic_year_name && item2.academic_year_term == "1") {
                                    sum_total_group = parseFloat(sum_total_group) + parseFloat(item2.credit);
                                    sum_total_grade =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_total_grade);

                                    sum_grade_max =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_grade_max);
                                    sum_credit_max = parseFloat(sum_credit_max) + parseFloat(item2.credit);
                                  } else if (this.state.year_show[1] == item2.academic_year_name && item2.academic_year_term == "2") {
                                    sum_total_group = parseFloat(sum_total_group) + parseFloat(item2.credit);
                                    sum_total_grade =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_total_grade);

                                    sum_grade_max =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_grade_max);
                                    sum_credit_max = parseFloat(sum_credit_max) + parseFloat(item2.credit);
                                  } else if (
                                    this.state.year_show[2] == item2.academic_year_name &&
                                    item2.academic_year_term == "1" &&
                                    (this.state.check_semester_id == "" || this.state.check_semester_id > 1)
                                  ) {
                                    sum_total_group = parseFloat(sum_total_group) + parseFloat(item2.credit);
                                    sum_total_grade =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_total_grade);

                                    sum_grade_max =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_grade_max);
                                    sum_credit_max = parseFloat(sum_credit_max) + parseFloat(item2.credit);
                                  } else if (
                                    this.state.year_show[2] == item2.academic_year_name &&
                                    item2.academic_year_term == "2" &&
                                    (this.state.check_semester_id == "" || this.state.check_semester_id > 2)
                                  ) {
                                    sum_total_group = parseFloat(sum_total_group) + parseFloat(item2.credit);
                                    sum_total_grade =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_total_grade);

                                    sum_grade_max =
                                      parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                      parseFloat(item2.credit) +
                                      parseFloat(sum_grade_max);
                                    sum_credit_max = parseFloat(sum_credit_max) + parseFloat(item2.credit);
                                  }
                                  // sum_total_group = parseFloat(sum_total_group) + parseFloat(item2.credit);
                                  // sum_total_grade =
                                  //   parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                  //     parseFloat(item2.credit) +
                                  //   parseFloat(sum_total_grade);

                                  // sum_grade_max =
                                  //   parseFloat(`${this.ftGrade(item2.total_score) >= 0 ? this.ftGrade(item2.total_score) : 0}`) *
                                  //     parseFloat(item2.credit) +
                                  //   parseFloat(sum_grade_max);
                                  // sum_credit_max = parseFloat(sum_credit_max) + parseFloat(item2.credit);
                                }
                              }
                              if ((item2.period_type == 2 && item2.total_score == "มผ") || item2.total_score == "ไม่ผ่าน") {
                                if (this.state.year_show[0] == item2.academic_year_name && item2.academic_year_term == "1") {
                                  check_status_activity = "ไม่ผ่าน";
                                } else if (this.state.year_show[0] == item2.academic_year_name && item2.academic_year_term == "2") {
                                  check_status_activity = "ไม่ผ่าน";
                                } else if (this.state.year_show[1] == item2.academic_year_name && item2.academic_year_term == "1") {
                                  check_status_activity = "ไม่ผ่าน";
                                } else if (this.state.year_show[1] == item2.academic_year_name && item2.academic_year_term == "2") {
                                  check_status_activity = "ไม่ผ่าน";
                                } else if (
                                  this.state.year_show[2] == item2.academic_year_name &&
                                  item2.academic_year_term == "1" &&
                                  (this.state.check_semester_id == "" || this.state.check_semester_id > 1)
                                ) {
                                  check_status_activity = "ไม่ผ่าน";
                                } else if (
                                  this.state.year_show[2] == item2.academic_year_name &&
                                  item2.academic_year_term == "2" &&
                                  (this.state.check_semester_id == "" || this.state.check_semester_id > 2)
                                ) {
                                  check_status_activity = "ไม่ผ่าน";
                                }
                              }
                            });
                            total_credit_group_show += "\n" + parseFloat(sum_total_group).toFixed(1);
                            total_grade_group_show +=
                              "\n" +
                              `${isNaN(parseFloat(sum_total_grade / sum_total_group).toFixed(2))
                                ? "0.00"
                                : parseFloat(sum_total_grade / sum_total_group).toFixed(2)
                              }`;
                            // total_credit_group_show += "\n" + `${sum_total_group === 0 ? "-" : sum_total_group}`;
                            // total_grade_group_show +=
                            //   "\n" +
                            //   `${
                            //     parseFloat(sum_total_grade / sum_total_group) >= 0 ? parseFloat(sum_total_grade / sum_total_group).toFixed(2) : "-"
                            //   }`;
                          });

                          // group subject total show
                          this.state.newDataStudent[index]["total_credit_group_show"] = `${total_credit_group_show != "" && total_credit_group_show != null ? total_credit_group_show : "-"
                            }`;
                          this.state.newDataStudent[index]["total_grade_group_show"] = `${total_grade_group_show != "" && total_grade_group_show != null ? total_grade_group_show : "-"
                            }`;
                          this.state.newDataStudent[index]["sum_grade_max"] = parseFloat(sum_grade_max / sum_credit_max).toFixed(2);
                          this.state.newDataStudent[index]["status_activity"] = check_status_activity;
                        }

                        if (item.birthday != "" && item.gender && gradeData != "" && gradeData != null) {
                          let year = new Date().getFullYear() + 543;
                          let month = new Date().getMonth() + 1;
                          let numOfDay = new Date().getDate();
                          let today = new Date(year + "-" + month + "-" + numOfDay);
                          let pickdt = new Date(item.birthday);

                          let timeDiff = Math.abs(today.getTime() - pickdt.getTime());
                          let days = Math.floor(timeDiff / (1000 * 3600 * 24));
                          let months = Math.floor(days / 30.44);
                          let years = Math.floor(months / 12);
                          let sexShow = "";
                          let sexType = "";

                          const nationalityShow = this.state.enumNationality.filter((e) => e.id == item.nationality);
                          const monthShow = this.state.MonthThai.filter((e) => e.id == parseInt(item.birthday.substring(5, 7)));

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

                          this.state.newDataStudent[index]["titleStudent"] = sexShow;
                          this.state.newDataStudent[index]["sexStudent"] = sexType;
                          this.state.newDataStudent[index]["monthShow"] = monthShow[0].name;
                          this.state.newDataStudent[index]["nationalityShow"] = `${nationalityShow != "" && nationalityShow != null ? nationalityShow[0].name : "-"
                            }`;
                        }

                        if (item.year_class_name.substring(0, 5) == "มัธยม") {
                          this.state.newDataStudent[index]["yearName"] = "มัธยมศึกษาปีที่";
                          this.state.newDataStudent[index]["yearNow"] = item.year_class_name.substring(
                            item.year_class_name.length - 1,
                            item.year_class_name.length
                          );
                          if (parseInt(item.year_class_name.substring(item.year_class_name.length - 1, item.year_class_name.length)) <= 3) {
                            this.state.newDataStudent[index]["pp_type"] = "บ";
                            this.state.newDataStudent[index]["head_pp_type"] = "ระดับมัธยมศึกษาตอนต้น";
                            if (this.state.id_check_student_end == "1") {
                              this.state.newDataStudent[index]["schoolEnd"] = "จบการศึกษาภาคบังคับ";
                            }
                          } else if (
                            parseInt(item.year_class_name.substring(item.year_class_name.length - 1, item.year_class_name.length)) <= 6 &&
                            parseInt(item.year_class_name.substring(item.year_class_name.length - 1, item.year_class_name.length)) > 3
                          ) {
                            this.state.newDataStudent[index]["pp_type"] = "พ";
                            this.state.newDataStudent[index]["head_pp_type"] = "ระดับมัธยมศึกษาตอนปลาย";
                            if (this.state.id_check_student_end == "1") {
                              this.state.newDataStudent[index]["schoolEnd"] = "จบการศึกษาขั้นพื้นฐาน";
                            }
                          }
                        } else if (item.year_class_name.substring(0, 5) == "ประถม") {
                          this.state.newDataStudent[index]["yearName"] = "ประถมศึกษาปีที่";
                          this.state.newDataStudent[index]["yearNow"] = item.year_class_name.substring(
                            item.year_class_name.length - 1,
                            item.year_class_name.length
                          );
                          this.state.newDataStudent[index]["pp_type"] = "ป";
                          this.state.newDataStudent[index]["head_pp_type"] = "ระดับประถมศึกษา";
                          if (this.state.id_check_student_end == "1") {
                            this.state.newDataStudent[index]["schoolEnd"] = "จบการศึกษาระดับประถมศึกษา";
                          }
                        }

                        if (
                          this.state.reason_leaving_school_id != "" &&
                          this.state.reason_leaving_school_id != null &&
                          this.state.id_check_student_end != "1"
                        ) {
                          const schoolEnd = this.state.reason_leaving_school.filter((e) => e.id == parseInt(this.state.reason_leaving_school_id));
                          this.state.newDataStudent[index]["schoolEnd"] = schoolEnd[0].name;
                        }

                        const exportStatus = this.state.export_status.filter((e) => e.id == parseInt(this.state.export_status_id));

                        this.state.newDataStudent[index]["exportStatus"] = exportStatus[0].name;

                        this.setState(
                          {
                            gradeData: gradeData.data,
                            loading: false,
                          },
                          () => {
                            if (this.state.reason_leaving_school_id != 4) {
                              this.PDF();
                            } else if (this.state.reason_leaving_school_id == 4) {
                              this.PDF();
                            }
                          }
                        );
                      }
                    );
                  });
                }
              });
            } else if (this.state.check_semester_id == "" && this.state.export_status_id == 3) {
              this.setState(
                {
                  loading: false,
                },
                () => {
                  Swal.fire({
                    title: "เกิดข้อผิดพลาด !",
                    text: "กรุณาเลือกจำนวนภาคเรียน ที่ใช้สำหรับสมัครเรียน !",
                    icon: "error",
                  });
                }
              );
            } else {
              this.setState(
                {
                  loading: false,
                },
                () => {
                  Swal.fire({
                    title: "เกิดข้อผิดพลาด !",
                    text: "กรุณากรอกข้อมูลให้ครบ !",
                    icon: "error",
                  });
                }
              );
            }
          });
      });
    } else if (this.state.leave_school_date == "" && this.state.id_check_student_end != "1") {
      this.setState(
        {
          loading: false,
        },
        () => {
          Swal.fire({
            title: "เกิดข้อผิดพลาด !",
            text: "กรุณาเลือกวันที่ออกจากโรงเรียน !",
            icon: "error",
          });
        }
      );
    } else if (this.state.id_check_student_end == "" || this.state.id_check_student_end == null) {
      this.setState(
        {
          loading: false,
        },
        () => {
          Swal.fire({
            title: "เกิดข้อผิดพลาด !",
            text: "กรุณาเลือกสถานภาพนักเรียน !",
            icon: "error",
          });
        }
      );
    } else if (this.state.check_semester_id == "" && this.state.export_status_id == 3) {
      this.setState(
        {
          loading: false,
        },
        () => {
          Swal.fire({
            title: "เกิดข้อผิดพลาด !",
            text: "กรุณาเลือกจำนวนภาคเรียน ที่ใช้สำหรับสมัครเรียน !",
            icon: "error",
          });
        }
      );
    }
    // else if (this.state.basic_credit === 0) {
    //   this.setState(
    //     {
    //       loading: false,
    //     },
    //     () => {
    //       Swal.fire({
    //         title: "เกิดข้อผิดพลาด !",
    //         text: "กรุณากรอกหน่วยกิตพื้นฐาน !",
    //         icon: "error",
    //       });
    //     }
    //   );
    // }
  };

  _fetchDataYearClassStudent = async (item) => {
    this.setState({ loading: true }, async () => {
      let exportPP1Data = await export_PP1_model.getExportPP1By({
        year_class_table_uuid: item,
      });
      this.setState({
        exportPP1Data: exportPP1Data.data,
        loading: false,
      });
    });
  };

  _fetchDataStudent = async (item) => {
    this.setState({ loading: true }, async () => {
      const { year_class_table_uuid, id_check_student_end } = this.state;
      let dataToPass = {};
      if (id_check_student_end != "" && id_check_student_end != null) {
        dataToPass.student_status_end = id_check_student_end;
      }
      if (year_class_table_uuid != "" && year_class_table_uuid != null) {
        dataToPass.year_class_table_uuid = year_class_table_uuid;
      }

      let exportPP1Data = await export_PP1_model.getExportPP1By(dataToPass);
      this.setState({
        exportPP1Data: exportPP1Data.data,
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

        {/* <Dropdown
          style={{ height: "2.5rem" }}
          className={"p-inputtext-sm  mr-2"}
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
        <Dropdown
          style={{ height: "2.5rem" }}
          className={"p-inputtext-sm  mr-2"}
          value={this.state.id_check_student_end || ""}
          onChange={(e) => {
            this.setState({ id_check_student_end: e.target.value });
            this._fetchDataStudentStatusEnd(e.target.value);
          }}
          options={this.state.data_check_student_end}
          optionLabel="name"
          // optionLabel={(option) => {option.year_class_name}}
          optionValue="id"
          placeholder="เลือกสถานภาพนักเรียน"
          showClear
        /> */}
        <Button
          label="กรองรายชื่อนักเรียน"
          style={{ height: "2.5rem" }}
          className={" p-inputtext-sm"}
          icon="pi pi-search"
          severity="warning"
          onClick={(e) => this.setState({ BCeckStudent: true })}
        />
        <Dialog
          header="ตั้งค่าเพื่อออกระเบียน ปพ.1"
          visible={this.state.BCeckStudent}
          style={{ width: "30vw" }}
          onHide={() =>
            this.setState({
              BCeckStudent: false,
              id_check_student_end: "",
              year_class_table_uuid: "",
            })
          }
        >
          <Row>
            <Col md={12}>
              <Row>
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
                        this.setState({ year_class_table_uuid: e.target.value });
                      }}
                      options={this.state.yearClassData}
                      optionLabel="year_class_name"
                      // optionLabel={(option) => {option.year_class_name}}
                      optionValue="year_class_table_uuid"
                      placeholder="ระดับชั้น"
                      showClear
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    สถานภาพนักเรียน <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-0 p-inputtext-sm  mr-2 col-12"}
                      value={this.state.id_check_student_end || ""}
                      onChange={(e) => {
                        this.setState({ id_check_student_end: e.target.value });
                      }}
                      options={this.state.data_check_student_end}
                      optionLabel="name"
                      // optionLabel={(option) => {option.year_class_name}}
                      optionValue="id"
                      placeholder="เลือกสถานภาพนักเรียน"
                      showClear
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
                  BCeckStudent: false,
                  selectedCustomers: "",
                });
                this._fetchDataStudent();
              }}
            />
            <Button
              type=""
              severity="danger"
              className={"m-1"}
              label="ยกเลิก"
              onClick={(e) =>
                this.setState({
                  BCeckStudent: false,
                  id_check_student_end: "",
                  year_class_table_uuid: "",
                })
              }
            />
          </div>
        </Dialog>
        <Button
          label="ออกไฟล์ระเบียน ปพ.1"
          style={{ height: "2.5rem" }}
          className={" p-inputtext-sm ml-2"}
          icon="pi pi-download"
          severity="success"
          onClick={(e) =>
            this.setState({
              BCeck: true,
            })
          }
          disabled={this.state.selectedCustomers == ""}
        />
        <Dialog
          header="ตั้งค่าเพื่อออกระเบียน ปพ.1"
          visible={this.state.BCeck}
          style={{ width: "40vw" }}
          onHide={() =>
            this.setState({
              BCeck: false,
              // basic_credit: 0,
              // detail_credit: 0,
              // sum_credit: 0,
              approve_date: "",
              leave_school_date: "",
              reason_leaving_school_id: "",
              export_status_id: "",
              check_semester_id: "",
            })
          }
        >
          <Row>
            <Col md={12}>
              <Row>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    ฉบับระเบียน ปพ.1 <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-0 p-inputtext-sm mr-2 col-12"}
                      value={this.state.export_status_id || ""}
                      onChange={(e) => {
                        this.setState({ export_status_id: e.target.value });
                      }}
                      options={this.state.export_status}
                      optionLabel="name"
                      optionValue="id"
                      placeholder="เลือกรูปแบบการออก ปพ.1"
                      showClear
                    />
                  </FormGroup>
                </Col>
                {this.state.export_status_id == 3 ? (
                  <Col md={12}>
                    <Row>
                      <Col md={6}>
                        <label className="font-bold block mb-2">
                          จำนวนภาคเรียน <span style={{ color: "red" }}>*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <FormGroup>
                          <Dropdown
                            style={{ height: "2.5rem" }}
                            className={"p-0 p-inputtext-sm mr-2 col-12"}
                            value={this.state.check_semester_id || ""}
                            onChange={(e) => {
                              this.setState({ check_semester_id: e.target.value });
                            }}
                            options={this.state.semester_data}
                            optionLabel="name"
                            optionValue="id"
                            placeholder="เลือกจำนวนภาคเรียน"
                            showClear
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </Col>
                ) : null}
                {this.state.id_check_student_end === "1" ? null : (
                  <Col md={12}>
                    <Row>
                      <Col md={6}>
                        <label className="font-bold block mb-2">สาเหตุการออกจากโรงเรียน</label>
                      </Col>
                      <Col md={6}>
                        <FormGroup>
                          <Dropdown
                            style={{ height: "2.5rem" }}
                            className={"p-0 p-inputtext-sm mr-2 col-12"}
                            value={this.state.reason_leaving_school_id || ""}
                            onChange={(e) => {
                              this.setState({ reason_leaving_school_id: e.target.value });
                            }}
                            options={this.state.reason_leaving_school}
                            optionLabel="name"
                            optionValue="id"
                            placeholder="สาเหตุการออกจากโรงเรียน"
                            showClear
                            disabled={this.state.id_check_student_end === "1"}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </Col>
                )}

                {/* {this.state.id_check_student_end === "1" ? null : (
                  <Col md={12}>
                    <Row>
                      <Col md={6}>
                        <label className="font-bold block mb-2">วันอนุมัติการจบ</label>
                      </Col>
                      <Col md={6}>
                        <FormGroup>
                          <DatePicker
                            value={dateFormat.toFormat(this.state.approve_date, "DD/MM/YYYY")}
                            style={{
                              height: "2.5rem",
                              width: "100%",
                              backgroundColor: "white",
                            }}
                            className="w-full p-inputtext-sm col-12"
                            calendar={thai}
                            locale={thai_th}
                            placeholder="วัน/เดือน/ปี"
                            sort
                            Single
                            onOpenPickNewDate={false}
                            monthYearSeparator="  |  "
                            showOtherDays
                            format="DD/MM/YYYY"
                            containerStyle={{
                              width: "100%",
                            }}
                            onChange={(e) => {
                              this.setState({
                                approve_date: e?.format?.("YYYY-MM-DD"),
                              });
                            }}
                            calendarPosition="bottom-center"
                            required={true}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </Col>
                )} */}
                {this.state.id_check_student_end === "1" ? null : (
                  <Col md={12}>
                    <Row>
                      <Col md={6}>
                        <label className="font-bold block mb-2">
                          วันออกจากโรงเรียน <span style={{ color: "red" }}>*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <FormGroup>
                          <DatePicker
                            value={dateFormat.toFormat(this.state.leave_school_date, "DD/MM/YYYY")}
                            style={{
                              height: "2.5rem",
                              width: "100%",
                              backgroundColor: "white",
                            }}
                            className="w-full p-inputtext-sm col-12"
                            calendar={thai}
                            locale={thai_th}
                            placeholder="วัน/เดือน/ปี"
                            sort
                            Single
                            onOpenPickNewDate={false}
                            monthYearSeparator="  |  "
                            showOtherDays
                            format="DD/MM/YYYY"
                            containerStyle={{
                              width: "100%",
                            }}
                            onChange={(e) => {
                              this.setState({
                                leave_school_date: e?.format?.("YYYY-MM-DD"),
                              });
                            }}
                            calendarPosition="bottom-center"
                            required={true}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </Col>
                )}
              </Row>
              {/* <Row>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    รายวิชาพื้นฐาน : หน่วยกิต <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <InputText
                      keyfilter="pnum"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.basic_credit}
                      onChange={(e) => {
                        this.setState({
                          basic_credit: e.target.value,
                        });
                      }}
                      onBlur={(e) => {
                        this.setState({
                          sum_credit: isNaN(parseFloat(this.state.basic_credit) + parseFloat(this.state.detail_credit))
                            ? 0
                            : parseFloat(this.state.basic_credit) + parseFloat(this.state.detail_credit),
                        });
                      }}
                      placeholder=""
                      required
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <label className="font-bold block mb-2">รายวิชาเพิ่มเติม : หน่วยกิต</label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <InputText
                      keyfilter="pnum"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.detail_credit}
                      onChange={(e) => {
                        this.setState({
                          detail_credit: e.target.value,
                        });
                      }}
                      onBlur={(e) => {
                        this.setState({
                          sum_credit: isNaN(parseFloat(this.state.basic_credit) + parseFloat(this.state.detail_credit))
                            ? 0
                            : parseFloat(this.state.basic_credit) + parseFloat(this.state.detail_credit),
                        });
                      }}
                      placeholder=""
                      required
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    หน่วยกิตตลอดหลักสูตร <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <InputText
                      keyfilter="pnum"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.sum_credit}
                      placeholder=""
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row> */}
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
                this.setState({ BCeck: false });
                this.exportPDF(this.state.selectedCustomers);
              }}
            />
            <Button
              type=""
              severity="danger"
              className={"m-1"}
              label="ยกเลิก"
              onClick={(e) =>
                this.setState({
                  BCeck: false,
                  // basic_credit: 0,
                  // detail_credit: 0,
                  // sum_credit: 0,
                  approve_date: "",
                  leave_school_date: "",
                  reason_leaving_school_id: "",
                  export_status_id: "",
                  check_semester_id: "",
                })
              }
            />
          </div>
        </Dialog>
        {/* <Button
          label="ออกไฟล์ระเบียน ปพ.1"
          style={{ height: "2.5rem" }}
          className={" p-inputtext-sm"}
          icon="pi pi-download"
          severity="success"
          onClick={(e) => this.exportPDF(this.state.selectedCustomers)}
        /> */}
        {/* <Menu model={itemsPDF} popup ref={(el_pdf) => (this.menu_pdf = el_pdf)} id="popup_menu_pdf" />
        <Button
          label="Bulk Command"
          icon="pi pi-angle-down"
          iconPos="right"
          className="p-button-sm p-button-outlined p-button-secondary mr-2"
          style={{ height: "2.5rem", weight: "0.5rem" }}
          onClick={(event) => {
            this.menu_pdf.toggle(event);
          }}
          aria-controls="popup_menu_pdf"
          aria-haspopup
        /> */}
      </div>
    );

    const { permission_delete, permission_edit, permission_view } = this.state;
    let items = [];
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/exportPP1Data/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/exportPP1Data/update/${this.state.idSet}`);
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

      let timeDiff = Math.abs(today.getTime() - pickdt.getTime());
      let days = Math.floor(timeDiff / (1000 * 3600 * 24));
      let months = Math.floor(days / 30.44);
      let years = Math.floor(months / 12);
      let sexShow = "";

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
        {this.state.exportPP1Data ? (
          <>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
              <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
                หน้าหลัก
              </Link>
              <Typography component="div">ออกหลักฐานการศึกษา</Typography>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ระเบียน ปพ.1
              </Typography>
            </Breadcrumbs>
            <Card title="ระเบียน ปพ.1" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.exportPP1Data}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  dataKey="student_table_uuid"
                  rowHover
                  selection={this.state.selectedCustomers}
                  selectionMode={`${this.state.id_check_student_end != "" && this.state.id_check_student_end != null ? "checkbox" : ""}`}
                  // selectionMode="checkbox"
                  onSelectionChange={(e) => this.setState({ selectedCustomers: e.value })}
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  {this.state.id_check_student_end != "" && this.state.id_check_student_end != null ? (
                    <Column selectionMode="multiple" selectionAriaLabel="name" headerStyle={{ width: "3em" }}></Column>
                  ) : null}

                  <Column field={titleShowName} header="คำนำหน้า"></Column>
                  <Column field="student_code" sortable header="รหัสนักเรียน"></Column>
                  <Column field="first_name" sortable header="ชื่อจริง"></Column>
                  <Column field="last_name" sortable header="นามสกุล"></Column>
                  <Column field="classroom_name" sortable header="ห้องเรียน"></Column>
                  <Column field={(e) => `${e.student_status_end == "0" ? "ไม่จบการศึกษา" : "จบการศึกษา"}`} header="สถานภาพนักเรียน"></Column>
                  <Column field="school_name" sortable header="โรงเรียน"></Column>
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
