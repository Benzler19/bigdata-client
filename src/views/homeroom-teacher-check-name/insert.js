import React from "react";
import { Link, NavLink } from "react-router-dom";
import styled from "styled-components";
import Swal from "sweetalert2";
import { Card, Button, InputText } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import { Loading } from "../../component/customComponent";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import dateFormat from "../../utils/date-format";
import { Col, Row } from "reactstrap";
import {
  SchoolModel,
  ClassroomModel,
  TeacherTimeModel,
  StaffModel,
  SubjectModel,
  HomeroomTeacherModel,
} from "../../models/base";
const school_model = new SchoolModel();
const classroom_model = new ClassroomModel();
const teacher_time_model = new TeacherTimeModel();
const staff_model = new StaffModel();
const subject_model = new SubjectModel();
const homeroom_teacher_model = new HomeroomTeacherModel();

let user_local = localStorage.getItem("session-user");
const { username, school_table_uuid } = JSON.parse(user_local);
class InsertComponent extends React.Component {
  constructor(props) {
    super(props);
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
      teacher_time: [
        {
          statusStudent: "Come",
        },
      ],
      allChecked: true,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let yearShow = new Date().getFullYear() + 543;
      let monthShow = new Date().getMonth() + 1;
      let DayShow = new Date().getDate();
      let today = new Date(yearShow + "-" + monthShow + "-" + DayShow);
      let currentDate = new Date();
      let year = currentDate.getFullYear();
      let month = currentDate.getMonth() + 1;
      let monthString = month < 10 ? `0${month}` : `${month}`;
      let formattedDate = `${year}-${monthString}-${currentDate.getDate()}`;
      let { code } = this.props.match.params;
      let classroom = await classroom_model.getClassroomBy();
      let classroomById = await classroom_model.getClassroomById({
        classroom_table_uuid: code,
      });
      let subject = await subject_model.getSubjectBy();
      let schoolData = await school_model.getSchoolBy();
      let staff = await staff_model.getStaffBy();
      let homeroom_check = await homeroom_teacher_model.getHomeroomTeacherBy({
        classroom_table_uuid: code,
        date: this.formatDate(today),
      });
      const { classroom_name } = classroomById.data[0];
      if (homeroom_check.data.length > 0) {
        const {
          homeroom_teacher_table_uuid,
          school_table_uuid,
          check_time_data,
          classroom_table_uuid,
        } = homeroom_check.data[0];
        this.setState({
          homeroom_teacher_table_uuid,
          school_table_uuid,
          chkStatus: JSON.parse(check_time_data),
          classroom_table_uuid,
          homeroom_check: homeroom_check.data,
          teacher_time: JSON.parse(check_time_data),
        });
      } else {
        let teacher_time = await homeroom_teacher_model.getHomeroomStudentBy({
          classroom_table_uuid: code,
        });
        if (teacher_time.data && Array.isArray(teacher_time.data)) {
          const currentDate = new Date();
          const hours = currentDate.getHours().toString().padStart(2, "0");
          const minutes = currentDate.getMinutes().toString().padStart(2, "0");
          const formattedCurrentTime = `${hours}:${minutes} น.`;
          const newData = teacher_time.data.map((item) => ({
            ...item,
            statusStudent: "Come",
            time: formattedCurrentTime,
          }));
          teacher_time = { ...teacher_time, data: newData };
        } else {
          const currentDate = new Date();
          const hours = currentDate.getHours().toString().padStart(2, "0");
          const minutes = currentDate.getMinutes().toString().padStart(2, "0");
          const formattedCurrentTime = `${hours}:${minutes} น.`;
          teacher_time = {
            data: [{ statusStudent: "Come", time: formattedCurrentTime }],
          };
        }
        this.setState({
          list_student: teacher_time.data,
          teacher_time: teacher_time.data,
          school_table_uuid: teacher_time.data[0].school_table_uuid,
        });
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
        today:this.formatDate(today),
      });
    });

  handleDateChange = async (e) => {
    const newDate = e;
    const currentDate = new Date();
    const hours = currentDate.getHours().toString().padStart(2, "0");
    const minutes = currentDate.getMinutes().toString().padStart(2, "0");
    const formattedCurrentTime = `${hours}:${minutes} น.`;
    try {
      let teacher_time = await homeroom_teacher_model.getHomeroomTeacherBy({
        classroom_table_uuid: this.state.classroom_table_uuid,
        date: newDate,
      });
      if (teacher_time.data.length > 0) {
        const {
          homeroom_teacher_table_uuid,
          school_table_uuid,
          check_time_data,
          classroom_table_uuid,
        } = teacher_time.data[0];
        this.setState({
          homeroom_teacher_table_uuid,
          school_table_uuid,
          chkStatus: JSON.parse(check_time_data),
          classroom_table_uuid,
          teacher_time: JSON.parse(check_time_data),
          historyData: teacher_time.data,
        });
      } else if(teacher_time.data.length == 0 && newDate == this.state.today){
        const chkStatus = this.state.teacher_time.map((student) => ({
          first_name: student.first_name,
          last_name: student.last_name,
          student_table_uuid: student.student_table_uuid,
          statusStudent: "Come",
          desctiption: "",
          time: formattedCurrentTime,
        }));
        this.setState({
          historyData: [],
          teacher_time: chkStatus,
        });
      } else {
          const chkStatus = this.state.teacher_time.map((student) => ({
            first_name: student.first_name,
            last_name: student.last_name,
            student_table_uuid: student.student_table_uuid,
            statusStudent: "",
            desctiption: "",
            time: "",
          }));
          this.setState({
            historyData: [],
            teacher_time: chkStatus,
          });
      }
      this.setState({
        date: newDate,
      });
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  _onSubmit = (e) => {
    e.preventDefault();
    const { teacher_time, classroom_table_uuid } = this.state;
    const chkStatus = teacher_time.map((student) => ({
      first_name: student.first_name,
      last_name: student.last_name,
      student_table_uuid: student.student_table_uuid,
      statusStudent: student.statusStudent,
      desctiption: student.desctiption ? student.desctiption : "",
      time: student.time ? student.time : "",
    }));
    if (this.state.homeroom_check.length > 0) {
      const updatedData = {
        homeroom_teacher_table_uuid: this.state.homeroom_teacher_table_uuid,
        school_table_uuid: this.state.school_table_uuid,
        classroom_table_uuid: classroom_table_uuid,
        check_time_data: JSON.stringify(chkStatus),
        update_by: username,
      };
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันการอัปเดตรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await homeroom_teacher_model.updateHomeroomTeacherById(
              updatedData
            );
            if (res.require) {
              Swal.fire({
                title: "อัปเดตรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then(() => {
                this.setState({ teacher_time: [] });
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
    } else {
      const TeacherTimeObject = {
        school_table_uuid: this.state.school_table_uuid,
        classroom_table_uuid: classroom_table_uuid,
        check_time_data: JSON.stringify(chkStatus),
        create_date: this.state.date,
        create_by: username,
      };
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันบันทึกรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await homeroom_teacher_model.insertHomeroomTeacher(
              TeacherTimeObject
            );

            if (res.require) {
              Swal.fire({
                title: "บันทึกรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then(() => {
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
    }
  };
  handleStatusChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].statusStudent = e.target.value;

    if (e.target.value) {
      const currentDate = new Date();
      const hours = currentDate.getHours().toString().padStart(2, "0");
      const minutes = currentDate.getMinutes().toString().padStart(2, "0");
      const formattedCurrentTime = `${hours}:${minutes} น.`;
      updatedTeacherTime[rowIndex].time = formattedCurrentTime;
    }

    this.setState({ teacher_time: updatedTeacherTime });
  };
  handleDiscriptionChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].desctiption = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };
  handleTimeChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].time = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };

  getDate() {
    const today = new Date();
    let year = new Date().getFullYear() + 543;
    let month = new Date().getMonth() + 1;
    let day = new Date().getDate();
    return `${year}-${month}-${day}`;
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const yearBE = date.getFullYear();
    return `${day}/${month}/${yearBE}`;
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
    );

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
            to="/homeroom-teacher-check-name"
          >
            นักเรียน มา ลา ขาด
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            บันทึกข้อมูล ห้อง {this.state.classroom_name}
          </Typography>
        </Breadcrumbs>

        <Card
          title={`บันทึกข้อมูล ห้อง${this.state.classroom_name} วันที่  ${this.state.date}`}
          className={"shadow-3"}
        >
          <Col md={2}>
            <DatePicker
              value={dateFormat.toFormat(this.state.date, "DD/MM/YYYY")}
              style={{
                height: "2.5rem",
                width: "100%",
                backgroundColor: "white",
              }}
              className="p-inputtext-sm col-12"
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
                this.handleDateChange(e?.format?.("DD/MM/YYYY"));
              }}
              calendarPosition="bottom-center"
              // max={this.getDate()}
            />
          </Col>

          <Row>
            <Col md={12}>
              <Row>
                <table style={{ border: "1px solid black" }}>
                  <thead>
                    <tr style={{ border: "1px solid black" }}>
                      <CustomTh style={{ border: "1px solid black" }}>
                        ลำดับ
                      </CustomTh>
                      <CustomTh>ชื่อ</CustomTh>
                      <CustomTh>นามสกุล</CustomTh>
                      <CustomTh style={{ border: "1px solid black" }}>
                        เข้าเรียน
                      </CustomTh>
                      <CustomTh style={{ border: "1px solid black" }}>
                        ลาป่วย
                      </CustomTh>
                      <CustomTh style={{ border: "1px solid black" }}>
                        ลากิจ
                      </CustomTh>
                      <CustomTh style={{ border: "1px solid black" }}>
                        ขาด
                      </CustomTh>
                      <CustomTh style={{ border: "1px solid black" }}>
                        เข้าร่วมกิจกรรม
                      </CustomTh>
                      <CustomTh style={{ border: "1px solid black" }}>
                        Online
                      </CustomTh>
                      <CustomTh style={{ border: "1px solid black" }}>
                        หมายเหตุ
                      </CustomTh>
                      <CustomTh style={{ border: "1px solid black" }}>
                        บันทึกเวลา
                      </CustomTh>
                    </tr>
                  </thead>
                  <tbody>
                    {this.state.teacher_time.map((rowData, index) => (
                      <tr key={index} style={{ border: "1px solid black" }}>
                        <CustomTd style={{ border: "1px solid black" }}>
                          {index + 1}
                        </CustomTd>
                        <CustomTd>{rowData.first_name}</CustomTd>
                        <CustomTd>{rowData.last_name}</CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              type="radio"
                              name={`status_${index}`}
                              value="Come"
                              checked={rowData.statusStudent === "Come"}
                              onChange={(e) =>
                                this.handleStatusChange(e, index)
                              }
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                            มา
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              type="radio"
                              name={`status_${index}`}
                              value="Late"
                              checked={rowData.statusStudent === "Late"}
                              onChange={(e) =>
                                this.handleStatusChange(e, index)
                              }
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                            สาย
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              type="radio"
                              name={`status_${index}`}
                              value="Leave"
                              checked={rowData.statusStudent === "Leave"}
                              onChange={(e) =>
                                this.handleStatusChange(e, index)
                              }
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                            ลา
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              type="radio"
                              name={`status_${index}`}
                              value="Absent"
                              checked={rowData.statusStudent === "Absent"}
                              onChange={(e) =>
                                this.handleStatusChange(e, index)
                              }
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                            ขาด
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              type="radio"
                              name={`status_${index}`}
                              value="Activity"
                              checked={rowData.statusStudent === "Activity"}
                              onChange={(e) =>
                                this.handleStatusChange(e, index)
                              }
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                            เข้าร่วมกิจกรรม
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              type="radio"
                              name={`status_${index}`}
                              value="online"
                              checked={rowData.statusStudent === "online"}
                              onChange={(e) =>
                                this.handleStatusChange(e, index)
                              }
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                            Online
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              style={{ width: "100%" }}
                              value={rowData.desctiption}
                              onChange={(e) =>
                                this.handleDiscriptionChange(e, index)
                              }
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <input
                            style={{ width: "100%" }}
                            value={rowData.time}
                            onChange={(e) => this.handleTimeChange(e, index)}
                            disabled={
                              this.state.date !=
                              this.formatDate(this.state.currentDate)
                            }
                          />
                        </CustomTd>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
            onClick={this._onSubmit}
            disabled={
              this.state.date != this.formatDate(this.state.currentDate)
            }
          />
          <Link
            to={`/homeroom-teacher-check-name/${this.state.staff_table_uuid}`}
          >
            <Button
              type=""
              severity="danger"
              className={"m-1"}
              label="ยกเลิก"
            />
          </Link>
        </div>
      </>
    );
  }
}

export default InsertComponent;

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
`;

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
`;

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
`;
