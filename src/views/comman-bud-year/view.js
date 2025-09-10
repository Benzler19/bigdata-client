import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
  MultiSelect,
  Dialog,
  Menu,
  Toast,
  BreadCrumb,
} from "primereact";
import XLSX from "xlsx";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { UploadModel } from "../../models/upload";
import { CommanBudYearModel } from "../../models";
const comman_bud_year_model = new CommanBudYearModel();
const upload_model = new UploadModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let commanBudYearData = await comman_bud_year_model.getCommanBudYearBy();
      this.setState({
        commanBudYearData: commanBudYearData.data,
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
          const res = await comman_bud_year_model.deleteCommanBudYearById({
            comman_bud_year_table_uuid: code,
          });
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.deleteFile(this.state.nameFileLoad);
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

  downloadFile = async () => {
    let nameFile = this.state.nameFileLoad;
    const fileLoad = await upload_model.getUpload(nameFile);
  };

  deleteFile = async () => {
    let nameFile = this.state.nameFileLoad;
    const fileDalete = await upload_model.deleteUpload(nameFile);
  };

  onRowSelect = (event) => {
    this.props.history.push(
      `/comman-bud-year/detail/${event.data.comman_bud_year_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  exportExcel = async () => {
    this.setState({ loading: true }, async () => {
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["รายงานข้อมูลบัญญัติงบประมาณประจำรายจ่ายปี ทุกประเภท ทุกปีงบประมาณ"],[],
        ["ลำดับที่", "เรื่อง", "ประจำปี", "ชื่อเอกสาร", "รายละเอียด"]];
      this.state.commanBudYearData?.forEach((item, idx) => {
        const row = [
          idx + 1,
          item.comman_bud_year_name,
          item.comman_year,
          item.file_name,
        ];
        data.push(row);
      });
      // Create a new workbook
      var wscols = [
        {wch:7},
        {wch:40},
        {wch:10},
        {wch:55},
        {wch:25},
    ];

      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      ws['!cols'] = wscols;
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานข้อมูลบัญญัติงบประมาณประจำรายจ่ายปี.xlsx");
      this.setState({ loading: false });
    });
  };

  render() {
    const {
      permission_delete,
      permission_edit,
      permission_view,
      permission_download,
      permission_add,
    } = this.props.PERMISSION;
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
        {permission_add === 1 ? (
        <span style={{display:"flex"}}>
          <Link style={{ textDecoration: "none" }} to="/comman-bud-year/insert">
            <Button
              type="submit"
              style={{ display: "flex", marginLeft: "auto" }}
              className={""}
              label="เพิ่ม"
              severity="success"
              rounded
              size="small"
            />
          </Link>
          <Button
               type="submit"
               style={{ display: "flex", marginLeft: "1rem" }}
               className={""}
               label="Download Excel"
               severity="primary"
               rounded
               size="small"
              onClick={() => {
                this.exportExcel();
              }}
            />
        </span>
        ) : null}
      </div>
    );

    let items = [];
    if (permission_view == "1" && this.state.nameFileLoad) {
      items.push({
        label: "ดาวน์โหลด",
        icon: "pi pi-download",
        command: () => {
          this.downloadFile(this.state.nameFileLoad);
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(
            `/comman-bud-year/update/${this.state.idSet}`
          );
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
            ข้อบัญญัติงบประมาณรายจ่ายประจำปี
          </Typography>
        </Breadcrumbs>
        <Card title="ข้อบัญญัติงบประมาณรายจ่ายประจำปี" className="shadow-3">
          <Row>
            <DataTable
              value={this.state?.commanBudYearData}
              tableStyle={{ minWidth: "50rem" }}
              paginator
              selectionMode="single"
              selection={this.state.selectedProduct}
              onSelectionChange={(e) =>
                this.setState({ selectedProduct: e.value })
              }
              onRowSelect={this.onRowSelect}
              rows={10}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column
                field=""
                header="ลำดับ"
                body={(row, idx) => idx.rowIndex + 1}
              ></Column>
              <Column
                field="file_name"
                sortable
                header="ชื่อเอกสารข้อบัญญัติ"
              ></Column>
              <Column
                field="comman_bud_year_name"
                sortable
                header="เรื่อง"
              ></Column>
              <Column field="comman_year" sortable header="ประจำปี"></Column>
              <Column field="file_type" sortable header="ประเภทไฟล์"></Column>
              <Column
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
                        this.menu.toggle(event);
                        this.setState({
                          idSet: rowData.comman_bud_year_table_uuid,
                          nameFileLoad: rowData.file_name,
                        });
                      }}
                      aria-controls="popup_menu"
                      aria-haspopup
                    />
                  </div>
                )}
              />
            </DataTable>
          </Row>
        </Card>
      </>
    );
  }
}

export default ViewComponent;
