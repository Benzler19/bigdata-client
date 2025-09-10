import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Dropdown, InputText, InputTextarea, Button } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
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
const event_model = new EventModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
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

      let event = await event_model.getEventById({
        event_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      const {
        event_table_uuid,
        event_name,
        event_code,
        event_type,
        start_date,
        end_date,
        responsible,
        location,
        school_table_uuid,
      } = event.data[0];
      this.setState({
        schoolData: schoolData.data,
        eNumEventType: titleData.eNum.enum_event_type,
        event: event.data,
        event_table_uuid,
        event_name,
        event_code,
        event_type,
        start_date,
        end_date,
        responsible,
        location,
        school_table_uuid,
      });
      this.state.loading = false;
    });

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
            onClick={(e) => this.props.history.goBack()}
          >
            ข้อมูลกิจกรรมที่โรงเรียนเข้าร่วม
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลกิจกรรมที่โรงเรียนเข้าร่วม
          </Typography>
        </Breadcrumbs>
        <Card
          title={"รายละเอียดข้อมูลกิจกรรมที่โรงเรียนเข้าร่วม"}
          className="shadow-3"
        >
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
                    disabled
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
                    disabled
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
                    disabled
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
                    disabled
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
                    disabled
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
                    disabled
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
                    disabled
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
                    disabled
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
