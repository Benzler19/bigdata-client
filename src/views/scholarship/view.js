import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { ScholarshipModel, TitleModel } from "../../models/base";
const scholarship_model = new ScholarshipModel();
const title_model = new TitleModel();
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
      let scholarship = await scholarship_model.getScholarshipBy();
      let titleData = await title_model.getTitleBy();
      this.setState({
        scholarship: scholarship.data,
        eNumScholarshipType: titleData.eNum.enum_scholarship,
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
          const res = await scholarship_model.deleteStudentInScholarshipAllById({
            scholarship_table_uuid: code,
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

  formatNumber(value) {
    // Format the number with commas
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  ftEnumType(item){
    const nameType = this.state.eNumScholarshipType.filter((e) => e.id == item);
    return nameType[0] != "" && nameType[0] != null ? nameType[0].name : ""
  }

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION;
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
          <span>
            <Link style={{ textDecoration: "none" }} to="/scholarship/insert">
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
          </span>
        ) : null}
      </div>
    );

    let items = [];
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/scholarship/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/scholarship/update/${this.state.idSet}`);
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
        {this.state.scholarship ? (
          <>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
              <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
                หน้าหลัก
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ข้อมูลทุนการศึกษา
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลทุนการศึกษา" className="shadow-3">
              <Row>
                <DataTable
                  value={this.state?.scholarship}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="scholarship_name" header="ชื่อทุนการศึกษา"></Column>
                  <Column field="scholarship_type" header="ประเภททุน" body={(rowData) => this.ftEnumType(rowData.scholarship_type)}></Column>
                  <Column field="receive" header="จำนวนทุน"></Column>
                  <Column field="amount" header="ทุนละ" body={(rowData) => this.formatNumber(rowData.amount)}></Column>
                  <Column field="total_amount" header="รวมทั้งสิ้น" body={(rowData) => this.formatNumber(rowData.total_amount)}></Column>
                  <Column field="owner" header="ผู้มอบทุน"></Column>
                  <Column field={(option) => dateFormat.toFormat(`${option.grant_date}`, "DD-MM-YYYY")} header="วันที่มอบทุน"></Column>
                  <Column field="school_name" header="โรงเรียน"></Column>
                  <Column
                    field=""
                    header="การจัดการ"
                    body={(rowData) => (
                      <div>
                        <Menu model={items} popup ref={(el) => (this.menu = el)} id="popup_menu" />
                        <Button
                          label=""
                          icon="pi pi-ellipsis-h"
                          className="p-button-sm p-button-outlined p-button-secondary"
                          style={{ height: "0.5rem", weight: "0.5rem" }}
                          onClick={(event) => {
                            this.menu.toggle(event);
                            this.setState({ idSet: rowData.scholarship_table_uuid });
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
