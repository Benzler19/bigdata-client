import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Dropdown, Dialog, } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Enum, Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import Garuda from "../../assets/image/Garuda.jpg";
import { Col, FormGroup, Input, Row } from "reactstrap";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { ExportPP3Model, NumberPP3Model } from "../../models/export-evidence";
import { StudentModel, YearClassModel, AcademicYearModel, SchoolModel, ClassroomModel,ParentModel } from "../../models";
const export_PP3_model = new ExportPP3Model();
const year_class_model = new YearClassModel();
const classroom_model = new ClassroomModel();
const school_model = new SchoolModel();
const student_model = new StudentModel();
const academic_year_model = new AcademicYearModel();
const number_pp3_model = new NumberPP3Model();
const parent_model = new ParentModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
let check_school_table_uuid = localStorage.getItem("check_school_table_uuid");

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
        visible: false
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
      newDataPDF: [],
      uuidCheckLoad: [],
      approve_date: "",
      graduation_date_show: "",
      year_class_table_uuid: "",
      academic_year_table_uuid: "",
      classroom_table_uuid: "",
      academic_year_term: "",
      pp_type: "",
      level_student: "",
      total_gender_man: 0,
      total_gender_female: 0,
      total_gender_sum: 0,
      BCeckStudent: false,
      CheckStudent: false,
      BExportPP3: false,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      const { year_class_table_uuid, classroom_table_uuid } = this.state;
      let dataToPass = {};
      if (year_class_table_uuid != "" && year_class_table_uuid != null) {
        dataToPass.year_class_table_uuid = year_class_table_uuid;
      }
      if (classroom_table_uuid != "" && classroom_table_uuid != null) {
        dataToPass.classroom_table_uuid = classroom_table_uuid;
      }
      let exportPP3Data = await export_PP3_model.getExportPP3By(dataToPass);
      let export_credit = await number_pp3_model.getExportPP3CreditBy();
      let yearClassData = await year_class_model.getYearClassBy();
      let academicYearData = await academic_year_model.getAcademicYearBy();
      let year_now = new Date().getFullYear() + 543;
      let month_now = new Date().getMonth() + 1;
      let day_now = new Date().getDate();
      let school = await school_model.getSchoolById({ school_table_uuid: check_school_table_uuid })
      let today = new Date(year_now + "-" + month_now + "-" + day_now);
      
      let {
        school_name,
        tambons_name,
        amphures_name,
        area,
        provinces_name
      } = school.data[0] || {}
      let analysis = await number_pp3_model.getMaxReadAnalysis()
      let pp3data =
        exportPP3Data.data.map( (item) =>({
          ...item,
          read_analysis: (analysis.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).read_analysis,
          characteristics: (analysis.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).characteristics,
          credit_sum: (export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).credit_sum,
          credit_cal: (export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).credit_cal,
          activity_cal: (export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).activity_sum == (export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).activity_cal,
          avg: parseFloat((export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).multiply) / parseFloat((export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).credit_sum),
        }))
      let number_pp3 = await number_pp3_model.getNumberPP3By()
      this.setState({
        selectedCustomers: [],
        school_name1: school_name,
        tambons_name1: tambons_name,
        amphures_name1: amphures_name,
        area1: area,
        provinces_name1: provinces_name,
        number_pp3: number_pp3.data,
        exportPP3Data: pp3data.filter(item => (item.credit_sum == item.credit_cal && item.credit_sum > 0 && !isNaN(item.avg)) || (item.year_class_name == 'มัธยมศึกษาปีที่ 3' && item.year_class_name == 'มัธยมศึกษาปีที่ 6')),
        export_credit: export_credit.data,
        yearClassData: yearClassData.data.filter(item => item.year_class_name === 'มัธยมศึกษาปีที่ 3' || item.year_class_name === 'มัธยมศึกษาปีที่ 6'),
        academicYearData: academicYearData.data,
        enumNationality: Enum.enum_nationality,
        yearNowEnd: dateFormat.toFormat(today, "YYYY"),
        loading: false,
      });
    });

  _onSubmit = (e) => {
    // e.preventDefault();
    const { selectedCustomers, approve_date, number_data, number_no, number_no1,  } = this.state;
    const studentTableUuids = selectedCustomers.map((customer) => customer.student_table_uuid);
    const schoolTableUuids = selectedCustomers.map((customer) => customer.school_table_uuid);
    const numberData = number_data;
    const setNumberNo = number_no;
    const setNumberNo1 = number_no1;
    let numberNo = parseInt(number_no);
    let numberNo1 = parseInt(number_no1);
    let newDataNumberNo = ""
    let newDataNumberNo1 = ""

    const promises = [];
    for (let i = 0; i < studentTableUuids.length; i++) {
      newDataNumberNo = (setNumberNo.substring(0,setNumberNo.length - (numberNo.toString()).length)).toString() + "" + numberNo
      newDataNumberNo1 = (setNumberNo1.substring(0,setNumberNo1.length - (numberNo1.toString()).length)).toString() + "" + numberNo1
      const number_pp3Object = {
        student_table_uuid: studentTableUuids[i],
        school_table_uuid: schoolTableUuids[i],
        number_data: numberData,
        number_no: newDataNumberNo,
        number_no1: newDataNumberNo1,
        approve_date: approve_date,
        create_by: username,
      };
      promises.push(number_pp3_model.insertNumberPP3(number_pp3Object));
      numberNo++;
      numberNo1++;
    }

    Promise.all(promises)
      .then((results) => {
        let success = true;
        results.forEach((res) => {
          if (!res.require) {
            success = false;
          }
        });
        if (this._checkSubmit()) {
          if (success) {
            Swal.fire({
              title: "เพิ่มเลขที่ ปพ. แล้ว !",
              text: " ",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this._fetchData();
            });
          } else {
            Swal.fire({
              title: "เกิดข้อผิดพลาด !",
              text: "ไม่สามารถเพิ่มข้อมูลได้ !",
              icon: "error",
            });
          }
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        Swal.fire({
          title: "เกิดข้อผิดพลาด !",
          text: "ไม่สามารถเพิ่มข้อมูลได้ !",
          icon: "error",
        });
      });
    const newNumberNo = (setNumberNo.substring(0,setNumberNo.length - ((parseInt(number_no) + parseInt(studentTableUuids.length)).toString()).length)).toString() + "" + (parseInt(number_no) + parseInt(studentTableUuids.length))
    const newNumberNo1 = (setNumberNo1.substring(0,setNumberNo1.length - ((parseInt(number_no1) + parseInt(studentTableUuids.length)).toString()).length)).toString() + "" + (parseInt(number_no1) + parseInt(studentTableUuids.length))
    this.setState({ number_no: newNumberNo});
    this.setState({ number_no1: newNumberNo1});
  };
  onDownload = async (e,student_data) =>{
    e.preventDefault();
    let set_student_data = await student_model.updateStudentEnd({student_data})
  }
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
              text: " ",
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

  _checkSubmit() {
    // if (this.state.year_class_table_uuid === "" || this.state.year_class_table_uuid === undefined) {
    //   Swal.fire({
    //     title: "กรุณาเลือก ระดับชั้น !",
    //     icon: "warning",
    //   })
    //   return false
    // } else 
    if (this.state.academic_year_table_uuid === "" || this.state.academic_year_table_uuid === undefined) {
      Swal.fire({
        title: "กรุณาเลือก ปีภาคเรียน !",
        icon: "warning",
      })
      return false
    } else if (this.state.approve_date === "" || this.state.approve_date === undefined) {
      Swal.fire({
        title: "กรุณากรอก วันจบการศึกษา !",
        icon: "warning",
      })
      return false
    }
    else {
      return true
    }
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
        const dataURL = canvas.toDataURL("image/jpeg");
        resolve(dataURL);
      };
      img.onerror = () => reject(new Error("Failed to load the image"));
      img.src = url;
    });
  };

  ftclassroom = (item) => {
    this.setState({}, async () => {
      let classroomData = await classroom_model.getClassroomBy({
        year_class_table_uuid: item,
      })
      this.setState({
        classroomData: classroomData.data,
      })
    })
  }

  fetchStudentData = () => {
    this.setState({ loading: true }, async () => {
      const { year_class_table_uuid, classroom_table_uuid } = this.state;
      let exportPP3Data = await export_PP3_model.getExportPP3By({
        year_class_table_uuid: year_class_table_uuid,
        classroom_table_uuid: classroom_table_uuid,
      });
      let export_credit = await number_pp3_model.getExportPP3CreditBy();
      let yearClassData = await year_class_model.getYearClassBy();
      let academicYearData = await academic_year_model.getAcademicYearBy();
      let year_now = new Date().getFullYear() + 543;
      let month_now = new Date().getMonth() + 1;
      let day_now = new Date().getDate();
      let school = await school_model.getSchoolById({ school_table_uuid: check_school_table_uuid })
      let today = new Date(year_now + "-" + month_now + "-" + day_now);
      let {
        school_name,
        tambons_name,
        amphures_name,
        area,
        provinces_name
      } = school.data[0] || {}
      let analysis = await number_pp3_model.getMaxReadAnalysis()

      let pp3data =
        exportPP3Data.data.map(item => ({
          ...item,
          read_analysis: (analysis.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).read_analysis,
          characteristics: (analysis.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).characteristics,
          credit_sum: (export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).credit_sum,
          credit_cal: (export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).credit_cal,
          activity_cal: (export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).activity_sum == (export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).activity_cal,
          avg: parseFloat((export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).multiply) / parseFloat((export_credit.data.find(val => item.student_table_uuid === val.student_table_uuid) || {}).credit_sum),
        }))

      let number_pp3 = await number_pp3_model.getNumberPP3By()
      this.setState({
        school_name1: school_name,
        tambons_name1: tambons_name,
        amphures_name1: amphures_name,
        area1: area,
        provinces_name1: provinces_name,
        number_pp3: number_pp3.data,
        exportPP3Data: pp3data.filter(item => (item.credit_sum == item.credit_cal && item.credit_sum > 0 && !isNaN(item.avg)) || (item.year_class_name == 'มัธยมศึกษาปีที่ 3' && item.year_class_name == 'มัธยมศึกษาปีที่ 6')),
        export_credit: export_credit.data,
        yearClassData: yearClassData.data.filter(item => item.year_class_name === 'มัธยมศึกษาปีที่ 3' || item.year_class_name === 'มัธยมศึกษาปีที่ 6'),
        academicYearData: academicYearData.data,
        enumNationality: Enum.enum_nationality,
        yearNowEnd: dateFormat.toFormat(today, "YYYY"),
        loading: false,
      });
    });

  }
 parentHandle = async (uuid) => {
  let parent = await parent_model.getParentBy({ref_uuid : uuid})
  return parent.data.map((row) => {
        if(row.parent_type == "1"){
          return  row.title + row.first_name + " " + row.last_name
        } else if(row.parent_type == "2"){
          return   row.title + row.first_name + " " + row.last_name
        }
        else{
          return ''
        }
      })

 }
  // set row col data pdfmake
  FunctionSetDataPage1 = (item) => {
    //ฟังก์ชันเพิ่ม row col table pdfmake
    let content = [];
    if (item.page == "0" && item.page != "" && item.page != null) {
      for (let j = 0; j <= 9; j++) {
        content.push([
          { text: `${item["student_code_" + j] != "" && item["student_code_" + j] != null ? j + 1 : " "}`, alignment: "center", rowSpan: 2, },
          { text: `${item["student_code_" + j] != "" && item["student_code_" + j] != null ? item["student_code_" + j] : " "}`, alignment: "center", },
          { text: `${item["number_data_" + j] != "" && item["number_data_" + j] != null ? item["number_data_" + j] : " "}`, alignment: "center", },
          { text: `${item["number_no_" + j] != "" && item["number_no_" + j] != null ? item["number_no_" + j] : " "}`, rowSpan: 2, alignment: "center", },
          { text: `${item["first_name_" + j] != "" && item["first_name_" + j] != null ? item["first_name_" + j] : " "}`, alignment: "center", },
          { text: `${item["birthday_day_month_" + j] != "" && item["birthday_day_month_" + j] != null ? item["birthday_day_month_" + j] : " "}`, alignment: "center", },
          { text: `${item["name_parent_1_" + j] != "" && item["name_parent_1_" + j] != null ? item["name_parent_1_" + j] : " "}`, alignment: "center", },
          { text: `${item["credit_sum_" + j] != "" && item["credit_sum_" + j] != null ? item["credit_sum_" + j] : " "}`, alignment: "center", },
          { text: `${item["read_analysis_" + j] != "" && item["read_analysis_" + j] != null ? item["read_analysis_" + j] : " "}`, rowSpan: 2, alignment: "center", },
          { text: `${item["characteristics_" + j] != "" && item["characteristics_" + j] != null ? item["characteristics_" + j] : " "}`, rowSpan: 2, alignment: "center", },
          { text: `${item["activity_cal_" + j] != "" && item["activity_cal_" + j] == true ? 'ผ่าน' : item["activity_cal_" + j] == false ? 'ไม่ผ่าน' : ''}`, rowSpan: 2, alignment: "center", },
          { text: `${item["description_" + j] != "" && item["description_" + j] != null ? item["description_" + j] : " "}`, rowSpan: 2, alignment: "center", },
        ]);
        content.push([
          {},
          { text: `${item["id_card_" + j] != "" && item["id_card_" + j] != null ? item["id_card_" + j] : " "}`, alignment: "center", },
          { text: `${item["number_no1_" + j] != "" && item["number_no1_" + j] != null ? item["number_no1_" + j] : " "}`, alignment: "center", },
          { text: "\n", rowSpan: 2 },
          { text: `${item["last_name_" + j] != "" && item["last_name_" + j] != null ? item["last_name_" + j] : " "}`, alignment: "center", },
          { text: `${item["birthday_year_" + j] != "" && item["birthday_year_" + j] != null ? item["birthday_year_" + j] : " "}`, alignment: "center", },
          { text: `${item["name_parent_2_" + j] != "" && item["name_parent_2_" + j] != null ? item["name_parent_2_" + j] : " "}`, alignment: "center", },
          { text: `${item["avg_" + j] != "" && item["avg_" + j] != null ? item["avg_" + j] : " "}`, alignment: "center", },
          {},
          {},
          {},
          {},
        ]);
      }
    }
    return content;
  };

  // set row col data pdfmake
  FunctionSetDataPage2 = (item) => {
    //ฟังก์ชันเพิ่ม row col table pdfmake
    let content = [];
    if (item.page != "" && item.page != null && item.page >= 1) {
      for (let j = 0; j <= 9; j++) {
        content.push(
          [
            { text: `${item["student_code_" + item.page.toString() + j.toString()] != "" && item["student_code_" + item.page.toString() + j.toString()] != null ? item.page.toString() + j.toString() : " "}`, alignment: "center", rowSpan: 2, },
            { text: `${item["student_code_" + item.page.toString() + j.toString()] != "" && item["student_code_" + item.page.toString() + j.toString()] != null ? item["student_code_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["number_data_" + item.page.toString() + j.toString()] != "" && item["number_data_" + item.page.toString() + j.toString()] != null ? item["number_data_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["number_no_" + item.page.toString() + j.toString()] != "" && item["number_no_" + item.page.toString() + j.toString()] != null ? item["number_no_" + item.page.toString() + j.toString()] : " "}`, rowSpan: 2, alignment: "center", },
            { text: `${item["first_name_" + item.page.toString() + j.toString()] != "" && item["first_name_" + item.page.toString() + j.toString()] != null ? item["first_name_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["birthday_day_month_" + item.page.toString() + j.toString()] != "" && item["birthday_day_month_" + item.page.toString() + j.toString()] != null ? item["birthday_day_month_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["name_parent_1_" + item.page.toString() + j.toString()] != "" && item["name_parent_1_" + item.page.toString() + j.toString()] != null ? item["name_parent_1_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["credit_sum_" + item.page.toString() + j.toString()] != "" && item["credit_sum_" + item.page.toString() + j.toString()] != null ? item["credit_sum_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["read_analysis_" + item.page.toString() + j.toString()] != "" && item["read_analysis_" + item.page.toString() + j.toString()] != null ? item["read_analysis_" + item.page.toString() + j.toString()] : " "}`, rowSpan: 2, alignment: "center", },
            { text: `${item["characteristics_" + item.page.toString() + j.toString()] != "" && item["characteristics_" + item.page.toString() + j.toString()] != null ? item["characteristics_" + item.page.toString() + j.toString()] : " "}`, rowSpan: 2, alignment: "center", },
            { text: `${item["activity_cal_" + item.page.toString() + j.toString()] != "" && item["activity_cal_" + item.page.toString() + j.toString()] == true ? 'ผ่าน' : item["activity_cal_" + item.page.toString() + j.toString()] == false ? 'ไม่ผ่าน' : ''}`, rowSpan: 2, alignment: "center", },
            { text: `${item["description_" + item.page.toString() + j.toString()] != "" && item["description_" + item.page.toString() + j.toString()] != null ? item["description_" + item.page.toString() + j.toString()] : " "}`, rowSpan: 2, alignment: "center", },
          ]);
        content.push(
          [
            {},
            { text: `${item["id_card_" + item.page.toString() + j.toString()] != "" && item["id_card_" + item.page.toString() + j.toString()] != null ? item["id_card_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["number_no1_" + item.page.toString() + j.toString()] != "" && item["number_no1_" + item.page.toString() + j.toString()] != null ? item["number_no1_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            {},
            { text: `${item["last_name_" + item.page.toString() + j.toString()] != "" && item["last_name_" + item.page.toString() + j.toString()] != null ? item["last_name_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["birthday_year_" + item.page.toString() + j.toString()] != "" && item["birthday_year_" + item.page.toString() + j.toString()] != null ? item["birthday_year_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["name_parent_2_" + item.page.toString() + j.toString()] != "" && item["name_parent_2_" + item.page.toString() + j.toString()] != null ? item["name_parent_2_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            { text: `${item["avg_" + item.page.toString() + j.toString()] != "" && item["avg_" + item.page.toString() + j.toString()] != null ? item["avg_" + item.page.toString() + j.toString()] : " "}`, alignment: "center", },
            {},
            {},
            {},
            {},
          ]);
      }
    }
    return content;
  };

  PDF = async () => {
    let base64Garuda = await this.imageToBase64(Garuda);
    if (this.state.newDataPDF != "") {
      let contentPDF = [];
      let docDefinition;
      this.state.newDataPDF.forEach((item, index) => {
        if (item.page == "0" && item.page != "" && item.page != null) {
          contentPDF.push([
            {
              image: base64Garuda,
              width: 30,
              height: 35,
              margin: [20, 20, 0, 10],
            },
            {
              text:
                "กระทรวงศึกษาธิการ  แบบรายงานผู้สำเร็จการศึกษาตามหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน " + "ระดับมัธยมศึกษาตอนต้น" +
                this.state.level_student +
                "                                                                                                                                " +
                "ปพ.3 : " + this.state.pp_type,
              margin: [45, -49, 0, 0],
              fontSize: 15,
              alignment: "center",
              bold: true,
            },
            {
              text: [
                {
                  text: `สำเร็จการศึกษาภาคเรียนที่             ${this.state.academic_year_term ? this.state.academic_year_term : "-"}              `,
                  bold: true,
                  margin: [50, 15, 0, 0],
                  fontSize: 13,
                },

                {
                  text: `ปีการศึกษา              ${this.state.academic_year_name ? this.state.academic_year_name : "-"}                  `,
                  bold: true,
                  margin: [50, 15, 0, 0],
                  fontSize: 13,
                },
                {
                  text: `โรงเรียน              ${this.state.school_name ? this.state.school_name : "-"}                                                                                                                                                                                                 `,
                  bold: true,
                  margin: [50, 15, 0, 0],
                  fontSize: 13,
                },
                // { text: "หน้า   1", bold: true },
              ],
              margin: [50, 15, 0, 0],
              fontSize: 13,
              bold: true,
            },
            {
              text: [
                {
                  text: `ตำบล/แขวง           ${this.state.tambons_name1 ? this.state.tambons_name1 : "-"}               `,
                  bold: true,
                },
                {
                  text: `อำเภอ/เขต         ${this.state.amphures_name1 ? this.state.amphures_name1 : "-"}              `,
                  bold: true,
                },
                {
                  text: `จังหวัด               ${this.state.provinces_name1 ? this.state.provinces_name1 : "-"}                 `,
                  bold: true,
                },
                {
                  text: `สำนักงานเขตพื้นที่การศึกษา        ${this.state.area1 ? this.state.area1 : "-"}                      `,
                  bold: true,
                },
              ],
              margin: [50, 0, 0, 0],
              fontSize: 13,
              bold: true,
            },
            {
              text: [
                {
                  text: `หน้าที่   1`,
                  bold: true,
                },
              ],
              margin: [1085, -25, 0, 25],
              fontSize: 13,
              bold: true,
            },
            {
              margin: [0, 5, 0, 0],
              table: {
                height: [
                  33, 33, "*", "*", "*", "*", "*", "*", "*", "*",
                  "*", "*", "*", "*", "*", "*", "*", "*", "*", "*",
                  "*", "*",
                ],
                widths: [
                  47, 97, 67, 50, 110, 75, 135, 105, 75, 75,
                  75, 98
                ],
                body: [
                  [
                    { text: "ลำดับที่", alignment: "center", fontSize: 12, bold: true, rowSpan: 2 },
                    { text: "เลขประจำตัวนักเรียน", alignment: "center", fontSize: 12, bold: true },
                    { text: "ชุดที่ ปพ.1 : " + `${this.state.pp_type != "" ? this.state.pp_type : " "}`, alignment: "center", fontSize: 12, bold: true },
                    { text: "เลขที่\nปพ.2:" + `${this.state.pp_type != "" ? this.state.pp_type : " "}`, alignment: "center", fontSize: 12, bold: true, rowSpan: 2 },
                    { text: "ชื่อนักเรียน", alignment: "center", fontSize: 12, bold: true },
                    { text: "วันที่ เดือน", alignment: "center", fontSize: 12, bold: true },
                    { text: "ชื่อ-นามสกุล บิดา", alignment: "center", fontSize: 12, bold: true },
                    { text: "จำนวนหน่วยกิต\nรายวิชาพื้เรียน/ที่ได้", alignment: "center", fontSize: 12, bold: true },
                    {
                      text: "ผลการประเมิน\nการอ่าน\nการอ่านคิด\nวิเคราะห์\nและเรียน",
                      alignment: "center",
                      fontSize: 12,
                      bold: true,
                      rowSpan: 2,
                    },
                    {
                      text: "ผลการประเมิน\nคุณลักษณั\nอันพึงประสงค์",
                      alignment: "center",
                      fontSize: 12,
                      bold: true,
                      rowSpan: 2,
                    },
                    {
                      text: "ผลการประเมิน\nกิจกรรมพัฒนา\nผู้เรียน",
                      alignment: "center",
                      fontSize: 12,
                      bold: true,
                      rowSpan: 2,
                    },
                    { text: "หมายเหตุ", alignment: "center", fontSize: 12, bold: true, rowSpan: 2 },
                  ],
                  [
                    {},
                    { text: "เลขประจำตัวประชาชน", alignment: "center", fontSize: 12, bold: true },
                    { text: "เลข ปพ.1 : " + `${this.state.pp_type != "" ? this.state.pp_type : " "}`, alignment: "center", fontSize: 12, bold: true },
                    {},
                    { text: "ชื่อสกุลนักเรียน", alignment: "center", fontSize: 12, bold: true },
                    { text: "ปีเกิด", alignment: "center", fontSize: 12, bold: true },
                    { text: "ชื่อ-สกุล มารดา", alignment: "center", fontSize: 12, bold: true },
                    { text: "ผลการเรียนเฉลี่ย\nตลอดหลักสูตร", alignment: "center", fontSize: 12, bold: true },
                    {},
                    {},
                    {},
                    {},
                  ],
                  ...this.FunctionSetDataPage1(item),
                ],
              },
              layout: {
                hLineStyle: function (i, node) {
                  if (i === 0 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 1 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 2 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 4 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 6 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 8 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 10 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 12 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 14 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 16 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 18 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 20 || i === node.table.body.length) {
                    return null;
                  }
                  return { dash: { length: 10, space: 2 } };
                },
              },
            },
            { text: "จำนวนผู้สำเร็จการศึกษา", margin: [100, 50, 0, 0] },
            {
              table: {
                widths: [50, 50, 70],
                height: [50, 50],
                body: [
                  [
                    { text: "ชาย", alignment: "center" },
                    { text: "หญิง", alignment: "center" },
                    { text: "รวม", alignment: "center" },
                  ],
                  [
                    {
                      text: `${this.state.total_gender_man != "" ? this.state.total_gender_man : "-"}`,
                      alignment: "center",
                    },
                    {
                      text: `${this.state.total_gender_female != "" ? this.state.total_gender_female : "-"}`,
                      alignment: "center",
                    },
                    {
                      text: `${this.state.total_gender_sum != "" ? this.state.total_gender_sum : "-"}`,
                      alignment: "center",
                    },
                  ],
                ],
              },
              margin: [50, 0, 0, 0],
            },
            {
              text: "..............................................................",
              margin: [310, -42, 0, 0],
            },
            { text: "ผู้เขียน/ผู้พิมพ์", margin: [440, -15, 0, 0] },
            {
              text: "..............................................................",
              margin: [310, 4, 0, 0],
            },
            { text: "ผู้ทาน", margin: [440, -15, 0, 0] },
            {
              text: "..............................................................",
              margin: [310, 4, 0, 0],
            },
            { text: "ผู้ตรวจ", margin: [440, -15, 0, 0] },
            {
              text: "..............................................................",
              margin: [310, 4, 0, 0],
            },
            { text: "นายทะเบียน", margin: [440, -15, 0, 0] },
            { text: "อนุมัติการจบหลักสูตร", margin: [900, -70, 0, 0] },
            {
              text: "..............................................................",
              margin: [875, 10, 0, 0],
            },
            {
              text: "(............................................................)",
              margin: [875, 0, 0, 0],
            },
            { text: "ผู้อำนวยการ/อาจารย์ใหญ่/ครูใหญ่", margin: [883, -2, 0, 0] },
            {
              text: "วันที่.................................................................",
              margin: [865, 0, 0, 0],
            },
          ]);
        }

        if (item.page != "" && item.page != null && item.page >= 1) {
          contentPDF.push([
            {
              text: [
                {
                  text:
                    `ปพ.3 :  ${this.state.pp_type}`,
                  bold: true,
                },
              ],
              margin: [1085, 10, 0, 0],
              fontSize: 15,
              pageBreak: "before",
              bold: true,
            },
            {
              text: [
                {
                  text:
                    `แบบรายงานสำเร็จการศึกษา  ภาคเรียนที่   ${this.state.academic_year_term ? this.state.academic_year_term : "-"}         ปีการศึกษา    ${this.state.academic_year_name ? this.state.academic_year_name : "-"} `,
                  bold: true,
                },
              ],
              margin: [0, 10, 0, 0],
              fontSize: 15,
              alignment: "center",
              bold: true,
            },
            {
              text: [
                {
                  text: `หน้าที่   ${item.page != "" && item.page != null ? parseInt(item.page) + 1 : "-"}`,
                  bold: true,
                },
              ],
              margin: [1070, 0, 0, 0],
              fontSize: 15,
              bold: true,
            },
            {
              margin: [0, 30, 0, 0],
              table: {
                height: [
                  33, 33, "*", "*", "*", "*", "*", "*", "*", "*",
                  "*", "*", "*", "*", "*", "*", "*", "*", "*", "*",
                  "*", "*",
                ],
                widths: [
                  47, 97, 67, 50, 110, 75, 135, 105, 75, 75,
                  75, 98
                ],
                body: [
                  [
                    { text: "ลำดับที่", alignment: "center", fontSize: 12, bold: true, rowSpan: 2 },
                    { text: "เลขประจำตัวนักเรียน", alignment: "center", fontSize: 12, bold: true },
                    { text: "ชุดที่ ปพ.1 : " + `${this.state.pp_type != "" ? this.state.pp_type : " "}`, alignment: "center", fontSize: 12, bold: true },
                    { text: "เลขที่\nปพ.2: " + `${this.state.pp_type != "" ? this.state.pp_type : " "}`, alignment: "center", fontSize: 12, bold: true, rowSpan: 2 },
                    { text: "ชื่อนักเรียน", alignment: "center", fontSize: 12, bold: true },
                    { text: "วันที่ เดือน", alignment: "center", fontSize: 12, bold: true },
                    { text: "ชื่อ-นามสกุล บิดา", alignment: "center", fontSize: 12, bold: true },
                    { text: "จำนวนหน่วยกิต\nรายวิชาพื้นฐาน/เพิ่มเติมที่ได้", alignment: "center", fontSize: 12, bold: true },
                    {
                      text: "ผลการประเมิน\nการอ่าน\nการอ่านคิด\nวิเคราะห์\nและเรียน",
                      alignment: "center",
                      fontSize: 12,
                      bold: true,
                      rowSpan: 2,
                    },
                    {
                      text: "ผลการประเมิน\nคุณลักษณะ\nอันพึงประสงค์",
                      alignment: "center",
                      fontSize: 12,
                      bold: true,
                      rowSpan: 2,
                    },
                    {
                      text: "ผลการประเมิน\nกิจกรรมพัฒนา\nผู้เรียน",
                      alignment: "center",
                      fontSize: 12,
                      bold: true,
                      rowSpan: 2,
                    },
                    { text: "หมายเหตุ", alignment: "center", fontSize: 12, bold: true, rowSpan: 2 },
                  ],
                  [
                    {},
                    { text: "เลขประจำตัวประชาชน", alignment: "center", fontSize: 12, bold: true },
                    { text: "เลข ปพ.1 : " + `${this.state.pp_type != "" ? this.state.pp_type : " "}`, alignment: "center", fontSize: 12, bold: true },
                    {},
                    { text: "ชื่อสกุลนักเรียน", alignment: "center", fontSize: 12, bold: true },
                    { text: "ปีเกิด", alignment: "center", fontSize: 12, bold: true },
                    { text: "ชื่อ-สกุล มารดา", alignment: "center", fontSize: 12, bold: true },
                    { text: "ผลการเรียนเฉลี่ย\nตลอดหลักสูตร", alignment: "center", fontSize: 12, bold: true },
                    {},
                    {},
                    {},
                    {},
                  ],
                  ...this.FunctionSetDataPage2(item),
                ],
              },
              layout: {
                hLineStyle: function (i, node) {
                  if (i === 0 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 1 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 2 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 4 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 6 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 8 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 10 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 12 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 14 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 16 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 18 || i === node.table.body.length) {
                    return null;
                  }
                  if (i === 20 || i === node.table.body.length) {
                    return null;
                  }
                  return { dash: { length: 10, space: 2 } };
                },
              },
            },
            // {
            //   text: `${this.state.academic_year_term != "" && this.state.academic_year_term != null
            //     ? this.state.academic_year_term
            //     : "-"
            //     }`,
            //   margin: [366, -453, 0, 0],
            //   fontSize: 15,
            //   bold: true,
            // },
            // {
            //   text: `${this.state.academic_year_name != "" && this.state.academic_year_name != null
            //     ? this.state.academic_year_name
            //     : "-"
            //     }`,
            //   margin: [490, -16.5, 0, 0],
            //   fontSize: 15,
            //   bold: true,
            // },
            // {
            //   text: `${item.page != "" && item.page != null ? parseInt(item.page) + 1 : "-"}`,
            //   margin: [1099, -130, 0, 0],
            //   fontSize: 15,
            //   bold: true,
            // },

          ]);
        }
        docDefinition = {
          pageSize: "A3",
          pageMargins: [30, 20, 20, 10],
          pageOrientation: "landscape",
          content: contentPDF,
          styles: {},
          defaultStyle: {
            // alignment: 'justify',
            font: "THSarabun",
            fontSize: 12,
          },
        };
      });
      if (docDefinition != "") {
        let pdfDocGenerator = pdfMake.createPdf(docDefinition);
        // pdfDocGenerator.download(`${e.first_name}-${e.last_name}` + "-ปพ3.pdf");
        pdfDocGenerator.open();
      }
    }
  };

  exportPDF = async (rowData,e) => {
    this.setState({
      uuidCheckLoad: [],
      newDataPDF: [],
      graduation_date_show: " ",
      total_gender_female: 0,
      total_gender_man: 0,
      total_gender_sum: 0,
    });
    if (rowData != "") {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันออกแบบรายงานผู้สำเร็จการศึกษา ปพ.3",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            if (
              rowData != "" &&
              this.state.export_date_pp3 != "" &&
              this.state.academic_year_table_uuid != ""
            ) {
              Swal.fire({
                title: "ออกแบบรายงานผู้สำเร็จการศึกษา ปพ.3 สำเร็จ !",
                text: " ",
                icon: "success",
                showConfirmButton: false,
                timer: 3000,
              }).then((v) => {
                if (rowData != "") {
                  this.onDownload(e, rowData);
                  // if ((index + 1) == this.state.newDataStudent.length && this.state.uuidCheckLoad != "" && this.state.uuidCheckLoad != null) {
                  //   let res = await export_PP1_model.updateExportStudentStatusBy({
                  //     studentObject: this.state.uuidCheckLoad,
                  //   }).then((v) => {
                  //     this._fetchData();
                  //   });
                  // }
                  const res = export_PP3_model.updateExportPP3StudentStatusBy({
                    studentObject: rowData,
                  })

                  let coute_page = 0;
                  rowData.forEach(async(item, index) => {
                    let name_parent_1 = ""
                    let name_parent_2 = ""
                    // 

                    // เช็คค่าว่าง
                    if (!this.state.newDataPDF) {
                      this.state.newDataPDF = {};
                    }
                    if (!this.state.newDataPDF[coute_page]) {
                      this.state.newDataPDF[coute_page] = {};
                    }
                    let monthShow = "";
                    let sexShow = "";
                    let sexType = "";
                    if (this.state.academic_year_table_uuid != "" && this.state.academic_year_table_uuid != null) {
                      const academicYearData = this.state.academicYearData.filter(
                        (e) => e.academic_year_table_uuid == this.state.academic_year_table_uuid
                      );
                      this.setState({
                        academic_year_name: academicYearData[0].academic_year_name,
                        academic_year_term: academicYearData[0].academic_year_term,
                        school_name: academicYearData[0].school_name.substring(
                          8,
                          academicYearData[0].school_name.length
                        ),
                        //   tambons_name: rowData[0].tambons_name,
                        //   amphures_name: rowData[0].amphures_name,
                        //   provinces_name: rowData[0].provinces_name,
                      });
                    } else {

                    }
                    if (item.year_class_name != "" && item.year_class_name != null) {
                      if (item.year_class_name.substring(0, 5) == "มัธยม") {
                        if (
                          item.year_class_name.substring(
                            item.year_class_name.length - 1,
                            item.year_class_name.length
                          ) == "3"
                        ) {
                          this.setState({
                            pp_type: "บ",
                            level_student: "ระดับมัธยมศึกษาตอนต้น",
                          });
                        } else if (
                          item.year_class_name.substring(
                            item.year_class_name.length - 1,
                            item.year_class_name.length
                          ) == "6"
                        ) {
                          this.setState({
                            pp_type: "พ",
                            level_student: "ระดับมัธยมศึกษาตอนปลาย",
                          });
                        }
                      } else if (item.year_class_name.substring(0, 5) == "ประถม") {
                        this.setState({
                          pp_type: "ป",
                          level_student: "ระดับประถมศึกษา",
                        });
                      }
                    }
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

                      monthShow = this.state.MonthThai.filter((e) => e.id == parseInt(item.birthday.substring(5, 7)));

                      if (item.gender === "1") {
                        this.setState({
                          total_gender_man: (this.state.total_gender_man += 1),
                          total_gender_sum: (this.state.total_gender_sum += 1),
                        });
                        if (years >= "15") {
                          sexShow = "นาย";
                          sexType = "ชาย";
                        } else {
                          sexShow = "เด็กชาย";
                          sexType = "ชาย";
                        }
                      } else if (item.gender === "2") {
                        this.setState({
                          total_gender_female: (this.state.total_gender_female += 1),
                          total_gender_sum: (this.state.total_gender_sum += 1),
                        });
                        if (years >= "15") {
                          sexShow = "นางสาว";
                          sexType = "หญิง";
                        } else {
                          sexShow = "เด็กหญิง";
                          sexType = "หญิง";
                        }
                      } else if (item.gender === "3") {
                        this.setState({
                          total_gender_sum: (this.state.total_gender_sum += 1),
                        });
                        sexShow = "ไม่ระบุเพศ";
                        sexType = "ไม่ระบุ";
                      }
                    }
                    if (this.state.export_date_pp3 != "") {
                      const { export_date_pp3 } = this.state;
                      let monthGraduation = this.state.MonthThai.filter((e) => e.id == parseInt(export_date_pp3.substring(5, 7)));
                      let date_graduation_date = export_date_pp3.substring(8, export_date_pp3.length) + " " + monthGraduation[0].name + " " + export_date_pp3.substring(0, 4)
                      this.setState({
                        graduation_date_show: date_graduation_date,
                      })

                    }
                    // set data
                    this.state.newDataPDF[coute_page]["student_code_" + index] = item.student_code;
                    this.state.newDataPDF[coute_page]["id_card_" + index] = item.id_card;
                    this.state.newDataPDF[coute_page]["number_data_" + index] = item.number_data;
                    this.state.newDataPDF[coute_page]["number_no_" + index] = item.number_no;
                    this.state.newDataPDF[coute_page]["number_no1_" + index] = item.number_no1;
                    this.state.newDataPDF[coute_page]["read_analysis_" + index] = item.read_analysis;
                    this.state.newDataPDF[coute_page]["credit_sum_" + index] = (item.credit_sum + '/' + item.credit_cal) ? (item.credit_sum + '/' + item.credit_cal) : '';
                    this.state.newDataPDF[coute_page]["activity_cal_" + index] = item.activity_cal;
                    this.state.newDataPDF[coute_page]["avg_" + index] = Number.parseFloat(item.avg).toFixed(2);
                    this.state.newDataPDF[coute_page]["characteristics_" + index] = item.characteristics;
                    this.state.newDataPDF[coute_page]["description_" + index] = item.description;
                    this.state.newDataPDF[coute_page]["first_name_" + index] = sexShow + item.first_name;
                    this.state.newDataPDF[coute_page]["last_name_" + index] = item.last_name;
                    this.state.newDataPDF[coute_page]["birthday_day_month_" + index] =
                      parseInt(item.birthday.substring(8, item.birthday.length)) +
                      " " +
                      `${monthShow[0].name != "" && monthShow[0].name != null ? monthShow[0].name : " "}`;
                    this.state.newDataPDF[coute_page]["birthday_year_" + index] = (parseInt(item.birthday.substring(0, 4))).toString();
                    this.state.newDataPDF[coute_page]["name_parent_1_" + index] = item.name_parent_1;
                    this.state.newDataPDF[coute_page]["name_parent_2_" + index] = item.name_parent_2;
                    // set page
                    if (rowData.length < 10) {
                      if (!this.state.newDataPDF) {
                        this.state.newDataPDF = {};
                      }
                      if (!this.state.newDataPDF[coute_page]) {
                        this.state.newDataPDF[coute_page] = {};
                      }
                      this.state.newDataPDF[coute_page]["page"] = "0";
                    } else if ((index + 1) % 10 == 0 && rowData.length >= 10) {
                      if (!this.state.newDataPDF) {
                        this.state.newDataPDF = {};
                      }
                      if (!this.state.newDataPDF[coute_page]) {
                        this.state.newDataPDF[coute_page] = {};
                      }

                      this.state.newDataPDF[coute_page]["page"] = `${coute_page == 0 ? "0" : coute_page}`;
                      coute_page += 1;
                    } else if (rowData.length % 10 != 0 && index + 1 == rowData.length && rowData.length >= 10) {
                      if (!this.state.newDataPDF) {
                        this.state.newDataPDF = {};
                      }
                      if (!this.state.newDataPDF[coute_page]) {
                        this.state.newDataPDF[coute_page] = {};
                      }
                      this.state.newDataPDF[coute_page]["page"] = `${coute_page == 0 ? "0" : coute_page}`;
                    }
                  });
                  this.setState(
                    {
                      loading: false,
                    },
                    () => {
                      this.PDF();
                    }
                  );
                }
              });
            } else if (this.state.academic_year_table_uuid == "") {
              Swal.fire({
                title: "เกิดข้อผิดพลาด !",
                text: "กรุณาเลือก ปีภาคเรียน !",
                icon: "warning",
              });
            } else if (this.state.export_date_pp3 == "") {
              Swal.fire({
                title: "เกิดข้อผิดพลาด !",
                text: "กรุณากรอก วันที่ออกปพ.3 !",
                icon: "warning",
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
                    icon: "warning",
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
      let { export_credit, academicYearData } = this.state

      let exportPP3Data = await export_PP3_model.getExportPP3By({
        year_class_table_uuid: item,

      });
      let school = await school_model.getSchoolById({ school_table_uuid: check_school_table_uuid })

      let new_data = exportPP3Data.data.map(item => ({
        ...item,
        credit_sum: (export_credit.find(val => item.student_table_uuid === val.student_table_uuid) || {}).credit_sum,
        credit_cal: (export_credit.find(val => item.student_table_uuid === val.student_table_uuid) || {}).credit_cal,
        activity_cal: (export_credit.find(val => item.student_table_uuid === val.student_table_uuid) || {}).activity_sum == (export_credit.find(val => item.student_table_uuid === val.student_table_uuid) || {}).activity_cal,
        avg: parseFloat((export_credit.find(val => item.student_table_uuid === val.student_table_uuid) || {}).multiply) / parseFloat((export_credit.find(val => item.student_table_uuid === val.student_table_uuid) || {}).credit_sum),
      }));

      this.setState({

        exportPP3Data: new_data.filter(item => item.credit_sum == item.credit_cal && item.credit_sum > 0 && !isNaN(item.avg)),
        academic_year_name: academicYearData.find(item => item.academic_year_name).academic_year_name,
        academic_year_term: academicYearData.find(item => item.academic_year_term).academic_year_term,
        loading: false,
      });
    });
  };

  render() {
    // this.exportPDF(this.state.asset);
    let itemsPDF = [];
    if (this.state.selectedCustomers != "") {
      itemsPDF.push({
        label: "Download PDF1",
        icon: " ",
        command: () => {
          this.exportPDF(this.state.selectedCustomers);
        },
      });
    }
    if (this.state.selectedCustomers != "") {
      itemsPDF.push({
        label: "Download PDF2",
        icon: " ",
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
        <Button
          label="กรองข้อมูล"
          style={{ height: "2.5rem" }}
          className={" p-inputtext-sm ml-2"}
          icon="pi pi-search"
          severity="warning"
          onClick={(e) => this.setState({ CheckStudent: true })}
        />
        <Dialog
          header="กรองรายชื่อนักเรียน"
          visible={this.state.CheckStudent}
          style={{ width: "30vw" }}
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
                          classroom_table_uuid: null
                        });
                        if (
                          e.target.value === "" ||
                          e.target.value === null ||
                          e.target.value === undefined ||
                          e.target.value === "undefined"
                        ) {
                          this.setState({ classroom_table_uuid: null });
                        }
                        this.ftclassroom(e.target.value)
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
                  <label className="font-bold block mb-2">ห้องเรียน</label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-0 p-inputtext-sm  mr-2 col-12"}
                      value={this.state.classroom_table_uuid || ""}
                      onChange={(e) => {
                        this.setState({ classroom_table_uuid: e.target.value });
                      }}
                      options={this.state.classroomData}
                      optionLabel="classroom_name"
                      // optionLabel={(option) => {option.year_class_name}}
                      optionValue="classroom_table_uuid"
                      placeholder="ห้องเรียน"
                      showClear
                      disabled={this.state.year_class_table_uuid == "" || this.state.year_class_table_uuid == null || this.state.year_class_table_uuid == undefined || this.state.year_class_table_uuid == "undefined"}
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
                })
              }}
            />
          </div>
        </Dialog>
        {
          this.state.selectedCustomers == "" || this.state.selectedCustomers == null || this.state.selectedCustomers == undefined || this.state.selectedCustomers == "undefined" ?
            <Button
              label="เพิ่มเลขที่ ปพ"
              style={{ height: "2.5rem", marginLeft: "1rem" }}
              className={" p-inputtext-sm"}
              severity=""
              onClick={(e) => this.setState({ BCeckStudent: true })}
              disabled
            />
            :
            <Button
              label="เพิ่มเลขที่ ปพ"
              style={{ height: "2.5rem", marginLeft: "1rem" }}
              className={" p-inputtext-sm"}
              severity=""
              onClick={(e) => this.setState({ BCeckStudent: true })}
            />
        }
        <Dialog
          header="จัดการเลข ปพ."
          visible={this.state.BCeckStudent}
          style={{ width: "30vw" }}
          onHide={() =>
            this.setState({
              BCeckStudent: false,
            })
          }
        >
          <Row>
            <Col md={12}>
              <Row>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    เลือกปีภาคเรียน <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm"}
                      value={this.state.academic_year_table_uuid || ""}
                      onChange={(e) => {
                        this.setState({ academic_year_table_uuid: e.target.value });
                      }}
                      options={this.state.academicYearData}
                      // optionLabel="year_class_name"
                      optionLabel={(option) => `${option.academic_year_name + "/" + option.academic_year_term}`}
                      optionValue="academic_year_table_uuid"
                      placeholder="เลือกปีภาคเรียน"
                      showClear
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    วันที่จบการศึกษา <span style={{ color: "red" }}>*</span>
                  </label>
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
                      className="p-inputtext-sm "
                      calendar={thai}
                      locale={thai_th}
                      placeholder="วัน/เดือน/ปี จบการศึกษา"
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
                        }, () => console.log());
                      }}
                      calendarPosition="bottom-center"
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    ปพ.1 ชุดที่ <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.number_data || ""}
                      onChange={(e) =>
                        this.setState({ number_data: e.target.value })
                      }
                      placeholder="ปพ.1 ชุดที่"
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    เลขที่ ปพ.1 <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.number_no1 || ""}
                      onChange={(e) =>
                        this.setState({ number_no1: e.target.value })
                      }
                      placeholder="เลขที่ ปพ.1"
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <label className="font-bold block">
                    เลขที่ ปพ.2 <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.number_no || ""}
                      onChange={(e) =>
                        this.setState({ number_no: e.target.value })
                      }
                      placeholder="เลขที่ ปพ.2"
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
                });
                this._onSubmit(this.state.selectedCustomers)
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
                })
              }
            />
          </div>
        </Dialog>
        {
          this.state.selectedCustomers == "" ||
            this.state.selectedCustomers == null ||
            this.state.selectedCustomers == undefined ||
            this.state.selectedCustomers == "undefined" ?
            <Button
              label="ดาวน์โหลด ปพ.3"
              style={{ height: "2.5rem", width: "13rem" }}
              className={" p-inputtext-sm ml-2"}
              icon="pi pi-download"
              severity="success"
              // onClick={(e) => this.exportPDF(this.state.selectedCustomers)}
              onClick={(e) => this.setState({ BExportPP3: true })}
              disabled
            />
            :
            <Button
              label="ดาวน์โหลด ปพ.3"
              style={{ height: "2.5rem", width: "13rem" }}
              className={" p-inputtext-sm ml-2"}
              icon="pi pi-download"
              severity="success"
              // onClick={(e) => this.exportPDF(this.state.selectedCustomers)}
              onClick={(e) => this.setState({ BExportPP3: true })}
            />
        }
        <Dialog
          header="จัดการเลข ปพ."
          visible={this.state.BExportPP3}
          style={{ width: "30vw" }}
          onHide={() =>
            this.setState({
              BExportPP3: false,
            })
          }
        >
          <Row>
            <Col md={12}>
              <Row>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    เลือกปีภาคเรียน <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm"}
                      value={this.state.academic_year_table_uuid || ""}
                      onChange={(e) => {
                        this.setState({ academic_year_table_uuid: e.target.value });
                      }}
                      options={this.state.academicYearData}
                      // optionLabel="year_class_name"
                      optionLabel={(option) => `${option.academic_year_name + "/" + option.academic_year_term}`}
                      optionValue="academic_year_table_uuid"
                      placeholder="เลือกปีภาคเรียน"
                      showClear
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <label className="font-bold block mb-2">
                    วันที่ออก ปพ.3 <span style={{ color: "red" }}>*</span>
                  </label>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <DatePicker
                      value={dateFormat.toFormat(this.state.export_date_pp3, "DD/MM/YYYY")}
                      style={{
                        height: "2.5rem",
                        width: "100%",
                        backgroundColor: "white",
                      }}
                      className="p-inputtext-sm "
                      calendar={thai}
                      locale={thai_th}
                      placeholder="วัน/เดือน/ปี ออกปพ.3"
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
                          export_date_pp3: e?.format?.("YYYY-MM-DD"),
                        }, () => console.log());
                      }}
                      calendarPosition="bottom-center"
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
                  BExportPP3: false,
                });
                this.exportPDF(this.state.selectedCustomers,e)
              }}
            />
            <Button
              type=""
              severity="danger"
              className={"m-1"}
              label="ยกเลิก"
              onClick={(e) =>
                this.setState({
                  BExportPP3: false,
                })
              }
            />
          </div>
        </Dialog>
        {/* <Dropdown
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
          optionLabel={(option) => `${option.academic_year_name + "/" + option.academic_year_term}`}
          optionValue="academic_year_table_uuid"
          placeholder="เลือกปีภาคเรียน"
          showClear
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
          placeholder="วัน/เดือน/ปี จบการศึกษา"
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
              approve_date: e?.format?.("YYYY-MM-DD"),
            }, () => console.log(this.state.approve_date));
          }}
          calendarPosition="bottom-center"
        />
        <InputText
          type="text"
          style={{ height: "2.5rem", width: "7rem" }}
          className={"p-inputtext-sm col-12 ml-2"}
          inputid="locale-user"
          value={this.state.number_data || ""}
          onChange={(e) =>
            this.setState({ number_data: e.target.value })
          }
          placeholder="ปพ.1 ชุดที่"
        />
        <InputText
          type="text"
          style={{ height: "2.5rem", width: "6rem" }}
          className={"p-inputtext-sm col-12 ml-2"}
          inputid="locale-user"
          value={this.state.number_no1 || ""}
          onChange={(e) =>
            this.setState({ number_no1: e.target.value })
          }
          placeholder="เลขที่ปพ.1"
        />
        <InputText
          type="text"
          style={{ height: "2.5rem", width: "6rem" }}
          className={"p-inputtext-sm col-12 ml-2"}
          inputid="locale-user"
          value={this.state.number_no || ""}
          onChange={(e) =>
            this.setState({ number_no: e.target.value })
          }
          placeholder="เลขที่ปพ.2"
        />
        <Button
          style={{ height: "2.5rem" }}
          type="submit"
          className="min-h-0 ml-2"
          severity="primary"
          label="เพิ่มเลขที่ ปพ."
          onClick={this._onSubmit}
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
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Typography component="div">ออกหลักฐานการศึกษา</Typography>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              ออกแบบรายงานผู้สำเร็จการศึกษา ปพ.3
            </Typography>
          </Breadcrumbs>
          <Card title="ออกแบบรายงานผู้สำเร็จการศึกษา ปพ.3" className={"shadow-3"}>
            <Row>
              <DataTable
                value={this.state?.exportPP3Data}
                tableStyle={{ minWidth: "50rem" }}
                paginator
                dataKey="student_table_uuid"
                rowHover
                selection={this.state.selectedCustomers}
                selectionMode="checkbox"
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
                <Column field="student_code" sortable header="รหัสนักเรียน"></Column>
                <Column field="number_data" sortable header="ชุดที่ ปพ."></Column>
                <Column field="number_no1" sortable header="เลขที่ ปพ.1"></Column>
                <Column field="number_no" sortable header="เลขที่ ปพ.2"></Column>
                <Column field="first_name" sortable header="ชื่อจริง"></Column>
                <Column field="last_name" sortable header="นามสกุล"></Column>
                <Column field="classroom_name" sortable header="ห้องเรียน"></Column>
                <Column field="school_name" sortable header="โรงเรียน"></Column>
              </DataTable>
            </Row>
          </Card>
        </>
      </>
    );
  }
}

export default ViewComponent;
