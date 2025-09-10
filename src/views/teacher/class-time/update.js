import React from "react";
import { Link} from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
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
} from "../../../models";
const class_time_model = new ClassTimeModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const staff_model = new StaffModel();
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
      let titleData = await title_model.getTitleBy();
      const {
        class_time_table_uuid,
        school_table_uuid,
        staff_table_uuid,
      } = class_time.data[0];
      this.setState({
        schoolData: schoolData.data,
        class_time_table_uuid,
        school_table_uuid,
        staff_table_uuid,
        staff: staff.data,
        loading: false
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const class_timeObject = {
      class_time_table_uuid: this.state.class_time_table_uuid,
      staff_table_uuid: this.state.staff_table_uuid,
      school_table_uuid: this.state.school_table_uuid,
      update_by: username,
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
          const res = await  class_time_model.updateClassTimeById( class_timeObject);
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
            to="/class-time"
          >
            ข้อมูลเวลาเข้าเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลเวลาเข้าเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
        <Card title={"แก้ไขข้อมูลครูประจำวิชา"} className="shadow-3">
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
                        required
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
                        required
                      />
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
            <Link to="/class-time">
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
