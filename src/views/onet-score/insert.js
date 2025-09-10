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
  OnetScoreModel,
  YearClassModel,
} from "../../models/base";
const school_model = new SchoolModel();
const classroom_model = new ClassroomModel();
const teacher_time_model = new TeacherTimeModel();
const staff_model = new StaffModel();
const subject_model = new SubjectModel();
const homeroom_teacher_model = new HomeroomTeacherModel();
const onet_score_model = new OnetScoreModel();
const year_class_model = new YearClassModel();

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
      allChecked: true,
      year_class: [],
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
      let year_class = await year_class_model.getYearClassById({
        year_class_table_uuid: classroomById.data[0].year_class_table_uuid,
      });
      let subject = await subject_model.getSubjectBy();
      let schoolData = await school_model.getSchoolBy();
      let staff = await staff_model.getStaffBy();
      let onet_score_check = await onet_score_model.getOnetScoreBy({
        classroom_table_uuid: code,
      });
      // console.log("year_class.data[0]", year_class.data[0]);
      const { classroom_name } = classroomById.data[0];
      if (onet_score_check.data.length > 0) {
        const parsedOnetScores = onet_score_check.data.map((item) => {
          const { english, math, science, thai, social } = JSON.parse(
            item.onet_score
          );
          return {
            classroom_table_uuid: item.classroom_table_uuid,
            create_by: item.create_by,
            create_date: item.create_date,
            first_name: item.first_name,
            is_active: item.is_active,
            last_name: item.last_name,
            onet_score_table_uuid: item.onet_score_table_uuid,
            school_table_uuid: item.school_table_uuid,
            student_table_uuid: item.student_table_uuid,
            update_by: item.update_by,
            update_date: item.update_date,
            english,
            math,
            science,
            thai,
            social,
          };
        });

        this.setState({
          teacher_time: parsedOnetScores,
        });
      } else {
        let teacher_time = await onet_score_model.getOnetScoreStudentBy({
          classroom_table_uuid: code,
        });
        if (teacher_time.data && Array.isArray(teacher_time.data)) {
          const currentDate = new Date();
          const hours = currentDate.getHours().toString().padStart(2, "0");
          const minutes = currentDate.getMinutes().toString().padStart(2, "0");
          const formattedCurrentTime = `${hours}:${minutes} น.`;
        } else {
          const currentDate = new Date();
          const hours = currentDate.getHours().toString().padStart(2, "0");
          const minutes = currentDate.getMinutes().toString().padStart(2, "0");
          const formattedCurrentTime = `${hours}:${minutes} น.`;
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
        onet_score_check: onet_score_check.data,
        classroom_name,
        classroomById: classroomById.data,
        date: this.formatDate(today),
        currentDate: today,
        today: this.formatDate(today),
        year_class: year_class.data[0],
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
          onet_score,
          classroom_table_uuid,
        } = teacher_time.data[0];
        this.setState({
          homeroom_teacher_table_uuid,
          school_table_uuid,
          chkStatus: JSON.parse(onet_score),
          classroom_table_uuid,
          teacher_time: JSON.parse(onet_score),
          historyData: teacher_time.data,
        });
      } else if (teacher_time.data.length == 0 && newDate == this.state.today) {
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
    if (this.state.onet_score_check.length > 0) {
      const updateOnetScoreObject = teacher_time.map((student) => ({
        school_table_uuid: student.school_table_uuid,
        classroom_table_uuid: student.classroom_table_uuid,
        student_table_uuid: student.student_table_uuid,
        update_by: username,
        onet_score: JSON.stringify({
          thai: student.thai ? student.thai : "",
          math: student.math ? student.math : "",
          science: student.science ? student.science : "",
          english: student.english ? student.english : "",
          social: student.social ? student.social : "",
        }),
      }));
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันการอัปเดตรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await onet_score_model.updateOnetScoreId(
              updateOnetScoreObject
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
      const onetScoreObject = teacher_time.map((student) => ({
        school_table_uuid: student.school_table_uuid,
        classroom_table_uuid: student.classroom_table_uuid,
        student_table_uuid: student.student_table_uuid,
        onet_score: JSON.stringify({
          thai: student.thai ? student.thai : "",
          math: student.math ? student.math : "",
          science: student.science ? student.science : "",
          english: student.english ? student.english : "",
          social: student.social ? student.social : "",
        }),
      }));
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันบันทึกรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await onet_score_model.insertOnetScore(onetScoreObject);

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
  handleThaiChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].thai = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };
  handleMathChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].math = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };
  handleScienceChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].science = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };
  handleEnglishChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].english = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };
  handleSocialChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].social = e.target.value;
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
            to="/onet-score"
          >
            คะแนน onet
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            บันทึกคะแนน onet {this.state.classroom_name}
          </Typography>
        </Breadcrumbs>

        <Card
          title={`บันทึกคะแนน onet ${this.state.classroom_name}`}
          className={"shadow-3"}
        >
          <Row>
            <Col md={12}>
              <Row>
                <table style={{ border: "1px solid black" }}>
                  <thead>
                    <tr style={{ border: "1px solid black" }}>
                    <CustomTh style={{ border: "1px solid black", width: "100px" }}>
                      ลำดับ
                    </CustomTh>
                    <CustomTh style={{ width: "150px" }}>ชื่อ</CustomTh>
                    <CustomTh style={{ width: "150px" }}>นามสกุล</CustomTh>
                    <CustomTh style={{ border: "1px solid black", width: "100px" }}>
                      วิชาภาษาไทย
                    </CustomTh>
                    <CustomTh style={{ border: "1px solid black", width: "100px" }}>
                      วิชาคณิตศาสตร์
                    </CustomTh>
                    <CustomTh style={{ border: "1px solid black", width: "100px" }}>
                      วิชาวิทยาศาสตร์
                    </CustomTh>
                    <CustomTh style={{ border: "1px solid black", width: "100px" }}>
                      วิชาอังกฤษ
                    </CustomTh>
                    {this.state.year_class.year_class_name === "มัธยมศึกษาปีที่ 6" ? (
                      <CustomTh style={{ border: "1px solid black", width: "100px" }}>
                        วิชาสังคมศึกษา
                      </CustomTh>
                    ) : null}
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
                              type="number"
                              style={{ width: "100%" }}
                              value={rowData.thai}
                              onChange={(e) => this.handleThaiChange(e, index)}
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              type="number"
                              style={{ width: "100%" }}
                              value={rowData.math}
                              onChange={(e) => this.handleMathChange(e, index)}
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              type="number"
                              style={{ width: "100%" }}
                              value={rowData.science}
                              onChange={(e) =>
                                this.handleScienceChange(e, index)
                              }
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                          </CustomLabel>
                        </CustomTd>
                        <CustomTd style={{ border: "1px solid black" }}>
                          <CustomLabel>
                            <input
                              type="number"
                              style={{ width: "100%" }}
                              value={rowData.english}
                              onChange={(e) =>
                                this.handleEnglishChange(e, index)
                              }
                              disabled={
                                this.state.date !=
                                this.formatDate(this.state.currentDate)
                              }
                            />
                          </CustomLabel>
                        </CustomTd>
                        {this.state.year_class.year_class_name ==
                        "มัธยมศึกษาปีที่ 6" ? (
                          <CustomTd style={{ border: "1px solid black" }}>
                            <CustomLabel>
                              <input
                                type="number"
                                style={{ width: "100%" }}
                                value={rowData.social}
                                onChange={(e) =>
                                  this.handleSocialChange(e, index)
                                }
                                disabled={
                                  this.state.date !=
                                  this.formatDate(this.state.currentDate)
                                }
                              />
                            </CustomLabel>
                          </CustomTd>
                        ) : null}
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
          <Link to={`/onet-score/${this.state.staff_table_uuid}`}>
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
