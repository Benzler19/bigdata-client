import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import AttachmentModel from "../../models/attachment/attachment.model";
import { AssetModel, TitleModel } from "../../models/base";
import { Row } from "reactstrap";
const asset_model = new AssetModel();
const title_model = new TitleModel();
const attachment_model = new AttachmentModel();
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
      let asset = await asset_model.getAssetBy({
        is_edu: true
      });
      let titleData = await title_model.getTitleBy();
      this.setState({
        eNumAssetType: titleData.eNum.enum_asset_type,
        eNumAssetStatus: titleData.eNum.enum_asset_status,
        asset: asset.data,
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
          const res = await asset_model.deleteAssetById({
            asset_table_uuid: code,
          });
          const res_img_asset = await attachment_model.deleteAttachmentById({
            ref_id: code,
          })
          if (res.require && res_img_asset.require) {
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
      `/asset-edu/detail/${event.data.asset_table_uuid}`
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
          <Link style={{ textDecoration: "none" }} to="/asset-edu/insert">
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
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/asset-edu/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/asset-edu/update/${this.state.idSet}`);
        },
      });
    }
    if (permission_delete == "1" ) {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet);
        },
      });
    }

    const ftAssetType = (rowData) => {
      let nameType = "";
      this.state.eNumAssetType.forEach((e) => {
        if (parseInt(rowData.asset_type) == e.id) {
          nameType = e.name;
        }
      });
      return nameType;
    };

    const ftAssetStatus = (rowData) => {
      let nameType = "";
      this.state.eNumAssetStatus.forEach((e) => {
        if (parseInt(rowData.asset_status) == e.id) {
          nameType = e.name;
        }
      });
      return nameType;
    };

    const ftAssetAge = (rowData) => {
      let year = new Date().getFullYear() + 543;
      let month = new Date().getMonth() + 1;
      let numOfDay = new Date().getDate();
      let today = new Date(year + "-" + month + "-" + numOfDay);
      let pickdt = new Date(rowData.purchase_date);

      var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
      var days = Math.floor(timeDiff / (1000 * 3600 * 24));
      var months = Math.floor(days / 30.44);
      var years = Math.floor(months / 12);
      months = months % 12;
      days = Math.floor(days % 30.44);
      return (
        <span>{`${years}`}</span>
      );
    };

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.asset ? (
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
                ข้อมูลสินทรัพย์ของสำนักศึกษา
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลสินทรัพย์ของสำนักศึกษา" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.asset}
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
                    field={(option) =>
                      `
                      ${option.asset_code_school}-${option.asset_code_name}-${option.asset_code_year}-${option.asset_code_no}
                    `
                    }
                    header="รหัสสินทรัพย์"
                  ></Column>
                  <Column field="asset_name" sortable header="ชื่อสินทรัพย์"></Column>
                  <Column field={ftAssetType} header="ประเภท"></Column>
                  <Column field={ftAssetAge} header="อายุ(ปี)"></Column>
                  <Column field={ftAssetStatus} header="สถานะ"></Column>
                  <Column field="asset_position" sortable header="ที่ตั้ง"></Column>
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
                            this.setState({ idSet: rowData.asset_table_uuid });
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
