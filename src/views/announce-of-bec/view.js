import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import { AnnounceOfBecModel } from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { UploadModel } from "../../models/upload";
import XLSX from "xlsx"
const announce_of_bec_model = new AnnounceOfBecModel();
const upload_model = new UploadModel();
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
      let announce_of_bec = await announce_of_bec_model.getAnnounceOfBecBy();
      this.setState({
        announce_of_bec: announce_of_bec.data,
      });
      this.state.loading = false;
    });

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await announce_of_bec_model.deleteAnnounceOfBecById({
              announce_of_bec_table_uuid: code,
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
          })
      }
    );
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
      `/announce-of-bec/detail/${event.data.announce_of_bec_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  exportExcel = async (new_announce_data) => {
    this.setState({ loading: true }, async () => {
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["รายงานข้อมูลการประกาศแต่งตั้งคณะกรรมการสถานศึกษาขั้นพื้นฐานและข้อมูลคณะกรรมการสถานศึกษาขั้นพื้นฐาน"], 
        ["ลำดับที่", "ชื่อโรงเรียน", "ปีที่ประกาศ", "ชื่อไฟล์", "ประเภทไฟล์", "รายละเอียด"],
      ]
      this.state.announce_of_bec?.forEach((item, idx) => {

        const row = [
          idx + 1,
          item.school_name,
          item.announce_year,
          item.file_name,
          item.file_type,
          item.description,
        ]
        data.push(row)
      })
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1")

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานข้อมูลการประกาศแต่งตั้งคณะกรรมการสถานศึกษาขั้นพื้นฐานและข้อมูลคณะกรรมการสถานศึกษาขั้นพื้นฐาน.xlsx")
      this.setState({ loading: false })
    })
  }
  
  ftDownloadFile = () => {
    if (this.state.file_name) {
      return this.state.file_name &&
        <div className="card flex justify-content-center">
          <Button

            label="ดาวน์โหลดไฟล์"
            style={{ height: "2.5rem" }}
            className={" p-inputtext-sm col-12"}
            icon="pi pi-download"
            severity="success"
            onClick={this.downloadFile}
          />
        </div>
    } else {
      return true &&
        <div className="card flex justify-content-center">
          <Button

            label="ดาวน์โหลดไฟล์"
            style={{ height: "2.5rem" }}
            className={" p-inputtext-sm col-12"}
            icon="pi pi-download"
            severity="success"
            onClick={this.downloadFile}
            disabled
          />
        </div>
    }
  }

  render() {

    const {
      permission_delete,
      permission_edit,
      permission_view,
      permission_download,
      permission_add,
    } = this.props.PERMISSION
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
            <Link style={{ textDecoration: "none" }} to="/announce-of-bec/insert">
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
    if (permission_download == "1" && this.state.nameFileLoad) {
      items.push({
        label: "ดาวน์โหลด",
        icon: "pi pi-download",
        command: () => {
          this.downloadFile(this.state.nameFileLoad);
        },
      });
    }
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(
            `/announce-of-bec/detail/${this.state.idSet}`
          );
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(
            `/announce-of-bec/update/${this.state.idSet}`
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
        {this.state.announce_of_bec ? (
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
                ประกาศแต่งตั้งคณะกรรมการสถานศึกษาขั้นฐาน
              </Typography>
            </Breadcrumbs>
            <Card
              title="ประกาศแต่งตั้งคณะกรรมการสถานศึกษาขั้นฐาน"
              className={"shadow-3"}
            >
              <Row>
                <DataTable
                  value={this.state?.announce_of_bec}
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
                  <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                  <Column
                    sortable
                    field="school_group_name"
                    header="กลุ่มโรงเรียน"
                  ></Column>
                  <Column field="school_name" sortable header="ชื่อโรงเรียน"></Column>
                  <Column field="announce_year" sortable header="ปีที่ประกาศ"></Column>
                  <Column field="file_type" sortable header="ประเภทไฟล์ที่เก็บ"></Column>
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
                              idSet: rowData.announce_of_bec_table_uuid,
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
        ) : null}
      </>
    );
  }
}

export default ViewComponent;
