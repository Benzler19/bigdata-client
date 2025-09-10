import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  InputTextarea,
  InputNumber,
  Toast,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { BuildingModel, SchoolModel, TitleModel } from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { Enum } from "../../component/customComponent";

import { classNames } from "primereact/utils";
const building_model = new BuildingModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
let user_local = localStorage.getItem("session-user");
let check_school_table_uuid = localStorage.getItem("check_school_table_uuid");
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
      enumType: Enum.enum_building_type,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;

      let building = await building_model.getBuildingById({
        building_table_uuid: code,
      });
      let school = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();

      const {
        building_table_uuid,
        building_name,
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
        school_table_uuid,
      } = building.data[0];

      this.setState({
        enum_building_type: titleData.eNum.enum_building_type,
        enum_building_status: titleData.eNum.enum_building_status,
        school: school.data,
        building: building.data,
        building_table_uuid,
        building_name,
        floor,
        budget,
        build_date,
        building_status: parseInt(building_status),
        is_active,
        create_date: dateFormat.showDateTimeTH(create_date),
        create_by,
        update_date: dateFormat.showDateTimeTH(update_date),
        update_by,
        building_type: parseInt(building_type),
        other_building_type,
        classroom_amount,
        complete_date,
        description,
        school_table_uuid,
      });
      this.state.loading = false;
    });

  checkDuplicate = async (e) => {
    this.setState({ loading: true }, async () => {
      let building = await building_model.checkBuilding({
        building_name: e,
        school_table_uuid: check_school_table_uuid,
      });
      console.log("building", building);
      if (building.data.length > 0) {
        this.toast.show({
          severity: "warn",
          summary: "ชื่ออาคารซ้ำ",
          detail: "กรุณากรอกชื่ออาคารอื่น",
          life: 3000,
        });
        this.setState({
          building_name: "",
        });
      }
    });
    this.setState({ loading: false });
  };

  _onSubmit = (e) => {
    e.preventDefault();
    const assetObject = {
      building_table_uuid: this.state.building_table_uuid,
      building_name: this.state.building_name,
      school_table_uuid: this.state.school_table_uuid,
      floor: this.state.floor,
      budget: this.state.budget,
      build_date: this.state.build_date,
      building_status: this.state.building_status,
      is_active: this.state.is_active,
      update_by: username,
      building_type: this.state.building_type,
      other_building_type: this.state.other_building_type,
      classroom_amount: this.state.classroom_amount,
      complete_date: this.state.complete_date,
      description: this.state.description,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await building_model.updateBuildingById(assetObject);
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
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลอาคาร
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลอาคาร"}>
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
                            required
                            onBlur={(e) => this.checkDuplicate(e.target.value)}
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
                              this.setState({
                                school_table_uuid: e.target.value,
                              })
                            }
                            optionLabel="school_name"
                            optionValue="school_table_uuid"
                            placeholder="เลือกโรงเรียน"
                            //showClear
                            filter
                            required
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
                              this.setState({
                                building_status: e.target.value,
                              });
                            }}
                            optionLabel="name"
                            optionValue="id"
                            //showClear
                            placeholder="เลือกสถานะใช้งาน"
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
                              this.setState({
                                classroom_amount: e.target.value,
                              })
                            }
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
                                build_date:
                                  e.year + "-" + e.month + "-" + e.day,
                              });
                            }}
                            calendarPosition="bottom-center"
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
            <Link to="/building">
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
