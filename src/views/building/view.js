import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import { BuildingModel, TitleModel } from "../../models/base";
import { Row } from "reactstrap";

const building_model = new BuildingModel();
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
      selectedProduct: null,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let building = await building_model.getBuildingBy();
      let titleData = await title_model.getTitleBy();
      console.log('building :>> ', building);
      this.setState({
        buildingTypeData: titleData.eNum.enum_building_type,
        building: building.data,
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
          const res = await building_model.deleteBuildingById({
            building_table_uuid: code,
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

  onRowSelect = (event) => {
    this.props.history.push(
      `/building/detail/${event.data.building_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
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
            <Link style={{ textDecoration: "none" }} to="/building/insert">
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
          this.props.history.push(`/building/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/building/update/${this.state.idSet}`);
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

    const formatDateStart = (rowData) => {
      let year = new Date().getFullYear() + 543;
      let month = new Date().getMonth() + 1;
      let numOfDay = new Date().getDate();
      let today = new Date(year + "-" + month + "-" + numOfDay);
      let pickdt = new Date(rowData.complete_date);

      var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
      var days = Math.floor(timeDiff / (1000 * 3600 * 24));
      var months = Math.floor(days / 30.44);
      var years = Math.floor(months / 12);
      months = months % 12;
      days = Math.floor(days % 30.44);
      return (
        <span>{`${years + " ปี " + months + " เดือน " + days + " วัน"}`}</span>
      );
    };

    const buildingTypeName = (rowData) => {
      let dataCheckType = "";
      this.state.buildingTypeData.forEach((e) => {
        if (rowData.building_type == e.id) {
          dataCheckType = e.name;
        }
      });
      return dataCheckType;
    };

    const calculateDateDifference = (buildDate, completeDate) => {
      if (!buildDate || !completeDate) {
        return "ไม่ได้ระบุวันที่";
      }

      const build = new Date(buildDate.replace(/-/g, "/"));
      const complete = new Date(completeDate.replace(/-/g, "/"));

      let years = complete.getFullYear() - build.getFullYear();
      let months = complete.getMonth() - build.getMonth();
      let days = complete.getDate() - build.getDate();

      if (days < 0) {
        months -= 1;
        days += new Date(complete.getFullYear(), complete.getMonth(), 0).getDate();
      }

      if (months < 0) {
        years -= 1;
        months += 12;
      }

      return `${years} ปี ${months} เดือน ${days} วัน`;
    };

    const dateDifferenceTemplate = (rowData) => {
      return calculateDateDifference(rowData.build_date, rowData.complete_date);
    };

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.building ? (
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
                ข้อมูลอาคาร
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลอาคาร" className={"mt-1"}>
              <Row>
                <DataTable
                  value={this.state?.building}
                  tableStyle={{ minWidth: "50rem" }}
                  selectionMode="single"
                  selection={this.state.selectedProduct}
                  onSelectionChange={(e) =>
                    this.setState({ selectedProduct: e.value })
                  }
                  onRowSelect={this.onRowSelect}
                  paginator
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="" header="ลำดับ" sortable body={(row, idx) => idx.rowIndex + 1}></Column>
                  <Column
                    field="building_name"
                    sortable
                    header="ชื่ออาคาร"
                  ></Column>
                  <Column
                    field="school_name"
                    sortable
                    header="โรงเรียน"
                  ></Column>
                  <Column field="dateDifference" header="อายุ (ปี/เดือน/วัน)" body={dateDifferenceTemplate} />
                  <Column
                    field={buildingTypeName}
                    header="ประเภทอาคาร"
                    sortable
                  ></Column>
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
                              idSet: rowData.building_table_uuid,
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
