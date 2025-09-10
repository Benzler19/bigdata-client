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
  Menu,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { Col, FormGroup, Row } from "reactstrap";
import {
  ClassTimeModel,
  SchoolModel,
  TitleModel,
  StaffModel,
  SubClassTimeModel,
  PeriodModel,
} from "../../../models";
const class_time_model = new ClassTimeModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const staff_model = new StaffModel();
const sub_class_time_model = new SubClassTimeModel();
const period_model = new PeriodModel()
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class UpdateComponent extends React.Component {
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
      let staff = await staff_model.getStaffBy();
      let class_time = await class_time_model.getClassTimeById({
        class_time_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let period = await period_model.getPeriodBy();
      // let sub_class_time = await sub_class_time_model.getSubClassTimeBy({
      //   school_table_uuid: class_time.data[0].school_table_uuid,
      // });
      const group_data = period.data.reduce((result, item) => {
        const { subject_code, subject_name, period_room } = item;
        const exist_item = result.find((group) => group.subject_code === subject_code);
        if (!exist_item) {
          result.push({ subject_code, subject_name, period_room });
        }
        return result;
      }, []);
      let group_data_filter = group_data.filter(item => item.subject_code != '')

      const {
        class_time_table_uuid,
        school_table_uuid,
        staff_table_uuid,
      } = class_time.data[0];
      this.setState({
        // sub_class_time: sub_class_time.data,
        schoolData: schoolData.data,
        class_time_table_uuid,
        school_table_uuid,
        staff_table_uuid,
        staff: staff.data,
        period: period.data,
        group_data,
        group_data_filter
      });
      this.state.loading = false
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
          const res = await sub_class_time_model.deleteSubClassTimeById({
            sub_class_time_table_uuid: code,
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


  render() {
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
          <Link
            style={{ textDecoration: "none" }}
            to={`/sub-class-time/insert/${this.state.sub_class_time_table_uuid}`}
          >
          </Link>
        </span>
      </div>
    );

    const { permission_delete, permission_edit, permission_view } = this.state;
    let items = [];
    if (permission_edit == "1" ) {
      items.push({
        label: "ลงเวลาเรียน",
        icon: "pi pi-user-add",
        command: () => {
          this.props.history.push(`/sub-class-time/insert/${this.state.idSet}`);
        },
      });
    }
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/sub-class-time/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/sub-class-time/update/${this.state.idSet}`);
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
            รายละเอียดเวลาเข้าเรียน
          </Typography>
        </Breadcrumbs>
          <Card title={"ผู้รับผิดชอบ"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        โรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.school_table_uuid}
                        options={this.state.schoolData}
                        onChange={(e) => {
                          this.checkSchoolStaff(e.target.value);
                          this.setState({
                            school_table_uuid: e.target.value,
                          });
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        //showClear
                        filter
                        placeholder="เลือกโรงเรียน"
                        disabled
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ครูประจำวิชา <span style={{ color: "red" }}>*</span>
                    </label>
                    <FormGroup>
                      <Dropdown
                        value={this.state.staff_table_uuid}
                        onChange={(e) => {
                          this.setState({ staff_table_uuid: e.target.value });
                        }}
                        options={this.state.staff}
                        optionLabel={(option) =>
                          `${option.first_name} ${option.last_name}`
                        }
                        optionValue="staff_table_uuid"
                        placeholder="ครูประจำชั้น"
                        className=" p-inputtext-sm col-12 p-0"
                        style={{ height: "2.5rem" }}
                        filter
                        disabled
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Card>

          <Card title="รายละเอียดการสอน" className={"shadow-3 mt-3"}>
            <Row>
              <DataTable
                value={this.state?.group_data_filter}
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
                <Column field="subject_name" header="วิชา" ></Column>
                <Column field="subject_code" header="รหัสวิชา" ></Column>
                <Column field="class_room_name" header="ห้องเรียน" ></Column>
                <Column field="period_room" header="ห้องสอน" ></Column>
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
                            idSet: rowData.sub_class_time_table_uuid,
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
            <Link to="/class-time">
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="กลับ"
              />
            </Link>
          </div>
      </>
    );
  }
}

export default UpdateComponent;