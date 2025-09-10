import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  InputText,
  InputTextarea,
  InputNumber,
  Button,
  DataTable,
  Column,
  Menu,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import {
  BuildingModel,
  SchoolModel,
  TitleModel,
  RoomModel,
} from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { Enum } from "../../component/customComponent";

import { classNames } from "primereact/utils";
const building_model = new BuildingModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const room_model = new RoomModel();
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
      enumType: Enum.enum_building_type,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let room = await room_model.getRoomBy({
        building_table_uuid: code,
      });
      let building = await building_model.getBuildingById({
        building_table_uuid: code,
      });
      let titleData = await title_model.getTitleBy();
      let school = await school_model.getSchoolBy();
      const {
        building_table_uuid,
        building_name,
        school_table_uuid,
        floor,
        budget,
        build_date,
        building_status,
        is_active,
        create_date,
        create_by,
        update_date,
        update_by,
        building_type,
        other_building_type,
        classroom_amount,
        complete_date,
        description,
      } = building.data[0];
      this.setState({
        room: room.data,
        enum_building_type: titleData.eNum.enum_building_type,
        enum_building_status: titleData.eNum.enum_building_status,
        school: school.data,
        building: building.data,
        building_table_uuid,
        building_name,
        floor,
        budget,
        build_date: dateFormat.toFormat(build_date, "DD/MM/YYYY"),
        building_status: parseInt(building_status),
        is_active,
        create_date: dateFormat.showDateTimeTH(create_date),
        create_by,
        update_date: dateFormat.showDateTimeTH(update_date),
        update_by,
        building_type: parseInt(building_type),
        other_building_type,
        classroom_amount,
        complete_date: dateFormat.toFormat(complete_date, "DD/MM/YYYY"),
        description,
        school_table_uuid,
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
          const res = await room_model.deleteRoomById({
            room_table_uuid: code,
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

  onRowSelect = (event) => {
    this.props.history.push(`/room/detail/${event.data.room_table_uuid}`);
    this.setState({
      selectedProduct: event.data,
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
        <span>
          <Link
            style={{ textDecoration: "none" }}
            to={`/room/insert/${this.state.building_table_uuid}`}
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
      </div>
    );
    let items = [];
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/room/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/room/update/${this.state.idSet}`);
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
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลอาคาร / ข้อมูลห้องเรียน
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลอาคาร"}>
          <Row>
            <Col md={12}>
              <Row>
                <Col md={6}>
                  <Row>
                    <Col md={12}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          ชื่ออาคาร <span style={{ color: "red" }}>*</span>
                        </label>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.building_name || ""}
                          onChange={(e) =>
                            this.setState({ building_name: e.target.value })
                          }
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={12}>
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
                          options={this.state.school}
                          onChange={(e) =>
                            this.setState({ school_table_uuid: e.target.value })
                          }
                          optionLabel="school_name"
                          optionValue="school_table_uuid"
                          placeholder="เลือกโรงเรียน"
                          //showClear
                          filter
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={12}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          ประเภทอาคาร
                        </label>
                        <Dropdown
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12 p-0"}
                          value={this.state.building_type}
                          options={this.state.enumType}
                          onChange={(e) => {
                            this.setState({ building_type: e.value });
                          }}
                          optionLabel="name"
                          optionValue="id"
                          placeholder="เลือกประเภทอาคาร"
                          filter
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    {this.state.building_type === 24 && (
                      <Col md={12}>
                        <FormGroup>
                          <label className="font-bold block mb-2">
                            ระบุประเภทอาคารอื่น ๆ
                          </label>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            value={this.state.other_building_type || ""}
                            onChange={(e) =>
                              this.setState({
                                other_building_type: e.target.value,
                              })
                            }
                            disabled
                            placeholder="กรอกประเภทอาคารอื่น ๆ"
                          />
                        </FormGroup>
                      </Col>
                    )}
                    <Col md={12}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          สถานะใช้งาน
                        </label>
                        <Dropdown
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12 p-0"}
                          value={this.state.building_status}
                          options={this.state.enum_building_status}
                          onChange={(e) => {
                            this.setState({ building_status: e.target.value });
                          }}
                          optionLabel="name"
                          optionValue="id"
                          //showClear
                          placeholder="เลือกสถานะใช้งาน"
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={12}>
                      <FormGroup className="p-fluid">
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          งบประมาณ
                        </label>
                        <InputNumber
                          inputid="locale-user"
                          style={{ height: "2.5rem" }}
                          className={"w-full"}
                          value={this.state.budget}
                          onValueChange={(e) =>
                            this.setState({ budget: e.target.value })
                          }
                          minFractionDigits={2}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={12}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          จำนวนชั้น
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
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={12}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          จำนวนห้อง
                        </label>
                        <InputText
                          keyfilter="int"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.classroom_amount || ""}
                          onChange={(e) =>
                            this.setState({ classroom_amount: e.target.value })
                          }
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          ปีที่สร้าง
                        </label>
                        <DatePicker
                          value={dateFormat.toFormat(
                            this.state.build_date,
                            "DD/MM/YYYY"
                          )}
                          style={{ height: "2.5rem", width: "100%" }}
                          className="w-full p-inputtext-sm col-12"
                          calendar={thai}
                          locale={thai_th}
                          placeholder="วัน/เดือน/ปี"
                          sort
                          Single
                          onOpenPickNewDate={false}
                          monthYearSeparator="  |  "
                          showOtherDays
                          format="DD/MM/YYYY"
                          containerStyle={{
                            width: "100%",
                          }}
                          onChange={(e) => {
                            this.setState({
                              build_date: e.year + "-" + e.month + "-" + e.day,
                            });
                          }}
                          calendarPosition="bottom-center"
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          ปีที่เสร็จสิ้น
                        </label>
                        <DatePicker
                          value={dateFormat.toFormat(
                            this.state.complete_date,
                            "DD/MM/YYYY"
                          )}
                          style={{ height: "2.5rem", width: "100%" }}
                          className="w-full p-inputtext-sm col-12"
                          calendar={thai}
                          locale={thai_th}
                          placeholder="วัน/เดือน/ปี"
                          sort
                          Single
                          onOpenPickNewDate={false}
                          monthYearSeparator="  |  "
                          showOtherDays
                          format="DD/MM/YYYY"
                          containerStyle={{
                            width: "100%",
                          }}
                          onChange={(e) => {
                            this.setState({
                              complete_date:
                                e.year + "-" + e.month + "-" + e.day,
                            });
                          }}
                          calendarPosition="bottom-center"
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={12}>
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
                            disabled
                          />
                        </div>
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
        <Card title="ข้อมูลห้องเรียน" className={"mt-3"}>
          <Row>
            <DataTable
              value={this.state?.room}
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
              <Column
                field=""
                header="ลำดับ"
                sortable
                body={(row, idx) => idx.rowIndex + 1}
              ></Column>
              <Column
                field="room_name"
                sortable
                header="ชื่อห้องเรียน"
              ></Column>
              <Column field="room_code" sortable header="รหัสห้อง"></Column>
              <Column
                field="responsible_person"
                sortable
                header="ผู้รับผิดชอบ"
              ></Column>
              <Column field="floor" sortable header="ชั้น"></Column>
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
                        this.setState({ idSet: rowData.room_table_uuid });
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

export default DetailComponent;
