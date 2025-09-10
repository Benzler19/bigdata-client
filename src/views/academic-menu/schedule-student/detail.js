import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, DataTable, Column, Dropdown, InputText } from "primereact"
import { Row, Col } from "reactstrap"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import {
  ScheduleModel,
  SubjectModel,
  PeriodModel,
  StaffModel,
  SchoolModel,
  AcademicYearModel,
  ClassroomModel,
  TitleModel,
  ScheduleTimeModel,
} from "../../../models"
import StaffModal from "./staff.modal"
const subject_model = new SubjectModel()
const schedule_model = new ScheduleModel()
const period_model = new PeriodModel()
const staff_model = new StaffModel()
const school_model = new SchoolModel()
const classroom_model = new ClassroomModel()
const academic_year_model = new AcademicYearModel()
const title_model = new TitleModel()
const schedule_time_model = new ScheduleTimeModel()
class Detail extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      schedule: [],
      subject: [],
      days: [],
      schedule_name: "",
      school_year: "",
      semester: "",
      username: "",
      show_modal: false,
      selected_day: "",
      selected_time: "",
      row: [],
      staff: [],
      schedule_table_uuid: "",
      subject_table_uuid: "",
    }
  }

  componentDidMount() {
    this._fetchData()
  }
  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let { days } = this.state
      let { code } = this.props.match.params
      let subject = await subject_model.getSubjectBy()
      let schedule = await schedule_model.getScheduleById({ schedule_table_uuid: code })
      let period = await period_model.getPeriodById({ schedule_table_uuid: code })
      let staff = await staff_model.getStaffBy()
      let academic_year = await academic_year_model.getAcademicYearBy()
      let schoolData = await school_model.getSchoolBy()
      let titleData = await title_model.getTitleBy()
      let classroom = await classroom_model.getClassroomBy({
        school_table_uuid: schedule.data[0].school_table_uuid,
      })
      let user_local = localStorage.getItem("session-user")
      const { username } = JSON.parse(user_local)
      subject.data = subject.data.map((item) => {
        return {
          ...item,
          day_id: "",
          period_id: "",
          period_amount: "",
        }
      })
      const daytest = [
        { id: 1, value: "จันทร์" },
        { id: 2, value: "อังคาร" },
        { id: 3, value: "พุธ" },
        { id: 4, value: "พฤหัส" },
        { id: 5, value: "ศุกร์" },
      ]
      daytest.forEach((item, index) => {
        const item_to_ins = period?.data?.filter((item) => item.day_id == index + 1)
        const sorted_data = item_to_ins.sort((data, idx) => parseInt(data.period_id) - parseInt(idx.period_id))
        if (sorted_data.length < 11) {
          sorted_data.push({
            period_table_uuid: "",
            schedule_table_uuid: "",
            period_id: sorted_data.length + 1,
            day_id: item.id,
            period_amount: 1,
            subject_code: "",
            subject_name: "",
            subject_table_uuid: "",
            first_teacher: "",
            sec_teacher: "",
            period_room: "",
          });
        }
        const day = {
          day_id: item.id,
          day_value: item.value,
          period_list: sorted_data.map((periodItem) => ({
            period_table_uuid: periodItem.period_table_uuid,
            schedule_table_uuid: periodItem.schedule_table_uuid,
            period_id: periodItem.period_id,
            day_id: periodItem.day_id,
            period_amount: periodItem.period_amount || 1,
            subject_code: periodItem.subject_code,
            subject_name: periodItem.subject_name,
            subject_table_uuid: periodItem.subject_table_uuid,
            first_teacher: periodItem.first_teacher,
            sec_teacher: periodItem.sec_teacher,
            period_room: periodItem.period_room,
            ...(periodItem.subject_name === "พัก" && { bg_color: "surface-500" }),
          })),
        }
        days.push(day)
      })

      const {
        schedule_table_uuid,
        schedule_name,
        school_year,
        school_table_uuid,
        classroom_table_uuid,
        academic_year_table_uuid,
        subject_table_uuid,
        schedule_term,
      } = schedule.data[0]

      let scheduleTime = await schedule_time_model.getScheduleTimeById({ school_table_uuid })
      let newScheduleTime = []
      if (scheduleTime.data.length > 0) newScheduleTime = scheduleTime.data.map((item) => ({ ...item, isActive: false }))
      let timeSchedule = Array(11)
        .fill({
          period: "",
          time: "",
          isActive: false,
        })
        .map((timeSchedule, index) => ({
          ...timeSchedule,
          period: index,
          time: `${8 + index}:${30}-${9 + index}:${30}`,
        }))
      this.setState({
        timeSchedule: newScheduleTime.length > 1 ? newScheduleTime : timeSchedule,
        schedule: schedule.data,
        staff: staff.data,
        subject: subject.data,
        loading: false,
        days,
        username,
        schedule_name,
        school_year,
        schedule_table_uuid,
        school_table_uuid,
        classroom_table_uuid,
        academic_year_table_uuid,
        classroom: classroom.data,
        schoolData: schoolData.data,
        academic_year: academic_year.data,
        subject_table_uuid,
        schedule_term,
        eNumScheduleTerm: titleData.eNum.enum_schedule_term,
      })
    })
  handleSubmit = (e) => {
    e.preventDefault()
    this.checkSubmit() &&
      this.setState({ is_loading: true }, async () => {
        const res = await period_model.updatePeriodById({
          classroom_table_uuid: this.state.classroom_table_uuid,
          academic_year_table_uuid: this.state.academic_year_table_uuid,
          schedule_table_uuid: this.state.schedule_table_uuid,
          schedule_name: this.state.schedule_name,
          school_table_uuid: this.state.school_table_uuid,
          school_year: this.state.school_year,
          semester: this.state.semester,
          schedule_term: this.state.schedule_term,
          create_by: this.state.username,
          periods: this.state.days?.map((item) =>
            item.period_list?.map((val) => ({
              day_id: item.day_id,
              period_id: val.period_id,
              subject_code: val.subject_code,
              subject_name: val.subject_name,
              first_teacher: val.first_teacher,
              sec_teacher: val.sec_teacher,
              period_room: val.period_room,
              school_table_uuid: val.school_table_uuid,
              classroom_table_uuid: val.classroom_table_uuid,
              subject_table_uuid: val.subject_table_uuid,
              period_table_uuid: val.period_table_uuid,
            }))
          ),
        })
        if (res.require) {
          Swal.fire({ title: "บันทึกข้อมูลแล้ว !", icon: "success" })
          this.props.history.push(`/schedule-student`)
        } else {
          this.setState({ is_loading: false }, () => {
            Swal.fire({
              title: "เกิดข้อผิดพลาด !",
              text: "ไม่สามารถดำเนินการได้ !",
              icon: "error",
            })
          })
        }
      })
  }
  checkSubmit = () => {
    if (this.state.classroom === "" || this.state.classroom === undefined) {
      Swal.fire({
        title: "กรุณาระบุชื่อตารางเรียน !!!",
        icon: "warning",
      })
      return false
    }
    if (this.state.academic_year === "" || this.state.academic_year === undefined) {
      Swal.fire({
        title: "กรุณาระบุปีการศึกษา!!!",
        icon: "warning",
      })
      return false
    }
    if (this.state.schedule_term === "" || this.state.schedule_term === undefined) {
      Swal.fire({
        title: "กรุณาระบุภาคเรียน !!!",
        icon: "warning",
      })
      return false
    } else {
      return true
    }
  }
  handleInsertValue = (data) => {
    let { selected_day, selected_time, row } = this.state
    if (
      selected_day === "" ||
      selected_day === undefined ||
      selected_time === "" ||
      selected_time === undefined ||
      row.period_amount === "" ||
      row.period_amount === undefined ||
      row.subject_table_uuid === "" ||
      row.subject_table_uuid === undefined
    ) {
      Swal.fire({
        title: "ไม่มีข้อมูลช่วงเวลา",
        text: "ตารางสอนในช่วงเวลาที่เลือกมีข้อมูลแล้ว.",
        icon: "warning",
        confirmButtonText: "ตกลง",
      })
      return
    } else {
      let loop_count = row.period_amount.replace(/\D/g, "", "")
      for (let index = 0; index < loop_count; index++) {
        const value_struc = this.state.days[selected_day]?.period_list[selected_time + index]
        const value_to_update = {
          period_table_uuid: value_struc.period_table_uuid,
          schedule_table_uuid: value_struc.schedule_table_uuid,
          day_id: selected_day + index,
          period_id: selected_time + index,
          period_amount: loop_count,
          subject_code: row.subject_code,
          subject_name: row.subject_name,
          subject_table_uuid: row.subject_table_uuid,
          first_teacher: data.first_teacher,
          sec_teacher: data.sec_teacher,
          period_room: data.period_room,
        }
        const existingValue = this.state.days[selected_day].period_list[selected_time]
        if (existingValue.subject_code || existingValue.subject_name) {
          Swal.fire({
            title: "ตารางสอนซ้ำ",
            text: "ตารางสอนในช่วงเวลาที่เลือกมีข้อมูลแล้ว.",
            icon: "warning",
            confirmButtonText: "ตกลง",
          })
          return
        }
        if (row.subject_code === "" || row.subject_name === "") {
          Swal.fire({
            title: "ไม่มีข้อมูล",
            text: "กรุณาเลือกชุดข้อมูลก่อนเพิ่มตารางเรียน.",
            icon: "danger",
            confirmButtonText: "ตกลง",
          })
          return
        }
        this.setState(
          (prevState) => {
            const updatedDays = [...prevState.days]
            updatedDays[selected_day].period_list[selected_time + index] = value_to_update
            return { days: updatedDays }
          },
          () => console.log(this.state.days)
        )
      }
    }
  }
  handleDelete = (e, idx, index) => {
    const updatedDays = [...this.state.days]
    updatedDays[idx].period_list[index].subject_name = ""
    updatedDays[idx].period_list[index].subject_code = ""
    updatedDays[idx].period_list[index].subject_table_uuid = ""
    updatedDays[idx].period_list[index].first_teacher = ""
    updatedDays[idx].period_list[index].period_room = ""
    this.setState({ days: updatedDays })
  }
  _handleListChange = (name, e, idx) => {
    let { subject } = this.state
    subject[idx][name] = e.target.value
    this.setState({ subject })
  }

  render() {
    return (
      <>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/schedule-student">
            ตารางเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดตารางเรียน
          </Typography>
        </Breadcrumbs>
        <Card title="รายละเอียดตารางเรียน" className="shadow-3">
          <Row>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ชื่อตารางเรียน <span style={{ color: "red" }}>*</span>
                  </label>
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.schedule_name || ""}
                    onChange={(e) => this.setState({ schedule_name: e.target.value })}
                    placeholder="เช่น ตารางเรียนห้อง ม.3/1"
                    disabled
                  />
                </Col>
                <Col md={3}>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    โรงเรียน <span style={{ color: "red" }}>*</span>
                  </label>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.school_table_uuid}
                    options={this.state.schoolData}
                    onChange={(e) => {
                      this.setState({
                        school_table_uuid: e.target.value,
                      })
                    }}
                    optionLabel="school_name"
                    optionValue="school_table_uuid"
                    filter
                    placeholder="เลือกโรงเรียน"
                    disabled
                  />
                </Col>
                <Col md={3}>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ห้องเรียน <span style={{ color: "red" }}>*</span>
                  </label>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.classroom_table_uuid}
                    options={this.state.classroom}
                    onChange={(e) => {
                      this.setState({ classroom_table_uuid: e.target.value })
                    }}
                    optionLabel="classroom_name"
                    optionValue="classroom_table_uuid"
                    //showClear
                    filter
                    placeholder="เลือกห้องเรียน"
                    disabled
                  />
                </Col>
                <Col md={3}>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ปีการศึกษา <span style={{ color: "red" }}>*</span>
                  </label>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.academic_year_table_uuid}
                    options={this.state.academic_year}
                    optionLabel={(option) => `${option.academic_year_name}  ภาคเรียนที่  ${option.academic_year_term}`}
                    onChange={(e) => {
                      this.setState({ academic_year_table_uuid: e.value })
                    }}
                    optionValue="academic_year_table_uuid"
                    filter
                    placeholder="เลือกปีการศึกษา"
                    disabled
                  />
                </Col>
              </Row>
            </Col>
          </Row>
          <div style={{ height: "auto", overflow: "auto" }}>
            <table className="table table-bordered mt-2">
              <thead>
                <tr>
                  <th className="text-center" width={80}>
                    วัน/เวลา
                  </th>
                  {this.state.timeSchedule?.map((item, idx) => (
                    <th key = {idx} className="text-center" width={80}>
                      {item.time}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {this.state.days?.map((item, idx) => (
                  <tr key={idx}>
                    <td className="text-center">{item.day_value}</td>
                    {item.period_list.map((value, index) => {
                      const subjectName = value.subject_code.trim()
                      const isWhiteSpace = subjectName === ""
                      const teacher = this.state.staff?.find((teacher) => teacher.staff_table_uuid === value.first_teacher)
                      return (
                        <td colSpan={1} key={index} className={`text-center ${value.bg_color}`}>
                          {`${value.subject_code}`}
                          <br />
                          {`${value.subject_name}`}
                          <br />
                          {teacher ? `อ.${teacher.first_name}` : null}
                          <br />
                          {`${value.period_room}`}
                          <br />
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: "0.5rem",
              justifyContent: "end",
            }}
          >
            <Button severity="danger" label="ย้อนกลับ" className="mr-1" onClick={() => window.history.back()} />
          </div>
          <StaffModal show={this.state.show_modal} onSave={this.handleInsertValue} onClose={() => this.setState({ show_modal: false })} />
        </Card>
      </>
    )
  }
}

export default Detail
