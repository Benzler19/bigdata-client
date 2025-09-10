import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Dropdown, Button, InputText, InputTextarea } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { Col, FormGroup, Input, Row } from "reactstrap";
import {
  AwardModel,
  SchoolModel,
  TitleModel,
  EventModel,
} from "../../models/base";
const award_model = new AwardModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const event_model = new EventModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class InsertComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      schoolData:[],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      this.setState({
        schoolData: schoolData.data,
        school_table_uuid: (schoolData.data.length == 1 ? schoolData.data[0].school_table_uuid : ""),
        eNumEventType: titleData.eNum.enum_event_type,
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const eventObject = {
      event_name: this.state.event_name,
      event_code: this.state.event_code,
      event_type: this.state.event_type,
      start_date: this.state.start_date,
      end_date: this.state.end_date,
      responsible: this.state.responsible,
      location: this.state.location,
      responsible_person: this.state.responsible_person,
      description: this.state.description,
      school_table_uuid: this.state.school_table_uuid,
      create_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await event_model.insertEvent(eventObject);

          if (res.require) {
            Swal.fire({
              title: "เพิ่มรายการแล้ว !",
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
            to="/award-school"
          >
            ข้อมูลรางวัลโรงเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลรางวัลโรงเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มข้อมูลรางวัลโรงเรียน"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อกิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        placeholder="ชื่อกิจกรรม"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.event_name || ""}
                        onChange={(e) =>
                          this.setState({ event_name: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รหัสกิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        placeholder="รหัสกิจกรรม"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.event_code || ""}
                        onChange={(e) =>
                          this.setState({ event_code: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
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
                          this.setState({ school_table_uuid: e.target.value });
                        }}
                        filter
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        placeholder="เลือกโรงเรียน"
                        required
                        disabled={this.state.schoolData.length == 1}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ประเภทกิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.event_type}
                        options={this.state.eNumEventType}
                        onChange={(e) => {
                          this.setState({ event_type: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกประเภท"
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        วันที่เริ่มต้น <span style={{ color: "red" }}>*</span>
                      </label>
                      <DatePicker
                        value={dateFormat.toFormat(
                          this.state.start_date,
                          "DD/MM/YYYY"
                        )}
                        style={{
                          height: "2.5rem",
                          width: "100%",
                          backgroundColor: "white",
                        }}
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
                            start_date: e?.format?.("YYYY-MM-DD"),
                          });
                        }}
                        calendarPosition="bottom-center"
                        required={true}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        วันที่สิ้นสุด <span style={{ color: "red" }}>*</span>
                      </label>
                      <DatePicker
                        value={dateFormat.toFormat(
                          this.state.end_date,
                          "DD/MM/YYYY"
                        )}
                        style={{
                          height: "2.5rem",
                          width: "100%",
                          backgroundColor: "white",
                        }}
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
                            // end_date: e?.format?.("YYYY-MM-DD"),
                            end_date: e?.format?.("YYYY-MM-DD"),
                          });
                        }}
                        calendarPosition="bottom-center"
                        required={true}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รับผิดชอบ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        placeholder="รับผิดชอบ"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.responsible || ""}
                        onChange={(e) =>
                          this.setState({ responsible: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        สถานที่จัดกิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        placeholder="สถานที่จัดกิจกรรม"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.location || ""}
                        onChange={(e) =>
                          this.setState({ location: e.target.value })
                        }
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
            <Link to="/award-school">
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

export default InsertComponent;
