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
  Calendar,
  InputTextarea,
  Toast
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { RoomModel, BuildingModel, StaffModel } from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";

import { classNames } from "primereact/utils";
const room_model = new RoomModel();
const building_model = new BuildingModel();
const staff_model = new StaffModel();
let user_local = localStorage.getItem("session-user");
let check_school_table_uuid = localStorage.getItem("check_school_table_uuid")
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
      staff_table_uuid: "",
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;

      let room = await room_model.getRoomById({
        room_table_uuid: code,
      });
      let building = await building_model.getBuildingBy();
      let staff = await staff_model.getStaffBy();
      const {
        room_table_uuid,
        room_name,
        room_code,
        building_table_uuid,
        is_active,
        create_date,
        create_by,
        update_date,
        update_by,
        floor,
        staff_table_uuid,
        responsible_person,
        description,
      } = room.data[0];
      this.setState({
        building: building.data,
        staff: staff.data,
        staff_table_uuid,
        room: room.data,
        room_table_uuid,
        room_name,
        room_code,
        building_table_uuid,
        is_active,
        create_date: dateFormat.showDateTimeTH(create_date),
        create_by,
        update_date: dateFormat.showDateTimeTH(update_date),
        update_by,
        floor,
        responsible_person,
        description,
      });
      this.state.loading = false;
    });

    checkDuplicate = async (e) => {
      this.setState({ loading: true }, async () => {
        let room = await room_model.checkRoom({ room_name: e,school_table_uuid: check_school_table_uuid})
        if (room.data.length > 0) {
          this.toast.show({ severity: "warn", summary: "ชื่อห้องเรียน", detail: "กรุณากรอกชื่อห้องเรียนอื่น", life: 3000 })
          this.setState({ room_name: "" })
        }
      })
      this.setState({ loading: false })
    }

  _onSubmit = (e) => {
    e.preventDefault();
    const assetObject = {
      room_table_uuid: this.state.room_table_uuid,
      room_name: this.state.room_name,
      room_code: this.state.room_code,
      responsible_person: this.state.responsible_person,
      floor: this.state.floor,
      description: this.state.description,
      update_by: username,
      building_table_uuid: this.state.building_table_uuid,
      staff_table_uuid: this.state.staff_table_uuid,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
        this.setState({ loading: false }, async () => {
          const res = await room_model.updateRoomById(assetObject);
          if (res.require) {
            Swal.fire({
              title: "อัพเดทรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.props.history.goBack();
              this._fetchData();
            })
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
    return (
      <>
       <Toast ref={(el) => (this.toast = el)} />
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
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to="/building"
          >
            ข้อมูลอาคาร
          </Link>
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to={`/building/detail/${this.state.building_table_uuid}`}
          >
            รายละเอียดข้อมูลอาคาร / ข้อมูลห้องเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลห้องเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลห้องเรียน"}>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อห้องเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.room_name || ""}
                        onChange={(e) =>
                          this.setState({ room_name: e.target.value })
                        }
                        required
                        onBlur={(e) => this.checkDuplicate(e.target.value)}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รหัสห้อง
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.room_code || ""}
                        onChange={(e) =>
                          this.setState({ room_code: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชั้น
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.floor || ""}
                        onChange={(e) =>
                          this.setState({ floor: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ผู้รับผิดชอบ
                      </label>
                      <Dropdown
                        value={this.state.staff_table_uuid}
                        onChange={(e) => {
                          this.setState({ staff_table_uuid: e.target.value })
                        }
                        }
                        options={this.state.staff}
                        // optionLabel="first_name"
                        optionLabel={(option) =>
                          `${option.first_name} ${option.last_name}`}
                        optionValue="staff_table_uuid"
                        placeholder="ผู้รับผิดชอบ"
                        className=" p-inputtext-sm col-12 p-0"
                        style={{ height: "2.5rem" }}
                        filter
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        อาคาร <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.building_table_uuid}
                        options={this.state.building}
                        onChange={(e) => {
                          this.setState({
                            building_table_uuid: e.target.value,
                          });
                        }}
                        optionLabel="building_name"
                        optionValue="building_table_uuid"
                        //showClear
                        placeholder="เลือกอาคาร"
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รายละเอียด
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          type="text"
                          rows={5}
                          cols={30}
                          value={this.state.description || ""}
                          onChange={(e) =>
                            this.setState({
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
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
              type="submit"
              severity="success"
              className={"m-1"}
              label="บันทึก"
            />
            <Link to={`/building/detail/${this.state.building_table_uuid}`}>
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
              />
            </Link>
          </div>
        </form>
      </>
    );
  }
}

export default UpdateComponent;
