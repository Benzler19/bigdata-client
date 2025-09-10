import React from "react"
import { Link, NavLink } from "react-router-dom"
import styled from "styled-components"
import { Card, Button, InputText, DataTable, Column, } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import { Loading } from "../../../component/customComponent"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Col, Row } from "reactstrap"
import {
    SchoolModel,
    ClassroomModel,
    TeacherTimeModel,
    StaffModel,
    SubjectModel,
    HomeroomTeacherModel,
} from "../../../models/base"
const school_model = new SchoolModel()
const classroom_model = new ClassroomModel()
const teacher_time_model = new TeacherTimeModel()
const staff_model = new StaffModel()
const subject_model = new SubjectModel()
const homeroom_teacher_model = new HomeroomTeacherModel()

let user_local = localStorage.getItem("session-user")
const { role_id, student_table_uuid } = JSON.parse(user_local)
class InsertComponent extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            loading: true,
            pagination: {
                current: 1,
                pageSize: 15,
            },
            data: [],
            teacher_time: [],
            chkStatus: [],
            historyData: [],
            list_student: [],
        }
    }

    async componentDidMount() {
        this._fetchData()
    }
    _fetchData = (params = { pagination: this.state.pagination }) =>
        this.setState({ loading: true }, async () => {
            if (role_id != "7") {
                this.props.history.push(`/score-student/student/${student_table_uuid}`)
              }
            let yearShow = new Date().getFullYear() + 543
            let monthShow = new Date().getMonth() + 1
            let DayShow = new Date().getDate()
            let today = new Date(yearShow + "-" + monthShow + "-" + DayShow)
            let currentDate = new Date()
            let year = currentDate.getFullYear()
            let month = currentDate.getMonth() + 1
            let monthString = month < 10 ? `0${month}` : `${month}`
            let formattedDate = `${year}-${monthString}-${currentDate.getDate()}`
            let { code } = this.props.match.params
            let classroom = await classroom_model.getClassroomBy()
            let classroomById = await classroom_model.getClassroomById({
                classroom_table_uuid: code,
            })
            let subject = await subject_model.getSubjectBy()
            let schoolData = await school_model.getSchoolBy()
            let staff = await staff_model.getStaffBy()
            let homeroom_check = await homeroom_teacher_model.getHomeroomTeacherBy({
                classroom_table_uuid: code
            })
            const { classroom_name } = classroomById.data[0]
            if (homeroom_check.data.length > 0) {
                const {
                    homeroom_teacher_table_uuid,
                    school_table_uuid,
                    check_time_data,
                    classroom_table_uuid,
                } = homeroom_check.data[0]
                this.setState({
                    homeroom_teacher_table_uuid,
                    school_table_uuid,
                    chkStatus: JSON.parse(check_time_data),
                    classroom_table_uuid,
                    homeroom_check: homeroom_check.data,
                    teacher_time: JSON.parse(check_time_data),
                })
            } else {
                let teacher_time = await homeroom_teacher_model.getHomeroomStudentBy({
                    classroom_table_uuid: code,
                })
                this.setState({
                    list_student: teacher_time.data,
                    teacher_time: teacher_time.data,
                    school_table_uuid: teacher_time.data[0].school_table_uuid,
                })
            }
            this.setState({
                schoolData: schoolData.data,
                classroom: classroom.data,
                staff: staff.data,
                staff_table_uuid: code,
                subject: subject.data,
                classroom_table_uuid: code,
                loading: false,
                homeroom_check: homeroom_check.data,
                classroom_name,
                classroomById: classroomById.data,
                date: this.formatDate(today),
                currentDate: today,
            })
        })

    handleDateChange = async (e) => {
        const newDate = e
        try {
            let teacher_time = await homeroom_teacher_model.getHomeroomTeacherBy({
                classroom_table_uuid: this.state.classroom_table_uuid,
                date: newDate,
            })
            if (teacher_time.data.length > 0) {
                const {
                    homeroom_teacher_table_uuid,
                    school_table_uuid,
                    check_time_data,
                    classroom_table_uuid,
                } = teacher_time.data[0]
                this.setState({
                    homeroom_teacher_table_uuid,
                    school_table_uuid,
                    chkStatus: JSON.parse(check_time_data),
                    classroom_table_uuid,
                    teacher_time: JSON.parse(check_time_data),
                    historyData: teacher_time.data,
                })
            } else {
                const chkStatus = this.state.teacher_time.map((student) => ({
                    first_name: student.first_name,
                    last_name: student.last_name,
                    student_table_uuid: student.student_table_uuid,
                    statusStudent: "",
                    time: "",
                }))
                this.setState({
                    historyData: [],
                    teacher_time: chkStatus
                })

            }
            this.setState({
                date: newDate,
            })
        } catch (error) {
            console.error("Error fetching school data:", error)
        }
    }

    handleStatusChange = (e, rowIndex) => {
        const { teacher_time } = this.state
        const updatedTeacherTime = [...teacher_time]
        updatedTeacherTime[rowIndex].statusStudent = e.target.value

        if (e.target.value) {
            const currentDate = new Date()
            const formattedCurrentTime = `${currentDate.getHours()}:${currentDate.getMinutes()}:${currentDate.getSeconds()}`
            updatedTeacherTime[rowIndex].time = formattedCurrentTime
        }

        this.setState({ teacher_time: updatedTeacherTime })
    }
    handleDiscriptionChange = (e, rowIndex) => {
        const { teacher_time } = this.state
        const updatedTeacherTime = [...teacher_time]
        updatedTeacherTime[rowIndex].desctiption = e.target.value
        this.setState({ teacher_time: updatedTeacherTime })
    }

    getDate() {
        const today = new Date()
        let year = new Date().getFullYear() + 543
        let month = new Date().getMonth() + 1
        let day = new Date().getDate()
        return `${year}-${month}-${day}`
    }

    formatDate(dateString) {
        const date = new Date(dateString)
        const day = String(date.getDate()).padStart(2, "0")
        const month = String(date.getMonth() + 1).padStart(2, "0")
        const yearBE = date.getFullYear()
        return `${day}/${month}/${yearBE}`
    }
    render() {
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
            </div>
        )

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
                    <Typography component="div" style={{ fontWeight: "bold" }}>
                        ผลคะแนนสอบ ห้อง {this.state.classroom_name}
                    </Typography>
                </Breadcrumbs>
                <Card
                    title={`ผลคะแนนสอบ ห้อง${this.state.classroom_name} `}
                    className={"shadow-3"}
                >
                    <Row>
                        <Col md={12}>
                            <Row>
                                <DataTable
                                    value={this.state?.teacher_time}
                                    tableStyle={{ minWidth: "50rem" }}
                                    paginator
                                    rows={10}
                                    rowsPerPageOptions={[10, 20, 30, 50]}
                                    header={header}
                                    globalFilter={this.state.global_filter}
                                    size="small"
                                    className={"text-center"}
                                >
                                    <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                                    <Column
                                        field="first_name"
                                        header="ชื่อ"
                                        sortable
                                    ></Column>
                                    <Column
                                        field="last_name"
                                        header="นามสกุล"
                                        sortable
                                    ></Column>
                                    <Column
                                        field=""
                                        header=""
                                        body={(rowData) => (
                                            <div>
                                                <Button
                                                    label="ดูคะแนน"
                                                    className="p-button-sm p-button-outlined p-button-secondary"
                                                    style={{ height: "2rem", weight: "0.5rem" }}
                                                    onClick={(event) => {
                                                        this.props.history.push(`/score-student/student/${rowData.student_table_uuid}`)
                                                        this.setState({ idSet: rowData.student_table_uuid })
                                                    }}
                                                    aria-controls="popup_menu"
                                                    aria-haspopup
                                                />
                                            </div>
                                        )}
                                    />
                                </DataTable>
                            </Row>
                        </Col>
                    </Row>
                </Card>
            </>
        )
    }
}

export default InsertComponent

const CustomTd = styled.td`
  border: 1px solid black;

  @media (max-width: 950px) {
    font-size: 12px;
  }
  @media (max-width: 500px) {
    font-size: 10px;
  }
  @media (max-width: 400px) {
    font-size: 9px;
  }
`

const CustomTh = styled.th`
  @media (max-width: 950px) {
    font-size: 12px;
  }
  @media (max-width: 500px) {
    font-size: 10px;
  }
  @media (max-width: 400px) {
    font-size: 9px;
  }
`

const CustomLabel = styled.label`
  display: flex;
  justify-content: space-evenly;

  @media (max-width: 950px) {
    font-size: 12px;
  }
  @media (max-width: 500px) {
    font-size: 10px;
  }
  @media (max-width: 400px) {
    font-size: 9px;
  }
`
