import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
  MultiSelect,
  Dialog,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Col, FormGroup, Input, Row } from "reactstrap"
import {
  LearningSubGroupModel,
  TitleModel,
  StaffModel,
  SchoolModel,
  SchoolGroupModel,
  AcademicYearModel,
  AcademicCalendarModel,
} from "../../models/base"
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
const learningSubGroup_model = new LearningSubGroupModel()
const title_model = new TitleModel()
const school_model = new SchoolModel()
const school_group_model = new SchoolGroupModel()
const academic_year_model = new AcademicYearModel()
const staff_model = new StaffModel()
const academic_calendar_model = new AcademicCalendarModel()
let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)
class InsertComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      calendar: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let titleData = await title_model.getTitleBy()
      let schoolData = await school_model.getSchoolBy()
      let staffData = await staff_model.getStaffBy()
      let academicCalendarData = await academic_calendar_model.getAcademicCalendarById({
        academic_calendar_table_uuid : code
      });
      let schoolCheck = await school_model.getSchoolById({
        school_table_uuid: academicCalendarData.data[0].school_table_uuid,
      })
      let schoolGroupData = await school_group_model.getSchoolGroupById({
        school_group_table_uuid: schoolCheck.data[0].school_group_table_uuid,
      })
      let academicYearData = await academic_year_model.getAcademicYearBy({
        school_table_uuid: academicCalendarData.data[0].school_table_uuid,
      })
      const { school_group_name } = schoolGroupData.data[0]
      const {
        academic_calendar_table_uuid,
        academic_year_table_uuid,
        school_table_uuid,
        calendar_json
      } = academicCalendarData.data[0]

      this.setState({
        schoolData: schoolData.data,
        staffData: staffData.data,
        academicCalendarData: academicCalendarData.data,
        academicYearData: academicYearData.data,
        academic_calendar_table_uuid,
        academic_year_table_uuid,
        school_table_uuid,
        school_group_name,
        calendar: JSON.parse(calendar_json),
        eNumLearningSubGroupStatus: titleData.eNum.enum_learning_sub_group_status,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const AcademicCalendarObject = {
      school_table_uuid: this.state.school_table_uuid,
      academic_year_table_uuid: this.state.academic_year_table_uuid,
      calendar_json: JSON.stringify(this.state.calendar),
      update_by: username,
      academic_calendar_table_uuid : this.state.academic_calendar_table_uuid
    }
    const invalidCalendarItem = this.state.calendar.find((item) => {
      return new Date(item.end_date) < new Date(item.start_date);
    });
    if (this.state.calendar[0] === "" || this.state.calendar[0] === undefined) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "กรุณาเพิ่มปฏิทิน!",
        icon: "error",
      })
    }
    else if (invalidCalendarItem) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "วันที่สิ้นสุดต้องมากกว่าหรือเท่ากับวันที่เริ่มต้น!",
        icon: "error",
      });
    } else {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันบันทึกรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await academic_calendar_model.updateAcademicCalendarById(
              AcademicCalendarObject
            )
            if (res.require) {
              Swal.fire({
                title: "บันทึกรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then((v) => {
                this.props.history.goBack()
                this._fetchData()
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
                  })
                }
              )
            }
          })
      })
    }
  }

  addCalendar = () =>
    this.setState((state) => ({
      calendar: [
        ...state.calendar,
        {
          calendar: "",
          start_date: "",
          end_date: "",
        },
      ],
    }))

  deleteCalendar = (index) => {
    this.setState((state) => ({
      calendar: [
        ...state.calendar.slice(0, index),
        ...state.calendar.slice(index + 1),
      ],
    }))
  }

  _handleCalendar = (name, e, idx) => {
    let { calendar } = this.state
    calendar[idx][name] = e.target.value
    this.setState({ calendar })
  }

  checkSchoolGroup = (e) => {
    this.setState({ loading: true }, async () => {
      let schoolCheck = await school_model.getSchoolById({
        school_table_uuid: e,
      })
      let schoolGroupData = await school_group_model.getSchoolGroupById({
        school_group_table_uuid: schoolCheck.data[0].school_group_table_uuid,
      })
      const { school_group_name } = schoolGroupData.data[0]
      let academicYearData = await academic_year_model.getAcademicYearBy({
        school_table_uuid: e,
      })
      this.setState({
        school_group_name,
        academicYearData: academicYearData.data,
      })
    })
  }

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
            to="/academic-calendar"
          >
            ปฏิทินการเรียนการสอน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขปฏิทินการเรียนการสอน
          </Typography>
        </Breadcrumbs>
        <Card title={"แก้ไขปฏิทินการเรียนการสอน"} className="shadow-3">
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
                        this.setState({ school_table_uuid: e.target.value })
                        this.checkSchoolGroup(e.target.value)
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      placeholder="เลือกโรงเรียน"
                      //showClear
                      filter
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
                      กลุ่มโรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.school_group_name || ""}
                      onChange={(e) =>
                        this.setState({
                          school_group_table_uuid: e.target.value,
                        })
                      }
                      placeholder="กลุ่มโรงเรียน"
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
                      ปีการศึกษา <span style={{ color: "red" }}>*</span>
                    </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.academic_year_table_uuid}
                        options={this.state.academicYearData}
                        onChange={(e) => {
                          this.setState({
                            academic_year_table_uuid: e.target.value,
                          });
                        }}
                        optionLabel={(option) => `${option.academic_year_name}/${option.academic_year_term}`}
                        // optionLabel="academic_year_name"
                        optionValue="academic_year_table_uuid"
                        placeholder="เลือกปีการศึกษา"
                        filter
                        required
                      />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={12}>
              <button
                type="button"
                className="border-none bg-white"
                onClick={this.addCalendar}
              >
                <i className="pi pi-plus" style={{ color: "green" }}>
                  {" "}
                  เพิ่มปฏิทิน
                </i>
              </button>
            </Col>
            {this.state.calendar?.map((item, idx) => (
              <React.Fragment key={idx}>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อปฏิทิน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={item.calendar}
                      onChange={(e) => this._handleCalendar("calendar", e, idx)}
                      placeholder="ชื่อปฏิทิน"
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
                      เริ่มต้น <span style={{ color: "red" }}>*</span>
                    </label>
                    <DatePicker
                        value={dateFormat.toFormat(
                          item.start_date,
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
                          const formattedDate = e?.format?.("YYYY-MM-DD")
                          this._handleCalendar(
                            "start_date",
                            { target: { value: formattedDate } },
                            idx
                          )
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
                      สิ้นสุด <span style={{ color: "red" }}>*</span>
                    </label>
                    <DatePicker
                        value={dateFormat.toFormat(
                          item.end_date,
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
                          const formattedDate = e?.format?.("YYYY-MM-DD")
                          this._handleCalendar(
                            "end_date",
                            { target: { value: formattedDate } },
                            idx
                          )
                        }}
                        calendarPosition="bottom-center"
                        required={true}
                      />
                  </FormGroup>
                </Col>
                <Col md={2}>
                  <button
                    className="border-none bg-white w-2rem"
                    onClick={() => this.deleteCalendar(idx)}
                    style={{ height: "80%" }}
                  >
                    <i className="pi pi-times " style={{ color: "red" }}></i>
                  </button>
                </Col>
              </React.Fragment>
            ))}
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
            onClick={this._onSubmit}
          />
          <Link to="/academic-calendar">
            <Button
              type=""
              severity="danger"
              className={"m-1"}
              label="ยกเลิก"
            />
          </Link>
        </div>
      </>
    )
  }
}

export default InsertComponent
