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
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { UploadModel } from "../../../models/upload";
import { CommanBudYearModel } from "../../../models";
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
      // let { code,label } = this.props.match.params
      // let codeArray = code.split(',');
      // code = [codeArray]
      const { location } = this.props
      const { state } = location
      let code = state ? state.receivedData : null
      let label = state ? state.label : null
      let codeArray = code.split(",")
      code = [codeArray]
      let commanBudYearData = await comman_bud_year_model.getCommanBudYearBy({
        uuids: code,
      });
      this.setState({
        commanBudYearData: commanBudYearData.data,
        loading: false,
        label: label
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

  render() {
    const {
      permission_delete,
      permission_edit,
      permission_view,
      permission_download,
    } = this.props.PERMISSION
    let items = [];
    if (permission_download == "1"  && this.state.nameFileLoad || true) {
      items.push({
        label: "ดาวน์โหลด",
        icon: "pi pi-download",
        command: () => {
          this.downloadFile(this.state.nameFileLoad);
        },
      });
    }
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
      </div>
    );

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
        <Card title={`ข้อบัญญัติงบประมาณรายจ่ายประจำปี ${this.state.label}`} className="shadow-3">
          <Row>
            <DataTable
              value={this.state?.commanBudYearData}
              tableStyle={{ minWidth: "50rem" }}
              paginator
              rows={10}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
              <Column field="file_name" header="ชื่อเอกสารข้อบัญญัติ"></Column>
              <Column field="comman_bud_year_name" header="เรื่อง"></Column>
              <Column field="comman_year" header="ประจำปี"></Column>
              <Column field="file_type" header="ประเภทไฟล์"></Column>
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
