import React from "react";
import Resizer from "react-image-file-resizer";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu, Dropdown } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import { Row } from "reactstrap";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { ExportPP6Model } from "../../models/export-evidence";
import { StudentModel, TitleModel, YearClassModel, ClassroomModel, AcademicYearModel, SchoolModel } from "../../models/base";
import { AttachmentModel } from "../../models/attachment";
import { AbilityToStudyModel } from "../../models/academic";
import { async } from "q";
const export_PP6_model = new ExportPP6Model();
const student_model = new StudentModel();
const year_class_model = new YearClassModel();
const classroom_model = new ClassroomModel();
const title_model = new TitleModel();
const academic_year_model = new AcademicYearModel();
const school_model = new SchoolModel();
const attachment_model = new AttachmentModel();
const ability_to_study_model = new AbilityToStudyModel();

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
      newDataPDF: [],
      uuidCheckLoad: [],
      year_class_table_uuid: "",
      score_one: [],
      score_two: [],
      score_data: [],
      activity: [],
      academic_year_table_uuid: "",
      academic_year_term: "",
      academic_year_name: "",
      program_show: "",
      classroom_name: "",
      last_name: "",
      first_name: "",
      staff_name: "",
      student_code: "",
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
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let yearClassData = await year_class_model.getYearClassBy();
      let academicYearData = await academic_year_model.getAcademicYearBy();
      let exportPP6Data = await export_PP6_model.getExportPP6By();
      let student = await student_model.getStudentBy({
        student_status: "1",
      });
      let titleData = await title_model.getTitleBy();
      this.setState({
        exportPP6Data: exportPP6Data.data,
        student: student.data,
        yearClassData: yearClassData.data,
        academicYearData: academicYearData.data,
        enumProgram: titleData.eNum.enum_program,
      });
      this.state.loading = false;
    });

    getReadValue(item) {
      switch (item) {
        case 0:
          return "ไม่ผ่าน";
        case 1:
          return "ผ่าน";
        case 2:
          return "ดี";
        case 3:
          return "ดีเยี่ยม";
      }
    }

  PDF = async () => {
    if (this.state.newDataPDF != "") {
      let content = [];
      this.state.newDataPDF.forEach(async (e, index) => {
        // แปลงค่า read_analysis ในแต่ละออบเจกต์เป็นคะแนน
        const scoresReadAnalysis = e.score_three.map((item) => {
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
        const scoresCharacteristics = e.score_three.map((item) => {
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


        const read_analysis = this.getReadValue(mostPopularReadAnalysis)
        const characteristics = this.getReadValue(mostPopularCharacteristics)

        // let characteristics = e.score_three.reduce((acc, item) => {
        //   let characteristic = item.characteristics;
        //   if (!characteristic) return acc;
        //   let count = (acc[characteristic] || 0) + 1;
        //   return count > (acc.maxCount || 0) ? characteristic : acc;
        // }, {});
    
        // let read_analysis = e.score_three.reduce((acc, item) => {
        //   let read_analysis = item.read_analysis;
        //   if (!read_analysis) return acc;
        //   let count = (acc[read_analysis] || 0) + 1;
        //   return count > (acc.maxCount || 0) ? read_analysis : acc;
        // }, {});
        //page 1        
        if (index === 0)
          content.push(
            {
              text: "แบบรายงานผลการพัฒนาผู้เรียนรายบุคคล",
              alignment: "center",
              style: "header",
            },
            {
              text: `ชั้น${e.year_class_name != "" && e.year_class_name != null ? e.year_class_name : "-"} ภาคเรียนที่ ${
                this.state.academic_year_term
              } ปีการศึกษา ${this.state.academic_year_name}`,
              alignment: "center",
              style: "titleBold",
              margin: [0, 10, 0, 0],
            },
            {
              text: `${e.school_name != "" && e.school_name != null ? e.school_name : "-"}`,
              alignment: "center",
              style: "titleBold",
            },
            {
              text: `เลขประจำตัวนักเรียน    ${e.student_code != "" && e.student_code != null ? e.student_code : "-"}`,
              // alignment: "center",
              style: "titleBold",
              margin: [90, 2, 0, 0],
            },
            {
              text: `ชื่อ-ชื่อสกุล   ${e.first_name != "" && e.first_name != null ? e.sexShow + e.first_name : "-"}    ${
                e.last_name != "" && e.last_name != null ? e.last_name : "-"
              }`,
              // alignment: "center",
              style: "titleBold",
              margin: [220, -15.8, 0, 0],
            },
            {
              text: `ห้องที่     ${e.classroom_name != "" && e.classroom_name != null ? e.classroom_name.substring(4, e.birthday.length) : "-"}`,
              // alignment: "center",
              style: "titleBold",
              margin: [390, -15.8, 0, 0],
            },
            {
              image: this.state.base64StringFirst,
              width: 65,
              height: 65,
              margin: [15, -70, 0, 0],
            },
            {
              style: "tableExample",
              color: "#444",
              widths: "auto",
              margin: [0, 15, 0, 0],
              table: {
                widths: [25, 45, "*", 47, 47, 47, 47],
                heights: ["auto", "auto", 350],
                body: [
                  [
                    {
                      text: "ที่",
                      alignment: "center",
                      rowSpan: 2,
                      margin: [0, 11, 0, 0],
                      style: "titleBold",
                    },
                    {
                      text: "รหัสวิชา",
                      alignment: "center",
                      rowSpan: 2,
                      margin: [0, 11, 0, 0],
                      style: "titleBold",
                    },
                    {
                      text: "รายวิชา",
                      alignment: "center",
                      rowSpan: 2,
                      margin: [0, 11, 0, 0],
                      style: "titleBold",
                    },
                    {
                      text: "สรุปผล",
                      alignment: "center",
                      colSpan: 4,
                      style: "titleBold",
                    },
                    {},
                    {},
                    {},
                  ],
                  [
                    {},
                    {},
                    {},

                    {
                      text: "หน่วยกิต",
                      alignment: "center",
                      style: "titleBold",
                      // margin: [0, 8, 0, 0],
                    },
                    {
                      text: "ผลการเรียน",
                      alignment: "center",
                      style: "titleBold",
                      // margin: [0, 8, 0, 0],
                    },
                    {
                      text: "คุณลักษณะฯ",
                      alignment: "center",
                      style: "titleBold",
                      // margin: [0, 8, 0, 0],
                    },
                    {
                      text: "อ่าน คิด เขียน",
                      alignment: "center",
                      style: "titleBold",
                      // margin: [0, 8, 0, 0],
                    },
                  ],
                  [
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item, index) => {
                            return index + 1;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item, index) => {
                            return index + 1;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.activity
                          .map((item, index) => {
                            return index + 1;
                          })
                          .join("\n"),
                      alignment: "center",
                    },

                    {
                      text:
                        "วิชาพื้นฐาน\n" +
                        e.score_one
                          .map((item) => {
                            return item.subject_code;
                          })
                          .join("\n") +
                        "\n\nวิชาเพิ่มเติม" +
                        e.score_two
                          .map((item) => {
                            return item.subject_code;
                          })
                          .join("\n") +
                        "\n\nกิจกรรม",
                      alignment: "center",
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            return item.subject_name;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            return item.subject_name;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.activity
                          .map((item) => {
                            return item.activity_name;
                          })
                          .join("\n"),
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            return parseFloat(item.credit);
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            return parseFloat(item.credit);
                          })
                          .join("\n"),
                      alignment: "center",
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            if (item.total_score >= 80 && item.total_score <= 100) {
                              return "4";
                            } else if (item.total_score >= 75 && item.total_score < 80) {
                              return "3.5";
                            } else if (item.total_score >= 70 && item.total_score < 75) {
                              return "3";
                            } else if (item.total_score >= 65 && item.total_score < 70) {
                              return "2.5";
                            } else if (item.total_score >= 60 && item.total_score < 65) {
                              return "2";
                            } else if (item.total_score >= 55 && item.total_score < 60) {
                              return "1.5";
                            } else if (item.total_score >= 50 && item.total_score < 55) {
                              return "1";
                            }
                            return "0";
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            if (item.total_score >= 80 && item.total_score <= 100) {
                              return "4";
                            } else if (item.total_score >= 75 && item.total_score < 80) {
                              return "3.5";
                            } else if (item.total_score >= 70 && item.total_score < 75) {
                              return "3";
                            } else if (item.total_score >= 65 && item.total_score < 70) {
                              return "2.5";
                            } else if (item.total_score >= 60 && item.total_score < 65) {
                              return "2";
                            } else if (item.total_score >= 55 && item.total_score < 60) {
                              return "1.5";
                            } else if (item.total_score >= 50 && item.total_score < 55) {
                              return "1";
                            }
                            return "0";
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.activity
                          .map((item) => {
                            return item.total_score;
                          })
                          .join("\n"),
                      alignment: "center",
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            return item.characteristics;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            return item.characteristics;
                          })
                          .join("\n"),
                      alignment: "center",
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            return item.read_analysis;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            return item.read_analysis;
                          })
                          .join("\n"),
                      alignment: "center",
                    },
                  ],
                ],
              },
            },
            {
              style: "tableExample",
              color: "#444",
              widths: "auto",
              margin: [0, 30, 0, 0],
              table: {
                widths: [180, 60],
                body: [
                  [
                    {
                      text: "สรุปผลการประเมิน",
                      alignment: "center",
                      colSpan: 2,
                      // margin: [0, 18, 0, 0],
                      style: "titleBold",
                    },
                    {},
                  ],
                  [
                    {
                      text: "หน่วยกิตวิชาพื้นฐาน",
                      alignment: "left",
                    },
                    {
                      text: e.score_one
                        .filter((item) => item.total_score > 49 || item.total_score === "ร" || item.total_score === "มส")
                        .map((item) => Number(item.credit))
                        .reduce((item1, item2) => item1 + item2, 0),
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "หน่วยกิตวิชาเพิ่มเติม",
                      alignment: "left",
                    },
                    {
                      text: e.score_two
                        .filter((item) => item.total_score > 49 || item.total_score == "ร" || item.total_score == "มส")
                        .map((item) => Number(item.credit))
                        .reduce((item1, item2) => item1 + item2, 0),
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "รวมหน่วยกิต",
                      alignment: "left",
                    },
                    {
                      text:
                        e.score_one
                          .filter((item) => item.total_score > 49 || item.total_score == "ร" || item.total_score == "มส")
                          .map((item) => Number(item.credit))
                          .reduce((item1, item2) => item1 + item2, 0) +
                        e.score_two
                          .filter((item) => item.total_score > 49 || item.total_score == "ร" || item.total_score == "มส")
                          .map((item) => Number(item.credit))
                          .reduce((item1, item2) => item1 + item2, 0),
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "ระดับผลการเรียนเฉลี่ย",
                      alignment: "left",
                    },
                    {
                      text: `${e.averageGrade != "" && e.averageGrade != null ? e.averageGrade : "0.00"}`,
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "สรุปผลการประเมินคุณลักษณะ",
                      alignment: "center",
                      colSpan: 2,
                      // margin: [0, 18, 0, 0],
                      style: "titleBold",
                    },
                    {},
                  ],
                  [
                    {
                      text: "คุณลักษณะอันพึงประสงค์ของสถานศึกษา",
                      alignment: "left",
                    },
                    {
                      text: characteristics,
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "การอ่าน คิด วิเคราะห์และเขียน",
                      alignment: "left",
                    },
                    {
                      text: read_analysis,
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "กิจกรรมพัฒนาผู้เรียน",
                      alignment: "left",
                    },

                    {
                      text: e.activity.length === 0 ? "" : e.activity.every((item) => item.total_score === "ผ่าน") ? "ผ่าน" : "ไม่ผ่าน",
                      alignment: "center",
                    },
                  ],
                ],
              },
            },
            {
              text: "ลงชื่อ   ....................................................................",
              margin: [330, -180, 0, 0],
            },
            {
              text: `(${e.staff_name})`,
              margin: [385, 0, 0, 0],
            },
            {
              text: "ครูที่ปรึกษา",
              margin: [400, 0, 0, 0],
            },
            {
              text: "ลงชื่อ   ....................................................................",
              margin: [330, 10, 0, 0],
            },
            {
              text: `(                             )`,
              margin: [382, 0, 0, 0],
            },
            {
              text: "หัวหน้าฝ่ายวิชาการ",
              margin: [387, 0, 0, 0],
            },
            {
              text: "ลงชื่อ   ....................................................................",
              margin: [330, 20, 0, 0],
            },
            {
              text: `(${this.state.director != "" && this.state.director != null ? this.state.director : "-"})`,
              margin: [382, 0, 0, 0],
            },
            {
              text: "ผู้อำนวยการสถานศึกษา",
              margin: [387, 0, 0, 0],
            }
          );
        //page 2+
        else
          content.push(
            {
              text: "แบบรายงานผลการพัฒนาผู้เรียนรายบุคคล",
              alignment: "center",
              style: "header",
              pageBreak: "before",
            },
            {
              text: `ชั้น${e.year_class_name != "" && e.year_class_name != null ? e.year_class_name : "-"} ภาคเรียนที่ ${
                this.state.academic_year_term
              } ปีการศึกษา ${this.state.academic_year_name}`,
              alignment: "center",
              style: "titleBold",
              margin: [0, 10, 0, 0],
            },
            {
              text: `${e.school_name != "" && e.school_name != null ? e.school_name : "-"}`,
              alignment: "center",
              style: "titleBold",
            },
            {
              text: `เลขประจำตัวนักเรียน    ${e.student_code != "" && e.student_code != null ? e.student_code : "-"}`,
              // alignment: "center",
              style: "titleBold",
              margin: [90, 2, 0, 0],
            },
            {
              text: `ชื่อ-ชื่อสกุล   ${e.first_name != "" && e.first_name != null ? e.sexShow + e.first_name : "-"}    ${
                e.last_name != "" && e.last_name != null ? e.last_name : "-"
              }`,
              // alignment: "center",
              style: "titleBold",
              margin: [220, -15.8, 0, 0],
            },
            {
              text: `ห้องที่     ${e.classroom_name != "" && e.classroom_name != null ? e.classroom_name.substring(4, e.birthday.length) : "-"}`,
              // alignment: "center",
              style: "titleBold",
              margin: [390, -15.8, 0, 0],
            },
            {
              image: this.state.base64StringFirst,
              width: 65,
              height: 65,
              margin: [15, -70, 0, 0],
            },
            {
              style: "tableExample",
              color: "#444",
              widths: "auto",
              margin: [0, 15, 0, 0],
              table: {
                widths: [25, 45, "*", 47, 47, 47, 47],
                heights: ["auto", "auto", 350],
                body: [
                  [
                    {
                      text: "ที่",
                      alignment: "center",
                      rowSpan: 2,
                      margin: [0, 11, 0, 0],
                      style: "titleBold",
                    },
                    {
                      text: "รหัสวิชา",
                      alignment: "center",
                      rowSpan: 2,
                      margin: [0, 11, 0, 0],
                      style: "titleBold",
                    },
                    {
                      text: "รายวิชา",
                      alignment: "center",
                      rowSpan: 2,
                      margin: [0, 11, 0, 0],
                      style: "titleBold",
                    },
                    {
                      text: "สรุปผล",
                      alignment: "center",
                      colSpan: 4,
                      style: "titleBold",
                    },
                    {},
                    {},
                    {},
                  ],
                  [
                    {},
                    {},
                    {},

                    {
                      text: "หน่วยกิต",
                      alignment: "center",
                      style: "titleBold",
                      // margin: [0, 8, 0, 0],
                    },
                    {
                      text: "ผลการเรียน",
                      alignment: "center",
                      style: "titleBold",
                      // margin: [0, 8, 0, 0],
                    },
                    {
                      text: "คุณลักษณะฯ",
                      alignment: "center",
                      style: "titleBold",
                      // margin: [0, 8, 0, 0],
                    },
                    {
                      text: "อ่าน คิด เขียน",
                      alignment: "center",
                      style: "titleBold",
                      // margin: [0, 8, 0, 0],
                    },
                  ],
                  [
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item, index) => {
                            return index + 1;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item, index) => {
                            return index + 1;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.activity
                          .map((item, index) => {
                            return index + 1;
                          })
                          .join("\n"),
                      alignment: "center",
                    },

                    {
                      text:
                        "วิชาพื้นฐาน\n" +
                        e.score_one
                          .map((item) => {
                            return item.subject_code;
                          })
                          .join("\n") +
                        "\n\nวิชาเพิ่มเติม" +
                        e.score_two
                          .map((item) => {
                            return item.subject_code;
                          })
                          .join("\n") +
                        "\n\nกิจกรรม",
                      alignment: "center",
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            return item.subject_name;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            return item.subject_name;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.activity
                          .map((item) => {
                            return item.activity_name;
                          })
                          .join("\n"),
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            return parseFloat(item.credit);
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            return parseFloat(item.credit);
                          })
                          .join("\n"),
                      alignment: "center",
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            if (item.total_score >= 80 && item.total_score <= 100) {
                              return "4";
                            } else if (item.total_score >= 75 && item.total_score < 80) {
                              return "3.5";
                            } else if (item.total_score >= 70 && item.total_score < 75) {
                              return "3";
                            } else if (item.total_score >= 65 && item.total_score < 70) {
                              return "2.5";
                            } else if (item.total_score >= 60 && item.total_score < 65) {
                              return "2";
                            } else if (item.total_score >= 55 && item.total_score < 60) {
                              return "1.5";
                            } else if (item.total_score >= 50 && item.total_score < 55) {
                              return "1";
                            }
                            return "0";
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            if (item.total_score >= 80 && item.total_score <= 100) {
                              return "4";
                            } else if (item.total_score >= 75 && item.total_score < 80) {
                              return "3.5";
                            } else if (item.total_score >= 70 && item.total_score < 75) {
                              return "3";
                            } else if (item.total_score >= 65 && item.total_score < 70) {
                              return "2.5";
                            } else if (item.total_score >= 60 && item.total_score < 65) {
                              return "2";
                            } else if (item.total_score >= 55 && item.total_score < 60) {
                              return "1.5";
                            } else if (item.total_score >= 50 && item.total_score < 55) {
                              return "1";
                            }
                            return "0";
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.activity
                          .map((item) => {
                            return item.total_score;
                          })
                          .join("\n"),
                      alignment: "center",
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            return item.characteristics;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            return item.characteristics;
                          })
                          .join("\n"),
                      alignment: "center",
                    },
                    {
                      text:
                        "\n" +
                        e.score_one
                          .map((item) => {
                            return item.read_analysis;
                          })
                          .join("\n") +
                        "\n\n\n" +
                        e.score_two
                          .map((item) => {
                            return item.read_analysis;
                          })
                          .join("\n"),
                      alignment: "center",
                    },
                  ],
                ],
              },
            },
            {
              style: "tableExample",
              color: "#444",
              widths: "auto",
              margin: [0, 30, 0, 0],
              table: {
                widths: [180, 60],
                body: [
                  [
                    {
                      text: "สรุปผลการประเมิน",
                      alignment: "center",
                      colSpan: 2,
                      // margin: [0, 18, 0, 0],
                      style: "titleBold",
                    },
                    {},
                  ],
                  [
                    {
                      text: "หน่วยกิตวิชาพื้นฐาน",
                      alignment: "left",
                    },
                    {
                      text: e.score_one
                        .filter((item) => item.total_score > 49 || item.total_score === "ร" || item.total_score === "มส")
                        .map((item) => Number(item.credit))
                        .reduce((item1, item2) => item1 + item2, 0),
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "หน่วยกิตวิชาเพิ่มเติม",
                      alignment: "left",
                    },
                    {
                      text: e.score_two
                        .filter((item) => item.total_score > 49 || item.total_score == "ร" || item.total_score == "มส")
                        .map((item) => Number(item.credit))
                        .reduce((item1, item2) => item1 + item2, 0),
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "รวมหน่วยกิต",
                      alignment: "left",
                    },
                    {
                      text:
                        e.score_one
                          .filter((item) => item.total_score > 49 || item.total_score == "ร" || item.total_score == "มส")
                          .map((item) => Number(item.credit))
                          .reduce((item1, item2) => item1 + item2, 0) +
                        e.score_two
                          .filter((item) => item.total_score > 49 || item.total_score == "ร" || item.total_score == "มส")
                          .map((item) => Number(item.credit))
                          .reduce((item1, item2) => item1 + item2, 0),
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "ระดับผลการเรียนเฉลี่ย",
                      alignment: "left",
                    },
                    {
                      text: `${e.averageGrade != "" && e.averageGrade != null ? e.averageGrade : "0.00"}`,
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "สรุปผลการประเมินคุณลักษณะ",
                      alignment: "center",
                      colSpan: 2,
                      // margin: [0, 18, 0, 0],
                      style: "titleBold",
                    },
                    {},
                  ],
                  [
                    {
                      text: "คุณลักษณะอันพึงประสงค์ของสถานศึกษา",
                      alignment: "left",
                    },
                    {
                      text: characteristics,
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "การอ่าน คิด วิเคราะห์และเขียน",
                      alignment: "left",
                    },
                    {
                      text: read_analysis,
                      alignment: "center",
                    },
                  ],
                  [
                    {
                      text: "กิจกรรมพัฒนาผู้เรียน",
                      alignment: "left",
                    },

                    {
                      text: e.activity.length === 0 ? "" : e.activity.every((item) => item.total_score === "ผ่าน") ? "ผ่าน" : "ไม่ผ่าน",
                      alignment: "center",
                    },
                  ],
                ],
              },
            },
            {
              text: "ลงชื่อ   ....................................................................",
              margin: [330, -180, 0, 0],
            },
            {
              text: `(${e.staff_name})`,
              margin: [385, 0, 0, 0],
            },
            {
              text: "ครูที่ปรึกษา",
              margin: [400, 0, 0, 0],
            },
            {
              text: "ลงชื่อ   ....................................................................",
              margin: [330, 10, 0, 0],
            },
            {
              text: `(                             )`,
              margin: [382, 0, 0, 0],
            },
            {
              text: "หัวหน้าฝ่ายวิชาการ",
              margin: [387, 0, 0, 0],
            },
            {
              text: "ลงชื่อ   ....................................................................",
              margin: [330, 20, 0, 0],
            },
            {
              text: `(${this.state.director != "" && this.state.director != null ? this.state.director : "-"})`,
              margin: [382, 0, 0, 0],
            },
            {
              text: "ผู้อำนวยการสถานศึกษา",
              margin: [387, 0, 0, 0],
            }
          );
        var docDefinition = {
          pageSize: "A4",
          pageMargins: [40, 40, 40, 40],
          content,
          styles: {
            header: {
              fontSize: 16,
              bold: true,
              lineHeight: 0.9,
            },
            title: {
              fontSize: 12,
              lineHeight: 1.5,
              bold: true,
            },
            titleBold: {
              fontSize: 12,
              bold: true,
            },
            rotation: {
              rotation: 180,
            },
          },
          defaultStyle: {
            // alignment: 'justify',
            fontSize: 12,
            font: "THSarabunNew",
          },
        };

        let pdfDocGenerator = pdfMake.createPdf(docDefinition);
        pdfDocGenerator.download(`${e.first_name}-${e.last_name}`+"-ปถ6.pdf");
        // pdfDocGenerator.open();
      });
      this.setState({
        newDataPDF: [],
        uuidCheckLoad: [],
      });
    }
  };
  calculateGrade(total_score) {
    if (total_score >= 80 && total_score <= 100) {
      return 4;
    } else if (total_score >= 75 && total_score < 80) {
      return 3.5;
    } else if (total_score >= 70 && total_score < 75) {
      return 3;
    } else if (total_score >= 65 && total_score < 70) {
      return 2.5;
    } else if (total_score >= 60 && total_score < 65) {
      return 2;
    } else if (total_score >= 55 && total_score < 60) {
      return 1.5;
    } else if (total_score >= 50 && total_score < 55) {
      return 1;
    }
    return 0;
  }

  exportPDF = async (rowData) => {
    if (this._checkSubmit()) {
      let academic = await academic_year_model.getAcademicYearById({
        academic_year_table_uuid: this.state.academic_year_table_uuid,
      });
      let attachmentData = await attachment_model.getAttachmentById({
        ref_id: rowData[0].school_table_uuid,
      });
      let school = await school_model.getSchoolBy({
        school_table_uuid: rowData[0].school_table_uuid,
      });

      this.setState({
        newDataPDF: rowData,
        uuidCheckLoad: [],
        school: school.data,
        director: school.data[0].director,
        academic_year_name: academic.data[0].academic_year_name,
        academic_year_term: academic.data[0].academic_year_term,
        student_code: rowData[0].student_code,
        base64StringFirst: attachmentData.data[0]?.base64,
      });

      if (rowData != "") {
        Swal.fire({
          title: "คุณแน่ใจหรือไม่ ?",
          text: "ยืนยันออกใบแจ้งผลการเรียน ปถ.6",
          icon: "warning",
          showCancelButton: true,
        }).then(({ value }) => {
          value &&
            this.setState({ loading: false }, async () => {
              if (rowData != "") {
                Swal.fire({
                  title: "ออกใบแจ้งผลการเรียน ปถ.6 สำเร็จ !",
                  text: "",
                  icon: "success",
                  showConfirmButton: false,
                  timer: 3000,
                }).then((v) => {
                  if (rowData != "") {
                    rowData.map(async (item, index) => {
                      this.setState({ loading: true }, async () => {
                        if (item.birthday != "" && item.gender != "") {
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
                        const program_show = this.state.enumProgram.filter((e) => e.id == parseInt(item.program));

                        this.state.newDataPDF[index]["program_show"] = `${program_show != "" && program_show != null ? program_show[0].name : "-"}`;

                        if (this.state.academic_year_table_uuid != "") {
                          const academicYearData = this.state.academicYearData.filter(
                            (e) => e.academic_year_table_uuid == this.state.academic_year_table_uuid
                          );
                          this.state.newDataPDF[index]["academic_year_name"] = `${
                            academicYearData != "" && academicYearData != null ? academicYearData[0].academic_year_name : "-"
                          }`;
                          this.state.newDataPDF[index]["academic_year_term"] = `${
                            academicYearData != "" && academicYearData != null ? academicYearData[0].academic_year_term : "-"
                          }`;
                        }

                        if (index === 0) {
                          const fetchDataAndProcess = async (item, academic) => {
                            // let dataToPass = {};
                            let classroom = await classroom_model.getClassroomById({
                              classroom_table_uuid: item.classroom_table_uuid,
                            });
                            let score_data = await export_PP6_model.getExportPP6ClassRoomSubjectBy({
                              student_table_uuid: item.student_table_uuid,
                              academic_year_name: academic.data[0].academic_year_name,
                              academic_year_term: academic.data[0].academic_year_term,
                            });

                            let score_one = await export_PP6_model.getExportPP6SubjectBy({
                              student_table_uuid: item.student_table_uuid,
                              academic_year_name: academic.data[0].academic_year_name,
                              academic_year_term: academic.data[0].academic_year_term,
                            });

                            let activity = await export_PP6_model.getExportPP6PeriodType2({
                              student_table_uuid: item.student_table_uuid,
                              academic_year_name: academic.data[0].academic_year_name,
                              academic_year_term: academic.data[0].academic_year_term,
                            });

                            let activity_score = activity.data.map((score) => {
                              if (score.total_score === "ผ") {
                                score.total_score = "ผ่าน";
                              } else if (score.total_score === "มผ") {
                                score.total_score = "ไม่ผ่าน";
                              }
                              return score;
                            });
                            
                            let grades = score_one.data.map((grade) => this.calculateGrade(grade.total_score));
                            let credit = score_one.data.map((grade) => grade.credit);
                            let totalGrade = grades.reduce((total, grade, index) => total + parseFloat(credit[index]) * parseFloat(grade), 0);
                            let totalCredit = grades.reduce((total, grade, index) => total + parseFloat(credit[index]), 0);
                            let averageGrade = totalGrade / totalCredit;
                            averageGrade=isNaN(averageGrade)?0 :  averageGrade

                            // if (classroom.data != "" && classroom.data != null) {
                            //   dataToPass.classroom_table_uuid = classroom.data;
                            // }
                            // if (score_data.data != "" && score_data.data != null) {
                            //   dataToPass.subject_table_uuid = score_data.data;
                            // }
                            // if (academic.data[0].academic_year_name != "" && academic.data[0].academic_year_name != null) {
                            //   dataToPass.academic_year_name = academic.data[0].academic_year_name;
                            // }
                            // if (academic.data[0].academic_year_term != "" && academic.data[0].academic_year_term != null) {
                            //   dataToPass.academic_year_term = academic.data[0].academic_year_term;
                            // }
                            // let abilityToStudyData = await ability_to_study_model.getAbilityToStudyPP6By(dataToPass);
                            // console.log('abilityToStudyData', abilityToStudyData)
                            return {
                              ...item,
                              classroom: classroom.data,
                              staff_name: classroom.data[0].staff_name,
                              score_data: score_data.data,
                              score_one: score_one.data.filter((grade) => grade.subject_type === 1),
                              score_two: score_one.data.filter((grade) => grade.subject_type === 2),
                              score_three: score_one.data,
                              activity: activity.data,
                              averageGrade: averageGrade.toFixed(2),
                            };
                          };
                          const processDataForAllItems = async () => {
                            const promises = rowData.map((item) => fetchDataAndProcess(item, academic));

                            const updatedDataPDF = await Promise.all(promises);

                            this.setState(
                              {
                                newDataPDF: updatedDataPDF,
                                loading: false,
                              },
                              () => {
                                this.PDF();
                              }
                            );
                          };
                          this.setState({ loading: true }, processDataForAllItems);
                        }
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
                          text: "กรุณาเลือกรายชื่อ !",
                          icon: "error",
                        });
                      }
                    );
                  }
                });
              }
            });
        });
      }
    }
  };
  _checkSubmit() {
    if (this.state.academic_year_table_uuid === "" || this.state.academic_year_table_uuid === undefined) {
      Swal.fire({
        title: "กรุณาเลือกปีการศึกษา !!!",
        icon: "warning",
      });
      return false;
    } else {
      return true;
    }
  }

  resizeFile = (event) =>
    new Promise((resolve) => {
      const file = event.target.files[0];
      Resizer.imageFileResizer(
        file,
        300,
        300,
        "JPEG",
        100,
        0,
        (uri) => {
          this.setState({
            base64StringFirst: uri,
          });
          resolve(uri);
        },
        "base64"
      );
    });

  _fetchDataYearClassStudent = async (item) => {
    this.setState({ loading: true }, async () => {
      let exportPP6Data = await export_PP6_model.getExportPP6By({
        year_class_table_uuid: item,
      });

      this.setState({
        exportPP6Data: exportPP6Data.data,
        loading: false,
      });
    });
  };

  render() {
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
        <Dropdown
          style={{ height: "2.5rem" }}
          className={"p-inputtext-sm  mr-2 ml-2"}
          value={this.state.academic_year_table_uuid || ""}
          onChange={(e) => {
            this.setState({ academic_year_table_uuid: e.target.value });
          }}
          options={this.state.academicYearData}
          // optionLabel="year_class_name"
          optionLabel={(option) => `${option.academic_year_term + "/" + option.academic_year_name}`}
          optionValue="academic_year_table_uuid"
          placeholder="เลือกปีภาคเรียน"
          showClear
        />

        <Button
          label="ออกไฟล์ ปถ.6"
          style={{ height: "2.5rem" }}
          className={" p-inputtext-sm"}
          icon="pi pi-download"
          severity="success"
          onClick={(e) => this.exportPDF(this.state.selectedCustomers)}
          disabled={this.state.selectedCustomers == ""}
        />
      </div>
    );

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
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              ออกรายงานผลการพัฒนาคุณภาพผู้เรียนรายบุคคล ปถ.6
            </Typography>
          </Breadcrumbs>
          <Card title="ออกรายงานผลการพัฒนาคุณภาพผู้เรียนรายบุคคล ปถ.6" className={"shadow-3"}>
            <Row>
              <DataTable
                value={this.state?.exportPP6Data}
                tableStyle={{ minWidth: "50rem" }}
                paginator
                dataKey="student_table_uuid"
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
                <Column selectionMode="multiple" selectionAriaLabel="name" headerStyle={{ width: "3em" }}></Column>
                <Column field={titleShowName} header="คำนำหน้า"></Column>
                <Column field="first_name" header="ชื่อจริง"></Column>
                <Column field="last_name" header="นามสกุล"></Column>
                <Column field="student_code" header="รหัสนักเรียน"></Column>
                <Column field="classroom_name" sortable header="ชั้นเรียน"></Column>
              </DataTable>
            </Row>
          </Card>
        </>
      </>
    );
  }
}

export default ViewComponent;
