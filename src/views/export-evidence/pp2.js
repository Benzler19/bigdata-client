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
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading,Enum } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { Row } from "reactstrap";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { ExportPP2Model } from "../../models/export-evidence";
import { StudentModel, YearClassModel } from "../../models/base";
const export_PP2_model = new ExportPP2Model();
const year_class_model = new YearClassModel();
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
      uuidCheckLoad: [],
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
      let exportPP2Data = await export_PP2_model.getExportPP2By();
      let yearClassData = await year_class_model.getYearClassBy();
      let year_now = new Date().getFullYear() + 543;
      let month_now = new Date().getMonth() + 1;
      let day_now = new Date().getDate();
      let today = new Date(year_now + "-" + month_now + "-" + day_now);
      this.setState({
        exportPP2Data: exportPP2Data.data,
        yearClassData: yearClassData.data,
        enumNationality: Enum.enum_nationality,
        yearNowEnd: dateFormat.toFormat(today, "YYYY"),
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

  thaiNumber = (number) => {
    const thaiNumber = ["๐", "๑", "๒", "๓", "๔", "๕", "๖", "๗", "๘", "๙"];
    const date = number.toString();
    let result = "-";
    if (date) {
      if (!isNaN(date)) {
        if (date[0] == "0") {
          result = date
            .substring(1)
            .split("")
            .map((digit) => thaiNumber[digit])
            .join("");
        } else {
          result = date
            .split("")
            .map((digit) => thaiNumber[digit])
            .join("");
        }
      }
    }
    return result;
  };
  formatDate = (data,condition) =>{
    console.log(data)
    if(data != '' && data != undefined){
    let monthGraduation = this.state.MonthThai.filter(
      (e) => e.id == parseInt(data.substring(5, 7))
      );
      if(condition === 1){
          let date_data =
          data.substring(8, data.length) +
          " " +
          monthGraduation[0].name +
          " " +
          data.substring(0, 4);
        let graduation_day = data.substring(
          8,
          data.length
          );
          return graduation_day
        }
      if (condition === 2 ){

        let graduation_month = monthGraduation[0].name;
        return graduation_month
      }
      if (condition === 3 ){

        let graduation_year = data.substring(0, 4);
        return graduation_year
      }
    }
    else{
      return '-'
    }
  }
  PDF = async () => {
    if (this.state.newDataStudent != "") {
      let content = []
      this.state.newDataStudent.forEach(async (e, index) => {
        if(index === 0)
        content.push({
          text:
            "ปพ.๒ : " +
            `${this.state.pp_type != "" ? this.state.pp_type : "-"}`,
          alignment: "right",
          style: "fontSize",
          margin: [0, 18.5, 55, 0],
        },
        {
          text: "เลขที่..........................",
          alignment: "right",
          style: "fontSize",
          margin: [0, 3, 55, 0],
        },
        {
          text: `${
            e.number_no != "" && e.number_no !== undefined
              ? this.thaiNumber(parseInt(e.number_no))
              : "-"
          }`,
          style: "fontSize",
          margin: [505, -23, 0, 0],
        },
        {
          text: `${this.titleShowNamePDF(e.birthday,e.gender)}${e.first_name}  ${e.last_name}`,
          style: "fontSizeContent",
          margin: [240, 78, 0, 0],
        },
        {
          text: `${
            e.birthday != "" && e.birthday !== undefined
              ? this.thaiNumber(e.birthday.substring(8, e.birthday.length))
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [195, 4, 0, 0],
        },
        {
          text: `${
            e.monthShow != "" && e.monthShow !== undefined ? e.monthShow : "-"
          }`,
          style: "fontSizeContent",
          margin: [270, -26, 0, 0],
        },
        {
          text: `${
            e.birthday != "" && e.birthday !== undefined
              ? this.thaiNumber(parseInt(e.birthday.substring(0, 4)))
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [405, -25, 0, 0],
        },
        {
          text: `${
            e.school_name != "" && e.school_name !== undefined
              ? e.school_name
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [240, 23, 0, 0],
        },
        {
          text: "นครราชสีมา",
          style: "fontSizeContent",
          margin: [175, 0, 0, 0],
        },
        {
          text: "องค์การบริหารส่วนจังหวัดนครราชสีมา",
          style: "fontSizeContent",
          margin: [315, -26, 0, 0],
        },
        {
          text: `${
            e.approve_date != "" &&
            e.approve_date !== undefined
              ? this.thaiNumber(this.formatDate(e.approve_date,1))
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [195, -2, 0, 0],
        },
        {
          text: `${
            e.approve_date != "" &&
            e.approve_date !== undefined
              ? this.formatDate(e.approve_date,2)
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [270, -26, 0, 0],
        },
        {
          text: `${
            e.approve_date != "" &&
            e.approve_date !== undefined
              ? this.thaiNumber(this.formatDate(e.approve_date,3))
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [405, -25, 0, 0],
        },
        {
          text:
            `(${
              e.director != "" && e.director !== undefined ? e.director : "-"
            })` + "\nผู้อำนวยการ",
          style: "fontSizeContent",
          margin: [0, 35, 0, 0],
          alignment: "center",
        },
        
        )
        //case second page ++ 
        else
        content.push(
          {
            text:" " ,
            alignment: "right",
            style: "fontSize",
            margin: [0, 80, 55, 0],
          },
          {
          text:
            "ปพ.๒ : " +
            `${this.state.pp_type != "" ? this.state.pp_type : "-"}`,
          alignment: "right",
          style: "fontSize",
          margin: [0, 0, 55, 0],
        },
        {
          text: "เลขที่..........................",
          alignment: "right",
          style: "fontSize",
          margin: [0, 3, 55, 0],
        },
        {
          text: `${
            e.number_no != "" && e.number_no !== undefined
              ? this.thaiNumber(parseInt(e.number_no))
              : "-"
          }`,
          style: "fontSize",
          margin: [505, -23, 0, 0],
        },
        {
          text: `${this.titleShowNamePDF(e.birthday,e.gender)}${e.first_name}  ${e.last_name}`,
          style: "fontSizeContent",
          margin: [240, 78, 0, 0],
        },
        {
          text: `${
            e.birthday != "" && e.birthday !== undefined
              ? this.thaiNumber(e.birthday.substring(8, e.birthday.length))
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [195, 4, 0, 0],
        },
        {
          text: `${
            e.monthShow != "" && e.monthShow !== undefined ? e.monthShow : "-"
          }`,
          style: "fontSizeContent",
          margin: [270, -26, 0, 0],
        },
        {
          text: `${
            e.birthday != "" && e.birthday !== undefined
              ? this.thaiNumber(parseInt(e.birthday.substring(0, 4)))
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [405, -25, 0, 0],
        },
        {
          text: `${
            e.school_name != "" && e.school_name !== undefined
              ? e.school_name
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [240, 23, 0, 0],
        },
        {
          text: "นครราชสีมา",
          style: "fontSizeContent",
          margin: [175, 0, 0, 0],
        },
        {
          text: "องค์การบริหารส่วนจังหวัดนครราชสีมา",
          style: "fontSizeContent",
          margin: [315, -26, 0, 0],
        },
        {
          text: `${
            e.approve_date != "" &&
            e.approve_date!== undefined
              ? this.thaiNumber(this.formatDate(e.approve_date,1))
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [195, -2, 0, 0],
        },
        {
          text: `${
            e.approve_date != "" &&
            e.approve_date!== undefined
              ? this.formatDate(e.approve_date,2)
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [270, -26, 0, 0],
        },
        {
          text: `${
            e.approve_date != "" &&
            e.approve_date !== undefined
              ? this.thaiNumber(this.formatDate(e.approve_date,3))
              : "-"
          }`,
          style: "fontSizeContent",
          margin: [405, -25, 0, 0],
        },
        {
          text:
            `(${
              e.director != "" && e.director !== undefined ? e.director : "-"
            })` + "\nผู้อำนวยการ",
          style: "fontSizeContent",
          margin: [0, 35, 0, 0],
          alignment: "center",
        },)

      })

        var docDefinition = {
          pageSize: {
            width: 595.35,
            height: 420.9975,
          },
          pageMargins: [0, 0, 0, 0],
          content,
          styles: {
            fontSizeContent: {
              fontSize: 20,
              blod: true,
            },
            fontSize: {
              fontSize: 14,
            },
          },
          defaultStyle: {
            // alignment: 'justify',
            font: "THSarabunNew",
          },
        };
        let pdfDocGenerator = pdfMake.createPdf(docDefinition);
        // pdfDocGenerator.download(`${e.student_code}-${e.first_name}-${e.last_name}` + "-ปพ1.pdf");
        pdfDocGenerator.open();
    }
    this.setState({
      newDataStudent: [],
      uuidCheckLoad: [],
    });
  };

  exportPDF = async (rowData) => {
    this.setState({
      newDataStudent: rowData,
      uuidCheckLoad: [],
    });
    if (rowData != "") {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันออกใบวุฒิ ปพ.2",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            if (rowData != "" ) {
              Swal.fire({
                title: "ออกใบวุฒิ ปพ.2 สำเร็จ !",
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
                  this.setState(
                    {
                      loading: false,
                    },
                    () => {
                      this.PDF();
                    }
                  );
                }
                if (
                  rowData[0].year_class_name != "" &&
                  rowData[0].year_class_name !== undefined
                ) {
                  if (rowData[0].year_class_name.substring(0, 5) == "มัธยม") {
                    if (
                      rowData[0].year_class_name.substring(
                        rowData[0].year_class_name.length - 1,
                        rowData[0].year_class_name.length
                      ) == "3"
                    ) {
                      this.setState({
                        pp_type: "บ",
                        level_student: "ระดับมัธยมศึกษาตอนต้น",
                      });
                    } else if (
                      rowData[0].year_class_name.substring(
                        rowData[0].year_class_name.length - 1,
                        rowData[0].year_class_name.length
                      ) == "6"
                    ) {
                      this.setState({
                        pp_type: "พ",
                        level_student: "ระดับมัธยมศึกษาตอนปลาย",
                      });
                    }
                  }
                }

                // 
              });
            }  
          });
      });
    }
  };
   titleShowName = (rowData) => {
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
        return sexShow = "นาย";
      } else {
        return sexShow = "เด็กชาย";
      }
    } else if (rowData.gender === "2") {
      if (years >= "15") {
        return sexShow = "นางสาว";
      } else {
        return sexShow = "เด็กหญิง";
      }
    } else if (rowData.gender === "3") {
      return sexShow = "ไม่ระบุเพศ";
    }
  }
  titleShowNamePDF = (birthday,gender) => {
    let year = new Date().getFullYear() + 543;
    let month = new Date().getMonth() + 1;
    let numOfDay = new Date().getDate();
    let today = new Date(year + "-" + month + "-" + numOfDay);
    let pickdt = new Date(birthday);
    var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
    var days = Math.floor(timeDiff / (1000 * 3600 * 24));
    var months = Math.floor(days / 30.44);
    var years = Math.floor(months / 12);
    var sexShow = "";

    if (gender === "1") {
      if (years >= "15") {
        return sexShow = "นาย";
      } else {
        return sexShow = "เด็กชาย";
      }
    } else if (gender === "2") {
      if (years >= "15") {
        return sexShow = "นางสาว";
      } else {
        return sexShow = "เด็กหญิง";
      }
    } else if (gender === "3") {
      return sexShow = "ไม่ระบุเพศ";
    }
  }
  _fetchDataYearClassStudent = async (item) => {
    this.setState({ loading: true }, async () => {
      let exportPP2Data = await export_PP2_model.getExportPP2By({
        year_class_table_uuid: item,
      });
      this.setState({
        exportPP2Data: exportPP2Data.data,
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
          // optionLabel={(option) => {option.year_class_name}}
          optionValue="year_class_table_uuid"
          placeholder="ระดับชั้น"
          showClear
        />

        {/* <DatePicker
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
              graduation_date: e?.format?.("YYYY-MM-DD"),
            });
          }}
          calendarPosition="bottom-center"
        /> */}

        <Button
          label="ออกใบวุฒิ ปพ.2"
          style={{ height: "2.5rem" }}
          className={" p-inputtext-sm"}
          icon="pi pi-download"
          severity="success"
          onClick={(e) => this.exportPDF(this.state.selectedCustomers)}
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

    

    return (
      <>
        <Loading show={this.state.loading} />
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
                ออกใบวุฒิ ปพ.2
              </Typography>
            </Breadcrumbs>
            <Card title="ออกใบวุฒิ ปพ.2" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.exportPP2Data}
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
                  <Column field={this.titleShowName} header="คำนำหน้า"></Column>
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
      </>
    );
  }
}

export default ViewComponent;
