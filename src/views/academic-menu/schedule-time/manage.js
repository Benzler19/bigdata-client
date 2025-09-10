import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, Dropdown, InputText, Toast } from "primereact"
import { Loading, Enum } from "../../../component/customComponent"
import { Row, Col } from "reactstrap"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { SchoolModel, ScheduleTimeModel } from "../../../models"
const school_model = new SchoolModel()
const schedule_time_model = new ScheduleTimeModel()
class insert extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      timeSchedule: [],
      activity: [],
      schoolData: [],
    }
  }

  componentDidMount() {
    this._fetchData()
  }
  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let { days } = this.state
      let code = this.props.location.state
      let scheduleTime = await schedule_time_model.getScheduleTimeById({ school_table_uuid: code })
      let newScheduleTime = []
      if (scheduleTime.data.length > 0) newScheduleTime = scheduleTime.data.map((item) => ({ ...item, isActive: false }))
      const daytest = [
        { id: 1, value: "จันทร์" },
        { id: 2, value: "อังคาร" },
        { id: 3, value: "พุธ" },
        { id: 4, value: "พฤหัส" },
        { id: 5, value: "ศุกร์" },
      ]
      days = []
      daytest.forEach((dayItem, index) => {
        const day = {
          day_id: dayItem.id,
          day_value: dayItem.value,
          period_list: Array(11)
            .fill({
              day_id: "",
              period_amount: 1,
              subject_code: "",
              subject_name: "",
              first_teacher: "",
              sec_teacher: "",
              period_room: "",
              subject_table_uuid: "",
              period_type: 1,
            })
            .map((period, index) => ({
              ...period,
              period_id: index,
            })),
        }
        day.period_list[4] = {
          period_id: 4,
          day_id: "",
          period_amount: "",
          subject_code: "",
          subject_name: "พัก",
          first_teacher: "",
          sec_teacher: "",
          period_room: "",
          bg_color: "surface-500",
        }
        days.push(day)
      })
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
      let schoolData = await school_model.getSchoolBy()
      this.setState({
        schoolData: schoolData.data,
        school_table_uuid: schoolData.data.length == 1 ? schoolData.data[0].school_table_uuid : "",
        days,
        timeSchedule: newScheduleTime.length > 1 ? newScheduleTime : timeSchedule,
        checkIns: newScheduleTime.length > 1 ? 0 : 1,
        loading: false,
      })
    })
  handleSubmit = (e) => {
    e.preventDefault()
    let valueToManage = {
      timeSchedule: this.state.timeSchedule,
      school_table_uuid: this.state.school_table_uuid,
      user: this.props.USER.username,
    }
    this.checkSubmit() &&
      this.setState({ is_loading: true }, async () => {
        let res
        this.state.checkIns === 1
          ? (res = await schedule_time_model.insertScheduleTime(valueToManage))
          : (res = await schedule_time_model.updateScheduleTimeById(valueToManage))

        if (res.require) {
          Swal.fire({ title: "บันทึกข้อมูลแล้ว !", icon: "success" })
          this.props.history.push(`/schedule-Time`)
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
    if (this.state.school_table_uuid === "" || this.state.school_table_uuid === undefined) {
      Swal.fire({
        title: "กรุณาเลือกโรงเรียน !!!",
        icon: "warning",
      })
      return false
    } else {
      return true
    }
  }
  breadCrumbs = () => {
    return (
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
        <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
          หน้าหลัก
        </Link>
        <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/schedule-time">
          ตารางเรียน
        </Link>
        <Typography component="div" style={{ fontWeight: "bold" }}>
          เพิ่มตารางเรียน
        </Typography>
      </Breadcrumbs>
    )
  }
  handleInputText = (name, data, index) => {
    let { timeSchedule } = this.state
    timeSchedule[index][name] = data
    this.setState({ timeSchedule })
  }

  render() {
    return (
      <>
        <Toast ref={(el) => (this.toast = el)} />
        <Loading show={this.state.loading} />
        {this.breadCrumbs()}
        <Card title="จัดการตารางเวลาเรียน" className="shadow-3">
          <Row>
            <Col md={12}>
              <Row>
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
                    //showClear
                    filter
                    placeholder="เลือกโรงเรียน"
                    required
                    disabled={this.state.schoolData.length == 1}
                  />
                </Col>
              </Row>
            </Col>
          </Row>
          <div style={{ height: "auto", overflow: "auto" }}>
            <table className="table table-bordered mt-4">
              <thead>
                <tr>
                  <th className="text-center" width={80}>
                    {"วัน/เวลา"}
                  </th>
                  {this.state.timeSchedule?.map((item, index) => (
                    <th key={index} className="text-center" width={90}>
                      {item.isActive === false ? (
                        <label
                          className="text-center"
                          width={90}
                          onClick={(e) => {
                            this.handleInputText("isActive", true, index)
                          }}
                        >
                          {item.time}
                        </label>
                      ) : (
                        <InputText
                          className="p-0 m-0 h-2rem w-5rem"
                          value={item.time}
                          onChange={(e) => this.handleInputText("time", e.target.value, index)}
                          autoFocus
                          onBlur={(e) => {
                            this.handleInputText("isActive", false, index)
                          }}
                          onKeyUp={(e) => {
                            if (e.key == "Enter") this.handleInputText("isActive", false, index)
                          }}
                        />
                      )}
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
                          {teacher ? teacher.first_name : null}
                          <br />
                          {`${value.period_room}`}
                          <br />
                          {value.subject_code === undefined ? null : isWhiteSpace ? null : (
                            <Button icon="pi pi-trash" className="h-2rem w-2rem p-button-danger" onClick={(e) => this.handleDelete(e, idx, index)} />
                          )}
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
            <Button type="submit" severity="success" label="บันทึก" className="mr-8" onClick={(e) => this.handleSubmit(e)} />
            <Button severity="danger" label="ยกเลิก" className="mr-1" onClick={() => window.history.back()} />
          </div>
        </Card>
      </>
    )
  }
}

export default insert
