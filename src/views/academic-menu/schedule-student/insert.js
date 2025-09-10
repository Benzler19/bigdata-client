import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, DataTable, Column, Dropdown, InputText } from "primereact"
import { Loading, Enum } from "../../../component/customComponent"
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
  ClassroomModel,
  AcademicYearModel,
  ActivityModel,
  SubjectTransModel,
  CurriculumModel,
  ScheduleTimeModel,
} from "../../../models"
import StaffModal from "./staff.modal"
const subject_model = new SubjectModel()
const schedule_model = new ScheduleModel()
const period_model = new PeriodModel()
const school_model = new SchoolModel()
const staff_model = new StaffModel()
const classroom_model = new ClassroomModel()
const academic_year_model = new AcademicYearModel()
const activity_model = new ActivityModel()
const subject_trans_model = new SubjectTransModel()
const curriculum_model = new CurriculumModel()
const schedule_time_model = new ScheduleTimeModel()
class insert extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      schedule: [],
      subject: [],
      days: [],
      school_year: "",
      semester: "",
      username: "",
      show_modal: false,
      selected_day: "",
      selected_time: "",
      row: [],
      staff: [],
      break_period: "คาบเรียนที่ 4",
      subject_table_uuid: "",
      search_code: "",
      filter_datatable: 1,
      schoolData: [],
      activity: [],
    }
  }

  componentDidMount() {
    this._fetchData()
  }
  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let { days, break_period } = this.state
      let schedule = await schedule_model.getScheduleBy()
      let subject = await subject_model.getSubjectBy()
      let activity = await activity_model.getActivityBy()
      let schoolData = await school_model.getSchoolBy()
      let staff = await staff_model.getStaffBy()
      let user_local = localStorage.getItem("session-user")
      const { username } = JSON.parse(user_local)
      let school_table_uuid
      if (schoolData.data.length == 1) {
        let classroom = await classroom_model.getClassroomBy({
          school_table_uuid: schoolData.data[0].school_table_uuid,
        })
        let academic_year = await academic_year_model.getAcademicYearBy({
          school_table_uuid: schoolData.data[0].school_table_uuid,
        })
        this.setState({
          classroom: classroom.data,
          academic_year: academic_year.data,
          academic_year_table_uuid: academic_year.data[0].academic_year_table_uuid,
        })
      }
      this.setState({
        schoolData: schoolData.data,
        school_table_uuid: schoolData.data.length == 1 ? schoolData.data[0].school_table_uuid : "",
        eNumScheduleTerm: Enum.enum_schedule_term,
      })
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
        if (break_period == "คาบเรียนที่ 3") {
          day.period_list[2] = {
            period_id: 2,
            day_id: "",
            period_amount: "",
            subject_code: "",
            subject_name: "พัก",
            first_teacher: "",
            sec_teacher: "",
            period_room: "",
            bg_color: "surface-500",
          }
        }
        if (break_period == "คาบเรียนที่ 4") {
          day.period_list[3] = {
            period_id: 3,
            day_id: "",
            period_amount: "",
            subject_code: "",
            subject_name: "พัก",
            first_teacher: "",
            sec_teacher: "",
            period_room: "",
            bg_color: "surface-500",
          }
        }
        if (break_period == "คาบเรียนที่ 5") {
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
        } 
        if (break_period == "คาบเรียนที่ 6") {
          day.period_list[5] = {
            period_id: 5,
            day_id: "",
            period_amount: "",
            subject_code: "",
            subject_name: "พัก",
            first_teacher: "",
            sec_teacher: "",
            period_room: "",
            bg_color: "surface-500",
          }
        }
        if (break_period == "คาบเรียนที่ 7") {
          day.period_list[6] = {
            period_id: 6,
            day_id: "",
            period_amount: "",
            subject_code: "",
            subject_name: "พัก",
            first_teacher: "",
            sec_teacher: "",
            period_room: "",
            bg_color: "surface-500",
          }
        }
        if (break_period == "คาบเรียนที่ 8") {
          day.period_list[7] = {
            period_id: 7,
            day_id: "",
            period_amount: "",
            subject_code: "",
            subject_name: "พัก",
            first_teacher: "",
            sec_teacher: "",
            period_room: "",
            bg_color: "surface-500",
          }
        }
        days.push(day)
      })
      let scheduleTime = await schedule_time_model.getScheduleTimeById({ school_table_uuid: schoolData.data[0].school_table_uuid ?? "" })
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
        // activity: activity.data,
        schedule: schedule.data,
        staff: staff.data,
        // subject: subject.data,
        loading: false,
        days,
        username,
      })
    })
  handleSubmit = (e) => {
    e.preventDefault()
    this.checkSubmit() &&
      this.setState({ is_loading: true }, async () => {
        const res = await period_model.insertPeriod({
          classroom_table_uuid: this.state.classroom_table_uuid,
          schedule_name: this.state.schedule_name,
          academic_year_table_uuid: this.state.academic_year_table_uuid,
          schedule_table_uuid: "",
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
              subject_table_uuid: val.subject_table_uuid,
              first_teacher: val.first_teacher,
              sec_teacher: val.sec_teacher,
              period_room: val.period_room,
              classroom_table_uuid: val.classroom_table_uuid,
              school_table_uuid: val.school_table_uuid,
              period_type: val.period_type,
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
    if (this.state.schoolData === "" || this.state.schoolData === undefined) {
      Swal.fire({
        title: "กรุณาระบุโรงเรียน",
        icon: "warning",
      })
      return false
    }
    if (this.state.schedule_name === "" || this.state.schedule_name === undefined) {
      Swal.fire({
        title: "กรุณาระบุชื่อตารางเรียน !!!",
        icon: "warning",
      })
      return false
    } else {
      return true
    }
  }
  handleInsertValue = (data) => {
    let { selected_day, selected_time, row, filter_datatable } = this.state
    if (
      selected_day === "" ||
      selected_day === undefined ||
      selected_time === "" ||
      selected_time === undefined ||
      row.period_amount === "" ||
      row.period_amount === undefined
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
        const valueToInsert = {
          day_id: selected_day + index,
          period_id: selected_time + index,
          period_amount: loop_count,
          subject_code: filter_datatable === 1 ? row.subject_code : row.activity_code,
          subject_name: filter_datatable === 1 ? row.subject_name : row.activity_name,
          subject_table_uuid: filter_datatable === 1 ? row.subject_table_uuid : row.activity_table_uuid,
          first_teacher: data.first_teacher,
          sec_teacher: data.sec_teacher,
          period_room: data.period_room,
          period_type: filter_datatable === 1 ? 1 : 2,
        }
        const existingValue = this.state.days[selected_day].period_list[selected_time]
        console.log(existingValue);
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

        this.setState((prevState) => {
          const updatedDays = [...prevState.days]
          updatedDays[selected_day].period_list[selected_time + index] = valueToInsert
          return { days: updatedDays }
        })
      }
    }
  }
  columnSpan = (e, idx, index) => {
    const updatedDays = [...this.state.days]
    updatedDays[idx].period_list[index].period_amount += 1
    this.setState({ days: updatedDays })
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
    let { filter_datatable } = this.state
    if (filter_datatable === 1) {
      let { subject } = this.state
      subject[idx][name] = e.target.value
      this.setState({ subject })
    }
    if (filter_datatable === 2) {
      let { activity } = this.state
      activity[idx][name] = e.target.value
      this.setState({ activity })
    }
  }
  checkSchoolClassroom = (item) => {
    this.setState({}, async () => {
      let classroom = await classroom_model.getClassroomBy({
        school_table_uuid: item,
      })
      let academic_year = await academic_year_model.getAcademicYearBy({
        school_table_uuid: item,
      })
      this.setState({
        classroom: classroom.data,
        academic_year: academic_year.data,
      })
    })
  }
  handleSearchSubject = async () => {
    let { search_code, code_in } = this.state
    let subject_search = await subject_model.getSubjectBy({
      search_code,
      code_in,
    })
    this.setState({
      subject: subject_search.data,
    })
  }
  handleSearchActivity = async () => {
    let { search_code, code_in } = this.state
    let activity_search = await activity_model.getActivityBy({
      search_code,
      code_in,
    })
    this.setState({
      activity: activity_search.data,
    })
  }
  handleClassroom = async (e, academic) => {
    let { search_code } = this.state
    let academic_year = await academic_year_model.getAcademicYearById({ academic_year_table_uuid: academic })
    let { academic_year_name, academic_year_term } = academic_year.data[0] || {}
    let classroom = await classroom_model.getClassroomById({ classroom_table_uuid: e })
    let { year_class_table_uuid, program } = classroom.data[0] || {}
    let curriculum = await curriculum_model.getCurriculumByYearClassID({
      year_class_table_uuid,
      program,
      curriculum_year: academic_year_name,
      term: academic_year_term,
    })
    let { curriculum_table_uuid } = curriculum.data[0] || {}
    if (curriculum_table_uuid !== "" && curriculum_table_uuid !== undefined) {
      let subject_trans = await subject_trans_model.getSubjectTransBy({ curriculum_table_uuid })
      let activity_search = await activity_model.getActivityBy({
        search_code,
        code_in: subject_trans.data.map((item) => item.subject_table_uuid),
        code: 1,
      })
      let subject_search = await subject_model.getSubjectBy({
        search_code,
        code_in: subject_trans.data.map((item) => item.subject_table_uuid),
        code: 1,
      })
      this.setState({
        year_class_table_uuid,
        program,
        curriculum_table_uuid,
        code_in: subject_trans.data.map((item) => item.subject_table_uuid),
        subject: subject_search.data,
        activity: activity_search.data,
      })
    } else {
      this.setState({
        code_in: [],
        subject: [],
        activity: [],
      })
    }
  }

  render() {
    const day = [
      { id: 0, value: "จันทร์" },
      { id: 1, value: "อังคาร" },
      { id: 2, value: "พุธ" },
      { id: 3, value: "พฤหัส" },
      { id: 4, value: "ศุกร์" },
    ]
    const period = [
      { id: 0, value: "8:30" },
      { id: 1, value: "9:30" },
      { id: 2, value: "10:30" },
      { id: 3, value: "11:30" },
      { id: 4, value: "12:30" },
      { id: 5, value: "13:30" },
      { id: 6, value: "14:30" },
      { id: 7, value: "15:30" },
      { id: 8, value: "16:30" },
      { id: 9, value: "17:30" },
      { id: 10, value: "18:30" },
    ]
    const period_amount = [
      { id: 1, value: "1 คาบเรียน", amount: 1 },
      { id: 2, value: "2 คาบเรียน", amount: 2 },
      { id: 3, value: "3 คาบเรียน", amount: 3 },
      { id: 4, value: "4 คาบเรียน", amount: 4 },
    ]
    const break_option = [
      { id: 3, value: "คาบเรียนที่ 3" },
      { id: 0, value: "คาบเรียนที่ 4" },
      { id: 1, value: "คาบเรียนที่ 5" },
      { id: 2, value: "คาบเรียนที่ 6" },
      { id: 4, value: "คาบเรียนที่ 7" },
      { id: 5, value: "คาบเรียนที่ 8" },
    ]
    const subject_option = [
      { id: 1, value: "รายวิชา" },
      { id: 2, value: "กิจกรรม" },
    ]
    let { filter_datatable } = this.state
    const header = (
      <div className="grid align-items-center justify-content-between">
        {this.state.filter_datatable === 1 ? (
          <div className="col md:col-3  sm:col-12">
            <span className=" p-inputgroup p-input ">
              <InputText
                className={" p-inputtext-sm h-2rem w-10rem"}
                onInput={(e) => this.setState({ search_code: e.target.value })}
                placeholder="รหัสวิชา"
              />
              <Button icon="pi pi-search" className="p-button-warning  w-2rem h-2rem" onClick={this.handleSearchSubject} />
            </span>
          </div>
        ) : (
          <div className="col md:col-3  sm:col-12">
            <span className=" p-inputgroup p-input ">
              <InputText
                className={" p-inputtext-sm h-2rem w-10rem"}
                onInput={(e) => this.setState({ search_code: e.target.value })}
                placeholder="รหัสกิจกรรม"
              />
              <Button icon="pi pi-search" className="p-button-warning  w-2rem h-2rem" onClick={this.handleSearchActivity} />
            </span>
          </div>
        )}
        <div className="col md:col-3  sm:col-12">
          <Dropdown
            className={" p-inputtext-sm  h-2rem w-10rem "}
            value={this.state.filter_datatable}
            onChange={(e) => this.setState({ filter_datatable: e.target.value })}
            options={subject_option}
            placeholder="เลือกกิจกรรมหรือวิชา"
            optionLabel="value"
            optionValue="id"
          />
        </div>
        <div className="col" />
      </div>
    )
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/schedule-student">
            ตารางเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มตารางเรียน
          </Typography>
        </Breadcrumbs>
        <Card title="เพิ่มตารางเรียน" className="shadow-3">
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
                    required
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
                      this.checkSchoolClassroom(e.target.value)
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

                <Col md={2}>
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
                      this.handleClassroom(this.state.classroom_table_uuid, e.target.value)
                    }}
                    optionValue="academic_year_table_uuid"
                    filter
                    placeholder="เลือกปีการศึกษา"
                    required
                  />
                </Col>
                <Col md={2}>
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
                      this.handleClassroom(e.target.value, this.state.academic_year_table_uuid)
                    }}
                    optionLabel="classroom_name"
                    optionValue="classroom_table_uuid"
                    //showClear
                    filter
                    placeholder="เลือกห้องเรียน"
                    required
                  />
                </Col>
                <Col md={2}>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    เวลาพัก
                  </label>
                  <Dropdown
                    value={this.state.break_period}
                    onChange={(e) => {
                      this.setState({ break_period: e.target.value })
                      this._fetchData()
                    }}
                    options={break_option}
                    optionLabel="value"
                    optionid="id"
                    placeholder="เลือกเวลาพัก "
                    className=" p-inputtext-sm col-12 p-0"
                    style={{ height: "2.5rem" }}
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
          <DataTable
            header={header}
            value={this.state.filter_datatable === 1 ? this.state?.subject : this.state?.activity}
            paginator
            rows={10}
            rowsPerPageOptions={[10, 20, 30, 50]}
            size={"small"}
            className="datatable-responsive"
            responsiveLayout="scroll"
            emptyMessage="ไม่พบในวิชาหลักสูตร."
          >
            <Column body={(row, idx) => idx.rowIndex + 1} header="ลำดับที่"></Column>
            <Column field={filter_datatable === 1 ? "subject_code" : "activity_code"} header="รหัส"></Column>
            <Column
              field={filter_datatable === 1 ? "subject_name" : "activity_name"}
              header={filter_datatable === 1 ? "ชื่อวิชา" : "ชื่อกิจกรรม"}
            ></Column>
            <Column field="year_class_name" header="ระดับชั้น"></Column>
            <Column field={filter_datatable === 1 ? "hour" : "hr_amount"} header="คาบต่อสัปดาห์"></Column>
            <Column
              field="role_name"
              header="จัดการการเพิ่มตารางเรียน"
              body={(row, idx) => {
                const selectedDay = day.find((item) => item.value === row.day_id)
                const selected_time = period.find((item) => item.value === row.period_id)
                return (
                  <>
                    <Dropdown
                      value={row.day_id}
                      onChange={(e) => this._handleListChange("day_id", e, idx.rowIndex)}
                      options={day}
                      optionLabel="value"
                      optionid="id"
                      placeholder="วัน"
                      className="w-full md:w-8rem p-0 mr-1"
                      style={{ height: "2.5rem" }}
                    />
                    <Dropdown
                      value={row.period_id}
                      onChange={(e) => this._handleListChange("period_id", e, idx.rowIndex)}
                      options={period}
                      optionLabel="value"
                      optionid="id"
                      placeholder="เวลา"
                      className="w-full md:w-8rem p-0 mr-1"
                      style={{ height: "2.5rem" }}
                    />
                    <Dropdown
                      value={row.period_amount}
                      onChange={(e) => this._handleListChange("period_amount", e, idx.rowIndex)}
                      options={period_amount}
                      optionLabel="value"
                      optionid="id"
                      placeholder="คาบเรียน"
                      className="w-full md:w-8rem p-0 mr-4"
                      style={{ height: "2.5rem" }}
                    />
                    <Button
                      icon="pi pi-plus"
                      className="h-2rem w-2rem mr-2"
                      onClick={() => {
                        this.setState({
                          show_modal: true,
                          selected_day: selectedDay ? selectedDay.id : "",
                          selected_time: selected_time ? selected_time.id : "",
                          row,
                        })
                      }}
                    />
                  </>
                )
              }}
            />
          </DataTable>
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
          <StaffModal show={this.state.show_modal} onSave={this.handleInsertValue} onClose={() => this.setState({ show_modal: false })} />
        </Card>
      </>
    )
  }
}

export default insert
