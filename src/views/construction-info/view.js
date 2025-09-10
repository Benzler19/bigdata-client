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
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent"
import dateFormat from "../../utils/date-format";
import { ConstructionInfoModel, SchoolModel, TitleModel } from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
const construction_info_model = new ConstructionInfoModel();
const title_model = new TitleModel();
const school_model = new SchoolModel();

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
      let construction_info = await construction_info_model.getConstructionInfoBy();
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      this.setState({
        construction_info: construction_info.data,
        eNumStatusData: titleData.eNum.enum_construction_info_status,
        schoolData: schoolData.data
      });
      this.state.loading = false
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
            const res = await construction_info_model.deleteConstructionInfoById({
              construction_info_table_uuid: code,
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
  onRowSelect = (event) => {
    this.props.history.push(
      `/construction-info/detail/${event.data.construction_info_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };
  formatCurrency = (value) => {
    return new Intl.NumberFormat('th-TH').format(value);
  };

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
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
            <Link
              style={{ textDecoration: "none" }}
              to="/construction-info/insert"
            >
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
    const ftStatus = (rowData) => {
      let nameProgram = ""
      this.state.eNumStatusData.forEach((e) => {
        if (parseInt(rowData.construction_status) == e.id) {
          nameProgram = e.name
        }
      })
      return nameProgram
    }

    let items = []
    if (permission_view == '1') {
      items.push({
        label: 'รายละเอียด',
        icon: 'pi pi-plus',
        command: () => {
          this.props.history.push(`/construction-info/detail/${this.state.idSet}`)
        }
      })
    }
    if (permission_edit == '1') {
      items.push({
        label: 'แก้ไข',
        icon: 'pi pi-user-edit',
        command: () => {
          this.props.history.push(`/construction-info/update/${this.state.idSet}`)
        }
      })
    }
    if (permission_delete == '1') {
      items.push({
        label: 'ลบ',
        icon: 'pi pi-times',
        command: () => {
          this._onDelete(this.state.idSet)
        }
      })
    }
    const ftSchool = (rowData) => {
      let nameSchool = "";
      this.state.schoolData.forEach((e) => {
        if (rowData.school_table_uuid == e.school_table_uuid) {
          nameSchool = e.school_name;
        }
      });
      return nameSchool;
    };
    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.construction_info ? (
          <>
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              aria-label="breadcrumb"
            >
              <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
                หน้าหลัก
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>ข้อมูลการก่อสร้างของโรงเรียน</Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลการก่อสร้างของโรงเรียน" className="shadow-3">
              <Row>
                <DataTable
                  value={this.state?.construction_info}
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
                    field="construction_name"
                    header="ชื่อโครงการ"
                  ></Column>
                  <Column field={ftSchool} header="โรงเรียน"></Column>
                  <Column
                    field={(option) =>
                      dateFormat.toFormat(`${option.contract_date}`, "DD/MM/YYYY")
                    }
                    header="วันที่เริ่มสัญญา"
                  ></Column>
                  <Column field="budget" header="งบประมาณ" body={(rowData) => this.formatCurrency(rowData.budget)}></Column>
                  <Column field={ftStatus} header="สถานะ"></Column>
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
                            this.menu.toggle(event)
                            this.setState({ idSet: rowData.construction_info_table_uuid })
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
