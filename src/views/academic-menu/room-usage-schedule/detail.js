import React from "react"
import { Link } from "react-router-dom"
import { Card, Button, Dropdown, InputText } from "primereact"
import { Row, Col, FormGroup } from "reactstrap"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { ScheduleModel, PeriodModel, StaffModel, RoomModel, ScheduleTimeModel } from "../../../models"
const schedule_model = new ScheduleModel()
const period_model = new PeriodModel()
const staff_model = new StaffModel()
const room_model = new RoomModel()
const schedule_time_model = new ScheduleTimeModel()
class Detail extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      schedule: [],
      days: [],
      school_year: "",
      schedule_name: "",
      semester: "",
      username: "",
    }
  }

  componentDidMount() {
    this._fetchData()
  }

  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      let school_table_uuid = localStorage.getItem("check_school_table_uuid")
      let period = await period_model.getPeriodById({ room_code: code })
      let staff = await staff_model.getStaffBy()
      let room = await room_model.getRoomBy({ room_code: code })
      const { room_table_uuid, room_name, room_code, building_name, floor, responsible_person } = room.data[0] || {}
      this.setState({
        room: room.data,
        room_table_uuid,
        room_name,
        room_code,
        building_name,
        floor,
        responsible_person,
      })
      const daytest = [
        { id: 1, value: "จันทร์" },
        { id: 2, value: "อังคาร" },
        { id: 3, value: "พุธ" },
        { id: 4, value: "พฤหัส" },
        { id: 5, value: "ศุกร์" },
      ]
      const days = []
      daytest.forEach((dayItem, index) => {
        const day = {
          day_id: dayItem.id,
          day_value: dayItem.value,
          period_list: Array(9)
            .fill({
              day_id: dayItem.id,
              period_amount: 1,
              subject_code: "",
              subject_name: "",
              first_teacher: "",
              sec_teacher: "",
            })
            .map((period, index) => ({
              ...period,
              period_id: index,
            })),
        }
        day.period_list[3] = {
          period_id: 3,
          day_id: "",
          period_amount: "",
          subject_code: "",
          subject_name: "พัก",
          first_teacher: "",
          sec_teacher: "",
          bg_color: "surface-500",
        }
        days.push(day)
      })
      days?.map((item, idx) => {
        item.period_list?.map((val) => {
          period.data.map((value) => {
            if (val.day_id == value.day_id && val.period_id == value.period_id) {
              val.subject_code = value.subject_code
              val.subject_name = value.subject_name
              val.first_teacher = value.first_teacher
              val.sec_teacher = value.sec_teacher
            }
          })
        })
      })
      let scheduleTime = await schedule_time_model.getScheduleTimeById({ school_table_uuid })
      let newScheduleTime = []
      if (scheduleTime.data.length > 0) newScheduleTime = scheduleTime.data.map((item) => ({ ...item, isActive: false }))
      let timeSchedule = Array(9)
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
        staff: staff.data,
        loading: false,
        days,
      })
    })

  columnSpan = (e, idx, index) => {
    const updatedDays = [...this.state.days]
    updatedDays[idx].period_list[index].period_amount += 1
    this.setState({ days: updatedDays })
  }
  render() {
    const semester = [
      { id: 1, value: "1" },
      { id: 2, value: "2" },
    ]
    const school_year = [{ id: 1, value: "2566" }]
    return (
      <>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/room-usage-schedule">
            ตารางเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดตารางการใช้ห้องเรียน
          </Typography>
        </Breadcrumbs>
        <Card title="รายละเอียดตารางการใช้ห้องเรียน">
          <Col md={12}>
            <Row>
              <Col md={2}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ชื่อห้อง <span style={{ color: "red" }}>*</span>
                  </label>
                  <InputText
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.room_name || ""}
                    onChange={(e) => this.setState({ room_name: e.target.value })}
                    placeholder="ชื่อห้อง"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={2}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    รหัสห้อง <span style={{ color: "red" }}>*</span>
                  </label>
                  <InputText
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.room_code || ""}
                    onChange={(e) => this.setState({ room_code: e.target.value })}
                    placeholder="รหัสห้อง"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={2}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    อาคาร <span style={{ color: "red" }}>*</span>
                  </label>
                  <InputText
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.building_name || ""}
                    onChange={(e) => this.setState({ building_name: e.target.value })}
                    placeholder="อาคาร"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={2}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ชั้น <span style={{ color: "red" }}>*</span>
                  </label>
                  <InputText
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.floor || ""}
                    onChange={(e) => this.setState({ floor: e.target.value })}
                    placeholder="ชั้น"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={2}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ผู้รับผิดชอบ <span style={{ color: "red" }}>*</span>
                  </label>
                  <InputText
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.responsible_person || ""}
                    onChange={(e) => this.setState({ responsible_person: e.target.value })}
                    placeholder="ผู้รับผิดชอบ"
                    disabled
                  />
                </FormGroup>
              </Col>
            </Row>
          </Col>
          <div style={{ height: "600px", overflow: "auto" }}>
            <table className="table table-bordered mt-2">
              <thead>
                <tr>
                  <th className="text-center" width={80}>
                    วัน/เวลา
                  </th>
                  {this.state.timeSchedule?.map((item, idx) => (
                    <th key={idx} className="text-center" width={80}>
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
                      const lastSubjectCode = item.period_list[index - 1]?.subject_code
                      const teacher = this.state.staff?.find((teacher) => teacher.staff_table_uuid === value.first_teacher)
                      const teacher_sec = this.state.staff?.find((teacher) => teacher.staff_table_uuid === value.sec_teacher)

                      return (
                        <td colSpan={1} key={index} className={`text-center ${value.bg_color}`}>
                          {`${value.subject_code}`}
                          <br />
                          {`${value.subject_name}`}
                          <br />
                          {teacher ? teacher.first_name : null}
                          <br />
                          {teacher_sec ? teacher.first_name : null}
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
            <Button severity="secondary" label="กลับ" className="mr-1" onClick={() => window.history.back()} />
          </div>
        </Card>
      </>
    )
  }
}

export default Detail
