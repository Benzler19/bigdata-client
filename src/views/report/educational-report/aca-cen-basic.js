import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Button,
  InputText,
  DataTable,
  Column,
  Menu,
  ScrollPanel,
  Divider,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { AcaCenBasicModel, BoardInfoModel } from "../../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
import XLSX from "xlsx";
import ReactApexChart from "react-apexcharts";

const aca_cen_basic_model = new AcaCenBasicModel();
const board_info_model = new BoardInfoModel();
class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      temple: [],
      board_info: []
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let aca_cen_basic = await aca_cen_basic_model.getAcaCenBasicBy();
      let board_info = await board_info_model.getBoardInfoBy();
      this.setState({
        aca_cen_basic: aca_cen_basic.data,
        board_info: board_info.data,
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
          const res = await aca_cen_basic_model.deleteAcaCenBasicById({
            aca_cen_basic_table_uuid: code,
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
      `/aca-cen-basic/detail/${event.data.aca_cen_basic_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  exportExcel = async (new_board_info) => {
    this.setState({ loading: true }, async () => {
      const data = [
        [
          "ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์",
        ],
        ["ข้อมูลศูนย์พัฒนาวิชาการฯ "],
        ["ลำดับที่", "ชื่อ - สกุล", "ตำแหน่ง", "บทบาท"],
      ];
      this.state.board_info?.forEach((item, idx) => {
        const row = [idx + 1, item.name, item.position, item.role];
        data.push(row);
      });
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "exported-data.xlsx");
      this.setState({ loading: false });
    });
  };

  render() {
    const {
      permission_delete,
      permission_edit,
      permission_view,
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
          <span style={{ display: "flex" }}>
            <Link style={{ textDecoration: "none" }} to="/aca-cen-basic/insert">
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
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/aca-cen-basic/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/aca-cen-basic/update/${this.state.idSet}`);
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
    const footer = (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button type="text" onClick={() => this.props.history.push("/board-info")}>
          View All
        </Button>
      </div>
    );

    const uniqueRunnos = [...new Set(this.state.board_info.map(row => row.runno))];
    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.aca_cen_basic ? (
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
                ข้อมูลศูนย์พัฒนาวิชาการฯ
              </Typography>
            </Breadcrumbs>
            {/* <Card title="ข้อมูลศูนย์พัฒนาวิชาการฯ" className="shadow-3"> */}
              <Row>
                <DataTable
                  scrollable={true}
                  value={this.state?.aca_cen_basic}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  selectionMode="single"
                  selection={this.state.selectedProduct}
                  onSelectionChange={(e) =>
                    this.setState({ selectedProduct: e.value })
                  }
                  onRowSelect={this.onRowSelect}
                  rows={5}
                  rowsPerPageOptions={[5, 10, 15, 20]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="runno" header="ศูนย์ที่"></Column>
                  <Column
                    field="name"
                    sortable
                    header="ชื่อศูนย์พัฒนาวิชาการ"
                  ></Column>
                  <Column
                    field="location"
                    sortable
                    header="ที่ตั้งศูนย์"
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
                              idSet: rowData.aca_cen_basic_table_uuid,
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
              <Row style={{ marginTop: "4px" }}>
                <Col md={6}>
                  <Card title="คณะกรรมการ" footer={footer}>
                    <ScrollPanel style={{ width: '100%', height: '200px' }} className="custombar1">
                    {uniqueRunnos.map((runno, index) => (
                        <div key={index}>
                          <h5>คณะกรรมการ</h5>
                          <p style={{ fontSize: "14px" }}>
                            ศูนย์พัฒนาวิชาการ {this.state.board_info.find(row => row.runno == runno).runno}
                          </p>
                          <Divider type="solid" />
                        </div>
                      ))}
                  </ScrollPanel>
                  </Card>
                </Col>
                {/* <Col md={6}>
                  <Card title="การเปลี่ยนแปลงคณะกรรมการ" footer={footer}>
                    <ScrollPanel style={{ width: '100%', height: '300px' }} className="custombar1">
              
                  </ScrollPanel>
                  </Card>
                </Col> */}
              </Row>
            {/* </Card> */}
          </>
        ) : null}
      </>
    );
  }
}

export default ViewComponent;
