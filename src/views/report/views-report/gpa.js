import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { OnetModel, TitleModel, GpaModel } from "../../../models/base";
import { Row } from "reactstrap";
import { G } from "@react-pdf/renderer";
const onet_model = new OnetModel();
const title_model = new TitleModel();
const gpa_model = new GpaModel();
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
      const { location } = this.props;
      const { state } = location;
      let code = state ? state.receivedData : null;
      // let { code } = this.props.match.params
      // let codeArray = code.split(",");
      // code = [codeArray];
      let gpa = await gpa_model.getGpaBy({
        // uuids: code,
      });
      this.setState({
        gpa: gpa.data,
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
          const res = await onet_model.deleteOnetById({
            onet_table_uuid: code,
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

  _onDeleteGpa = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await gpa_model.deleteGpaById({
            gpa_table_uuid: code,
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

  render() {
    const { permission_delete, permission_edit, permission_view } =
      this.props.PERMISSION;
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
        <span>
          <Link style={{ textDecoration: "none" }} to="/onet-gpa/insert">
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
      </div>
    );

    const headerGpa = (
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

    let items_gpa = [];

    if (permission_view == "1") {
      items_gpa.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/onet-gpa/detail-gpa/${this.state.idSet}`);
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
            <Typography component="div" style={{ fontWeight: "bold" }}>
              ข้อมูลคะแนน GPA
            </Typography>
          </Breadcrumbs>

          <Card title="รายงานคะแนน GPA" className={"shadow-3 mt-3"}>
            <Row>
              <DataTable
                value={this.state?.gpa}
                tableStyle={{ minWidth: "50rem" }}
                paginator
                rows={10}
                rowsPerPageOptions={[10, 20, 30, 50]}
                header={headerGpa}
                globalFilter={this.state.global_filter}
                size="small"
                className={"text-center"}
              >
                <Column
                  field=""
                  header="ลำดับ"
                  body={(row, idx) => idx.rowIndex + 1}
                ></Column>
                <Column field="school_name" header="โรงเรียน"></Column>
                <Column field={(row) => `${row.academic_year_name}/${row.academic_year_term}`} header="ปีการศึกษา"></Column>
                <Column field="gpa" header="คะแนน"></Column>
                <Column
                  field=""
                  header="การจัดการ"
                  body={(rowData) => (
                    <div>
                      <Menu
                        model={items_gpa}
                        popup
                        ref={(el) => (this.menu_gpa = el)}
                        id="popup_menu"
                      />
                      <Button
                        label=""
                        icon="pi pi-ellipsis-h"
                        className="p-button-sm p-button-outlined p-button-secondary"
                        style={{ height: "0.5rem", weight: "0.5rem" }}
                        onClick={(event) => {
                          this.menu_gpa.toggle(event);
                          this.setState({ idSet: rowData.gpa_table_uuid });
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
      </>
    );
  }
}

export default ViewComponent;
