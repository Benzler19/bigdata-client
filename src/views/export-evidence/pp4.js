import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Button,
  InputText,
  DataTable,
  Column,
  Menu,
  Dropdown,
  CascadeSelect
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { Row } from "reactstrap";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import imgCheap from "../../assets/image/cheap.png"
import { ExportPP4Model } from "../../models/export-evidence";
import { StudentModel, TitleModel, YearClassModel, ClassroomModel, StudentAssessmentModel } from "../../models/base";

const export_PP4_model = new ExportPP4Model();
const title_model = new TitleModel();
const year_class_model = new YearClassModel();
const student_model = new StudentModel();
const class_room_model = new ClassroomModel();
const student_assessment_model = new StudentAssessmentModel();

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
       selectExport: [
        { name: 'แบบประเมินคุณลักษณะอันพึงประสงค์ (รายบุคคล)', code: 1 },
        { name: 'แบบสรุปผลการประเมินคุณลักษณะอันพึงประสงค์', code: 2 },
        { name: 'แบบประเมินการอ่าน คิดวิเคราะห์ และเขียน (รายบุคคล)', code: 3 },
        { name: 'แบบสรุปผลประเมินการอ่าน คิดวิเคราะห์ และเขียน', code: 4 },
    ],
      uuidCheckLoad: [],
      selectedExport: null
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let exportPP4Data = await export_PP4_model.getExportPP4By();
      let yearClassData = await year_class_model.getYearClassBy();
      let titleData = await title_model.getTitleBy();
      let year_now = new Date().getFullYear() + 543;
      let month_now = new Date().getMonth() + 1;
      let day_now = new Date().getDate();
      let today = new Date(year_now + "-" + month_now + "-" + day_now);
      let studentData = await student_assessment_model.getStudentAssessmentBy();
      this.setState({
        exportPP4Data: exportPP4Data.data,
        yearClassData: yearClassData.data,
        enumNationality: titleData.eNum.enum_nationality,
        yearNowEnd: dateFormat.toFormat(today, "YYYY"),
        loading: false,
        studentData: studentData.data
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

  requiredFeaturesPDF = async () => {
    if (this.state.newDataStudent != "") {
      this.state.newDataStudent.forEach(async (e, index) => {
        var docDefinition = {
          pageSize: "A4",
          pageMargins: [20, 20, 20, 20],
          content: [
            // { text: "-", style: "fontSizeContent", margin: [240, 78, 0, 0], alignment: "right" },
            {
              text: "แบบประเมินคุณลักษณะอันพึงประสงค์",
              style: "fontSizeContent",

              bold: true,
              alignment: "center",
            },
            {
              text: `ชื่อ ......................................................................................... เลขที่...........................................`,
              style: "fontSizeContent",
              margin: [0, 27, 0, 20],
              alignment: "center",
            },
 
            {
              style: "fontheader",
              widths: "auto",
              table: {
                style: "fontcontent",
                widths: ["*", 25, 25, 25, 25, 25, 25, 25, 25],
                heights: [30, 30, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20],
                bold: true,
                body: [
                  [
                    {
                      text: "ตัวชี้วัด",
                      fontSize: 16,
                      alignment: "center",
                      bold: true,
                      margin: [0, 22, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      text: "ภาคการศึกษาที่ 1",
                      fontSize: 16,
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      colSpan: 4,
                    },
                    {},
                    {},
                    {},
                    {
                      text: "ภาคการศึกษาที่ 2",
                      fontSize: 16,
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      colSpan: 4,
                    },
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "3",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "2",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "1",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "0",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "3",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "2",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "1",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "0",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                  ],
                  [
                    {
                      text: "1. รักชาติ ศาสน์ กษัตริย์",
                      fontSize: 14,
                    },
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
                    {
                      text: "2. ซื่อสัตย์สุจริต",
                      fontSize: 14,
                    },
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
                    {
                      text: "3. มีวินัย",
                      fontSize: 14,
                    },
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
                    {
                      text: "4. ใฝ่เรียนรู้",
                      fontSize: 14,
                    },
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
                    {
                      text: "5. อยู่อย่างพอเพียง",
                      fontSize: 14,
                    },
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
                    {
                      text: "6. มุ่งมั่นในการทำงาน",
                      fontSize: 14,
                    },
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
                    {
                      text: "7. รักความเป็นไทย",
                      fontSize: 14,
                    },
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
                    {
                      text: "8. มีจิตสาธารณะ",
                      fontSize: 14,
                    },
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
                    {
                      text: "รวม",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                    },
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
                    {
                      text: "รวมทั้งสิ้น",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                    },
                    { text: "", colSpan: 4 },
                    {},
                    {},
                    {},
                    { text: "", colSpan: 4 },
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "ค่าร้อยละ",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                    },
                    { text: "", colSpan: 4 },
                    {},
                    {},
                    {},
                    { text: "", colSpan: 4 },
                    {},
                    {},
                    {},
                  ],
                ],
              },
            },

            {
              text: "เกณฑ์การให้คะแนนคุณลักษณะอันพึงประสงค์",
              style: "subheader",
              margin: [10, 20, 0, 5],
            },
            {
              text: "3     หมายถึง    ดีเยี่ยม         ผู้เรียนมีคุณลักษณะในการปฏิบัติจนเป็นนิสัย และนำไปใช้ในชีวิตประจำวัน",
              style: "detail",
              margin: [50, 0, 0, 5],
            },
            {
              text: "เพื่อประโยชน์สูงสุดของตนเองและสังคม",
              style: "detail",
              margin: [165, 0, 0, 5],
            },
            {
              text: "2     หมายถึง    ดี               ผู้เรียนมีคุณลักษณะในการปฏิบัติตามเกณฑ์เพื่อให้เป็นที่ยอมรับของสังคม",
              style: "detail",
              margin: [50, 0, 0, 5],
            },
            {
              text: "1     หมายถึง    ผ่าน            ผู้เรียนรับรู้และปฏิบัติตามเกณฑ์และเงื่อนไขที่สถานศึกษากำหนด",
              style: "detail",
              margin: [50, 0, 0, 5],
            },
            {
              text: "0     หมายถึง    ไม่ผ่าน         ผู้เรียนยังไม่สามารถปฏิบัติตามกฎเกณฑ์และเงื่อนไขที่สถานศึกษากำหนด",
              style: "detail",
              margin: [50, 0, 0, 5],
            },

            {
              text: `${
                e.first_name != "" && e.first_name != null
                  ? e.first_name + "    " + e.last_name
                  : "-"
              }`,
              margin: [85, -555, 0, 5],
              fontSize: 16,
            },
          ],
          styles: {
            fontSizeContent: {
              fontSize: 20,
              blod: true,
            },
            subheader: {
              fontSize: 16,
              bold: true,
              margin: [0, 10, 0, 5],
            },
            detail: {
              fontSize: 14,
              // bold: true,
              margin: [0, 10, 0, 5],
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

        if (ftCheckUUID == "") {
          this.state.uuidCheckLoad.push({
            student_table_uuid: e.student_table_uuid,
          });
          let pdfDocGenerator = pdfMake.createPdf(docDefinition);
          // pdfDocGenerator.download(`${e.student_code}-${e.first_name}-${e.last_name}` + "-ปพ1.pdf");
          pdfDocGenerator.open();
        }
      });
    }
    this.setState({
      newDataStudent: [],
      uuidCheckLoad: [],
    });
  };

  ratwPDF = async () => {
    let base64imgCheap = await this.imageToBase64(imgCheap);
    if (this.state.newDataStudent != "") {
      this.state.newDataStudent.forEach(async (e, index) => {
        var docDefinition = {
          pageSize: "A4",
          pageMargins: [20, 20, 20, 20],
          content: [
            // { text: "-", style: "fontSizeContent", margin: [240, 78, 0, 0], alignment: "right" },
            {
              text: "แบบประเมินการอ่าน คิดวิเคราะห์ และเขียน",
              style: "fontSizeContent",

              bold: true,
              alignment: "center",
            },
            {
              text: `ชื่อ ......................................................................................... เลขที่...........................................`,
              style: "fontSizeContent",
              margin: [0, 27, 0, 20],
              alignment: "center",
            },
            {
              style: "fontheader",
              widths: "auto",
              table: {
                style: "fontcontent",
                widths: ["*", 25, 25, 25, 25, 25, 25, 25, 25],
                heights: [30, 30, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20],
                bold: true,
                body: [
                  [
                    {
                      text: "ตัวชี้วัด",
                      fontSize: 16,
                      alignment: "center",
                      bold: true,
                      margin: [0, 22, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      text: "ภาคการศึกษาที่ 1",
                      fontSize: 16,
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      colSpan: 4,
                    },
                    {},
                    {},
                    {},
                    {
                      text: "ภาคการศึกษาที่ 2",
                      fontSize: 16,
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      colSpan: 4,
                    },
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "3",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "2",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "1",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "0",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "3",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "2",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "1",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "0",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                  ],
                  [
                    {
                      text: "1. อ่านและหาประสบการณ์จากสื่อที่หลากหลาย",
                      fontSize: 14,
                    },
                    JSON.parse(e.ratw_score).one === '3'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).one === '2'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).one === '1'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).one === '0'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "2. จับประเด็นสำคัญ ข้อเท็จจริง ความคิดเห็นเรื่องที่อ่าน",
                      fontSize: 14,
                    },
                    JSON.parse(e.ratw_score).two === '3'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).two === '2'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).two === '1'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).two === '0'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      stack: [
                        "3. สามารถเปรียบเทียบแง่มุมต่าง ๆ ข้อดี ข้อเสีย ประโยชน์",
                        {
                          text: "โทษความเหมาะสม   ความไม่เหมาะสม",
                          margin: [10, 0, 0, 0] 
                        }
                      ],
                      // text: "3. สามารถเปรียบเทียบแง่มุมต่าง ๆ ข้อดี ข้อเสีย ประโยชน์ โทษความเหมาะสม ความไม่เหมาะสม",
                      fontSize: 14,
                    },
                    JSON.parse(e.ratw_score).three === '3'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).three === '2'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).three === '1'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).three === '0'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "4. แสดงความคิดเห็นต่อเรื่องที่อ่าน โดยมีเหตุผลประกอบ",
                      fontSize: 14,
                    },
                    JSON.parse(e.ratw_score).four === '3'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {}, 
                    JSON.parse(e.ratw_score).four === '2'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {},
                    JSON.parse(e.ratw_score).four === '1'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {},
                    JSON.parse(e.ratw_score).four === '0'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "5. ถ่ายทอดความคิดเห็น ความรู้สึกจากเรื่องที่อ่านโดยการเขียน",
                      fontSize: 14,
                    },
                    JSON.parse(e.ratw_score).five === '3'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {},
                    JSON.parse(e.ratw_score).five === '2'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {},
                    JSON.parse(e.ratw_score).five === '1'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {},
                    JSON.parse(e.ratw_score).five === '0'
                    ? {
                        image: base64imgCheap,
                        width: 10,
                        height: 10,
                        margin: [0, 4, 0, 0],
                        alignment: "center",
                      }
                    : {},
                    {},
                    {},
                    {},
                    {},
                  ],
              
                  [
                    {
                      text: "รวม",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                    },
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
                    {
                      text: "รวมทั้งสิ้น",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                    },
                    { text: "", colSpan: 4 },
                    {},
                    {},
                    {},
                    { text: "", colSpan: 4 },
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "ค่าร้อยละ",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                    },
                    { text: "", colSpan: 4 },
                    {},
                    {},
                    {},
                    { text: "", colSpan: 4 },
                    {},
                    {},
                    {},
                  ],
                ],
              },
            },

            {
              text: "เกณฑ์การให้คะแนนการอ่าน คิดวิเคราะห์ และเขียน",
              style: "subheader",
              margin: [10, 20, 0, 5],
            },
            {
              text: "3     หมายถึง    ดีเยี่ยม         ผู้เรียนมีความสามารถในการอ่าน คิดวิเคราะห์ และเขียน ที่มีคุณภาพดี เลิศอยู่เสมอ",
              style: "detail",
              margin: [50, 0, 0, 5],
            },
            // {
            //   text: "เลิศอยู่เสมอ",
            //   style: "detail",
            //   margin: [165, 0, 0, 5],
            // },
            {
              text: "2     หมายถึง    ดี               ผู้เรียนมีความสามารถในการอ่าน คิดวิเคราะห์ และเขียน ที่มีคุณภาพดี",
              style: "detail",
              margin: [50, 0, 0, 5],
            },
            {
              text: "1     หมายถึง    ผ่าน            ผู้เรียนมีความสามารถในการอ่าน คิดวิเคราะห์ และเขียน ที่มีข้อบกพร่อง บางประการ",
              style: "detail",
              margin: [50, 0, 0, 5],
            },
            {
              text: "0     หมายถึง    ไม่ผ่าน         ผู้เรียนยังมีข้อบกพร่องในการอ่าน คิดวิเคราะห์ และเขียน ที่ต้องได้รับ การปรับปรุงหลายประการ",
              style: "detail",
              margin: [50, 0, 0, 5],
            },
            {
              text: `${
                e.first_name != "" && e.first_name != null
                  ? e.first_name + "    " + e.last_name
                  : "-"
              }`,
              margin: [85, -475, 0, 5],
              fontSize: 16,
            },
          
          ],
          styles: {
            fontSizeContent: {
              fontSize: 20,
              blod: true,
            },
            subheader: {
              fontSize: 16,
              bold: true,
              margin: [0, 10, 0, 5],
            },
            detail: {
              fontSize: 14,
              // bold: true,
              margin: [0, 10, 0, 5],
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

        if (ftCheckUUID == "") {
          this.state.uuidCheckLoad.push({
            student_table_uuid: e.student_table_uuid,
          });
          let pdfDocGenerator = pdfMake.createPdf(docDefinition);
          // pdfDocGenerator.download(`${e.student_code}-${e.first_name}-${e.last_name}` + "-ปพ1.pdf");
          pdfDocGenerator.open();
        }
      });
    }
    this.setState({
      newDataStudent: [],
      uuidCheckLoad: [],
    });
  };

  summarizeRequiredFeaturesPDF = async () => {
    if (this.state.newDataStudent != "") {
      this.state.newDataStudent.forEach(async (e, index) => {
        var docDefinition = {
          pageSize: "A4",
          pageMargins: [20, 20, 20, 20],
          content: [
            // { text: "-", style: "fontSizeContent", margin: [240, 78, 0, 0], alignment: "right" },
            {
              text: "แบบสรุปผลการประเมินคุณลักษณะอันพึงประสงค์",
              style: "fontSizeContent",
              bold: true,
              alignment: "center",
            },
            {
              text: "ภาคเรียนที่ 1   ปีการศึกษา  2558",
              style: "fontSizeContent",
              bold: true,
              alignment: "center",
              margin: [0, 0, 0, 10],
            },
            // {
            //   text: `ชื่อ ......................................................................................... เลขที่...........................................`,
            //   style: "fontSizeContent",
            //   margin: [0, 27, 0, 0],
            //   alignment: "center",
            // },
            // {
            //   text: `${e.first_name != "" && e.first_name != null ?  e.first_name +"  "+ e.last_name : "-"}`,
            //   margin: [85, -25, 0, 5],
            //   fontSize: 18,

            // },
            {
              style: "fontheader",
              margin: [70,0,0,0],
              table: {
                style: "fontcontent",
                widths: [25, 100, 100, 25, 25, 25, 25],
                heights: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                bold: true,
                body: [
                  [
                    {
                      text: "ที่",
                      fontSize: 14,
                      alignment: "center",
                      bold: true,
                      margin: [0, 22, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      text: "ชื่อ - สกุล",
                      fontSize: 14,
                      alignment: "center",
                      bold: true,
                      margin: [0, 22, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      stack: ["ค่าร้อยละ", "(เชิงปริมาณ)"],
                      fontSize: 14,
                      alignment: "center",
                      bold: true,
                      margin: [0, 16, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      stack: ["ค่าร้อยละ", "(เชิงคุณภาพ)"],
                      fontSize: 14,
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      colSpan: 4,
                      bold: true,
                    },
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "ดย",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      bold: true,
                      fontSize: 14,
                    },
                    {
                      text: "ด",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      bold: true,
                      fontSize: 14,
                    },
                    {
                      text: "ผ",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      bold: true,
                      fontSize: 14,
                    },
                    {
                      text: "มผ",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      bold: true,
                      fontSize: 14,
                    },
                  ],
                  [
                    {
                      text: "1",
                      fontSize: 14,
                      alignment: "center",
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "2", fontSize: 14 ,alignment: "center",},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "3", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "4", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "5", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "6", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "7", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "8", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "9", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "10", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "รวม",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      colSpan: 2
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "รวมทั้งสิ้น",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      colSpan: 2
                    },
                    {},
                    { text: "", },
                    {},
                    {},

                    { text: "", },
                    {},
                  ],
                  [
                    {
                      text: "ค่าเฉลี่ย",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      colSpan: 2
                    },
                    {},
                    { text: "",  },
                    {},
                    {},

                    { text: "", },
                    {},
                  ],
                ],
              },
            },

            {
              text: "เกณฑ์ระดับคุณภาพการประเมินคุณลักษณะอันพึงประสงค์",
              style: "subheader",
              margin: [40, 10, 0, 5],
            },
            {
              text: "ร้อยละ 70  ขึ้นไป       หมายถึง                ผู้เรียนมีคุณลักษณะในการปฏิบัติจนเป็นนิสัย และนำไปใช้ในชีวิตประจำวัน              ",
              style: "summarizeDetail",
              margin: [80, -5, 0, 5],
            },
            {
              text: "เพื่อประโยชน์สูงสุดของตนเองและสังคม",
              style: "summarizeDetail",
              margin: [245, -5, 0, 5],
            },
            {
              text: "ระดับคุณภาพ คือ ดีเยี่ยม",
              style: "summarizeDetail",
              margin: [245, -5, 0, 5],
              bold: true,
            },
            {
              text: "ร้อยละ 60 - 69          หมายถึง               ผู้เรียนมีคุณลักษณะในการปฏิบัติจนเป็นนิสัย และนำไปใช้ในชีวิตประจำวัน",
              style: "summarizeDetail",
              margin: [80, -5, 0, 5],
            },
            {
              text: "ระดับคุณภาพ คือ ดี",
              style: "summarizeDetail",
              margin: [245, -5, 0, 5],
              bold: true,
            },
            {
              text: "ร้อยละ 50 - 59          หมายถึง               ผู้เรียนรับรู้และปฏิบัติตามเกณฑ์และเงื่อนไขที่สถานศึกษากำหนด",
              style: "summarizeDetail",
              margin: [80, -5, 0, 5],
            },
            {
              text: "ระดับคุณภาพ คือ ผ่าน",
              style: "summarizeDetail",
              margin: [245, -5, 0, 5],
              bold: true,
            },
            {
              text: "ร้อยละ  0 - 49           หมายถึง               ผู้เรียนยังไม่สามารถปฏิบัติตามกฎเกณฑ์และเงื่อนไขที่สถานศึกษากำหนด",
              style: "summarizeDetail",
              margin: [80, -5, 0, 5],
            },
            {
              text: "ระดับคุณภาพ คือ ไม่ผ่าน",
              style: "summarizeDetail",
              margin: [245, -5, 0, 5],
              bold: true,
            },
            {
              text: "หมายเหตุ    ดย    หมายถึง  ดีเยี่ยม",
              style: "summarizeDetail",
              margin: [80, 10, 0, 5],
            },
            {
              text: "ด     หมายถึง  ดี",
              style: "summarizeDetail",
              margin: [127, -5, 0, 5],
            },
            {
              text: "ผ     หมายถึง  ผ่าน",
              style: "summarizeDetail",
              margin: [127, -5, 0, 5],
            },
            {
              text: "มผ     หมายถึง  ไม่ผ่าน",
              style: "summarizeDetail",
              margin: [127, -5, 0, 5],
            },

            {
              text: "ลงชื่อ..........................................ผู้ประเมิน",
              style: "summarizeDetail",
              margin: [400, 0, 0, 5],
            },
            {
              text: "(.................................................)",
              style: "summarizeDetail",
              margin: [410, -5, 0, 5],
            },

          ],
          styles: {
            fontSizeContent: {
              fontSize: 16,
              blod: true,
            },
            subheader: {
              fontSize: 14,
              bold: true,
              margin: [0, 10, 0, 5],
            },
            detail: {
              fontSize: 16,
              // bold: true,
              margin: [0, 10, 0, 5],
            },
            summarizeDetail: {
              fontSize: 14,
              // bold: true,
              margin: [0, 10, 0, 5],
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

        if (ftCheckUUID == "") {
          this.state.uuidCheckLoad.push({
            student_table_uuid: e.student_table_uuid,
          });
          let pdfDocGenerator = pdfMake.createPdf(docDefinition);
          // pdfDocGenerator.download(`${e.student_code}-${e.first_name}-${e.last_name}` + "-ปพ1.pdf");
          pdfDocGenerator.open();
        }
      });
    }
    this.setState({
      newDataStudent: [],
      uuidCheckLoad: [],
    });
  };

  summarizeRatwPDF = async () => {
    if (this.state.newDataStudent != "") {
      this.state.newDataStudent.forEach(async (e, index) => {
        var docDefinition = {
          pageSize: "A4",
          pageMargins: [20, 20, 20, 20],
          content: [
            // { text: "-", style: "fontSizeContent", margin: [240, 78, 0, 0], alignment: "right" },
            {
              text: "แบบสรุปผลประเมินการอ่าน คิดวิเคราะห์ และเขียน",
              style: "fontSizeContent",
              bold: true,
              alignment: "center",
            },
            {
              text: "ภาคเรียนที่ 1   ปีการศึกษา  2558",
              style: "fontSizeContent",
              bold: true,
              alignment: "center",
              margin: [0, 0, 0, 10],
            },
            // {
            //   text: `ชื่อ ......................................................................................... เลขที่...........................................`,
            //   style: "fontSizeContent",
            //   margin: [0, 27, 0, 0],
            //   alignment: "center",
            // },
            // {
            //   text: `${e.first_name != "" && e.first_name != null ?  e.first_name +"  "+ e.last_name : "-"}`,
            //   margin: [85, -25, 0, 5],
            //   fontSize: 18,

            // },
            {
              style: "fontheader",
              margin: [70,0,0,0],
              table: {
                style: "fontcontent",
                widths: [25, 100, 100, 25, 25, 25, 25],
                heights: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                bold: true,
                body: [
                  [
                    {
                      text: "ที่",
                      fontSize: 14,
                      alignment: "center",
                      bold: true,
                      margin: [0, 22, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      text: "ชื่อ - สกุล",
                      fontSize: 14,
                      alignment: "center",
                      bold: true,
                      margin: [0, 22, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      stack: ["ค่าร้อยละ", "(เชิงปริมาณ)"],
                      fontSize: 14,
                      alignment: "center",
                      bold: true,
                      margin: [0, 16, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      stack: ["ค่าร้อยละ", "(เชิงคุณภาพ)"],
                      fontSize: 14,
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      colSpan: 4,
                      bold: true,
                    },
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                    },
                    {
                      text: "ดย",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      bold: true,
                      fontSize: 14,
                    },
                    {
                      text: "ด",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      bold: true,
                      fontSize: 14,
                    },
                    {
                      text: "ผ",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      bold: true,
                      fontSize: 14,
                    },
                    {
                      text: "มผ",
                      style: "tableHeader",
                      alignment: "center",
                      margin: [0, 5.5, 0, 0],
                      bold: true,
                      fontSize: 14,
                    },
                  ],
                  [
                    {
                      text: "1",
                      fontSize: 14,
                      alignment: "center",
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "2", fontSize: 14 ,alignment: "center",},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "3", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "4", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "5", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "6", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "7", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "8", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "9", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    { text: "10", fontSize: 14 ,alignment: "center"},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "รวม",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      colSpan: 2
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                  ],
                  [
                    {
                      text: "รวมทั้งสิ้น",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      colSpan: 2
                    },
                    {},
                    { text: "", },
                    {},
                    {},

                    { text: "", },
                    {},
                  ],
                  [
                    {
                      text: "ค่าเฉลี่ย",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      colSpan: 2
                    },
                    {},
                    { text: "",  },
                    {},
                    {},

                    { text: "", },
                    {},
                  ],
                ],
              },
            },

            {
              text: "เกณฑ์การให้คะแนนการอ่าน คิดวิเคราะห์ และเขียน",
              style: "subheader",
              margin: [40, 10, 0, 5],
            },
            {
              text: "ร้อยละ 70  ขึ้นไป       หมายถึง                ผู้เรียนมีความสามารถในการอ่าน คิดวิเคราะห์ และเขียน ที่มีคุณภาพดีเลิศอยู่เสมอ",
              style: "summarizeDetail",
              margin: [40, -5, 0, 5],
            },
            {
              text: "ระดับคุณภาพ คือ ดีเยี่ยม",
              style: "summarizeDetail",
              margin: [205, -5, 0, 5],
              bold: true,
            },
            {
              text: "ร้อยละ 60 - 69          หมายถึง               ผู้เรียนมีความสามารถในการอ่าน คิดวิเคราะห์ และเขียน ที่มีคุณภาพดี",
              style: "summarizeDetail",
              margin: [40, -5, 0, 5],
            },
            {
              text: "ระดับคุณภาพ คือ ดี",
              style: "summarizeDetail",
              margin: [205, -5, 0, 5],
              bold: true,
            },
            {
              text: "ร้อยละ 50 - 59          หมายถึง               ผู้เรียนมีความสามารถในการอ่าน คิดวิเคราะห์ และเขียน ที่มีข้อบกพร่อง บางประการ",
              style: "summarizeDetail",
              margin: [40, -5, 0, 5],
            },
            {
              text: "ระดับคุณภาพ คือ ผ่าน",
              style: "summarizeDetail",
              margin: [205, -5, 0, 5],
              bold: true,
            },
            {
              text: "ร้อยละ  0 - 49           หมายถึง               ผู้เรียนยังมีข้อบกพร่องในการอ่าน คิดวิเคราะห์ และเขียน ที่ต้องได้รับการปรับปรุงหลายประการ",
              style: "summarizeDetail",
              margin: [40, -5, 0, 5],
            },
            {
              text: "ระดับคุณภาพ คือ ไม่ผ่าน",
              style: "summarizeDetail",
              margin: [205, -5, 0, 5],
              bold: true,
            },
            {
              text: "หมายเหตุ    ดย    หมายถึง  ดีเยี่ยม",
              style: "summarizeDetail",
              margin: [80, 10, 0, 5],
            },
            {
              text: "ด      หมายถึง  ดี",
              style: "summarizeDetail",
              margin: [127, -5, 0, 5],
            },
            {
              text: "ผ      หมายถึง  ผ่าน",
              style: "summarizeDetail",
              margin: [127, -5, 0, 5],
            },
            {
              text: "มผ    หมายถึง  ไม่ผ่าน",
              style: "summarizeDetail",
              margin: [127, -5, 0, 5],
            },

            {
              text: "ลงชื่อ..........................................ผู้ประเมิน",
              style: "summarizeDetail",
              margin: [400, 20, 0, 5],
            },
            {
              text: "(.................................................)",
              style: "summarizeDetail",
              margin: [410, -5, 0, 5],
            },

          ],
          styles: {
            fontSizeContent: {
              fontSize: 16,
              blod: true,
            },
            subheader: {
              fontSize: 14,
              bold: true,
              margin: [0, 10, 0, 5],
            },
            detail: {
              fontSize: 16,
              // bold: true,
              margin: [0, 10, 0, 5],
            },
            summarizeDetail: {
              fontSize: 14,
              // bold: true,
              margin: [0, 10, 0, 5],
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

        if (ftCheckUUID == "") {
          this.state.uuidCheckLoad.push({
            student_table_uuid: e.student_table_uuid,
          });
          let pdfDocGenerator = pdfMake.createPdf(docDefinition);
          // pdfDocGenerator.download(`${e.student_code}-${e.first_name}-${e.last_name}` + "-ปพ1.pdf");
          pdfDocGenerator.open();
        }
      });
    }
    this.setState({
      newDataStudent: [],
      uuidCheckLoad: [],
    });
  };

  exportPDF = async (code,rowData) => {
    this.setState({
      newDataStudent: rowData,
      uuidCheckLoad: [],
    });
    if (rowData != "") {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันออกใบวุฒิ ปพ.4",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            if (rowData != "") {
              Swal.fire({
                title: "ออกใบวุฒิ ปพ.4 สำเร็จ !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 3000,
              }).then((v) => {
                if (rowData != "") {
                  rowData.map((item, index) => {
                    if (item.birthday != "") {
                      const monthShow = this.state.MonthThai.filter(
                        (e) => e.id == parseInt(item.birthday.substring(5, 7))
                      );
                      this.state.newDataStudent[index]["monthShow"] =
                        monthShow[0].name;
                    }
                  });
                  if(code == 1){
                    this.setState(
                      {
                        loading: false,
                      },
                      () => {
                        this.requiredFeaturesPDF();
                      }
                    );
                  }
                  else if(code == 2){
                    this.setState(
                      {
                        loading: false,
                      },
                      () => {
                        this.summarizeRequiredFeaturesPDF();
                      }
                    );
                  }
                  else if(code == 3){
                    this.setState(
                      {
                        loading: false,
                      },
                      () => {
                        this.ratwPDF();
                      }
                    );
                  } else if(code == 4){
                    this.setState(
                      {
                        loading: false,
                      },
                      () => {
                        this.summarizeRatwPDF();
                      }
                    );
                  }
                
                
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
    }
  };

  _fetchDataYearClassStudent = async (item) => {
    this.setState({ loading: true }, async () => {
      let exportPP4Data = await export_PP4_model.getExportPP4By({
        year_class_table_uuid: item,
      });
      let class_room = await class_room_model.getClassroomBy({
        year_class_table_uuid: item,
      })
      this.setState({
        exportPP4Data: exportPP4Data.data,
        loading: false,
      });
    });
  };
  _fetchClassRoomStudent = async (item) => {
    this.setState({ loading: true }, async () => {
      let exportPP4Data = await export_PP4_model.getExportPP4By({
        year_class_table_uuid: item,
      });
      this.setState({
        exportPP4Data: exportPP4Data.data,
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
          className={"p-inputtext-sm  mr-2"}
          value={this.state.year_class_table_uuid || ""}
          onChange={(e) => {
            this.setState({ year_class_table_uuid: e.target.value });
            this._fetchDataYearClassStudent(e.target.value);
          }}
          options={this.state.yearClassData}
          optionLabel="year_class_name"
          optionValue="year_class_table_uuid"
          placeholder="ระดับชั้น"
          showClear
        />
         
        <Dropdown
          style={{ height: "2.5rem" }}
          className={"p-inputtext-sm  mr-2"}
          onChange={(e) => {
            
            this.exportPDF(e.target.value,this.state.selectedCustomers);

          }}
          options={this.state.selectExport}
          optionLabel="name"
          optionValue="code"
          placeholder="เลือกการออก ปพ.4"
          // showClear
        />
      </div>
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
      var today = new Date();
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
        {this.state.studentData ? (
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
                ออกใบวุฒิ ปพ.4
              </Typography>
            </Breadcrumbs>
            <Card title="ออกใบวุฒิ ปพ.4" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.studentData}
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
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm  mr-2"}
                    onChange={(e) => {
                      
                      this.exportPDF(e.target.value,this.state.selectedCustomers);

                    }}
                    options={this.state.selectExport}
                    optionLabel="name"
                    optionValue="code"
                    placeholder="เลือกการออก ปพ.4"
                    // showClear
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
