import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import { Loading } from "../../component/customComponent";
import { Row } from "reactstrap";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import imgGaruda from "../../assets/image/Garuda.jpg";
import imgonepointfive from "../../assets/image/onepointfive.jpg";
import x34 from "../../assets/image/3x4.jpg";
import { ExportPP8Model } from "../../models/export-evidence";
import { StudentModel } from "../../models/base";
const export_PP8_model = new ExportPP8Model();
const student_model = new StudentModel();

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
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let exportPP8Data = await export_PP8_model.getExportPP8By();
      // let year_now = new Date().getFullYear() + 543;
      // let month_now = new Date().getMonth() + 1;
      // let day_now = new Date().getDate();
      // let today = new Date(year_now + "-" + month_now + "-" + day_now);
      const date = new Date();
      const day = date.getDate();
      const month = date.toLocaleString("default", { month: "long" });
      const year = date.getFullYear() + 543;
      let student = await student_model.getStudentBy({
        student_status: "1",
      });

      this.setState({
        exportPP8Data: exportPP8Data.data,
        student: student.data,
        day,
        month,
        year,
      });
      this.state.loading = false;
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

  exportPDF = async (rowData) => {
    if (rowData != "") {
      let base64imgprof = await this.imageToBase64(x34);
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
      rowData.forEach((e) => {
        var docDefinition = {
          pageSize: "A4",
          pageMargins: [60, 40, 40, 40],
          content: [
            {
              image: base64imgprof,
              width: 70,
              height: 80,
              margin: [420, 8, 0, 0],
            },
            {
              text: "ระเบียนสะสมนักเรียนรายบุคคล (ปพ.8)",
              alignment: "center",
              style: "title",
              margin: [0, -60, 0, 0],
            },
            {
              text: "โรงเรียน .............................",
              style: "title",
              margin: [40, 0, 0, 0],
            },
            {
              text: "อำเภอ ...................",
              style: "title",
              margin: [180, -23.5, 0, 0],
            },
            {
              text: "จังหวัด .........................",
              style: "title",
              margin: [280, -23.5, 0, 0],
            },
            {
              text: "***********************",
              alignment: "center",
              style: "title",
            },
            { text: "คำชี้แจง ", style: "headerContentBold" },
            {
              text: "ให้นักเรียนกรอกข้อมูลส่วนตัว ให้ครบถ้วนสมบูรณ์ (ข้อมูลเหล่านี้จะเก็บไว้เป็นความลับ)",
              style: "headerContent",
              margin: [38, -18, 0, 0],
            },
            { text: "1.  ประวัติส่วนตัวนักเรียน", style: "headerContentBold" },
            {
              text: "ชื่อ ............................................",
              style: "headerContent",
            },
            {
              text: "นามสกุล ......................................",
              style: "headerContent",
              margin: [115, -18, 0, 0],
            },
            {
              text: "ชั้น .................",
              style: "headerContent",
              margin: [240, -18, 0, 0],
            },
            {
              text: "ชื่อเล่น ......................",
              style: "headerContent",
              margin: [295, -18, 0, 0],
            },
            {
              text: "เลขประจำตัว ............................",
              style: "headerContent",
              margin: [375, -18, 0, 0],
            },
            {
              text: "โทรศัพท์ ................................",
              style: "headerContent",
            },
            {
              text: "เกิดวันที่ .................",
              style: "headerContent",
              margin: [110, -18, 0, 0],
            },
            {
              text: "เดือน ..............................",
              style: "headerContent",
              margin: [185, -18, 0, 0],
            },
            {
              text: "พ.ศ. ................",
              style: "headerContent",
              margin: [280, -18, 0, 0],
            },
            {
              text: "บ้านเลขที่ .....................",
              style: "headerContent",
              margin: [340, -18, 0, 0],
            },
            {
              text: "หมู่ที่ ..................",
              style: "headerContent",
              margin: [429, -18, 0, 0],
            },
            {
              text: "ตำบล .....................................",
              style: "headerContent",
            },
            {
              text: "อำเภอ ............................................",
              style: "headerContent",
              margin: [110, -18, 0, 0],
            },
            {
              text: "จังหวัด ...............................................",
              style: "headerContent",
              margin: [240, -18, 0, 0],
            },
            {
              text: "รหัสไปรณีย์ .............................",
              style: "headerContent",
              margin: [379, -18, 0, 0],
            },
            {
              text: "อาศัยอยู่กับ .......................",
              style: "headerContent",
            },
            {
              text: "ระยะทางจากบ้านถึงโรงเรียน ประมาณ .............. กิโลเมตร",
              style: "headerContent",
              margin: [100, -18, 0, 0],
            },
            {
              text: "ความสามารถ(พิเศษ) ..........................................",
              style: "headerContent",
              margin: [316, -18, 0, 0],
            },
            {
              text: "เดินทางมาโรงเรียนโดย ..... เดิน ..... รถจักรยานยนต์ ..... รถรับส่ง .... อื่น ๆ (ระบุ) .....................................................................................",
              style: "headerContent",
            },
            {
              text: "ชื่อครูที่ปรึกษา 1. ...............................................................................",
              style: "headerContent",
            },
            {
              text: "2. .....................................................................................................",
              style: "headerContent",
              margin: [251, -18, 0, 0],
            },
            {
              text: "ชื่อ-สกุลบิดา .......................................................................................",
              style: "headerContent",
            },
            {
              text: "อายุ ............. ปี",
              style: "headerContent",
              margin: [250, -18, 0, 0],
            },
            {
              text: "อาชีพ .....................................................................",
              style: "headerContent",
              margin: [310, -18, 0, 0],
            },
            {
              text: "ชื่อ-สกุลมารดา ...................................................................................",
              style: "headerContent",
            },
            {
              text: "อายุ ............. ปี",
              style: "headerContent",
              margin: [250, -18, 0, 0],
            },
            {
              text: "อาชีพ .....................................................................",
              style: "headerContent",
              margin: [310, -18, 0, 0],
            },
            {
              text: "ที่อยู่บิดา/มารดา .............................................................................................................................",
              style: "headerContent",
            },
            {
              text: "โทรศัพท์ ...............................................",
              style: "headerContent",
              margin: [349, -18, 0, 0],
            },
            {
              text: "สถานภาพบิดา มารดา ..... อยู่ด้วยกัน ..... แยกกันอยู่ ..... หย่าร้าง .... อื่น ๆ (ระบุ) .....................................................................................",
              style: "headerContent",
            },
            {
              text: "รายได้ของครอบครัว ..... ตั้งแต่ 27,000 บาทต่อปีขึ้นไป ..... ตั้งแต่ 20,000 - 26,999 บาทต่อปี ..... น้อยกว่า 20,000 บาทต่อปี",
              style: "headerContent",
            },
            {
              text: "งานอดิเรกของข้าพเจ้า ...................................................................................................................................................................................",
              style: "headerContent",
            },
            {
              text: "หน้าที่รับผิดชอบภายในบ้านที่ทำนอกเหนือการเรียน คือ",
              style: "headerContent",
            },
            {
              text: "1. .................................................................................",
              style: "headerContent",
            },
            {
              text: "2. ...........................................................................................................................",
              style: "headerContent",
              margin: [200, -18, 0, 0],
            },
            { text: "2.  ด้านเกี่ยวกับสุขภาพ", style: "headerContentBold" },
            {
              text: "น้ำหนัก ...................... กิโลกรัม",
              style: "headerContent",
            },
            {
              text: "ส่วนสูง ....................... ซม.",
              style: "headerContent",
              margin: [120, -18, 0, 0],
            },
            {
              text: "โรคประจำตัว ...............................................................................................",
              style: "headerContent",
              margin: [225, -18, 0, 0],
            },
            {
              text: "3.  ด้านเกี่ยวกับสิ่งแวดล้อมในโรงเรียน และทางบ้าน",
              style: "headerContentBold",
            },
            {
              widths: "auto",
              table: {
                widths: [120, 10, 55, 10, 55, 10, 65, 10, 75],
                heights: ["auto"],
                body: [
                  [
                    {
                      text: "โรงเรียนของข้าพเจ้า",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "น่าเรียนมาก",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "น่าเรียนพอควร",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "ไม่น่าเรียนเลย",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                  ],
                  [
                    {
                      text: "บรรยากาศในโรงเรียน",
                      fontSize: 14,
                      // bold: true,              
                      alignment: "center",
                      margin: [0, 15, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "อบอุ่นมาก",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "อบอุ่นพอควร",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "ห่างเหินเกิน",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                  ],
                  [
                    {},
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "สามัคคีกัน",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "ต่างคนต่างอยู่",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "แยกกันหลายหมู่",
                      fontSize: 12,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                  ],
                  [
                    {
                      text: "บรรยากาศของบ้านข้าพเจ้า",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 15, 0, 0],
                      rowSpan: 2,
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "อบอุ่นมาก",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "อบอุ่นพอควร",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "ห่างเหินเกิน",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                  ],
                  [
                    {},
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "สามัคคีกัน",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "ต่างคนต่างอยู่",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "ไม่ลงรอยกันทั้งบ้าน",
                      fontSize: 12,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                    {
                      text: "เงียบเหงาน่าเบื่อ",
                      fontSize: 12,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                    },
                  ],
                ],
              },
            },
            {
              text: "สิ่งที่ข้าพเจ้าอยากให้ครอบครัวของข้าพเจ้าปรับปรุง คือ",
              style: "headerContent",
              margin: [0, 8, 0, 0],
            },
            {
              text: "1. ...................................................................................................",
              style: "headerContent",
            },
            {
              text: "2. ..........................................................................................................",
              style: "headerContent",
              margin: [240, -18, 0, 0],
            },
            { text: "4.  ด้านเกี่ยวกับการเงิน", style: "headerContentBold" },
            {
              widths: "auto",
              table: {
                widths: [80, 10, 80, 10, 100, 10, 140],
                heights: ["auto"],
                body: [
                  [
                    {
                      text: "ปัจุบันข้าพเจ้า",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 15, 0, 0],
                      style: "headerContent",
                      rowSpan: 2,
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรียนไม่เข้าใจ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เบื่อเรียนบางวิชา",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรียนไม่ทันเพื่อน",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                  ],
                  [
                    {},
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "อยากเลิกเรียน",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "ต้องการให้เพื่อนช่วย",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "ต้องการครูที่เข้าใจและเป็นที่ปรึกษาได้",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                  ],
                ],
              },
            },
            {
              text: "สาเหตุของปัญหาทางการเรียน เพราะ ............................................................................................................................................................",
              style: "headerContent",
              margin: [0, 8, 0, 0],
            },

            //nextpage
            {
              text: "5.  ด้านเกี่ยวกับสุขภาพจิตและค่านิยม",
              style: "headerContentBold",
              margin: [0, 30, 0, 0],
              pageBreak: "before",
            },
            {
              text: "ข้าพเจ้ารู้สึกว่าโลกนี้ ..... น่าอยู่ .... ไม่น่าอยู่",
              style: "headerContent",
            },
            {
              text: "ข้าพเจ้ารู้สึกว่าตัวเอง ..... มีค่า .... ไม่มีค่า",
              style: "headerContent",
              margin: [200, -18, 0, 0],
            },
            {
              text: "ข้าพเจ้าคิดว่าคนที่ดีควรมีลักษณะ ...................................................................................................................................................................",
              style: "headerContent",
            },
            {
              text: "ข้าพเจ้าคิดว่าสังคมที่ดีควรมีลักษณะ ...............................................................................................................................................................",
              style: "headerContent",
            },
            { text: "6.  เป้าหมายของชีวิตในอนาคต", style: "headerContentBold" },
            {
              text: "ข้าพเจ้าอยากประกอบอาชีพ ....................................................",
              style: "headerContent",
            },
            {
              text: "เพราะ .........................................................................................................",
              style: "headerContent",
              margin: [230, -18, 0, 0],
            },
            {
              text: "7.  ปัญหาที่ข้าพเจ้ากำลังประสบอยู่ในขณะนี้",
              style: "headerContentBold",
            },
            {
              widths: "auto",
              table: {
                widths: [40, 15, "*", 40, 15, "*"],
                heights: ["auto"],
                body: [
                  [
                    {
                      text: "9.1",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องครอบครัว",
                      fontSize: 14,
                      // bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "9.6",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องการวางตัวในสังคม",
                      fontSize: 14,
                      // bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                  ],
                  [
                    {
                      text: "9.2",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องการเรียน",
                      fontSize: 14,
                      //   bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "9.7",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องการใช้เวลาว่าง",
                      fontSize: 14,
                      // bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                  ],
                  [
                    {
                      text: "9.3",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องสุขภาพ",
                      fontSize: 14,
                      //   bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "9.8",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องการเลือกอาชีพ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                  ],
                  [
                    {
                      text: "9.4",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องเศรษฐกิจ",
                      fontSize: 14,
                      //   bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "9.9",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องการเลือกศึกษา",
                      fontSize: 14,
                      // bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                  ],
                  [
                    {
                      text: "9.2",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องการเรียน",
                      fontSize: 14,
                      //   bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "9.10",
                      fontSize: 14,
                      bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: " ",
                      fontSize: 14,
                      // bold: true,
                      alignment: "center",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                    {
                      text: "เรื่องการปรับตัวเข้ากับครู-อาจารย์ในโรงเรียน",
                      fontSize: 14,
                      // bold: true,
                      alignment: "left",
                      margin: [0, 3, 0, 0],
                      style: "headerContent",
                    },
                  ],
                ],
              },
            },
            {
              text: "ลงชื่อ .................................................. (ผู้กรอกข้อมูล)",
              style: "headerContent",
              margin: [230, 60, 0, 0],
            },
            {
              text: "(..................................................)",
              style: "headerContent",
              margin: [249, 4, 0, 0],
            },
            {
              text: "วันที่ ........ เดือน ............................... พ.ศ. ..............",
              style: "headerContent",
              margin: [220, 4, 0, 0],
            },
            // {text:'ณ วันที่ ..................', style: 'headerContent', margin:[115,-21,0,0],},
            // {text:'เดือน ...................................', style: 'headerContent', margin:[200,-21,0,0], },
            // {text:'พ.ศ. ......................', style: 'headerContent', margin:[320,-21,0,0],},

            // {text:'กำลังศึกษาชั้น', style: 'headerContent',},
            // {text:'มีคะแนนเฉลี่ยสะสม ............. ภาคเรียน .......................... ', style: 'headerContent',},
            // {text:'มีความประพฤติ', style: 'headerContent',},
            // {text:'ออกให้', style: 'headerContent', margin:[80,30,0,0],},
            // {text:'ณ วันที่ ..................', style: 'headerContent', margin:[115,-21,0,0],},
            // {text:'เดือน ...................................', style: 'headerContent', margin:[200,-21,0,0], },
            // {text:'พ.ศ. ......................', style: 'headerContent', margin:[320,-21,0,0],},
            // {
            //   image: base64imgonepointfive,
            //   width: 90,
            //   height: 114,
            //   margin: [18, 45, 0, 0],
            // },
            // {text:'(ลงชื่อ)..................................................', style: 'headerContent',margin:[0,20,0,0],},
            // {text:'(.................................................)', style: 'headerContent',margin:[28,0,0,0],},
            // {text:'นายทะเบียน', style: 'headerContent',margin:[65,0,0,0]},
            // {text:'(ลงชื่อ)..................................................', style: 'headerContent', margin: [250,-170,0,0],},
            // {text:'(.................................................)', style: 'headerContent', margin: [278,0,0,0],},
            // // {text:'ผู้อำนวยการโรงเรียน', style: 'headerContent', margin: [270,0,0,0],},

            // {text:'(ใบรับรองนี้กำหนดอายุ 120 วัน นับแต่วันออก)', style: 'headerContent', alignment: 'center', margin:[0,230,0,0],},

            //data
            // {text:`${e.school_name != "" && e.school_name != null ? e.school_name.substring(8, e.school_name.length) : "-"}`, style: "dataContent", margin: [60,-636,0,0],},
            // {text:`${e.amphures_name != "" && e.amphures_name != null ? e.amphures_name : "-"}`, style: 'dataContent', margin:[65,0,0,0],},
            // {text:`${e.provinces_name != "" && e.provinces_name != null ? e.provinces_name : "-"}`, style: 'dataContent', margin:[290,-31.2,0,0],},
            // {text:`${e.first_name != "" && e.first_name != null ? e.first_name : "-"}  ${e.last_name != "" && e.last_name != null ? e.last_name : "-"}`, style: 'dataContent', margin:[80,0,0,0],},
            // {text:`${e.student_code != "" && e.student_code != null ? e.student_code : "-"}`, style: 'dataContent', margin:[80,0,0,0],},
            // {text:`${e.birthday != "" && e.birthday != null ? e.birthday.substring(8, e.birthday.length) : "-"}`, style: 'dataContent', margin:[250,-31.2,0,0],},
            // {text:`${e.birthday != "" && e.birthday != null ? months[parseInt(e.birthday.substring(5, 7)) - 1] : "-"}`, style: 'dataContent', margin:[320,-31.2,0,0],},
            // {text:`${e.birthday != "" && e.birthday != null ? (parseInt(e.birthday.substring(0, 4)) + 543) : "-"}`, style: 'dataContent', margin:[435,-31.2,0,0],},
            // {text:`${e.name_parent_1 != "" && e.name_parent_1 != null ? e.name_parent_1 : "-"}`, style: 'dataContent', margin:[85,0,0,0],},
            // {text:`${e.name_parent_2 != "" && e.name_parent_2 != null ? e.name_parent_2 : "-"}`, style: 'dataContent', margin:[325,-31.2,0,0],},
            // {text:`${e.year_class_name != "" && e.year_class_name != null ? e.year_class_name : "-"}`, style: 'dataContent', margin:[60,24,0,0],},
            // {text:'-', style: 'dataContent', margin:[100,-13,0,0],},
            // {text:'-', style: 'dataContent', margin:[185,-31.5,0,0],},
            // {text:`${this.state.day != "" && this.state.day != null ? this.state.day : "-"}`, style: 'dataContent', margin:[165,20,0,0],},
            // {text:`${this.state.month != "" && this.state.month != null ? this.state.month : "-"}`, style: 'dataContent', margin:[250,-31.2,0,0],},
            // {text:`${this.state.year != "" && this.state.year != null ? this.state.year : "-"}`, style: 'dataContent', margin:[355,-31.2,0,0],},
            // {text:`ผู้อำนวยการโรงเรียน${e.school_name != "" && e.school_name != null ? e.school_name.substring(8, e.school_name.length) : "-"}`, style: "dataContent", margin: [270,105,0,0],},
          ],
          styles: {
            title: {
              fontSize: 18,
              bold: true,
              lineHeight: 1,
            },
            header: {
              fontSize: 16,
              bold: true,
              lineHeight: 1.5,
            },
            headerContentBold: {
              fontSize: 14,
              bold: true,
            },
            headerContent: {
              fontSize: 14,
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
        let pdfDocGenerator = pdfMake.createPdf(docDefinition);
        // pdfDocGenerator.download(`${e.first_name}-${e.last_name}` + "-ปพ7.pdf");
        pdfDocGenerator.open();
      });
    }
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

        <Menu
          model={itemsPDF}
          popup
          ref={(el_pdf) => (this.menu_pdf = el_pdf)}
          id="popup_menu_pdf"
        />
        <Button
          label="Bulk Command"
          icon="pi pi-angle-down"
          iconPos="right"
          className="p-button-sm p-button-outlined p-button-secondary"
          style={{ height: "2.5rem", weight: "0.5rem" }}
          onClick={(event) => {
            this.menu_pdf.toggle(event);
          }}
          aria-controls="popup_menu_pdf"
          aria-haspopup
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
        {this.state.exportPP8Data ? (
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
                ข้อมูลนักเรียนปัจจุบัน
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลนักเรียนปัจจุบัน" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.exportPP8Data}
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
