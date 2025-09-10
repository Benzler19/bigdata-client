import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import dateFormat from "../../utils/date-format";
import { Loading } from "../../component/customComponent";
import { Row } from "reactstrap";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import imgapprovalBox from "../../assets/image/approvalBox.jpg";
import img_คะแนนรวม from "../../assets/image/คะแนนรวม.jpg";
import img_คะแนนเต็ม from "../../assets/image/คะแนนเต็ม.jpg";
import img_ระดับคุณภาพ from "../../assets/image/ระดับคุณภาพ.jpg";
import img_ก่อนกลางภาค from "../../assets/image/ก่อนกลางภาค.jpg";
import img_หลังกลางภาค from "../../assets/image/หลังกลางภาค.jpg";
import img_สอบกลางภาค from "../../assets/image/สอบกลางภาค.jpg";
import img_สอบแก้ตัว from "../../assets/image/สอบแก้ตัว.jpg";
import img_รวมระหว่างกลางภาค from "../../assets/image/รวมระหว่างกลางภาค.jpg";
import img_คะแนนโรงเรียน from "../../assets/image/คะแนนโรงเรียน.jpg";
import img_คะแนนสอบกลาง from "../../assets/image/คะแนนสอบกลาง.jpg";
import img_รวมปลายภาค from "../../assets/image/รวมปลายภาค.jpg";
import img_คะแนนรวมตลอดภาคเรียน from "../../assets/image/คะแนนรวมตลอดภาคเรียน.jpg";
import img_ระดับผลการเรียนเกรด from "../../assets/image/ระดับผลการเรียนเกรด.jpg";
import img_แก้ไข from "../../assets/image/แก้ไข.jpg";
import {
  PeriodModel,
  ScoreModel,
  SchoolModel,
  SubjectModel,
  AbilityToStudyModel,
  DesiredCharacteristicsModel,
  SubjectStructureModel,
} from "../../models";
import { ExportPP5Model } from "../../models/export-evidence";
import { LogarithmicScale } from "chart.js";
const school_model = new SchoolModel();
const period_model = new PeriodModel();
const score_model = new ScoreModel();
const subject_model = new SubjectModel();
const ability_to_study_model = new AbilityToStudyModel();
const desired_characteristics_model = new DesiredCharacteristicsModel();
const subject_structure_model = new SubjectStructureModel();
const export_pp5_model = new ExportPP5Model();
const check_year_term = localStorage.getItem("check_year_term");
const check_year = check_year_term.substring(0, 4);
const check_term = check_year_term.substring(5, check_year_term.length);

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
      check_year_term: "",
      school_name: "",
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
      check_month: [],
      newDataTimeSubject: [],
      nameCheckTime: [
        { id: 1, nameEN: "Come", nameTH: "มา", nameS: "ม" },
        { id: 2, nameEN: "Late", nameTH: "สาย", nameS: "ส" },
        { id: 3, nameEN: "Absent", nameTH: "ขาด", nameS: "ข" },
        { id: 4, nameEN: "Leave", nameTH: "ลา", nameS: "ล" },
      ],
      checkTimeStudentStatus: [],
      newDataScoreStatus: [],
      max_score_data: [],
      SubjectStructureDataNew: [],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let check_year_term = localStorage.getItem("check_year_term");
      let school_uuid = localStorage.getItem("check_school_table_uuid");
      const school = await school_model.getSchoolById({ school_table_uuid: school_uuid });
      const period = await period_model.getPeriodById({ secret_code: 1 });
      const group_data = period.data.reduce((result, item) => {
        const {
          subject_code,
          subject_name,
          classroom_name,
          classroom_table_uuid,
          subject_table_uuid,
          schedule_create,
          academic_year_name,
          academic_year_term,
          period_type,
        } = item;
        const exist_item = result.find(
          (group) => group.classroom_name === classroom_name && group.subject_code === subject_code && group.academic_year_term === academic_year_term
        );
        if (!exist_item) {
          result.push({
            subject_code,
            subject_name,
            classroom_name,
            classroom_table_uuid,
            subject_table_uuid,
            schedule_create,
            academic_year_name,
            academic_year_term,
            period_type,
            combined_key: `${subject_table_uuid}-${classroom_table_uuid}-${academic_year_name}-${academic_year_term}`,
          });
        }
        return result;
      }, []);

      let group_data_filter = group_data.filter((item) => item.subject_code != "");
      this.setState({
        school_name: school.data[0] ? school.data[0].school_name : "",
        check_year_term,
        group_data_filter,
        loading: false,
      });
    });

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

  FunctionCheckHeadYearTime1 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 0; i <= 23; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].year_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadMonthTime1 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 0; i <= 23; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].month_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadDayTime1 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 0; i <= 23; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].day_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadYearTime2 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 24; i <= 59; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].year_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadMonthTime2 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 24; i <= 59; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].month_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadDayTime2 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 24; i <= 59; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].day_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadYearTime3 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 60; i <= 95; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].year_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadMonthTime3 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 60; i <= 95; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].month_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadDayTime3 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 60; i <= 95; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].day_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadYearTime4 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 96; i <= 119; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].year_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadMonthTime4 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 96; i <= 119; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].month_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckHeadDayTime4 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 96; i <= 119; i++) {
      content.push({
        text: newDataTimeSubject[i] != "" && newDataTimeSubject[i] != null ? newDataTimeSubject[i].day_check_time : "",
        style: "fontDayContent",
      });
    }
    return content;
  };

  FunctionCheckTime1 = (rowData) => {
    //ฟังก์ชันเพิ่ม row col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 0; i <= 45; i++) {
      let subjectText = [];
      for (let j = 0; j <= 23; j++) {
        subjectText.push({
          text: `${
            rowData[i] &&
            newDataTimeSubject[j] != "" &&
            newDataTimeSubject[j] != null &&
            rowData[i].first_name == newDataTimeSubject[j][i].first_name &&
            rowData[i].last_name == newDataTimeSubject[j][i].last_name
              ? newDataTimeSubject[j][i] != "" && newDataTimeSubject[j][i] != null
                ? newDataTimeSubject[j][i].CheckTimeNameS
                : ""
              : ""
          }`,
          style: "fontContent",
        });
      }
      content.push([
        { text: rowData[i] ? i + 1 : "", style: "fontContent" },
        { text: rowData[i] ? rowData[i].student_code : "", style: "fontContent" },
        {
          text: rowData[i] ? rowData[i].prefix + rowData[i].first_name + " " + rowData[i].last_name : "",
          style: "fontContent",
          alignment: "left",
          fontSize:
            rowData[i] && parseInt(rowData[i].prefix.length) + parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 20
              ? parseInt(rowData[i].prefix.length) + parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 30
                ? 9
                : 10
              : 12,
        },
        { text: rowData[i] ? i + 1 : "", style: "fontContent" },
        ...subjectText,
      ]);
    }
    return content;
  };

  FunctionCheckTime2 = (rowData) => {
    //ฟังก์ชันเพิ่ม row col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 0; i <= 45; i++) {
      let subjectText = [];
      for (let j = 24; j <= 59; j++) {
        subjectText.push({
          text: `${
            rowData[i] &&
            newDataTimeSubject[j] != "" &&
            newDataTimeSubject[j] != null &&
            rowData[i].first_name == newDataTimeSubject[j][i].first_name &&
            rowData[i].last_name == newDataTimeSubject[j][i].last_name
              ? newDataTimeSubject[j][i] != "" && newDataTimeSubject[j][i] != null
                ? newDataTimeSubject[j][i].CheckTimeNameS
                : ""
              : ""
          }`,
          style: "fontContent",
        });
      }
      content.push([{ text: rowData[i] ? i + 1 : "", style: "fontContent" }, ...subjectText]);
    }
    return content;
  };

  FunctionCheckTime3 = (rowData) => {
    //ฟังก์ชันเพิ่ม row col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 0; i <= 45; i++) {
      let subjectText = [];
      for (let j = 60; j <= 95; j++) {
        subjectText.push({
          text: `${
            rowData[i] &&
            newDataTimeSubject[j] != "" &&
            newDataTimeSubject[j] != null &&
            rowData[i].first_name == newDataTimeSubject[j][i].first_name &&
            rowData[i].last_name == newDataTimeSubject[j][i].last_name
              ? newDataTimeSubject[j][i] != "" && newDataTimeSubject[j][i] != null
                ? newDataTimeSubject[j][i].CheckTimeNameS
                : ""
              : ""
          }`,
          style: "fontContent",
        });
      }
      content.push([{ text: rowData[i] ? i + 1 : "", style: "fontContent" }, ...subjectText]);
    }
    return content;
  };

  FunctionCheckTime4 = (rowData) => {
    //ฟังก์ชันเพิ่ม row col table pdfmake
    const { newDataTimeSubject, checkTimeStudentStatus, newDataScoreStatus } = this.state;
    let content = [];
    for (let i = 0; i <= 45; i++) {
      let subjectText = [];
      for (let j = 96; j <= 119; j++) {
        subjectText.push({
          text: `${
            rowData[i] &&
            newDataTimeSubject[j] != "" &&
            newDataTimeSubject[j] != null &&
            rowData[i].first_name == newDataTimeSubject[j][i].first_name &&
            rowData[i].last_name == newDataTimeSubject[j][i].last_name
              ? newDataTimeSubject[j][i] != "" && newDataTimeSubject[j][i] != null
                ? newDataTimeSubject[j][i].CheckTimeNameS
                : ""
              : ""
          }`,
          style: "fontContent",
        });
      }
      content.push([
        { text: rowData[i] ? i + 1 : "", style: "fontContent" },
        ...subjectText,
        {
          text: `${checkTimeStudentStatus[0] && checkTimeStudentStatus[0]["count_Come_" + i] ? checkTimeStudentStatus[0]["count_Come_" + i] : ""}`,
          style: "fontTimeStatus",
        },
        {
          text: `${checkTimeStudentStatus[0] && checkTimeStudentStatus[0]["count_Late_" + i] ? checkTimeStudentStatus[0]["count_Late_" + i] : ""}`,
          style: "fontTimeStatus",
        },
        {
          text: `${
            checkTimeStudentStatus[0] && checkTimeStudentStatus[0]["count_Absent_" + i] ? checkTimeStudentStatus[0]["count_Absent_" + i] : ""
          }`,
          style: "fontTimeStatus",
        },
        {
          text: `${checkTimeStudentStatus[0] && checkTimeStudentStatus[0]["count_Leave_" + i] ? checkTimeStudentStatus[0]["count_Leave_" + i] : ""}`,
          style: "fontTimeStatus",
        },
        {
          text: `${
            rowData[i] && checkTimeStudentStatus[0] && checkTimeStudentStatus[0]["count_Come_" + i]
              ? parseInt((parseInt(checkTimeStudentStatus[0]["count_Come_" + i]) / parseInt(newDataTimeSubject.length)) * 100)
              : ""
          }`,
          style: "fontContent",
        },
        {
          text: `${
            rowData[i] &&
            rowData[i].first_name == newDataScoreStatus[0]["first_name_" + i] &&
            rowData[i].last_name == newDataScoreStatus[0]["last_name_" + i]
              ? newDataScoreStatus[0]["score_status_" + i] == "คะแนนจริง"
                ? "ผ่าน"
                : newDataScoreStatus[0]["score_status_" + i] == "ร"
                ? "ติดรอ"
                : newDataScoreStatus[0]["score_status_" + i] == "มส"
                ? "มส"
                : ""
              : ""
          }`,
          style: "fontContent",
        },
      ]);
    }
    return content;
  };

  FunctionListOfStudent = (rowData) => {
    //ฟังก์ชันเพิ่ม row col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 0; i <= 45; i++) {
      let subjectText = [];
      for (let j = 0; j <= 20; j++) {
        subjectText.push({
          text: ``,
          style: "fontContent",
        });
      }
      content.push([
        { text: `${rowData[i] ? i + 1 : ""}`, style: "fontContent" },
        { text: `${rowData[i] ? rowData[i].student_code : ""}`, style: "fontContent" },
        {
          text: `${rowData[i] ? rowData[i].prefix + rowData[i].first_name + " " + rowData[i].last_name : ""}`,
          style: "fontContent",
          alignment: "left",
          fontSize:
            rowData[i] && parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 20
              ? parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 30
                ? 9
                : 10
              : 12,
        },
        ...subjectText,
      ]);
    }
    return content;
  };

  FunctionTotalScore1 = (rowData) => {
    //ฟังก์ชันเพิ่ม row col table pdfmake
    const { newDataTimeSubject, max_score_data } = this.state;
    let content = [];
    for (let i = 0; i <= 45; i++) {
      let score_data = [];
      for (let j = 0; j <= 18; j++) {
        score_data.push({
          text: `${
            rowData[i]
              ? max_score_data[j] && (rowData[i].score[j] == "" || rowData[i].score[j] == null)
                ? 0
                : rowData[i].score[j]
                ? rowData[i].score[j]
                : ""
              : ""
          }`,
          style: "fontDayContent",
          margen: [0, 0, 0, 0],
        });
      }
      content.push([
        { text: `${rowData[i] ? rowData[i].student_code : ""}`, style: "fontContent" },
        {
          text: `${rowData[i] ? rowData[i].prefix + rowData[i].first_name + " " + rowData[i].last_name : ""}`,
          style: "fontContent",
          alignment: "left",
          fontSize:
            rowData[i] && parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 20
              ? parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 30
                ? 9
                : 10
              : 12,
        },
        { text: `${rowData[i] ? i + 1 : ""}`, style: "fontContent" },
        ...score_data,
        // {text: `${rowData[i] ? rowData[i].total_score : ""}`, style: "fontDayContent", margen:[0,0,0,0] },
        // {text: `${rowData[i] ? rowData[i].total_score : ""}`, style: "fontDayContent", margen:[0,0,0,0] },
      ]);
    }
    return content;
  };

  FunctionTotalScore2 = (rowData) => {
    //ฟังก์ชันเพิ่ม row col table pdfmake
    const { newDataTimeSubject, max_score_data } = this.state;
    let content = [];
    for (let i = 0; i <= 45; i++) {
      let score_data = [];
      for (let j = 19; j <= 31; j++) {
        score_data.push({
          text: `${
            rowData[i]
              ? max_score_data[j] && (rowData[i].score[j] == "" || rowData[i].score[j] == null)
                ? 0
                : rowData[i].score[j]
                ? rowData[i].score[j]
                : ""
              : ""
          }`,
          style: "fontDayContent",
          margen: [0, 0, 0, 0],
        });
      }
      content.push([
        { text: `${rowData[i] ? rowData[i].student_code : ""}`, style: "fontContent" },
        {
          text: `${rowData[i] ? rowData[i].prefix + rowData[i].first_name + " " + rowData[i].last_name : ""}`,
          style: "fontContent",
          alignment: "left",
          fontSize:
            rowData[i] && parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 20
              ? parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 30
                ? 9
                : 10
              : 12,
        },
        { text: `${rowData[i] ? i + 1 : ""}`, style: "fontContent" },
        ...score_data,
        {
          text: `${rowData[i] && rowData[i].score != "" && rowData[i].score != null ? rowData[i].total_score : ""}`,
          style: "fontDayContent",
          margen: [0, 0, 0, 0],
          colSpan: 2,
        },
        {},
        {
          text: `${rowData[i] && rowData[i].score != "" && rowData[i].score != null ? this.ftGrade(rowData[i].total_score) : ""}`,
          style: "fontDayContent",
          margen: [0, 0, 0, 0],
          colSpan: 2,
        },
        {},
        {
          text: `${
            rowData[i] && rowData[i].score_status
              ? rowData[i].score_status == "คะแนนจริง"
                ? rowData[i] && rowData[i].score != "" && rowData[i].score != null && this.ftGrade(rowData[i].total_score) > 0
                  ? "ผ่าน"
                  : "ไม่ผ่าน"
                : rowData[i].score_status == "ร"
                ? "ติดรอ"
                : rowData[i].score_status == "มส"
                ? "มส"
                : ""
              : ""
          }`,
          style: "fontDayContent",
          colSpan: 2,
        },
        {},
        // {text: `${rowData[i] ? rowData[i].total_score : ""}`, style: "fontDayContent", margen:[0,0,0,0] },
        // {text: `${rowData[i] ? rowData[i].total_score : ""}`, style: "fontDayContent", margen:[0,0,0,0] },
      ]);
    }
    return content;
  };

  FunctionAssessment = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject } = this.state;
    let content = [];
    for (let i = 0; i <= 45; i++) {
      content.push([
        { text: `${rowData[i] ? rowData[i].student_code : ""}`, style: "fontContent" },
        {
          text: `${rowData[i] ? rowData[i].prefix + rowData[i].first_name + " " + rowData[i].last_name : ""}`,
          style: "fontContent",
          alignment: "left",
          fontSize:
            rowData[i] && parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 20
              ? parseInt(rowData[i].first_name.length) + parseInt(rowData[i].last_name.length) >= 30
                ? 9
                : 10
              : 12,
        },
        { text: `${rowData[i] ? i + 1 : ""}`, style: "fontContent" },
        { text: `${rowData[i] && rowData[i].ability_times_1 ? rowData[i].ability_times_1 : ""}`, style: "fontContent" },
        { text: `${rowData[i] && rowData[i].ability_times_2 ? rowData[i].ability_times_2 : ""}`, style: "fontContent" },
        { text: `${rowData[i] && rowData[i].ability_times_3 ? rowData[i].ability_times_3 : ""}`, style: "fontContent" },
        { text: `${rowData[i] && rowData[i].ability_times_4 ? rowData[i].ability_times_4 : ""}`, style: "fontContent" },
        { text: `${rowData[i] && rowData[i].ability_times_5 ? rowData[i].ability_times_5 : ""}`, style: "fontContent" },
        { text: `${rowData[i] && rowData[i].read_analysis ? rowData[i].read_analysis : ""}`, style: "fontContent" },
        // {text: `${rowData[i] && rowData[i].read_analysis && rowData[i].score != "" && rowData[i].score != null ? rowData[i].read_analysis : ""}`, style: "fontContent",},
        {
          text: `${rowData[i] && rowData[i].desired_characteristics_times_1 ? rowData[i].desired_characteristics_times_1 : ""}`,
          style: "fontContent",
        },
        {
          text: `${rowData[i] && rowData[i].desired_characteristics_times_2 ? rowData[i].desired_characteristics_times_2 : ""}`,
          style: "fontContent",
        },
        {
          text: `${rowData[i] && rowData[i].desired_characteristics_times_3 ? rowData[i].desired_characteristics_times_3 : ""}`,
          style: "fontContent",
        },
        {
          text: `${rowData[i] && rowData[i].desired_characteristics_times_4 ? rowData[i].desired_characteristics_times_4 : ""}`,
          style: "fontContent",
        },
        {
          text: `${rowData[i] && rowData[i].desired_characteristics_times_5 ? rowData[i].desired_characteristics_times_5 : ""}`,
          style: "fontContent",
        },
        {
          text: `${rowData[i] && rowData[i].desired_characteristics_times_6 ? rowData[i].desired_characteristics_times_6 : ""}`,
          style: "fontContent",
        },
        {
          text: `${rowData[i] && rowData[i].desired_characteristics_times_7 ? rowData[i].desired_characteristics_times_7 : ""}`,
          style: "fontContent",
        },
        {
          text: `${rowData[i] && rowData[i].desired_characteristics_times_8 ? rowData[i].desired_characteristics_times_8 : ""}`,
          style: "fontContent",
        },
        { text: `${rowData[i] && rowData[i].characteristics ? rowData[i].characteristics : ""}`, style: "fontContent" },
        // {text: `${rowData[i] && rowData[i].characteristics && rowData[i].score != "" && rowData[i].score != null ? rowData[i].characteristics : ""}`, style: "fontContent",},
      ]);
    }
    return content;
  };

  FunctionSubjectStructure1 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject, SubjectStructureDataNew } = this.state;
    let content = [];
    for (let i = 0; i <= 35; i++) {
      content.push([
        { text: `${SubjectStructureDataNew[i] ? i + 1 : ""}`, fontSize: 12 },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].subject_structure_name ? SubjectStructureDataNew[i].subject_structure_name : ""
          }`,
          fontSize: 12,
          alignment: "left",
        },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].before_subject_structure
              ? SubjectStructureDataNew[i].before_subject_structure
              : ""
          }`,
          fontSize: 12,
        },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].after_subject_structure ? SubjectStructureDataNew[i].after_subject_structure : ""
          }`,
          fontSize: 12,
        },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].quiz_subject_structure_1
              ? SubjectStructureDataNew[i].quiz_subject_structure_1
              : ""
          }`,
          fontSize: 12,
        },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].quiz_subject_structure_2
              ? SubjectStructureDataNew[i].quiz_subject_structure_2
              : ""
          }`,
          fontSize: 12,
        },
      ]);
    }
    return content;
  };

  FunctionSubjectStructure2 = (rowData) => {
    //ฟังก์ชันเพิ่ม col table pdfmake
    const { newDataTimeSubject, SubjectStructureDataNew } = this.state;
    let content = [];
    for (let i = 38; i <= 59; i++) {
      content.push([
        { text: `${SubjectStructureDataNew[i] ? i + 1 : ""}`, fontSize: 12 },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].subject_structure_name ? SubjectStructureDataNew[i].subject_structure_name : ""
          }`,
          fontSize: 12,
          alignment: "left",
        },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].before_subject_structure
              ? SubjectStructureDataNew[i].before_subject_structure
              : ""
          }`,
          fontSize: 12,
        },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].after_subject_structure ? SubjectStructureDataNew[i].after_subject_structure : ""
          }`,
          fontSize: 12,
        },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].quiz_subject_structure_1
              ? SubjectStructureDataNew[i].quiz_subject_structure_1
              : ""
          }`,
          fontSize: 12,
        },
        {
          text: `${
            SubjectStructureDataNew[i] && SubjectStructureDataNew[i].quiz_subject_structure_2
              ? SubjectStructureDataNew[i].quiz_subject_structure_2
              : ""
          }`,
          fontSize: 12,
        },
      ]);
    }
    return content;
  };
  PDF = async (rowData, classroom_data, subject) => {
    let base64imgapprovalBox = await this.imageToBase64(imgapprovalBox);
    let base64img_คะแนนรวม = await this.imageToBase64(img_คะแนนรวม);
    let base64img_คะแนนเต็ม = await this.imageToBase64(img_คะแนนเต็ม);
    let base64img_ระดับคุณภาพ = await this.imageToBase64(img_ระดับคุณภาพ);
    let base64img_ก่อนกลางภาค = await this.imageToBase64(img_ก่อนกลางภาค);
    let base64img_หลังกลางภาค = await this.imageToBase64(img_หลังกลางภาค);
    let base64img_สอบกลางภาค = await this.imageToBase64(img_สอบกลางภาค);
    let base64img_สอบแก้ตัว = await this.imageToBase64(img_สอบแก้ตัว);
    let base64img_รวมระหว่างกลางภาค = await this.imageToBase64(img_รวมระหว่างกลางภาค);
    let base64img_คะแนนโรงเรียน = await this.imageToBase64(img_คะแนนโรงเรียน);
    let base64img_คะแนนสอบกลาง = await this.imageToBase64(img_คะแนนสอบกลาง);
    let base64img_รวมปลายภาค = await this.imageToBase64(img_รวมปลายภาค);
    let base64img_คะแนนรวมตลอดภาคเรียน = await this.imageToBase64(img_คะแนนรวมตลอดภาคเรียน);
    let base64img_ระดับผลการเรียนเกรด = await this.imageToBase64(img_ระดับผลการเรียนเกรด);
    let base64img_แก้ไข = await this.imageToBase64(img_แก้ไข);
    if (rowData != "") {
      let contentPDF = [];
      let docDefinition;

      const { newDataTimeSubject, check_month, MonthThai, checkTimeStudentStatus, newDataScoreStatus, max_score_data } = this.state;
      rowData.forEach(async (e, idx) => {
        const StudentDataNew = e.score.data;
        //เกรด
        let four = e.score.data.filter((item) => parseInt(item.total_score) >= 80 && parseInt(item.total_score) <= 100).length;
        let tpfive = e.score.data.filter((item) => parseInt(item.total_score) >= 75 && parseInt(item.total_score) <= 79).length;
        let three = e.score.data.filter((item) => parseInt(item.total_score) >= 70 && parseInt(item.total_score) <= 74).length;
        let twopfive = e.score.data.filter((item) => parseInt(item.total_score) >= 65 && parseInt(item.total_score) <= 69).length;
        let two = e.score.data.filter((item) => parseInt(item.total_score) >= 60 && parseInt(item.total_score) <= 64).length;
        let onepfive = e.score.data.filter((item) => parseInt(item.total_score) >= 55 && parseInt(item.total_score) <= 59).length;
        let one = e.score.data.filter((item) => parseInt(item.total_score) >= 50 && parseInt(item.total_score) <= 54).length;
        let f = e.score.data.filter((item) => parseInt(item.total_score) >= 0 && parseInt(item.total_score) <= 49).length;
        let i = e.score.data.filter((item) => item.total_score == "ร").length;
        let nonp = e.score.data.filter((item) => item.total_score == "มส").length;
        //อ่านคิดวิเคราห์
        let vgood = e.score.data.filter((item) => item.read_analysis == "ดีเยี่ยม").length;
        let good = e.score.data.filter((item) => item.read_analysis == "ดี").length;
        let pass = e.score.data.filter((item) => item.read_analysis == "ผ่าน").length;
        let failed = e.score.data.filter((item) => item.read_analysis == "ไม่ผ่าน").length;
        //ลักษนะอันพึงประสงค์
        let vgood1 = e.score.data.filter((item) => item.characteristics == "ดีเยี่ยม").length;
        let good1 = e.score.data.filter((item) => item.characteristics == "ดี").length;
        let pass1 = e.score.data.filter((item) => item.characteristics == "ผ่าน").length;
        let failed1 = e.score.data.filter((item) => item.characteristics == "ไม่ผ่าน").length;

        contentPDF.push([
          { text: e.school_name, style: "header", alignment: "center", fontSize: 18 },
          { text: "จังหวัดนครราชสีมา", style: "header", alignment: "center" },
          { text: "แบบบันทึกผลการเรียนประจำรายวิชา", style: "header", alignment: "center", fontSize: 18 },
          { text: `รายวิชา ${classroom_data.subject_name}`, style: "headerContent" },
          { text: `รหัสวิชา ${classroom_data.subject_code}`, style: "headerContent", margin: [240, -18.2, 0, 0] },
          {
            text: `ชั้นมัธยมศึกษา ${classroom_data.classroom_name.substring(3, 2)}  ห้อง ${classroom_data.classroom_name.substring(5, 4)}`,
            style: "headerContent",
            margin: [345, -18.2, 0, 0],
          },
          { text: `ปีการศึกษา ${rowData[0].academic_year_name}`, style: "headerContent", margin: [100, 0, 0, 0] },
          { text: `ภาคเรียนที่ ${rowData[0].academic_year_term}`, style: "headerContent", margin: [250, -18.2, 0, 0] },
          { text: `เวลาเรียน ${subject[0].hour}`, style: "headerContent" },
          { text: "ชั่วโมง : สัปดาห์", style: "headerContent", margin: [100, -18.2, 0, 0] },
          { text: `จำนวน ${subject[0].credit}`, style: "headerContent", margin: [360, -18.2, 0, 0] },
          { text: `หน่วยกิต `, style: "headerContent", margin: [440, -18.2, 0, 0] },
          {
            margin: [0, 20, 0, 0],
            alignment: "center",
            style: "headerContent",
            table: {
              widths: [100, "*", "*", "*", "*", "*", "*", "*", "*", "*", "*"],
              body: [
                [
                  { text: "จำนวนนักเรียน", bold: true, margin: [0, 10, 0, 0] },
                  { text: "สรุปผลสัมฤทธิ์ทางการเรียน\nจำนวนนักเรียนที่ได้ระดับผลการเรียน", bold: true, colSpan: 10 },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                ],
                [
                  { text: e.score.data.length, margin: [0, 10, 0, 0], rowSpan: 2 },
                  { text: "4", bold: true },
                  { text: "3.5", bold: true },
                  { text: "3", bold: true },
                  { text: "2.5", bold: true },
                  { text: "2", bold: true },
                  { text: "1.5", bold: true },
                  { text: "1", bold: true },
                  { text: "0", bold: true },
                  { text: "ร", bold: true },
                  { text: "มส.", bold: true },
                ],
                [
                  {},
                  { text: four },
                  { text: tpfive },
                  { text: three },
                  { text: twopfive },
                  { text: two },
                  { text: onepfive },
                  { text: one },
                  { text: f },
                  { text: i },
                  { text: nonp },
                ],
                [
                  { text: "คิดเป็นร้อยละ" },
                  { text: Number.parseFloat((four * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                  { text: Number.parseFloat((tpfive * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                  { text: Number.parseFloat((three * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                  { text: Number.parseFloat((twopfive * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                  { text: Number.parseFloat((two * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                  { text: Number.parseFloat((onepfive * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                  { text: Number.parseFloat((one * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                  { text: Number.parseFloat((f * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                  { text: Number.parseFloat((i * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                  { text: Number.parseFloat((nonp * 100) / e.score.data.length).toFixed(2), fontSize: "12" },
                ],
              ],
            },
          },
          {
            margin: [0, 20, 0, 0],
            alignment: "center",
            style: "headerContent",
            table: {
              heights: [15.5, 15.5, 15.5, 15.5],
              widths: [50, 50, 50, 50],
              body: [
                [{ text: "ผลการประเมินการอ่าน คิดวิเคราะห์และเขียน", bold: true, colSpan: 4 }, {}, {}, {}],
                [
                  { text: "3 (ดีเยี่ยม)", bold: true },
                  { text: "2 (ดี)", bold: true },
                  { text: "1 (ผ่าน)", bold: true },
                  { text: "0 (ไม่ผ่าน)", bold: true },
                ],
                [{ text: vgood }, { text: good }, { text: pass }, { text: failed }],
                [
                  { text: Number.parseFloat((vgood * 100) / e.score.data.length).toFixed(2) },
                  { text: Number.parseFloat((good * 100) / e.score.data.length).toFixed(2) },
                  { text: Number.parseFloat((pass * 100) / e.score.data.length).toFixed(2) },
                  { text: Number.parseFloat((failed * 100) / e.score.data.length).toFixed(2) },
                ],
              ],
            },
          },
          {
            alignment: "center",
            margin: [298.5, -91.4, 0, 0],
            style: "headerContent",
            table: {
              heights: [15.5, 15.5, 15.5, 15.5],
              widths: [50, 50, 50, 50],
              body: [
                [{ text: "ผลการประเมินคุณลักษณะอันพึงประสงค์", bold: true, colSpan: 4 }, {}, {}, {}],
                [
                  { text: "3 (ดีเยี่ยม)", bold: true },
                  { text: "2 (ดี)", bold: true },
                  { text: "1 (ผ่าน)", bold: true },
                  { text: "0 (ไม่ผ่าน)", bold: true },
                ],
                [{ text: vgood1 }, { text: good1 }, { text: pass1 }, { text: failed1 }],
                [
                  { text: Number.parseFloat((vgood1 * 100) / e.score.data.length).toFixed(2) },
                  { text: Number.parseFloat((good1 * 100) / e.score.data.length).toFixed(2) },
                  { text: Number.parseFloat((pass1 * 100) / e.score.data.length).toFixed(2) },
                  { text: Number.parseFloat((failed1 * 100) / e.score.data.length).toFixed(2) },
                ],
              ],
            },
          },
          {
            // alignment: 'center',
            margin: [0, 20, 0, 0],
            style: "headerContent",
            table: {
              heights: [270],
              widths: ["*"],
              body: [
                [
                  {
                    text: [
                      { text: "การอนุมัติผลการเรียน\n", bold: true, alignment: "center", fontSize: 18 },
                      { text: "\n\n\n\nเรียนเสนอ เพื่อโปรดพิจารณา", bold: true, alignment: "center", fontSize: 18 },
                    ],
                  },
                ],
              ],
            },
          },
          {
            text: "ลงชื่อ ....................................................................................... ครูผู้สอน",
            margin: [80, -240, 0, 0],
            style: "headerContent",
          },
          {
            text: "ลงชื่อ ....................................................................................... หัวหน้ากลุ่มสาระการเรียนรู้",
            margin: [80, 0, 0, 0],
            style: "headerContent",
          },
          {
            text: "ลงชื่อ ....................................................................................... ผู้ช่วยฝ่ายวิชาการ",
            margin: [80, 0, 0, 0],
            style: "headerContent",
          },
          {
            text: "ลงชื่อ ....................................................................................... หัวหน้าฝ่ายวิชาการ",
            margin: [80, 35, 0, 0],
            style: "headerContent",
          },
          {
            image: base64imgapprovalBox,
            width: 30,
            height: 20,
            margin: [140, 15, 0, 0],
          },
          { text: "อนุมัติ", margin: [180, -19, 0, 0], style: "headerContent", bold: true },
          {
            image: base64imgapprovalBox,
            width: 30,
            height: 20,
            margin: [270, -19, 0, 0],
          },
          { text: "ไม่อนุมัติ", margin: [310, -19, 0, 0], style: "headerContent", bold: true },
          {
            text: "ลงชื่อ ....................................................................................... ผู้อำนวยการสถานศึกษา",
            margin: [80, 25, 0, 0],
            style: "headerContent",
          },
          { text: "(                             )", margin: [170, 0, 0, 0], style: "headerContent" },
          {
            text: "วดป. ....................................................................................... ",
            margin: [80, 10, 0, 0],
            style: "headerContent",
          },

          // ด้านหลัง เวลาเรียน 1
          {
            text: `บันทึกเวลาเรียน รายวิชา${classroom_data.subject_name}      รหัสวิชา ${classroom_data.subject_code} (เวลาเรียน ${subject[0].hour} ชั่วโมง : สัปดาห์)`,
            fontSize: 14,
            alignment: "center",
            bold: true,
            pageBreak: "before",
          },
          {
            text: `หน้า 2`,
            fontSize: 14,
            bold: true,
            alignment: "right",
            margin: [0, -15.3, 0, 0],
          },
          {
            text: `ภาคเรียนที่ ${rowData[0].academic_year_term} ปีการศึกษา ${rowData[0].academic_year_name}`,
            fontSize: 14,
            alignment: "center",
            bold: true,
          },
          {
            alignment: "center",
            margin: [-22, 0, 0, 0],
            table: {
              widths: [20, 32, 100, 32, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
              heights: [
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
              ],
              body: [
                [
                  { text: "เลขที่", rowSpan: 4, style: "fontHContent" },
                  { text: "เลขประจำตัว", rowSpan: 4, style: "fontHContent" },
                  { text: "ชื่อ - ชื่อสกุล", rowSpan: 4, style: "fontHContent" },
                  { text: "ปี", style: "fontHContent" },
                  ...this.FunctionCheckHeadYearTime1(),
                ],
                [{}, {}, {}, { text: "เดือน", style: "fontHContent" }, ...this.FunctionCheckHeadMonthTime1()],
                [{}, {}, {}, { text: "วันที่", style: "fontHContent" }, ...this.FunctionCheckHeadDayTime1()],
                [
                  {},
                  {},
                  {},
                  { text: "ชั่วโมงที่", style: "fontHContent" },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                ],
                ...this.FunctionCheckTime1(StudentDataNew),
              ],
            },
          },

          // ด้านหลัง เวลาเรียน 2
          {
            text: `บันทึกเวลาเรียน รายวิชา${classroom_data.subject_name}      รหัสวิชา ${classroom_data.subject_code} (เวลาเรียน ${subject[0].hour} ชั่วโมง : สัปดาห์)`,
            fontSize: 14,
            alignment: "center",
            bold: true,
            pageBreak: "before",
          },
          {
            text: `หน้า 3`,
            fontSize: 14,
            bold: true,
            alignment: "right",
            margin: [0, -15.3, 0, 0],
          },
          {
            text: `ภาคเรียนที่ ${rowData[0].academic_year_term} ปีการศึกษา ${rowData[0].academic_year_name}`,
            fontSize: 14,
            alignment: "center",
            bold: true,
          },
          {
            alignment: "center",
            margin: [-22, 0, 0, 0],
            table: {
              widths: [32, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
              heights: [
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
              ],
              body: [
                [{ text: "ปี", style: "fontHContent" }, ...this.FunctionCheckHeadYearTime2()],
                [{ text: "เดือน", style: "fontHContent" }, ...this.FunctionCheckHeadMonthTime2()],
                [{ text: "วันที่", style: "fontHContent" }, ...this.FunctionCheckHeadDayTime2()],
                [
                  { text: "ชั่วโมงที่", style: "fontHContent" },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                ],
                ...this.FunctionCheckTime2(StudentDataNew),
              ],
            },
          },

          // ด้านหลัง เวลาเรียน 3
          {
            text: `บันทึกเวลาเรียน รายวิชา${classroom_data.subject_name}      รหัสวิชา ${classroom_data.subject_code} (เวลาเรียน ${subject[0].hour} ชั่วโมง : สัปดาห์)`,
            fontSize: 14,
            alignment: "center",
            bold: true,
            pageBreak: "before",
          },
          {
            text: `หน้า 4`,
            fontSize: 14,
            bold: true,
            alignment: "right",
            margin: [0, -15.3, 0, 0],
          },
          {
            text: `ภาคเรียนที่ ${rowData[0].academic_year_term} ปีการศึกษา ${rowData[0].academic_year_name}`,
            fontSize: 14,
            alignment: "center",
            bold: true,
          },
          {
            alignment: "center",
            margin: [-22, 0, 0, 0],
            table: {
              widths: [32, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
              heights: [
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
              ],
              body: [
                [{ text: "ปี", style: "fontHContent" }, ...this.FunctionCheckHeadYearTime3()],
                [{ text: "เดือน", style: "fontHContent" }, ...this.FunctionCheckHeadMonthTime3()],
                [{ text: "วันที่", style: "fontHContent" }, ...this.FunctionCheckHeadDayTime3()],
                [
                  { text: "ชั่วโมงที่", style: "fontHContent" },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                ],
                ...this.FunctionCheckTime3(StudentDataNew),
              ],
            },
          },

          // ด้านหลัง เวลาเรียน 4
          {
            text: `บันทึกเวลาเรียน รายวิชา${classroom_data.subject_name}      รหัสวิชา ${classroom_data.subject_code} (เวลาเรียน ${subject[0].hour} ชั่วโมง : สัปดาห์)`,
            fontSize: 14,
            alignment: "center",
            bold: true,
            pageBreak: "before",
          },
          {
            text: `หน้า 5`,
            fontSize: 14,
            bold: true,
            alignment: "right",
            margin: [0, -15.3, 0, 0],
          },
          {
            text: `ภาคเรียนที่ ${rowData[0].academic_year_term} ปีการศึกษา ${rowData[0].academic_year_name}`,
            fontSize: 14,
            alignment: "center",
            bold: true,
          },
          {
            alignment: "center",
            margin: [-22, 0, 0, 0],
            table: {
              widths: [32, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 12, 14, 12, 16, 32, 38],
              heights: [
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
              ],
              body: [
                [
                  { text: "ปี", style: "fontHContent" },
                  ...this.FunctionCheckHeadYearTime4(),
                  { text: "รวมเวลาเรียนตลอดปี การศึกษา(ชั่วโมง)", colSpan: 4, rowSpan: 3, style: "fontHContent" },
                  {},
                  {},
                  {},
                  { text: "มาเรียน\nร้อยละ\n(เวลาเรียน)", rowSpan: 4, style: "fontHContent" },
                  { text: "สถานะ\nนักเรียน\nปัจจุบัน", rowSpan: 4, style: "fontHContent" },
                ],
                [{ text: "เดือน", style: "fontHContent" }, ...this.FunctionCheckHeadMonthTime4(), {}, {}, {}, {}, {}, {}],
                [{ text: "วันที่", style: "fontHContent" }, ...this.FunctionCheckHeadDayTime4(), {}, {}, {}, {}, {}, {}],
                [
                  { text: "ชั่วโมงที่", style: "fontHContent" },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  { text: "มา", style: "fontDayContent", bold: true },
                  { text: "สาย", style: "fontDayContent", bold: true },
                  { text: "ขาด", style: "fontDayContent", bold: true },
                  { text: "ลา", style: "fontDayContent", bold: true },
                  {},
                  {},
                ],
                ...this.FunctionCheckTime4(StudentDataNew),
              ],
            },
          },

          // ด้านหลัง โครงสร้างรายวิชา 1
          {
            text: `โครงสร้างรายวิชา${classroom_data.subject_name}      รหัสวิชา ${classroom_data.subject_code}`,
            fontSize: 16,
            alignment: "center",
            bold: true,
            pageBreak: "before",
          },
          {
            alignment: "center",
            // margin: [-22,0,0,0],
            table: {
              widths: [20, "*", 20, 20, 20, 20],
              heights: [
                14, 30, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14,
                14, 14, 14, 14, 14,
              ],
              body: [
                [
                  { text: "ข้อที่", rowSpan: 2, fontSize: 14, bold: true },
                  { text: "ผลการเรียนรู้", rowSpan: 2, fontSize: 14, bold: true },
                  { text: "คะแนนประเมินผลรายภาค", colSpan: 4, fontSize: 14, bold: true },
                  {},
                  {},
                  {},
                ],
                [
                  {},
                  {},
                  { text: "ก่อน\nกลาง\nภาค", fontSize: 12, bold: true },
                  { text: "หลัง\nกลาง\nภาค", fontSize: 12, bold: true },
                  { text: "สอบ\nกลาง\nภาค", fontSize: 12, bold: true },
                  { text: "สอบ\nปลาย\nภาค", fontSize: 12, bold: true },
                ],
                ...this.FunctionSubjectStructure1(),
              ],
            },
          },

          // ด้านหลัง โครงสร้างรายวิชา 2
          {
            text: `โครงสร้างรายวิชา${classroom_data.subject_name}      รหัสวิชา ${classroom_data.subject_code} (หน้า 2)`,
            fontSize: 16,
            alignment: "center",
            bold: true,
            pageBreak: "before",
          },
          {
            alignment: "center",
            // margin: [-22,0,0,0],
            table: {
              widths: [20, "*", 20, 20, 20, 20],
              heights: [14, 30, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14],
              body: [
                [
                  { text: "ข้อที่", rowSpan: 2, fontSize: 14, bold: true },
                  { text: "ผลการเรียนรู้", rowSpan: 2, fontSize: 14, bold: true },
                  { text: "คะแนนประเมินผลรายภาค", colSpan: 4, fontSize: 14, bold: true },
                  {},
                  {},
                  {},
                ],
                [
                  {},
                  {},
                  { text: "ก่อน\nกลาง\nภาค", fontSize: 12, bold: true },
                  { text: "หลัง\nกลาง\nภาค", fontSize: 12, bold: true },
                  { text: "สอบ\nกลาง\nภาค", fontSize: 12, bold: true },
                  { text: "สอบ\nปลาย\nภาค", fontSize: 12, bold: true },
                ],
                ...this.FunctionSubjectStructure2(),
              ],
            },
          },
          {
            alignment: "center",
            margin: [0, 10, 0, 0],
            table: {
              widths: [20, 360, 40],
              heights: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
              body: [
                [
                  { text: "ข้อที่", fontSize: 12, bold: true },
                  { text: "การอ่าน คิด วิเคราะห์ และเขียน", fontSize: 12, bold: true },
                  { text: "คะแนน", fontSize: 12, bold: true },
                ],
                [
                  { text: "1", fontSize: 10 },
                  {
                    text: "สามารถอ่านเพื่อการศึกษาค้นคว้า เพิ่มพูนความรู้ ประสบการณ์ และการประยุกต์ใช้ในชีวิตประจําวัน",
                    fontSize: 10,
                    alignment: "left",
                  },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "2", fontSize: 10 },
                  { text: "สามารถจับประเด็นสําคัญ ลําดับเหตุการณ์จากการอ่านสื่อที่มีความซับซ้อน", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "3", fontSize: 10 },
                  {
                    text: "สามารถวิเคราะห์สิ่งที่ผู้เขียนต้องการสื่อสารกับผู้อ่าน และสามารถวิพากษ์ ให้ข้อเสนอแนะในแง่มุมต่างๆ",
                    fontSize: 10,
                    alignment: "left",
                  },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "4", fontSize: 10 },
                  { text: "สามารถประเมินความน่าเชื่อถือ คุณค่า แนวคิดที่ได้จากสิ่งที่อ่านอย่างหลากหลาย", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "5", fontSize: 10 },
                  {
                    text: "สามารถเขียนแสดงความคิดเห็น โต้แย้ง สรุป โดยมีข้อมูลอธิบายสนับสนุนอย่างเพียงพอ และสมเหตุสมผล",
                    fontSize: 10,
                    alignment: "left",
                  },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "ข้อที่", fontSize: 12, bold: true },
                  { text: "คุณลักษณะอันพึงประสงค์", fontSize: 12, bold: true },
                  { text: "คะแนน", fontSize: 12, bold: true },
                ],
                [
                  { text: "1", fontSize: 10 },
                  { text: "รักชาติ ศาสตร์ กษัตริย์", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "2", fontSize: 10 },
                  { text: "ชื่อสัตย์สุจริต", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "3", fontSize: 10 },
                  { text: "มีวินัย", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "4", fontSize: 10 },
                  { text: "ใฝ่เรียนรู้", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "5", fontSize: 10 },
                  { text: "อยู่อย่างพอเพียง", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "6", fontSize: 10 },
                  { text: "มุ่งมันในการทํางาน", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "7", fontSize: 10 },
                  { text: "รักความเป็นไทย", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
                [
                  { text: "8", fontSize: 10 },
                  { text: "มีจิตสาธารณะ", fontSize: 10, alignment: "left" },
                  { text: "0-3", fontSize: 10 },
                ],
              ],
            },
          },
          {
            text: "3 = ดีเยี่ยม (ดย)\n2 = ดี (ด)\n1 = ผ่าน (ผ)\n0 = ไม่ผ่าน (มผ)",
            margin: [480, -200, 0, 0],
          },

          // ด้านหลัง แบบแก้ไข คะแนนประเมินผลสัมฤทธิ์ 1
          {
            text: `คะแนนประเมินผลสัมฤทธิ์ ภาคเรียนที่ ${rowData[0].academic_year_term} วิชา ${classroom_data.subject_code} ชั้น ${classroom_data.classroom_name}`,
            fontSize: 14,
            alignment: "center",
            bold: true,
            pageBreak: "before",
          },
          {
            text: `หน้า 6`,
            fontSize: 14,
            bold: true,
            alignment: "right",
            margin: [0, -15.3, 0, 0],
          },
          {
            alignment: "center",
            margin: [-5, 0, 0, 0],
            table: {
              widths: [32, 100, 40, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9],
              heights: [
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
              ],
              body: [
                [
                  { text: "เลข\nประจำ\nตัว\nนักเรียน", rowSpan: 4, style: "fontHContent" },
                  { text: "กำหนดอัตราส่วนสอบปลายภาค", style: "fontHContent" },
                  { text: "การประเมิน", style: "fontHContent" },
                  { text: `คะแนนเก็บวิชา ${classroom_data.subject_name} ${classroom_data.subject_code}`, colSpan: 19, style: "fontHContent" },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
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
                  { text: "100", style: "fontHContent" },
                  { text: "ข้อที่", style: "fontHContent" },
                  { text: `${max_score_data[0] ? "1" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[1] ? "2" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[2] ? "3" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[3] ? "4" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[4] ? "5" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[5] ? "6" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[6] ? "7" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[7] ? "8" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[8] ? "9" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[9] ? "10" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[10] ? "11" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[11] ? "12" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[12] ? "13" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[13] ? "14" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[14] ? "15" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[15] ? "16" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[16] ? "17" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[17] ? "18" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[18] ? "19" : ""}`, style: "fontHContent" },
                ],
                [
                  {},
                  { text: "ชื่อ - นามสกุล", rowSpan: 2, style: "fontHContent" },
                  { text: "คะแนน", style: "fontHContent" },
                  { text: `${max_score_data[0] ? max_score_data[0] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[1] ? max_score_data[1] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[2] ? max_score_data[2] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[3] ? max_score_data[3] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[4] ? max_score_data[4] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[5] ? max_score_data[5] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[6] ? max_score_data[6] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[7] ? max_score_data[7] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[8] ? max_score_data[8] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[9] ? max_score_data[9] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[10] ? max_score_data[10] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[11] ? max_score_data[11] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[12] ? max_score_data[12] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[13] ? max_score_data[13] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[14] ? max_score_data[14] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[15] ? max_score_data[15] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[16] ? max_score_data[16] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[17] ? max_score_data[17] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[18] ? max_score_data[18] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                ],
                [{}, {}, { text: "เลขที่", style: "fontHContent" }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}],
                ...this.FunctionTotalScore1(StudentDataNew),
              ],
            },
          },

          // ด้านหลัง แบบแก้ไข คะแนนประเมินผลสัมฤทธิ์ 2
          {
            text: `คะแนนประเมินผลสัมฤทธิ์ ภาคเรียนที่ ${rowData[0].academic_year_term} วิชา ${classroom_data.subject_code} ชั้น ${classroom_data.classroom_name}`,
            fontSize: 14,
            alignment: "center",
            bold: true,
            pageBreak: "before",
          },
          {
            text: `หน้า 7`,
            fontSize: 14,
            bold: true,
            alignment: "right",
            margin: [0, -15.3, 0, 0],
          },
          {
            alignment: "center",
            margin: [-5, 0, 0, 0],
            table: {
              widths: [32, 100, 40, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 10, 10, 10],
              heights: [
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
              ],
              body: [
                [
                  { text: "เลข\nประจำ\nตัว\nนักเรียน", rowSpan: 4, style: "fontHContent" },
                  { text: "กำหนดอัตราส่วนสอบปลายภาค", style: "fontHContent" },
                  { text: "การประเมิน", style: "fontHContent" },
                  { text: `คะแนนเก็บวิชา ${classroom_data.subject_name} ${classroom_data.subject_code}`, colSpan: 13, style: "fontHContent" },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  { text: "คะแนน\nรวม", colSpan: 2, rowSpan: 2, style: "fontHContent" },
                  {},
                  { text: "ระดับผล\nการ\nเรียน\n(เกรด)", colSpan: 2, rowSpan: 4, style: "fontHContent" },
                  {},
                  { text: "สถาน\nนักเรียน\nปัจจุบัน", colSpan: 2, rowSpan: 4, style: "fontHContent" },
                  {},
                ],
                [
                  {},
                  { text: "100", style: "fontHContent" },
                  { text: "ข้อที่", style: "fontHContent" },
                  { text: `${max_score_data[19] ? "19" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[20] ? "20" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[21] ? "21" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[22] ? "22" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[23] ? "23" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[24] ? "24" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[25] ? "25" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[26] ? "26" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[27] ? "27" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[28] ? "28" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[29] ? "29" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[30] ? "30" : ""}`, style: "fontHContent" },
                  { text: `${max_score_data[31] ? "31" : ""}`, style: "fontHContent" },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                ],
                [
                  {},
                  { text: "ชื่อ - นามสกุล", rowSpan: 2, style: "fontHContent" },
                  { text: "คะแนน", style: "fontHContent" },
                  { text: `${max_score_data[19] ? max_score_data[19] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[20] ? max_score_data[20] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[21] ? max_score_data[21] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[22] ? max_score_data[22] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[23] ? max_score_data[23] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[24] ? max_score_data[24] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[25] ? max_score_data[25] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[26] ? max_score_data[26] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[27] ? max_score_data[27] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[28] ? max_score_data[28] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[29] ? max_score_data[29] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[30] ? max_score_data[30] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  { text: `${max_score_data[31] ? max_score_data[31] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen: [0, 0, 0, 0] },
                  {
                    text: `${rowData[0] && rowData[0].sum_max_score ? rowData[0].sum_max_score : ""}`,
                    rowSpan: 2,
                    colSpan: 2,
                    style: "fontHContent",
                  },
                  {},
                  {},
                  {},
                  {},
                  {},
                ],
                [{}, {}, { text: "เลขที่", style: "fontHContent" }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}],
                ...this.FunctionTotalScore2(StudentDataNew),
              ],
            },
          },

          // ด้านหลัง แก้ไข คะแนนประเมินผลสัมฤทธิ์ 3
          {
            text: `คะแนนประเมินผลสัมฤทธิ์ ภาคเรียนที่ ${rowData[0].academic_year_term} วิชา ${classroom_data.subject_code} ชั้น ${classroom_data.classroom_name}`,
            fontSize: 14,
            alignment: "center",
            bold: true,
            pageBreak: "before",
          },
          {
            text: `หน้า 8`,
            fontSize: 14,
            bold: true,
            alignment: "right",
            margin: [0, -15.3, 0, 0],
          },
          {
            alignment: "center",
            margin: [-5, 0, 0, 0],
            table: {
              widths: [32, 100, 40, 12, 12, 12, 12, 12, 26, 12, 12, 12, 12, 12, 12, 12, 12, 26],
              heights: [
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
              ],
              body: [
                [
                  { text: "เลข\nประจำ\nตัว\nนักเรียน", rowSpan: 4, style: "fontHContent" },
                  { text: "กำหนดอัตราส่วนสอบปลายภาค", style: "fontHContent" },
                  { text: "การประเมิน", style: "fontHContent" },
                  { text: "การอ่าน คิดวิเคราะห์ และเขียน", colSpan: 5, fontSize: 10, bold: true },
                  {},
                  {},
                  {},
                  {},
                  { image: base64img_ระดับคุณภาพ, width: 13, height: 30, margin: [0, 17, 0, 0], rowSpan: 4, fontSize: 10, bold: true },
                  { text: "คุณลักษณะอันพึงประสงค์", colSpan: 8, style: "fontHContent" },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  { image: base64img_ระดับคุณภาพ, width: 13, height: 30, margin: [0, 17, 0, 0], rowSpan: 4, fontSize: 10, bold: true },
                ],
                [
                  {},
                  { text: "100", style: "fontHContent" },
                  { text: "ข้อที่", style: "fontHContent" },
                  { text: "1", style: "fontHContent" },
                  { text: "2", style: "fontHContent" },
                  { text: "3", style: "fontHContent" },
                  { text: "4", style: "fontHContent" },
                  { text: "5", style: "fontHContent" },
                  {},
                  { text: "1", style: "fontHContent" },
                  { text: "2", style: "fontHContent" },
                  { text: "3", style: "fontHContent" },
                  { text: "4", style: "fontHContent" },
                  { text: "5", style: "fontHContent" },
                  { text: "6", style: "fontHContent" },
                  { text: "7", style: "fontHContent" },
                  { text: "8", style: "fontHContent" },
                  {},
                ],
                [
                  {},
                  { text: "ชื่อ - นามสกุล", rowSpan: 2, style: "fontHContent" },
                  { text: "คะแนน", style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  {},
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  { text: "", rowSpan: 2, style: "fontHContent" },
                  {},
                ],
                [{}, {}, { text: "เลขที่", style: "fontHContent" }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}],
                ...this.FunctionAssessment(StudentDataNew),
              ],
            },
          },

          // // ด้านหลัง คะแนนประเมินผลสัมฤทธิ์ 1
          // {
          //   text: `อัตราส่วนคะแนน = 80 : 20     คะแนนประเมินผลสัมฤทธิ์ ภาคเรียนที่ ${rowData[0].academic_year_term} วิชา ${classroom_data.subject_code} ชั้น ${classroom_data.classroom_name}`,
          //   fontSize: 14,
          //   alignment: "center",
          //   bold: true,
          //   pageBreak: "before",
          // },
          // {
          //   text: `หน้า 6`,
          //   fontSize: 14,
          //   bold: true,
          //   alignment: "right",
          //   margin: [0,-15.3,0,0],
          // },
          // {
          //   alignment: "center",
          //   margin: [-5,0,0,0],
          //   table: {
          //     widths: [
          //                 32, 100, 40, 8, 8, 8, 8, 8, 8, 8,
          //                 8, 8, 8, 8, 8, 8, 8, 8, 8, 8,
          //                 20, 20,
          //             ],
          //     heights: [
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //               ],
          //     body: [
          //       [{text:"เลข\nประจำ\nตัว\nนักเรียน", rowSpan: 4, style: "fontHContent",}, {text:"กำหนดอัตราส่วนสอบปลายภาค", style: "fontHContent",}, {text:"การประเมิน", style: "fontHContent",}, {text:"การประเมินผลการเรียนรู้ก่อนกลางภาค", colSpan: 17, style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {image: base64img_คะแนนรวม, width: 6.5, height: 28, margin:[0,4.5,0,0], rowSpan: 2, style: "fontHContent",}, {image: base64img_คะแนนเต็ม, width: 15, height: 30, margin:[0,4,0,0], rowSpan: 2, style: "fontHContent",}, ],
          //       [
          //         {},
          //         {text:"100", style: "fontHContent",},
          //         {text:"ข้อที่", style: "fontHContent",},
          //         {text: `${max_score_data[0] ? "1" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[1] ? "2" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[2] ? "3" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[3] ? "4" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[4] ? "5" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[5] ? "6" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[6] ? "7" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[7] ? "8" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[8] ? "9" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[9] ? "10" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[10] ? "11" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[11] ? "12" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[12] ? "13" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[13] ? "14" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[14] ? "15" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[15] ? "16" : ""}`, style: "fontHContent",},
          //         {text: `${max_score_data[16] ? "17" : ""}`, style: "fontHContent",},
          //         {},
          //         {},
          //       ],
          //       [
          //         {},
          //         {text:"ชื่อ - นามสกุล", rowSpan: 2, style: "fontHContent",},
          //         {text:"คะแนน", style: "fontHContent",},
          //         {text: `${max_score_data[0] ? max_score_data[0] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[1] ? max_score_data[1] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[2] ? max_score_data[2] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[3] ? max_score_data[3] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[4] ? max_score_data[4] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[5] ? max_score_data[5] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[6] ? max_score_data[6] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[7] ? max_score_data[7] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[8] ? max_score_data[8] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[9] ? max_score_data[9] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[10] ? max_score_data[10] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[11] ? max_score_data[11] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[12] ? max_score_data[12] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[13] ? max_score_data[13] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[14] ? max_score_data[14] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[15] ? max_score_data[15] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${max_score_data[16] ? max_score_data[16] : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${rowData[0] && rowData[0].sum_max_score ? rowData[0].sum_max_score : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //         {text: `${rowData[0] && rowData[0].sum_max_score ? rowData[0].sum_max_score : ""}`, rowSpan: 2, style: "fontDayContent", bold: true, margen:[0,0,0,0] },
          //       ],
          //       [{}, {}, {text:"เลขที่", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       ...this.FunctionTotalScore1(StudentDataNew)
          //     ],
          //   }
          // },

          // // ด้านหลัง คะแนนประเมินผลสัมฤทธิ์ 2
          // {
          //   text: `อัตราส่วนคะแนน = 80 : 20     คะแนนประเมินผลสัมฤทธิ์ ภาคเรียนที่ ${rowData[0].academic_year_term} วิชา ${classroom_data.subject_code} ชั้น ${classroom_data.classroom_name}`,
          //   fontSize: 14,
          //   alignment: "center",
          //   bold: true,
          //   pageBreak: "before",
          // },
          // {
          //   text: `หน้า 7`,
          //   fontSize: 14,
          //   bold: true,
          //   alignment: "right",
          //   margin: [0,-15.3,0,0],
          // },
          // {
          //   alignment: "center",
          //   margin: [-5,0,0,0],
          //   table: {
          //     widths: [
          //                 32, 100, 40, 8, 8, 8, 8, 8, 8, 8,
          //                 8, 8, 8, 8, 8, 8, 8, 8, 8, 8,
          //                 20, 20,
          //             ],
          //     heights: [
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //               ],
          //     body: [
          //       [{text:"เลข\nประจำ\nตัว\nนักเรียน", rowSpan: 4, style: "fontHContent",}, {text:"กำหนดอัตราส่วนสอบปลายภาค", style: "fontHContent",}, {text:"การประเมิน", style: "fontHContent",}, {text:"การประเมินผลการเรียนรู้หลังกลางภาค", colSpan: 17, style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {image: base64img_คะแนนรวม, width: 6.5, height: 28, margin:[0,4.5,0,0], rowSpan: 2, style: "fontHContent",}, {image: base64img_คะแนนเต็ม, width: 15, height: 30, margin:[0,4,0,0], rowSpan: 2, style: "fontHContent",}, ],
          //       [{}, {text:"100", style: "fontHContent",}, {text:"ข้อที่", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{}, {text:"ชื่อ - นามสกุล", rowSpan: 2, style: "fontHContent",}, {text:"คะแนน", style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",},],
          //       [{}, {}, {text:"เลขที่", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[0] ? StudentDataNew[0].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[0] ? StudentDataNew[0].prefix + StudentDataNew[0].first_name + " " + StudentDataNew[0].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[0] ? "1" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[1] ? StudentDataNew[1].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[1] ? StudentDataNew[1].prefix + StudentDataNew[1].first_name + " " + StudentDataNew[1].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[1] ? "2" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[2] ? StudentDataNew[2].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[2] ? StudentDataNew[2].prefix + StudentDataNew[2].first_name + " " + StudentDataNew[2].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[2] ? "3" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[3] ? StudentDataNew[3].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[3] ? StudentDataNew[3].prefix + StudentDataNew[3].first_name + " " + StudentDataNew[3].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[3] ? "4" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[4] ? StudentDataNew[4].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[4] ? StudentDataNew[4].prefix + StudentDataNew[4].first_name + " " + StudentDataNew[4].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[4] ? "5" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[5] ? StudentDataNew[5].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[5] ? StudentDataNew[5].prefix + StudentDataNew[5].first_name + " " + StudentDataNew[5].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[5] ? "6" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[6] ? StudentDataNew[6].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[6] ? StudentDataNew[6].prefix + StudentDataNew[6].first_name + " " + StudentDataNew[6].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[6] ? "7" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[7] ? StudentDataNew[7].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[7] ? StudentDataNew[7].prefix + StudentDataNew[7].first_name + " " + StudentDataNew[7].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[7] ? "8" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[8] ? StudentDataNew[8].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[8] ? StudentDataNew[8].prefix + StudentDataNew[8].first_name + " " + StudentDataNew[8].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[8] ? "9" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[9] ? StudentDataNew[9].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[9] ? StudentDataNew[9].prefix + StudentDataNew[9].first_name + " " + StudentDataNew[9].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[9] ? "10" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[10] ? StudentDataNew[10].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[10] ? StudentDataNew[10].prefix + StudentDataNew[10].first_name + " " + StudentDataNew[10].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[10] ? "11" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[11] ? StudentDataNew[11].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[11] ? StudentDataNew[11].prefix + StudentDataNew[11].first_name + " " + StudentDataNew[11].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[11] ? "12" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[12] ? StudentDataNew[12].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[12] ? StudentDataNew[12].prefix + StudentDataNew[12].first_name + " " + StudentDataNew[12].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[12] ? "13" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[13] ? StudentDataNew[13].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[13] ? StudentDataNew[13].prefix + StudentDataNew[13].first_name + " " + StudentDataNew[13].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[13] ? "14" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[14] ? StudentDataNew[14].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[14] ? StudentDataNew[14].prefix + StudentDataNew[14].first_name + " " + StudentDataNew[14].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[14] ? "15" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[15] ? StudentDataNew[15].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[15] ? StudentDataNew[15].prefix + StudentDataNew[15].first_name + " " + StudentDataNew[15].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[15] ? "16" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[16] ? StudentDataNew[16].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[16] ? StudentDataNew[16].prefix + StudentDataNew[16].first_name + " " + StudentDataNew[16].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[16] ? "17" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[17] ? StudentDataNew[17].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[17] ? StudentDataNew[17].prefix + StudentDataNew[17].first_name + " " + StudentDataNew[17].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[17] ? "18" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[18] ? StudentDataNew[18].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[18] ? StudentDataNew[18].prefix + StudentDataNew[18].first_name + " " + StudentDataNew[18].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[18] ? "19" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[19] ? StudentDataNew[19].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[19] ? StudentDataNew[19].prefix + StudentDataNew[19].first_name + " " + StudentDataNew[19].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[19] ? "20" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[20] ? StudentDataNew[20].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[20] ? StudentDataNew[20].prefix + StudentDataNew[20].first_name + " " + StudentDataNew[20].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[20] ? "21" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[21] ? StudentDataNew[21].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[21] ? StudentDataNew[21].prefix + StudentDataNew[21].first_name + " " + StudentDataNew[21].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[21] ? "22" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[22] ? StudentDataNew[22].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[22] ? StudentDataNew[22].prefix + StudentDataNew[22].first_name + " " + StudentDataNew[22].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[22] ? "23" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[23] ? StudentDataNew[23].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[23] ? StudentDataNew[23].prefix + StudentDataNew[23].first_name + " " + StudentDataNew[23].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[23] ? "24" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[24] ? StudentDataNew[24].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[24] ? StudentDataNew[24].prefix + StudentDataNew[24].first_name + " " + StudentDataNew[24].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[24] ? "25" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[25] ? StudentDataNew[25].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[25] ? StudentDataNew[25].prefix + StudentDataNew[25].first_name + " " + StudentDataNew[25].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[25] ? "26" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[26] ? StudentDataNew[26].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[26] ? StudentDataNew[26].prefix + StudentDataNew[26].first_name + " " + StudentDataNew[26].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[26] ? "27" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[27] ? StudentDataNew[27].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[27] ? StudentDataNew[27].prefix + StudentDataNew[27].first_name + " " + StudentDataNew[27].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[27] ? "28" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[28] ? StudentDataNew[28].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[28] ? StudentDataNew[28].prefix + StudentDataNew[28].first_name + " " + StudentDataNew[28].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[28] ? "29" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[29] ? StudentDataNew[29].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[29] ? StudentDataNew[29].prefix + StudentDataNew[29].first_name + " " + StudentDataNew[29].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[29] ? "30" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[30] ? StudentDataNew[30].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[30] ? StudentDataNew[30].prefix + StudentDataNew[30].first_name + " " + StudentDataNew[30].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[30] ? "31" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[31] ? StudentDataNew[31].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[31] ? StudentDataNew[31].prefix + StudentDataNew[31].first_name + " " + StudentDataNew[31].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[31] ? "32" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[32] ? StudentDataNew[32].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[32] ? StudentDataNew[32].prefix + StudentDataNew[32].first_name + " " + StudentDataNew[32].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[32] ? "33" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[33] ? StudentDataNew[33].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[33] ? StudentDataNew[33].prefix + StudentDataNew[33].first_name + " " + StudentDataNew[33].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[33] ? "34" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[34] ? StudentDataNew[34].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[34] ? StudentDataNew[34].prefix + StudentDataNew[34].first_name + " " + StudentDataNew[34].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[34] ? "35" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[35] ? StudentDataNew[35].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[35] ? StudentDataNew[35].prefix + StudentDataNew[35].first_name + " " + StudentDataNew[35].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[35] ? "36" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[36] ? StudentDataNew[36].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[36] ? StudentDataNew[36].prefix + StudentDataNew[36].first_name + " " + StudentDataNew[36].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[36] ? "37" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[37] ? StudentDataNew[37].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[37] ? StudentDataNew[37].prefix + StudentDataNew[37].first_name + " " + StudentDataNew[37].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[37] ? "38" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[38] ? StudentDataNew[38].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[38] ? StudentDataNew[38].prefix + StudentDataNew[38].first_name + " " + StudentDataNew[38].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[38] ? "39" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[39] ? StudentDataNew[39].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[39] ? StudentDataNew[39].prefix + StudentDataNew[39].first_name + " " + StudentDataNew[39].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[39] ? "40" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[40] ? StudentDataNew[40].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[40] ? StudentDataNew[40].prefix + StudentDataNew[40].first_name + " " + StudentDataNew[40].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[40] ? "41" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[41] ? StudentDataNew[41].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[41] ? StudentDataNew[41].prefix + StudentDataNew[41].first_name + " " + StudentDataNew[41].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[41] ? "42" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[42] ? StudentDataNew[42].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[42] ? StudentDataNew[42].prefix + StudentDataNew[42].first_name + " " + StudentDataNew[42].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[42] ? "43" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[43] ? StudentDataNew[43].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[43] ? StudentDataNew[43].prefix + StudentDataNew[43].first_name + " " + StudentDataNew[43].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[43] ? "44" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[44] ? StudentDataNew[44].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[44] ? StudentDataNew[44].prefix + StudentDataNew[44].first_name + " " + StudentDataNew[44].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[44] ? "45" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[45] ? StudentDataNew[45].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[45] ? StudentDataNew[45].prefix + StudentDataNew[45].first_name + " " + StudentDataNew[45].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[45] ? "46" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //     ],
          //   }
          // },

          // // ด้านหลัง คะแนนประเมินผลสัมฤทธิ์ 3
          // {
          //   text: `อัตราส่วนคะแนน = 80 : 20     คะแนนประเมินผลสัมฤทธิ์ ภาคเรียนที่ ${rowData[0].academic_year_term} วิชา ${classroom_data.subject_code} ชั้น ${classroom_data.classroom_name}`,
          //   fontSize: 14,
          //   alignment: "center",
          //   bold: true,
          //   pageBreak: "before",
          // },
          // {
          //   text: `หน้า 8`,
          //   fontSize: 14,
          //   bold: true,
          //   alignment: "right",
          //   margin: [0,-15.3,0,0],
          // },
          // {
          //   alignment: "center",
          //   margin: [-5,0,0,0],
          //   table: {
          //     widths: [
          //                 32, 100, 40, 8, 8, 8, 8, 8, 8, 8,
          //                 8, 8, 8, 8, 8, 8, 8, 8, 8, 8,
          //                 20, 20,
          //             ],
          //     heights: [
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //               ],
          //     body: [
          //       [{text:"เลข\nประจำ\nตัว\nนักเรียน", rowSpan: 4, style: "fontHContent",}, {text:"กำหนดอัตราส่วนสอบปลายภาค", style: "fontHContent",}, {text:"การประเมิน", style: "fontHContent",}, {text:"การประเมินผลกลางภาคเรียน(สอบกลางภาค)", colSpan: 17, style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {image: base64img_คะแนนรวม, width: 6.5, height: 28, margin:[0,4.5,0,0], rowSpan: 2, style: "fontHContent",}, {image: base64img_คะแนนเต็ม, width: 15, height: 30, margin:[0,4,0,0], rowSpan: 2, style: "fontHContent",}, ],
          //       [{}, {text:"100", style: "fontHContent",}, {text:"ข้อที่", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{}, {text:"ชื่อ - นามสกุล", rowSpan: 2, style: "fontHContent",}, {text:"คะแนน", style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",},],
          //       [{}, {}, {text:"เลขที่", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[0] ? StudentDataNew[0].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[0] ? StudentDataNew[0].prefix + StudentDataNew[0].first_name + " " + StudentDataNew[0].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[0] ? "1" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[1] ? StudentDataNew[1].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[1] ? StudentDataNew[1].prefix + StudentDataNew[1].first_name + " " + StudentDataNew[1].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[1] ? "2" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[2] ? StudentDataNew[2].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[2] ? StudentDataNew[2].prefix + StudentDataNew[2].first_name + " " + StudentDataNew[2].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[2] ? "3" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[3] ? StudentDataNew[3].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[3] ? StudentDataNew[3].prefix + StudentDataNew[3].first_name + " " + StudentDataNew[3].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[3] ? "4" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[4] ? StudentDataNew[4].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[4] ? StudentDataNew[4].prefix + StudentDataNew[4].first_name + " " + StudentDataNew[4].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[4] ? "5" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[5] ? StudentDataNew[5].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[5] ? StudentDataNew[5].prefix + StudentDataNew[5].first_name + " " + StudentDataNew[5].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[5] ? "6" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[6] ? StudentDataNew[6].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[6] ? StudentDataNew[6].prefix + StudentDataNew[6].first_name + " " + StudentDataNew[6].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[6] ? "7" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[7] ? StudentDataNew[7].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[7] ? StudentDataNew[7].prefix + StudentDataNew[7].first_name + " " + StudentDataNew[7].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[7] ? "8" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[8] ? StudentDataNew[8].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[8] ? StudentDataNew[8].prefix + StudentDataNew[8].first_name + " " + StudentDataNew[8].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[8] ? "9" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[9] ? StudentDataNew[9].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[9] ? StudentDataNew[9].prefix + StudentDataNew[9].first_name + " " + StudentDataNew[9].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[9] ? "10" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[10] ? StudentDataNew[10].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[10] ? StudentDataNew[10].prefix + StudentDataNew[10].first_name + " " + StudentDataNew[10].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[10] ? "11" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[11] ? StudentDataNew[11].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[11] ? StudentDataNew[11].prefix + StudentDataNew[11].first_name + " " + StudentDataNew[11].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[11] ? "12" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[12] ? StudentDataNew[12].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[12] ? StudentDataNew[12].prefix + StudentDataNew[12].first_name + " " + StudentDataNew[12].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[12] ? "13" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[13] ? StudentDataNew[13].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[13] ? StudentDataNew[13].prefix + StudentDataNew[13].first_name + " " + StudentDataNew[13].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[13] ? "14" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[14] ? StudentDataNew[14].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[14] ? StudentDataNew[14].prefix + StudentDataNew[14].first_name + " " + StudentDataNew[14].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[14] ? "15" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[15] ? StudentDataNew[15].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[15] ? StudentDataNew[15].prefix + StudentDataNew[15].first_name + " " + StudentDataNew[15].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[15] ? "16" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[16] ? StudentDataNew[16].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[16] ? StudentDataNew[16].prefix + StudentDataNew[16].first_name + " " + StudentDataNew[16].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[16] ? "17" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[17] ? StudentDataNew[17].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[17] ? StudentDataNew[17].prefix + StudentDataNew[17].first_name + " " + StudentDataNew[17].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[17] ? "18" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[18] ? StudentDataNew[18].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[18] ? StudentDataNew[18].prefix + StudentDataNew[18].first_name + " " + StudentDataNew[18].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[18] ? "19" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[19] ? StudentDataNew[19].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[19] ? StudentDataNew[19].prefix + StudentDataNew[19].first_name + " " + StudentDataNew[19].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[19] ? "20" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[20] ? StudentDataNew[20].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[20] ? StudentDataNew[20].prefix + StudentDataNew[20].first_name + " " + StudentDataNew[20].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[20] ? "21" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[21] ? StudentDataNew[21].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[21] ? StudentDataNew[21].prefix + StudentDataNew[21].first_name + " " + StudentDataNew[21].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[21] ? "22" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[22] ? StudentDataNew[22].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[22] ? StudentDataNew[22].prefix + StudentDataNew[22].first_name + " " + StudentDataNew[22].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[22] ? "23" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[23] ? StudentDataNew[23].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[23] ? StudentDataNew[23].prefix + StudentDataNew[23].first_name + " " + StudentDataNew[23].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[23] ? "24" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[24] ? StudentDataNew[24].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[24] ? StudentDataNew[24].prefix + StudentDataNew[24].first_name + " " + StudentDataNew[24].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[24] ? "25" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[25] ? StudentDataNew[25].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[25] ? StudentDataNew[25].prefix + StudentDataNew[25].first_name + " " + StudentDataNew[25].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[25] ? "26" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[26] ? StudentDataNew[26].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[26] ? StudentDataNew[26].prefix + StudentDataNew[26].first_name + " " + StudentDataNew[26].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[26] ? "27" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[27] ? StudentDataNew[27].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[27] ? StudentDataNew[27].prefix + StudentDataNew[27].first_name + " " + StudentDataNew[27].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[27] ? "28" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[28] ? StudentDataNew[28].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[28] ? StudentDataNew[28].prefix + StudentDataNew[28].first_name + " " + StudentDataNew[28].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[28] ? "29" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[29] ? StudentDataNew[29].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[29] ? StudentDataNew[29].prefix + StudentDataNew[29].first_name + " " + StudentDataNew[29].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[29] ? "30" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[30] ? StudentDataNew[30].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[30] ? StudentDataNew[30].prefix + StudentDataNew[30].first_name + " " + StudentDataNew[30].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[30] ? "31" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[31] ? StudentDataNew[31].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[31] ? StudentDataNew[31].prefix + StudentDataNew[31].first_name + " " + StudentDataNew[31].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[31] ? "32" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[32] ? StudentDataNew[32].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[32] ? StudentDataNew[32].prefix + StudentDataNew[32].first_name + " " + StudentDataNew[32].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[32] ? "33" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[33] ? StudentDataNew[33].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[33] ? StudentDataNew[33].prefix + StudentDataNew[33].first_name + " " + StudentDataNew[33].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[33] ? "34" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[34] ? StudentDataNew[34].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[34] ? StudentDataNew[34].prefix + StudentDataNew[34].first_name + " " + StudentDataNew[34].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[34] ? "35" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[35] ? StudentDataNew[35].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[35] ? StudentDataNew[35].prefix + StudentDataNew[35].first_name + " " + StudentDataNew[35].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[35] ? "36" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[36] ? StudentDataNew[36].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[36] ? StudentDataNew[36].prefix + StudentDataNew[36].first_name + " " + StudentDataNew[36].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[36] ? "37" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[37] ? StudentDataNew[37].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[37] ? StudentDataNew[37].prefix + StudentDataNew[37].first_name + " " + StudentDataNew[37].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[37] ? "38" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[38] ? StudentDataNew[38].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[38] ? StudentDataNew[38].prefix + StudentDataNew[38].first_name + " " + StudentDataNew[38].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[38] ? "39" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[39] ? StudentDataNew[39].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[39] ? StudentDataNew[39].prefix + StudentDataNew[39].first_name + " " + StudentDataNew[39].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[39] ? "40" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[40] ? StudentDataNew[40].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[40] ? StudentDataNew[40].prefix + StudentDataNew[40].first_name + " " + StudentDataNew[40].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[40] ? "41" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[41] ? StudentDataNew[41].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[41] ? StudentDataNew[41].prefix + StudentDataNew[41].first_name + " " + StudentDataNew[41].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[41] ? "42" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[42] ? StudentDataNew[42].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[42] ? StudentDataNew[42].prefix + StudentDataNew[42].first_name + " " + StudentDataNew[42].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[42] ? "43" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[43] ? StudentDataNew[43].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[43] ? StudentDataNew[43].prefix + StudentDataNew[43].first_name + " " + StudentDataNew[43].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[43] ? "44" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[44] ? StudentDataNew[44].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[44] ? StudentDataNew[44].prefix + StudentDataNew[44].first_name + " " + StudentDataNew[44].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[44] ? "45" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[45] ? StudentDataNew[45].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[45] ? StudentDataNew[45].prefix + StudentDataNew[45].first_name + " " + StudentDataNew[45].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[45] ? "46" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //     ],
          //   }
          // },

          // // ด้านหลัง คะแนนประเมินผลสัมฤทธิ์ 4
          // {
          //   text: `อัตราส่วนคะแนน = 80 : 20     คะแนนประเมินผลสัมฤทธิ์ ภาคเรียนที่ ${rowData[0].academic_year_term} วิชา ${classroom_data.subject_code} ชั้น ${classroom_data.classroom_name}`,
          //   fontSize: 14,
          //   alignment: "center",
          //   bold: true,
          //   pageBreak: "before",
          // },
          // {
          //   text: `หน้า 9`,
          //   fontSize: 14,
          //   bold: true,
          //   alignment: "right",
          //   margin: [0,-15.3,0,0],
          // },
          // {
          //   alignment: "center",
          //   margin: [-5,0,0,0],
          //   table: {
          //     widths: [
          //                 32, 100, 40, 8, 8, 8, 8, 8, 8, 8,
          //                 8, 8, 8, 8, 8, 8, 8, 8, 8, 8,
          //                 20, 20,
          //             ],
          //     heights: [
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //               ],
          //     body: [
          //       [{text:"เลข\nประจำ\nตัว\nนักเรียน", rowSpan: 4, style: "fontHContent",}, {text:"กำหนดอัตราส่วนสอบปลายภาค", style: "fontHContent",}, {text:"การประเมิน", style: "fontHContent",}, {text:"การประเมินผลปลายภาคเรียน(สอบปลายภาคเรียน)", colSpan: 17, style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {image: base64img_คะแนนรวม, width: 6.5, height: 28, margin:[0,4.5,0,0], rowSpan: 2, style: "fontHContent",}, {image: base64img_คะแนนเต็ม, width: 15, height: 30, margin:[0,4,0,0], rowSpan: 2, style: "fontHContent",}, ],
          //       [{}, {text:"100", style: "fontHContent",}, {text:"ข้อที่", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{}, {text:"ชื่อ - นามสกุล", rowSpan: 2, style: "fontHContent",}, {text:"คะแนน", style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",},],
          //       [{}, {}, {text:"เลขที่", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[0] ? StudentDataNew[0].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[0] ? StudentDataNew[0].prefix + StudentDataNew[0].first_name + " " + StudentDataNew[0].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[0] ? "1" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[1] ? StudentDataNew[1].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[1] ? StudentDataNew[1].prefix + StudentDataNew[1].first_name + " " + StudentDataNew[1].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[1] ? "2" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[2] ? StudentDataNew[2].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[2] ? StudentDataNew[2].prefix + StudentDataNew[2].first_name + " " + StudentDataNew[2].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[2] ? "3" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[3] ? StudentDataNew[3].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[3] ? StudentDataNew[3].prefix + StudentDataNew[3].first_name + " " + StudentDataNew[3].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[3] ? "4" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[4] ? StudentDataNew[4].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[4] ? StudentDataNew[4].prefix + StudentDataNew[4].first_name + " " + StudentDataNew[4].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[4] ? "5" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[5] ? StudentDataNew[5].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[5] ? StudentDataNew[5].prefix + StudentDataNew[5].first_name + " " + StudentDataNew[5].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[5] ? "6" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[6] ? StudentDataNew[6].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[6] ? StudentDataNew[6].prefix + StudentDataNew[6].first_name + " " + StudentDataNew[6].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[6] ? "7" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[7] ? StudentDataNew[7].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[7] ? StudentDataNew[7].prefix + StudentDataNew[7].first_name + " " + StudentDataNew[7].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[7] ? "8" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[8] ? StudentDataNew[8].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[8] ? StudentDataNew[8].prefix + StudentDataNew[8].first_name + " " + StudentDataNew[8].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[8] ? "9" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[9] ? StudentDataNew[9].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[9] ? StudentDataNew[9].prefix + StudentDataNew[9].first_name + " " + StudentDataNew[9].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[9] ? "10" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[10] ? StudentDataNew[10].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[10] ? StudentDataNew[10].prefix + StudentDataNew[10].first_name + " " + StudentDataNew[10].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[10] ? "11" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[11] ? StudentDataNew[11].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[11] ? StudentDataNew[11].prefix + StudentDataNew[11].first_name + " " + StudentDataNew[11].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[11] ? "12" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[12] ? StudentDataNew[12].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[12] ? StudentDataNew[12].prefix + StudentDataNew[12].first_name + " " + StudentDataNew[12].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[12] ? "13" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[13] ? StudentDataNew[13].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[13] ? StudentDataNew[13].prefix + StudentDataNew[13].first_name + " " + StudentDataNew[13].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[13] ? "14" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[14] ? StudentDataNew[14].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[14] ? StudentDataNew[14].prefix + StudentDataNew[14].first_name + " " + StudentDataNew[14].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[14] ? "15" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[15] ? StudentDataNew[15].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[15] ? StudentDataNew[15].prefix + StudentDataNew[15].first_name + " " + StudentDataNew[15].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[15] ? "16" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[16] ? StudentDataNew[16].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[16] ? StudentDataNew[16].prefix + StudentDataNew[16].first_name + " " + StudentDataNew[16].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[16] ? "17" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[17] ? StudentDataNew[17].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[17] ? StudentDataNew[17].prefix + StudentDataNew[17].first_name + " " + StudentDataNew[17].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[17] ? "18" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[18] ? StudentDataNew[18].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[18] ? StudentDataNew[18].prefix + StudentDataNew[18].first_name + " " + StudentDataNew[18].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[18] ? "19" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[19] ? StudentDataNew[19].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[19] ? StudentDataNew[19].prefix + StudentDataNew[19].first_name + " " + StudentDataNew[19].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[19] ? "20" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[20] ? StudentDataNew[20].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[20] ? StudentDataNew[20].prefix + StudentDataNew[20].first_name + " " + StudentDataNew[20].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[20] ? "21" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[21] ? StudentDataNew[21].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[21] ? StudentDataNew[21].prefix + StudentDataNew[21].first_name + " " + StudentDataNew[21].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[21] ? "22" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[22] ? StudentDataNew[22].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[22] ? StudentDataNew[22].prefix + StudentDataNew[22].first_name + " " + StudentDataNew[22].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[22] ? "23" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[23] ? StudentDataNew[23].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[23] ? StudentDataNew[23].prefix + StudentDataNew[23].first_name + " " + StudentDataNew[23].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[23] ? "24" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[24] ? StudentDataNew[24].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[24] ? StudentDataNew[24].prefix + StudentDataNew[24].first_name + " " + StudentDataNew[24].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[24] ? "25" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[25] ? StudentDataNew[25].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[25] ? StudentDataNew[25].prefix + StudentDataNew[25].first_name + " " + StudentDataNew[25].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[25] ? "26" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[26] ? StudentDataNew[26].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[26] ? StudentDataNew[26].prefix + StudentDataNew[26].first_name + " " + StudentDataNew[26].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[26] ? "27" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[27] ? StudentDataNew[27].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[27] ? StudentDataNew[27].prefix + StudentDataNew[27].first_name + " " + StudentDataNew[27].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[27] ? "28" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[28] ? StudentDataNew[28].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[28] ? StudentDataNew[28].prefix + StudentDataNew[28].first_name + " " + StudentDataNew[28].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[28] ? "29" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[29] ? StudentDataNew[29].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[29] ? StudentDataNew[29].prefix + StudentDataNew[29].first_name + " " + StudentDataNew[29].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[29] ? "30" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[30] ? StudentDataNew[30].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[30] ? StudentDataNew[30].prefix + StudentDataNew[30].first_name + " " + StudentDataNew[30].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[30] ? "31" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[31] ? StudentDataNew[31].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[31] ? StudentDataNew[31].prefix + StudentDataNew[31].first_name + " " + StudentDataNew[31].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[31] ? "32" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[32] ? StudentDataNew[32].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[32] ? StudentDataNew[32].prefix + StudentDataNew[32].first_name + " " + StudentDataNew[32].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[32] ? "33" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[33] ? StudentDataNew[33].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[33] ? StudentDataNew[33].prefix + StudentDataNew[33].first_name + " " + StudentDataNew[33].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[33] ? "34" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[34] ? StudentDataNew[34].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[34] ? StudentDataNew[34].prefix + StudentDataNew[34].first_name + " " + StudentDataNew[34].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[34] ? "35" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[35] ? StudentDataNew[35].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[35] ? StudentDataNew[35].prefix + StudentDataNew[35].first_name + " " + StudentDataNew[35].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[35] ? "36" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[36] ? StudentDataNew[36].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[36] ? StudentDataNew[36].prefix + StudentDataNew[36].first_name + " " + StudentDataNew[36].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[36] ? "37" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[37] ? StudentDataNew[37].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[37] ? StudentDataNew[37].prefix + StudentDataNew[37].first_name + " " + StudentDataNew[37].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[37] ? "38" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[38] ? StudentDataNew[38].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[38] ? StudentDataNew[38].prefix + StudentDataNew[38].first_name + " " + StudentDataNew[38].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[38] ? "39" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[39] ? StudentDataNew[39].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[39] ? StudentDataNew[39].prefix + StudentDataNew[39].first_name + " " + StudentDataNew[39].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[39] ? "40" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[40] ? StudentDataNew[40].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[40] ? StudentDataNew[40].prefix + StudentDataNew[40].first_name + " " + StudentDataNew[40].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[40] ? "41" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[41] ? StudentDataNew[41].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[41] ? StudentDataNew[41].prefix + StudentDataNew[41].first_name + " " + StudentDataNew[41].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[41] ? "42" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[42] ? StudentDataNew[42].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[42] ? StudentDataNew[42].prefix + StudentDataNew[42].first_name + " " + StudentDataNew[42].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[42] ? "43" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[43] ? StudentDataNew[43].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[43] ? StudentDataNew[43].prefix + StudentDataNew[43].first_name + " " + StudentDataNew[43].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[43] ? "44" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[44] ? StudentDataNew[44].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[44] ? StudentDataNew[44].prefix + StudentDataNew[44].first_name + " " + StudentDataNew[44].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[44] ? "45" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //       [{text: `${StudentDataNew[45] ? StudentDataNew[45].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[45] ? StudentDataNew[45].prefix + StudentDataNew[45].first_name + " " + StudentDataNew[45].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[45] ? "46" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},],
          //     ],
          //   }
          // },

          // // ด้านหลัง คะแนนประเมินผลสัมฤทธิ์ 5
          // {
          //   text: `อัตราส่วนคะแนน = 80 : 20     คะแนนประเมินผลสัมฤทธิ์ ภาคเรียนที่ ${rowData[0].academic_year_term} วิชา ${classroom_data.subject_code} ชั้น ${classroom_data.classroom_name}`,
          //   fontSize: 14,
          //   alignment: "center",
          //   bold: true,
          //   pageBreak: "before",
          // },
          // {
          //   text: `หน้า 10`,
          //   fontSize: 14,
          //   bold: true,
          //   alignment: "right",
          //   margin: [0,-15.3,0,0],
          // },
          // {
          //   alignment: "center",
          //   margin: [-5,0,0,0],
          //   table: {
          //     widths: [
          //                 32, 100, 40, 7, 7, 7, 7, 7, 24, 24,
          //                 26, 7, 7, 7, 7, 7, 7, 7, 7, 26,
          //             ],
          //     heights: [
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //               ],
          //     body: [
          //       [{text:"เลข\nประจำ\nตัว\nนักเรียน", rowSpan: 4, style: "fontHContent",}, {text:"กำหนดอัตราส่วนสอบปลายภาค", style: "fontHContent",}, {text:"การประเมิน", style: "fontHContent",}, {text:"การอ่าน คิดวิเคราะห์ และเขียน", colSpan: 5, fontSize:10, bold: true, }, {}, {}, {}, {}, {image: base64img_คะแนนรวม, width: 6.5, height: 28, margin:[0,4.5,0,0], rowSpan: 2, style: "fontHContent",}, {image: base64img_คะแนนเต็ม, width: 15, height: 30, margin:[0,4,0,0], rowSpan: 2, style: "fontHContent",}, {image: base64img_ระดับคุณภาพ, width: 13, height: 30, margin:[0,17,0,0], rowSpan: 4,  fontSize:10, bold: true, }, {text:"คุณลักษณะอันพึงประสงค์", colSpan: 8, style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {image: base64img_ระดับคุณภาพ, width: 13, height: 30, margin:[0,17,0,0], rowSpan: 4,  fontSize:10, bold: true, }, ],
          //       [{}, {text:"100", style: "fontHContent",}, {text:"ข้อที่", style: "fontHContent",}, {text:"1", style: "fontHContent",}, {text:"2", style: "fontHContent",}, {text:"3", style: "fontHContent",}, {text:"4", style: "fontHContent",}, {text:"5", style: "fontHContent",}, {}, {}, {}, {text:"1", style: "fontHContent",}, {text:"2", style: "fontHContent",}, {text:"3", style: "fontHContent",}, {text:"4", style: "fontHContent",}, {text:"5", style: "fontHContent",}, {text:"6", style: "fontHContent",}, {text:"7", style: "fontHContent",}, {text:"8",style: "fontHContent",}, {}, ],
          //       [{}, {text:"ชื่อ - นามสกุล", rowSpan: 2, style: "fontHContent",}, {text:"คะแนน", style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {text:"", rowSpan: 2, style: "fontHContent",}, {}, ],
          //       [{}, {}, {text:"เลขที่", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[0] ? StudentDataNew[0].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[0] ? StudentDataNew[0].prefix + StudentDataNew[0].first_name + " " + StudentDataNew[0].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[0] ? "1" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[1] ? StudentDataNew[1].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[1] ? StudentDataNew[1].prefix + StudentDataNew[1].first_name + " " + StudentDataNew[1].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[1] ? "2" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[2] ? StudentDataNew[2].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[2] ? StudentDataNew[2].prefix + StudentDataNew[2].first_name + " " + StudentDataNew[2].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[2] ? "3" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[3] ? StudentDataNew[3].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[3] ? StudentDataNew[3].prefix + StudentDataNew[3].first_name + " " + StudentDataNew[3].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[3] ? "4" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[4] ? StudentDataNew[4].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[4] ? StudentDataNew[4].prefix + StudentDataNew[4].first_name + " " + StudentDataNew[4].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[4] ? "5" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[5] ? StudentDataNew[5].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[5] ? StudentDataNew[5].prefix + StudentDataNew[5].first_name + " " + StudentDataNew[5].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[5] ? "6" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[6] ? StudentDataNew[6].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[6] ? StudentDataNew[6].prefix + StudentDataNew[6].first_name + " " + StudentDataNew[6].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[6] ? "7" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[7] ? StudentDataNew[7].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[7] ? StudentDataNew[7].prefix + StudentDataNew[7].first_name + " " + StudentDataNew[7].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[7] ? "8" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[8] ? StudentDataNew[8].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[8] ? StudentDataNew[8].prefix + StudentDataNew[8].first_name + " " + StudentDataNew[8].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[8] ? "9" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[9] ? StudentDataNew[9].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[9] ? StudentDataNew[9].prefix + StudentDataNew[9].first_name + " " + StudentDataNew[9].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[9] ? "10" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[10] ? StudentDataNew[10].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[10] ? StudentDataNew[10].prefix + StudentDataNew[10].first_name + " " + StudentDataNew[10].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[10] ? "11" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[11] ? StudentDataNew[11].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[11] ? StudentDataNew[11].prefix + StudentDataNew[11].first_name + " " + StudentDataNew[11].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[11] ? "12" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[12] ? StudentDataNew[12].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[12] ? StudentDataNew[12].prefix + StudentDataNew[12].first_name + " " + StudentDataNew[12].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[12] ? "13" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[13] ? StudentDataNew[13].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[13] ? StudentDataNew[13].prefix + StudentDataNew[13].first_name + " " + StudentDataNew[13].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[13] ? "14" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[14] ? StudentDataNew[14].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[14] ? StudentDataNew[14].prefix + StudentDataNew[14].first_name + " " + StudentDataNew[14].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[14] ? "15" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[15] ? StudentDataNew[15].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[15] ? StudentDataNew[15].prefix + StudentDataNew[15].first_name + " " + StudentDataNew[15].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[15] ? "16" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[16] ? StudentDataNew[16].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[16] ? StudentDataNew[16].prefix + StudentDataNew[16].first_name + " " + StudentDataNew[16].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[16] ? "17" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[17] ? StudentDataNew[17].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[17] ? StudentDataNew[17].prefix + StudentDataNew[17].first_name + " " + StudentDataNew[17].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[17] ? "18" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[18] ? StudentDataNew[18].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[18] ? StudentDataNew[18].prefix + StudentDataNew[18].first_name + " " + StudentDataNew[18].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[18] ? "19" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[19] ? StudentDataNew[19].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[19] ? StudentDataNew[19].prefix + StudentDataNew[19].first_name + " " + StudentDataNew[19].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[19] ? "20" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[20] ? StudentDataNew[20].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[20] ? StudentDataNew[20].prefix + StudentDataNew[20].first_name + " " + StudentDataNew[20].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[20] ? "21" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[21] ? StudentDataNew[21].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[21] ? StudentDataNew[21].prefix + StudentDataNew[21].first_name + " " + StudentDataNew[21].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[21] ? "22" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[22] ? StudentDataNew[22].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[22] ? StudentDataNew[22].prefix + StudentDataNew[22].first_name + " " + StudentDataNew[22].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[22] ? "23" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[23] ? StudentDataNew[23].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[23] ? StudentDataNew[23].prefix + StudentDataNew[23].first_name + " " + StudentDataNew[23].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[23] ? "24" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[24] ? StudentDataNew[24].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[24] ? StudentDataNew[24].prefix + StudentDataNew[24].first_name + " " + StudentDataNew[24].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[24] ? "25" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[25] ? StudentDataNew[25].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[25] ? StudentDataNew[25].prefix + StudentDataNew[25].first_name + " " + StudentDataNew[25].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[25] ? "26" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[26] ? StudentDataNew[26].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[26] ? StudentDataNew[26].prefix + StudentDataNew[26].first_name + " " + StudentDataNew[26].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[26] ? "27" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[27] ? StudentDataNew[27].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[27] ? StudentDataNew[27].prefix + StudentDataNew[27].first_name + " " + StudentDataNew[27].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[27] ? "28" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[28] ? StudentDataNew[28].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[28] ? StudentDataNew[28].prefix + StudentDataNew[28].first_name + " " + StudentDataNew[28].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[28] ? "29" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[29] ? StudentDataNew[29].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[29] ? StudentDataNew[29].prefix + StudentDataNew[29].first_name + " " + StudentDataNew[29].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[29] ? "30" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[30] ? StudentDataNew[30].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[30] ? StudentDataNew[30].prefix + StudentDataNew[30].first_name + " " + StudentDataNew[30].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[30] ? "31" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[31] ? StudentDataNew[31].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[31] ? StudentDataNew[31].prefix + StudentDataNew[31].first_name + " " + StudentDataNew[31].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[31] ? "32" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[32] ? StudentDataNew[32].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[32] ? StudentDataNew[32].prefix + StudentDataNew[32].first_name + " " + StudentDataNew[32].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[32] ? "33" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[33] ? StudentDataNew[33].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[33] ? StudentDataNew[33].prefix + StudentDataNew[33].first_name + " " + StudentDataNew[33].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[33] ? "34" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[34] ? StudentDataNew[34].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[34] ? StudentDataNew[34].prefix + StudentDataNew[34].first_name + " " + StudentDataNew[34].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[34] ? "35" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[35] ? StudentDataNew[35].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[35] ? StudentDataNew[35].prefix + StudentDataNew[35].first_name + " " + StudentDataNew[35].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[35] ? "36" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[36] ? StudentDataNew[36].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[36] ? StudentDataNew[36].prefix + StudentDataNew[36].first_name + " " + StudentDataNew[36].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[36] ? "37" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[37] ? StudentDataNew[37].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[37] ? StudentDataNew[37].prefix + StudentDataNew[37].first_name + " " + StudentDataNew[37].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[37] ? "38" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[38] ? StudentDataNew[38].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[38] ? StudentDataNew[38].prefix + StudentDataNew[38].first_name + " " + StudentDataNew[38].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[38] ? "39" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[39] ? StudentDataNew[39].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[39] ? StudentDataNew[39].prefix + StudentDataNew[39].first_name + " " + StudentDataNew[39].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[39] ? "40" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[40] ? StudentDataNew[40].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[40] ? StudentDataNew[40].prefix + StudentDataNew[40].first_name + " " + StudentDataNew[40].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[40] ? "41" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[41] ? StudentDataNew[41].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[41] ? StudentDataNew[41].prefix + StudentDataNew[41].first_name + " " + StudentDataNew[41].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[41] ? "42" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[42] ? StudentDataNew[42].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[42] ? StudentDataNew[42].prefix + StudentDataNew[42].first_name + " " + StudentDataNew[42].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[42] ? "43" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[43] ? StudentDataNew[43].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[43] ? StudentDataNew[43].prefix + StudentDataNew[43].first_name + " " + StudentDataNew[43].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[43] ? "44" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[44] ? StudentDataNew[44].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[44] ? StudentDataNew[44].prefix + StudentDataNew[44].first_name + " " + StudentDataNew[44].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[44] ? "45" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[45] ? StudentDataNew[45].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[45] ? StudentDataNew[45].prefix + StudentDataNew[45].first_name + " " + StudentDataNew[45].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[45] ? "46" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //     ],
          //   }
          // },

          // // ด้านหลัง คะแนนประเมินผลสัมฤทธิ์ 6
          // {
          //   text: `อัตราส่วนคะแนน = 80 : 20     คะแนนประเมินผลสัมฤทธิ์ ภาคเรียนที่ ${rowData[0].academic_year_term} วิชา ${classroom_data.subject_code} ชั้น ${classroom_data.classroom_name}`,
          //   fontSize: 14,
          //   alignment: "center",
          //   bold: true,
          //   pageBreak: "before",
          // },
          // {
          //   text: `หน้า 11`,
          //   fontSize: 14,
          //   bold: true,
          //   alignment: "right",
          //   margin: [0,-15.3,0,0],
          // },
          // {
          //   alignment: "center",
          //   margin: [-5,0,0,0],
          //   table: {
          //     widths: [
          //                 32, 105, 40, 13, 13, 13, 13, 13, 13, 13,
          //                 13, 13, 21, 21, 30, 30,
          //             ],
          //     heights: [
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //                 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
          //               ],
          //     body: [
          //       [
          //         {text:"", colSpan: 3, border: [false, false, false, false],},
          //         {}, {},
          //         {text:"ระหว่างภาค", colSpan: 5, style: "fontHContent",},
          //         {}, {}, {}, {},
          //         {text:"ปลายภาค", colSpan: 4, style: "fontHContent",},
          //         {}, {}, {},
          //         {image: base64img_คะแนนรวมตลอดภาคเรียน, width: 13, height: 44, margin:[0,6,0,0], rowSpan: 4, style: "fontHContent",},
          //         {image: base64img_ระดับผลการเรียนเกรด, width: 13, height: 44, margin:[0,6,0,0], rowSpan: 4, style: "fontHContent",},
          //         {text:"แก้ไข", rowSpan: 4, style: "fontHContent",},
          //         {text:"", border: [false, false, false, false],},
          //       ],
          //       [
          //         {text:"เลข\nประจำ\nตัว\nนักเรียน", rowSpan: 4, style: "fontHContent",},
          //         {text:"กำหนดอัตราส่วนสอบปลายภาค", style: "fontHContent",},
          //         {text:"การประเมิน", style: "fontHContent",},
          //         {image: base64img_ก่อนกลางภาค, width: 9.5, height: 35, margin:[0,4.5,0,0], rowSpan: 3, style: "fontHContent",},
          //         {image: base64img_หลังกลางภาค, width: 10, height: 36, margin:[0,4.5,0,0], rowSpan: 3, style: "fontHContent",},
          //         {image: base64img_สอบกลางภาค, width: 6, height: 32, margin:[0,4.5,0,0], rowSpan: 3, style: "fontHContent",},
          //         {image: base64img_สอบแก้ตัว, width: 10, height: 32, margin:[0,4.5,0,0], rowSpan: 3, style: "fontHContent",},
          //         {image: base64img_รวมระหว่างกลางภาค, width: 10.5, height: 36, margin:[0,3.5,0,0], rowSpan: 3, style: "fontHContent",},
          //         {image: base64img_คะแนนโรงเรียน, width: 10, height: 34, margin:[0,4.5,0,0], rowSpan: 3, style: "fontHContent",},
          //         {image: base64img_คะแนนสอบกลาง, width: 6, height: 34, margin:[0,4.5,0,0], rowSpan: 3, style: "fontHContent",},
          //         {image: base64img_รวมปลายภาค, width: 7, height: 32, margin:[0,4.5,0,0], rowSpan: 3, style: "fontHContent",},
          //         {image: base64img_สอบแก้ตัว, width: 10, height: 32, margin:[0,4.5,0,0], rowSpan: 3, style: "fontHContent",},
          //         {}, {}, {},
          //         {text:"สถาน\nนักเรียน\nปัจจุบัน", rowSpan: 3, style: "fontHContent",},
          //       ],
          //       [{}, {text:"100", style: "fontHContent",}, {text:"ข้อที่", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{}, {text:"ชื่อ - นามสกุล", rowSpan: 2, style: "fontHContent",}, {text:"คะแนน", style: "fontHContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{}, {}, {text:"เลขที่", style: "fontHContent",}, {text:"30",  fontSize:10, bold: true, }, {text:"30",  fontSize:10, bold: true, }, {text:"20",  fontSize:10, bold: true, }, {}, {text:"80",  fontSize:10, bold: true, }, {text:"20",  fontSize:10, bold: true, }, {}, {text:"20",  fontSize:10, bold: true, }, {}, {text:"100",  fontSize:10, bold: true, }, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[0] ? StudentDataNew[0].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[0] ? StudentDataNew[0].prefix + StudentDataNew[0].first_name + " " + StudentDataNew[0].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[0] ? "1" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[1] ? StudentDataNew[1].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[1] ? StudentDataNew[1].prefix + StudentDataNew[1].first_name + " " + StudentDataNew[1].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[1] ? "2" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[2] ? StudentDataNew[2].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[2] ? StudentDataNew[2].prefix + StudentDataNew[2].first_name + " " + StudentDataNew[2].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[2] ? "3" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[3] ? StudentDataNew[3].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[3] ? StudentDataNew[3].prefix + StudentDataNew[3].first_name + " " + StudentDataNew[3].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[3] ? "4" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[4] ? StudentDataNew[4].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[4] ? StudentDataNew[4].prefix + StudentDataNew[4].first_name + " " + StudentDataNew[4].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[4] ? "5" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[5] ? StudentDataNew[5].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[5] ? StudentDataNew[5].prefix + StudentDataNew[5].first_name + " " + StudentDataNew[5].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[5] ? "6" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[6] ? StudentDataNew[6].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[6] ? StudentDataNew[6].prefix + StudentDataNew[6].first_name + " " + StudentDataNew[6].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[6] ? "7" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[7] ? StudentDataNew[7].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[7] ? StudentDataNew[7].prefix + StudentDataNew[7].first_name + " " + StudentDataNew[7].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[7] ? "8" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[8] ? StudentDataNew[8].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[8] ? StudentDataNew[8].prefix + StudentDataNew[8].first_name + " " + StudentDataNew[8].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[8] ? "9" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[9] ? StudentDataNew[9].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[9] ? StudentDataNew[9].prefix + StudentDataNew[9].first_name + " " + StudentDataNew[9].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[9] ? "10" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[10] ? StudentDataNew[10].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[10] ? StudentDataNew[10].prefix + StudentDataNew[10].first_name + " " + StudentDataNew[10].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[10] ? "11" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[11] ? StudentDataNew[11].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[11] ? StudentDataNew[11].prefix + StudentDataNew[11].first_name + " " + StudentDataNew[11].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[11] ? "12" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[12] ? StudentDataNew[12].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[12] ? StudentDataNew[12].prefix + StudentDataNew[12].first_name + " " + StudentDataNew[12].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[12] ? "13" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[13] ? StudentDataNew[13].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[13] ? StudentDataNew[13].prefix + StudentDataNew[13].first_name + " " + StudentDataNew[13].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[13] ? "14" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[14] ? StudentDataNew[14].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[14] ? StudentDataNew[14].prefix + StudentDataNew[14].first_name + " " + StudentDataNew[14].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[14] ? "15" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[15] ? StudentDataNew[15].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[15] ? StudentDataNew[15].prefix + StudentDataNew[15].first_name + " " + StudentDataNew[15].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[15] ? "16" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[16] ? StudentDataNew[16].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[16] ? StudentDataNew[16].prefix + StudentDataNew[16].first_name + " " + StudentDataNew[16].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[16] ? "17" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[17] ? StudentDataNew[17].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[17] ? StudentDataNew[17].prefix + StudentDataNew[17].first_name + " " + StudentDataNew[17].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[17] ? "18" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[18] ? StudentDataNew[18].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[18] ? StudentDataNew[18].prefix + StudentDataNew[18].first_name + " " + StudentDataNew[18].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[18] ? "19" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[19] ? StudentDataNew[19].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[19] ? StudentDataNew[19].prefix + StudentDataNew[19].first_name + " " + StudentDataNew[19].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[19] ? "20" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[20] ? StudentDataNew[20].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[20] ? StudentDataNew[20].prefix + StudentDataNew[20].first_name + " " + StudentDataNew[20].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[20] ? "21" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[21] ? StudentDataNew[21].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[21] ? StudentDataNew[21].prefix + StudentDataNew[21].first_name + " " + StudentDataNew[21].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[21] ? "22" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[22] ? StudentDataNew[22].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[22] ? StudentDataNew[22].prefix + StudentDataNew[22].first_name + " " + StudentDataNew[22].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[22] ? "23" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[23] ? StudentDataNew[23].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[23] ? StudentDataNew[23].prefix + StudentDataNew[23].first_name + " " + StudentDataNew[23].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[23] ? "24" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[24] ? StudentDataNew[24].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[24] ? StudentDataNew[24].prefix + StudentDataNew[24].first_name + " " + StudentDataNew[24].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[24] ? "25" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[25] ? StudentDataNew[25].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[25] ? StudentDataNew[25].prefix + StudentDataNew[25].first_name + " " + StudentDataNew[25].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[25] ? "26" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[26] ? StudentDataNew[26].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[26] ? StudentDataNew[26].prefix + StudentDataNew[26].first_name + " " + StudentDataNew[26].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[26] ? "27" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[27] ? StudentDataNew[27].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[27] ? StudentDataNew[27].prefix + StudentDataNew[27].first_name + " " + StudentDataNew[27].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[27] ? "28" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[28] ? StudentDataNew[28].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[28] ? StudentDataNew[28].prefix + StudentDataNew[28].first_name + " " + StudentDataNew[28].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[28] ? "29" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[29] ? StudentDataNew[29].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[29] ? StudentDataNew[29].prefix + StudentDataNew[29].first_name + " " + StudentDataNew[29].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[29] ? "30" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[30] ? StudentDataNew[30].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[30] ? StudentDataNew[30].prefix + StudentDataNew[30].first_name + " " + StudentDataNew[30].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[30] ? "31" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[31] ? StudentDataNew[31].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[31] ? StudentDataNew[31].prefix + StudentDataNew[31].first_name + " " + StudentDataNew[31].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[31] ? "32" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[32] ? StudentDataNew[32].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[32] ? StudentDataNew[32].prefix + StudentDataNew[32].first_name + " " + StudentDataNew[32].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[32] ? "33" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[33] ? StudentDataNew[33].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[33] ? StudentDataNew[33].prefix + StudentDataNew[33].first_name + " " + StudentDataNew[33].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[33] ? "34" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[34] ? StudentDataNew[34].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[34] ? StudentDataNew[34].prefix + StudentDataNew[34].first_name + " " + StudentDataNew[34].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[34] ? "35" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[35] ? StudentDataNew[35].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[35] ? StudentDataNew[35].prefix + StudentDataNew[35].first_name + " " + StudentDataNew[35].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[35] ? "36" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[36] ? StudentDataNew[36].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[36] ? StudentDataNew[36].prefix + StudentDataNew[36].first_name + " " + StudentDataNew[36].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[36] ? "37" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[37] ? StudentDataNew[37].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[37] ? StudentDataNew[37].prefix + StudentDataNew[37].first_name + " " + StudentDataNew[37].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[37] ? "38" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[38] ? StudentDataNew[38].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[38] ? StudentDataNew[38].prefix + StudentDataNew[38].first_name + " " + StudentDataNew[38].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[38] ? "39" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[39] ? StudentDataNew[39].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[39] ? StudentDataNew[39].prefix + StudentDataNew[39].first_name + " " + StudentDataNew[39].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[39] ? "40" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[40] ? StudentDataNew[40].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[40] ? StudentDataNew[40].prefix + StudentDataNew[40].first_name + " " + StudentDataNew[40].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[40] ? "41" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[41] ? StudentDataNew[41].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[41] ? StudentDataNew[41].prefix + StudentDataNew[41].first_name + " " + StudentDataNew[41].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[41] ? "42" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[42] ? StudentDataNew[42].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[42] ? StudentDataNew[42].prefix + StudentDataNew[42].first_name + " " + StudentDataNew[42].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[42] ? "43" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[43] ? StudentDataNew[43].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[43] ? StudentDataNew[43].prefix + StudentDataNew[43].first_name + " " + StudentDataNew[43].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[43] ? "44" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //       [{text: `${StudentDataNew[44] ? StudentDataNew[44].student_code : ""}`, style: "fontContent",}, {text: `${StudentDataNew[44] ? StudentDataNew[44].prefix + StudentDataNew[44].first_name + " " + StudentDataNew[44].last_name : ""}`, style: "fontContent", alignment: "left", }, {text: `${StudentDataNew[44] ? "45" : ""}`, style: "fontContent",}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, ],
          //     ],
          //   }
          // },

          // ด้านหลัง รายชื่อนักเรียน 1
          {
            image: e.base64,
            width: 55,
            height: 55,
            margin: [0, 0, 0, 0],
            pageBreak: "before",
          },
          {
            text: "รายชื่อนักเรียน",
            fontSize: 14,
            alignment: "center",
            bold: true,
            margin: [0, -55, 0, 0],
          },
          {
            text: `${e.school_name} สังกัดองค์การบริหารส่วนจังหวัดนครราชสีมา`,
            fontSize: 14,
            alignment: "center",
            bold: true,
          },
          {
            text: `รายวิชา${classroom_data.subject_name} รหัสวิชา ${classroom_data.subject_code} ภาคเรียนที่ ${rowData[0].academic_year_term} ปีการศึกษา ${rowData[0].academic_year_name}`,
            fontSize: 14,
            alignment: "center",
            bold: true,
          },
          {
            text: `${true ? "\n" : "ครูที่ปรึกษา : นางสาวศุภมาส ภูมูล นายเฉลิมฤทธิ์ สมพงษ์"}`,
            fontSize: 10,
            alignment: "right",
          },
          {
            alignment: "center",
            margin: [-5, 0, 0, 0],
            table: {
              widths: [32, 45, 105, "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*"],
              heights: [
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
                10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
              ],
              body: [
                [
                  { text: "เลขที่", style: "fontHContent" },
                  { text: "เลขประจำตัว", style: "fontHContent" },
                  { text: "ชื่อ-นามสกุล", style: "fontHContent" },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                ],
                ...this.FunctionListOfStudent(StudentDataNew),
              ],
            },
          },
        ]);
      });

      docDefinition = {
        pageSize: "A4",
        pageMargins: [30, 30, 30, 30],
        content: contentPDF,
        styles: {
          header: {
            fontSize: 16,
            bold: true,
          },
          headerContent: {
            fontSize: 16,
          },
          fontHContent: {
            fontSize: 12,
            lineHeight: 0.8,
            bold: true,
          },
          fontContent: {
            fontSize: 12,
            lineHeight: 0.5,
          },
          fontDayContent: {
            fontSize: 10,
            margin: [-2, 0, 0, 0],
            lineHeight: 0.5,
          },
          fontTimeStatus: {
            fontSize: 10,
            lineHeight: 0.5,
          },
        },
        defaultStyle: {
          // alignment: 'justify',
          font: "THSarabun",
        },
      };
      let pdfDocGenerator = pdfMake.createPdf(docDefinition);
      // pdfDocGenerator.download(`${classroom_data.classroom_name}` + "-ปพ5.pdf")
      pdfDocGenerator.open();
    }
  };

  exportPDF = async (rowData) => {
    this.setState({
      newDataTimeSubject: [],
      check_month: [],
      checkTimeStudentStatus: [],
      newDataScoreStatus: [],
      max_score_data: [],
      SubjectStructureDataNew: [],
    });
    if (rowData != "") {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ออกแบบบันทึกผลการเรียนประจำรายวิชา",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            let {
              newDataTimeSubject,
              check_month,
              MonthThai,
              nameCheckTime,
              selectedCustomers,
              checkTimeStudentStatus,
              newDataScoreStatus,
              max_score_data,
            } = this.state;
            let score = await score_model.getScoreById({
              classroom_table_uuid: selectedCustomers.classroom_table_uuid,
              subject_table_uuid: selectedCustomers.subject_table_uuid,
              academic_year_name: selectedCustomers.academic_year_name,
              academic_year_term: selectedCustomers.academic_year_term,
            });
            let subject = await subject_model.getSubjectById({ subject_table_uuid: selectedCustomers.subject_table_uuid });
            let setNewData = score.data != "" && score.data != null ? score.data[0].score.data : [];
            let abilityToStudyData = await ability_to_study_model.getAbilityToStudyBy({
              classroom_table_uuid: selectedCustomers.classroom_table_uuid,
              subject_table_uuid: selectedCustomers.subject_table_uuid,
              academic_year_name: selectedCustomers.academic_year_name,
              academic_year_term: selectedCustomers.academic_year_term,
            });
            let DesiredCharacteristicsData = await desired_characteristics_model.getDesiredCharacteristicsBy({
              classroom_table_uuid: selectedCustomers.classroom_table_uuid,
              subject_table_uuid: selectedCustomers.subject_table_uuid,
              academic_year_name: selectedCustomers.academic_year_name,
              academic_year_term: selectedCustomers.academic_year_term,
            });

            let subjectStructureData = await subject_structure_model.getSubjectStructureBy({
              classroom_table_uuid: selectedCustomers.classroom_table_uuid,
              subject_table_uuid: selectedCustomers.subject_table_uuid,
              academic_year_name: selectedCustomers.academic_year_name,
              academic_year_term: selectedCustomers.academic_year_term,
            });

            let dataToPass = {};
            if (selectedCustomers.classroom_table_uuid != "" && selectedCustomers.classroom_table_uuid != null) {
              dataToPass.classroom_table_uuid = selectedCustomers.classroom_table_uuid;
            }
            if (selectedCustomers.subject_table_uuid != "" && selectedCustomers.subject_table_uuid != null) {
              dataToPass.subject_table_uuid = selectedCustomers.subject_table_uuid;
            }
            if (check_year != "" && check_year != null && check_year != "unde") {
              dataToPass.academic_year_name = check_year;
            }
            if (check_term != "" && check_term != null && check_term != "ined") {
              dataToPass.academic_year_term = check_term;
            }
            const check_academic_score = score.data ? score.data : [];
            if (
              check_academic_score != "" &&
              check_academic_score[0].academic_year_name != "" &&
              check_academic_score[0].academic_year_name != null
            ) {
              dataToPass.academic_year_name = check_academic_score[0].academic_year_name;
            }
            if (
              check_academic_score != "" &&
              check_academic_score[0].academic_year_term != "" &&
              check_academic_score[0].academic_year_term != null
            ) {
              dataToPass.academic_year_term = check_academic_score[0].academic_year_term;
            }
            let checkTimeSubjectData = await export_pp5_model.getCheckTimeSubjectPP5By(dataToPass);
            checkTimeSubjectData.data.map((item, index) => {
              let check_time = JSON.parse(item.check_time_data);
              let new_set_data = [];
              if (check_time) {
                check_time.map((item1, index1) => {
                  if (item1.statusStudent == "Come") {
                    // Ensure checkTimeStudentStatus[0] is initialized as an object if it's not defined
                    if (typeof checkTimeStudentStatus[0] !== "object" || checkTimeStudentStatus[0] === null) {
                      checkTimeStudentStatus[0] = {};
                    }
                    // Check if the property is undefined, then initialize it to zero
                    if (typeof checkTimeStudentStatus[0]["count_Come_" + index1] === "undefined") {
                      checkTimeStudentStatus[0]["count_Come_" + index1] = 0;
                    }
                    // Increment the count
                    checkTimeStudentStatus[0]["count_Come_" + index1] += 1;
                  } else if (item1.statusStudent == "Late") {
                    // Ensure checkTimeStudentStatus[0] is initialized as an object if it's not defined
                    if (typeof checkTimeStudentStatus[0] !== "object" || checkTimeStudentStatus[0] === null) {
                      checkTimeStudentStatus[0] = {};
                    }
                    // Check if the property is undefined, then initialize it to zero
                    if (typeof checkTimeStudentStatus[0]["count_Late_" + index1] === "undefined") {
                      checkTimeStudentStatus[0]["count_Late_" + index1] = 0;
                    }
                    // Increment the count
                    checkTimeStudentStatus[0]["count_Late_" + index1] += 1;
                  } else if (item1.statusStudent == "Absent") {
                    // Ensure checkTimeStudentStatus[0] is initialized as an object if it's not defined
                    if (typeof checkTimeStudentStatus[0] !== "object" || checkTimeStudentStatus[0] === null) {
                      checkTimeStudentStatus[0] = {};
                    }
                    // Check if the property is undefined, then initialize it to zero
                    if (typeof checkTimeStudentStatus[0]["count_Absent_" + index1] === "undefined") {
                      checkTimeStudentStatus[0]["count_Absent_" + index1] = 0;
                    }
                    // Increment the count
                    checkTimeStudentStatus[0]["count_Absent_" + index1] += 1;
                  } else if (item1.statusStudent == "Leave") {
                    // Ensure checkTimeStudentStatus[0] is initialized as an object if it's not defined
                    if (typeof checkTimeStudentStatus[0] !== "object" || checkTimeStudentStatus[0] === null) {
                      checkTimeStudentStatus[0] = {};
                    }
                    // Check if the property is undefined, then initialize it to zero
                    if (typeof checkTimeStudentStatus[0]["count_Leave_" + index1] === "undefined") {
                      checkTimeStudentStatus[0]["count_Leave_" + index1] = 0;
                    }
                    // Increment the count
                    checkTimeStudentStatus[0]["count_Leave_" + index1] += 1;
                  }
                  new_set_data.push({
                    first_name: item1.first_name,
                    last_name: item1.last_name,
                    statusStudent: item1.statusStudent,
                    student_table_uuid: item1.student_table_uuid,
                    student_table_uuid: item1.student_table_uuid,
                    CheckTimeNameTH: (nameCheckTime.find((e) => e.nameEN == item1.statusStudent) || {}).nameTH,
                    CheckTimeNameS: (nameCheckTime.find((e) => e.nameEN == item1.statusStudent) || {}).nameS,
                  });
                });
                newDataTimeSubject.push(new_set_data);
              }
              let new_data_year =
                item.checkname_day != "" && item.checkname_day != null ? parseInt(dateFormat.toFormat(item.checkname_day, "YYYY")).toString() : "";
              let new_data_month =
                item.checkname_day != "" && item.checkname_day != null ? parseInt(item.checkname_day.substring(5, 7)).toString() : "";
              let new_data_day =
                item.checkname_day != "" && item.checkname_day != null ? parseInt(dateFormat.toFormat(item.checkname_day, "DD")).toString() : "";

              newDataTimeSubject[index].create_date = item.create_date;
              newDataTimeSubject[index].update_date = item.update_date;
              newDataTimeSubject[index].day_check_time = new_data_day;
              newDataTimeSubject[index].year_check_time =
                new_data_year != "" && new_data_year != null ? new_data_year.substring(2, new_data_year.length) : "";
              newDataTimeSubject[index].month_check_time = new_data_month;
              if (item.checkname_day != "" && item.checkname_day != null) {
                newDataTimeSubject[index].monthShow = (MonthThai.find((e) => e.id == parseInt(item.checkname_day.substring(5, 7))) || {}).name;
                newDataTimeSubject[index].month = parseInt(item.checkname_day.substring(5, 7));
              }
            });
            newDataTimeSubject.map((item, index) => {
              if (check_month.indexOf(item.month) < 0) {
                check_month.push(item.month);
              }
            });
            setNewData.map((item, index) => {
              let sexShow = "";
              let sexType = "";
              if (item.birthday != "" && item.gender) {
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

              score.data[0].score.data[index]["prefix"] = sexShow;
              if (score.data[index] && score.data[0] && score.data[0].score && score.data[0].score.data && score.data[0].score.data[0]) {
                let sum_max_score_data = JSON.parse(score.data[0].max_score);
                let sum_max_score = 0;
                score.data[0].score.data.map((item, index) => {
                  score.data[0].score.data[index].score = JSON.parse(item.score);
                });
                sum_max_score_data.map((s, k) => {
                  sum_max_score = sum_max_score + parseInt(s);
                });
                score.data[index]["base64"] = score.data[0].score.data[0].base64;
                score.data[index]["sum_max_score"] = sum_max_score;
                this.setState({
                  max_score_data: JSON.parse(score.data[0].max_score),
                });
              }
            });
            if (abilityToStudyData.data != "" && abilityToStudyData.data != null) {
              let newDataAbility = JSON.parse(abilityToStudyData.data[0].ability_to_data);
              let scoreNewData_1 = score.data[0].score.data;
              let newSetDataAbility = [];
              scoreNewData_1.map((item_set_1, index_set_1) => {
                newDataAbility.map((item_set_2, index_set_2) => {
                  if (item_set_1.student_table_uuid == item_set_2.student_table_uuid) {
                    newSetDataAbility.push({
                      ...item_set_1,
                      ability_times_1: item_set_2.ability_times_1,
                      ability_times_2: item_set_2.ability_times_2,
                      ability_times_3: item_set_2.ability_times_3,
                      ability_times_4: item_set_2.ability_times_4,
                      ability_times_5: item_set_2.ability_times_5,
                      read_analysis:
                        item_set_2.read_analysis != "" && item_set_2.read_analysis != null
                          ? item_set_2.read_analysis
                          : item_set_1.read_analysis != "" && item_set_1.read_analysis != null
                          ? item_set_1.read_analysis
                          : "",
                    });
                  }
                });
              });
              score.data[0].score.data = newSetDataAbility;
            }

            if (DesiredCharacteristicsData.data != "" && DesiredCharacteristicsData.data != null) {
              let newDataDesired = JSON.parse(DesiredCharacteristicsData.data[0].desired_characteristics_data);
              let scoreNewData_2 = score.data[0].score.data;
              let newSetDataDesired = [];
              scoreNewData_2.map((item_set_1, index_set_1) => {
                newDataDesired.map((item_set_2, index_set_2) => {
                  if (item_set_1.student_table_uuid == item_set_2.student_table_uuid) {
                    newSetDataDesired.push({
                      ...item_set_1,
                      desired_characteristics_times_1: item_set_2.desired_characteristics_times_1,
                      desired_characteristics_times_2: item_set_2.desired_characteristics_times_2,
                      desired_characteristics_times_3: item_set_2.desired_characteristics_times_3,
                      desired_characteristics_times_4: item_set_2.desired_characteristics_times_4,
                      desired_characteristics_times_5: item_set_2.desired_characteristics_times_5,
                      desired_characteristics_times_6: item_set_2.desired_characteristics_times_6,
                      desired_characteristics_times_7: item_set_2.desired_characteristics_times_7,
                      desired_characteristics_times_8: item_set_2.desired_characteristics_times_8,
                      characteristics:
                        item_set_2.characteristics != "" && item_set_2.characteristics != null
                          ? item_set_2.characteristics
                          : item_set_1.characteristics != "" && item_set_1.characteristics != null
                          ? item_set_1.characteristics
                          : "",
                    });
                  }
                });
              });
              score.data[0].score.data = newSetDataDesired;
            }

            if (subjectStructureData.data != "" && subjectStructureData.data != null) {
              let newDataStructure = JSON.parse(subjectStructureData.data[0].subject_structure_data);
              this.setState({
                SubjectStructureDataNew: newDataStructure,
              });
            }

            setNewData.map((item, index) => {
              // Ensure checkTimeStudentStatus[0] is initialized as an object if it's not defined
              if (typeof newDataScoreStatus[0] !== "object" || newDataScoreStatus[0] === null) {
                newDataScoreStatus[0] = {};
              }
              // Check if the property is undefined, then initialize it to zero
              if (typeof newDataScoreStatus[0]["srore_status_" + index] === "undefined") {
                newDataScoreStatus[0]["srore_status_" + index] = "";
              }
              // Increment the count
              newDataScoreStatus[0]["score_status_" + index] = item.score_status;
              newDataScoreStatus[0]["first_name_" + index] = item.first_name;
              newDataScoreStatus[0]["last_name_" + index] = item.last_name;
            });
            Swal.fire({
              title: "ออกแบบบันทึกผลการเรียนประจำรายวิชา สำเร็จ !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 3000,
            }).then((v) => {
              this.PDF(score.data, this.state.selectedCustomers, subject.data);
            });
          });
      });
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
  };

  render() {
    let itemsPDF = [];
    if (this.state.selectedCustomers != "") {
      itemsPDF.push({
        label: "Download PDF1",
        icon: "",
        command: async () => {
          let score = await score_model.getScoreById({
            classroom_table_uuid: this.state.selectedCustomers.classroom_table_uuid,
            subject_table_uuid: this.state.selectedCustomers.subject_table_uuid,
            academic_year_name: this.state.selectedCustomers.academic_year_name,
            academic_year_term: this.state.selectedCustomers.academic_year_term,
          });
          let subject = await subject_model.getSubjectById({ subject_table_uuid: score.data[0].subject_table_uuid });
          this.PDF(score.data, this.state.selectedCustomers, subject.data);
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

        <Button
          label="ออกไฟล์สมุด-ปพ.5"
          style={{ height: "2.5rem" }}
          className={" p-inputtext-sm ml-2"}
          icon="pi pi-download"
          severity="success"
          onClick={(e) => this.exportPDF(this.state.selectedCustomers)}
          disabled={this.state.selectedCustomers == ""}
        />
      </div>
    );

    const { permission_delete, permission_edit, permission_view } = this.props.PERMISSION;

    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              ออกแบบบันทึกผลการเรียนประจำรายวิชา
            </Typography>
          </Breadcrumbs>
          <Card title="ออกแบบบันทึกผลการเรียนประจำรายวิชา" className={"shadow-3"}>
            <Row>
              <DataTable
                value={this.state?.group_data_filter}
                tableStyle={{ minWidth: "50rem" }}
                paginator
                dataKey="combined_key"
                rowHover
                selection={this.state.selectedCustomers}
                onSelectionChange={(e) => this.setState({ selectedCustomers: e.value })}
                rows={10}
                rowsPerPageOptions={[10, 20, 30, 50]}
                header={header}
                globalFilter={this.state.global_filter}
                size="small"
                className={"text-center"}
              >
                <Column selectionMode="single" selectionAriaLabel="name" headerStyle={{ width: "3em" }}></Column>
                <Column field="subject_code" sortable header="รหัสวิชา"></Column>
                <Column field="subject_name" sortable header="วิชา"></Column>
                <Column field="classroom_name" sortable header="ชั้นเรียน"></Column>
                <Column header="ปีการศึกษา" sortable body={(rowData) => `${rowData.academic_year_name}/${rowData.academic_year_term}`} />
              </DataTable>
            </Row>
          </Card>
        </>
      </>
    );
  }
}

export default ViewComponent;
