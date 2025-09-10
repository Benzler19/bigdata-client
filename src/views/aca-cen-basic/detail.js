import React from "react";
import Swal from "sweetalert2";
import { Link, NavLink } from "react-router-dom";
import { Card, InputText, DataTable, Column, InputTextarea, InputNumber, Button, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { AcaCenBasicModel, BoardInfoModel } from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
const aca_cen_basic_model = new AcaCenBasicModel();
const board_info_model = new BoardInfoModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class DetailComponent extends React.Component {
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
      let { code } = this.props.match.params;
      let aca_cen_basic = await aca_cen_basic_model.getAcaCenBasicById({
        aca_cen_basic_table_uuid: code,
      });
      const {
        aca_cen_basic_table_uuid,
        runno,
        name,
        location,
        budget,
        since,
        description,
        is_active,
        create_date,
        create_by,
        update_date,
        update_by,
      } = aca_cen_basic.data[0];
      let board_info = await board_info_model.getBoardInfoBy({
        aca_cen_basic_table_uuid: aca_cen_basic.data[0].aca_cen_basic_table_uuid,
      });

      this.setState({
        board_info: board_info.data,
        aca_cen_basic: aca_cen_basic.data,
        aca_cen_basic_table_uuid,
        runno,
        name,
        location,
        budget,
        since,
        description,
        is_active,
        create_by,
        create_date: dateFormat.showDateTimeTH(create_date),
        update_by,
        update_date: dateFormat.showDateTimeTH(update_date),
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
            const res = await board_info_model.deleteBoardInfoById({
              board_info_table_uuid: code,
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
          })}
      );
    };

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
        <span>
          <Link style={{ textDecoration: "none" }} to={`/board-info/insert/${this.state.aca_cen_basic_table_uuid}`}>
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

    let items = [];
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/board-info/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/board-info/update/${this.state.idSet}`);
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

    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/aca-cen-basic">
            ข้อมูลศูนย์พัฒนาวิชาการฯ
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลศูนย์พัฒนาวิชาการฯ
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลศูนย์พัฒนาวิชาการฯ"} className="shadow-3">
          <Row>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ลำดับศูนย์ฯ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.runno || ""}
                      onChange={(e) => this.setState({ runno: e.target.value })}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ชื่อศูนย์พัฒนาวิชาการฯ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.name || ""}
                      onChange={(e) => this.setState({ name: e.target.value })}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ที่ตั้งศูนย์ฯ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.location || ""}
                      onChange={(e) => this.setState({ location: e.target.value })}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ปีที่ก่อตั้ง
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.since || ""}
                      onChange={(e) => this.setState({ since: e.target.value })}
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup className="p-fluid">
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      งบประมาณ
                    </label>
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget}
                      onValueChange={(e) => this.setState({ budget: e.target.value })}
                      minFractionDigits={2}
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={12}>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      รายละเอียด
                    </label>
                    <div className="card flex justify-content-center">
                      <InputTextarea
                        type="text"
                        rows={5}
                        cols={30}
                        value={this.state.description || ""}
                        onChange={(e) => this.setState({ description: e.target.value })}
                        disabled
                      />
                    </div>
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
        <Card title={"รายชื่อคณะกรรมการศูนย์พัฒนาวิชาการ"} className="mt-4 shadow-3">
          <Row>
            <DataTable
              value={this.state?.board_info}
              tableStyle={{ minWidth: "50rem" }}
              paginator
              rows={10}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column field="runno" header="ลำดับที่"></Column>
              <Column field="name" header="ชื่อ - สกุล"></Column>
              <Column field="position" header="ตำแหน่ง"></Column>
              <Column field="role" header="บทบาท"></Column>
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
                        this.setState({
                          idSet: rowData.board_info_table_uuid,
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

        <div
          style={{
            display: "flex",
            marginTop: "2rem",
            justifyContent: "end",
          }}
        >
          <Button
            type="button"
            severity="secondary"
            className={"m-1"}
            label="ย้อนกลับ"
            onClick={() => this.props.history.goBack()}
          />
        </div>
      </>
    );
  }
}

export default DetailComponent;
