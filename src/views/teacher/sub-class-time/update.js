import React from "react";
import { Link, NavLink } from "react-router-dom";
import styled from "styled-components";
import Swal from "sweetalert2";
import { Card, Button, InputText, Calendar } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { Col, Row } from "reactstrap";
import dateFormat from "../../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import TimePicker from "react-multi-date-picker/plugins/time_picker";
import thai from "../../../utils/date-thai-calendar/thai";
import thai_th from "../../../utils/date-thai-calendar/thai_th";
import { SchoolModel, ClassroomModel, TeacherTimeModel, StaffModel, SubjectModel } from "../../../models/base";
const school_model = new SchoolModel();
const classroom_model = new ClassroomModel();
const teacher_time_model = new TeacherTimeModel();
const staff_model = new StaffModel();
const subject_model = new SubjectModel();

let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);

class Update extends React.Component {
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
    };
  }

  async componentDidMount() {
    this._fetchData();
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code, code1 } = this.props.match.params;
      let classroom = await classroom_model.getClassroomBy();
      let classroomById = await classroom_model.getClassroomById({ classroom_table_uuid: code1 });
      let subject = await subject_model.getSubjectBy();
      let schoolData = await school_model.getSchoolBy();
      let staff = await staff_model.getStaffBy();
      let teacher_time = await teacher_time_model.getTeacherTimeById({
        teacher_time_table_uuid: code,
      });
      const { classroom_name } = classroomById.data[0];
      let dataCheckTime = JSON.parse(teacher_time.data[0].check_time_data);
      const {
        check_time_data,
        classroom_table_uuid,
        create_by,
        create_date,
        statusStudent,
        student_table_uuid,
        subject_table_uuid,
        teacher_time_table_uuid,
        checkname_day,
        checkname_time,
      } = teacher_time.data[0];

      let year_now = new Date().getFullYear() + 543;
      let month_now = new Date().getMonth() + 1;
      let day_now = new Date().getDate();
      let today = new Date(year_now + "-" + month_now + "-" + day_now);
      let toDate = new Date();
      if (checkname_time != "" && checkname_time != null) {
        const [hours, minutes] = checkname_time.split(":");
        toDate.setHours(parseInt(hours, 10));
        toDate.setMinutes(parseInt(minutes, 10));
      }
      this.setState({
        schoolData: schoolData.data,
        classroom: classroom.data,
        teacher_time: dataCheckTime,
        staff: staff.data,
        staff_table_uuid: code,
        subject: subject.data,
        subject_table_uuid: code,
        classroom_table_uuid: code,
        dataCheckTime: dataCheckTime,
        check_time_data,
        classroom_table_uuid,
        create_by,
        create_date,
        statusStudent,
        student_table_uuid,
        subject_table_uuid,
        teacher_time_table_uuid,
        loading: false,
        classroom_name,
        classroomById: classroomById.data,
        checkname_day: checkname_day != "" && checkname_day != null ? checkname_day : today,
        checkname_time: toDate,
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const { teacher_time } = this.state;
    const chkStatus = teacher_time.map((student) => ({
      first_name: student.first_name,
      last_name: student.last_name,
      student_table_uuid: student.student_table_uuid,
      statusStudent: student.statusStudent,
      desctiption: student.desctiption,
    }));

    const student_table_uuid = chkStatus.map((student) => student.student_table_uuid);
    const TeacherTimeObject = {
      student_table_uuid,
      teacher_time_table_uuid: this.state.teacher_time_table_uuid,
      subject_table_uuid: this.state.subject_table_uuid,
      classroom_table_uuid: this.state.classroom_table_uuid,
      checkname_day: dateFormat.toFormat(this.state.checkname_day, "YYYY-MM-DD"),
      checkname_time: dateFormat.toFormat(this.state.checkname_time, "HH:mm"),
      chkStatus,
      update_by: username,
    };
    
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await teacher_time_model.updateTeacherTimeById(TeacherTimeObject);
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

  handleStatusChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].statusStudent = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };
  handleDiscriptionChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].desctiption = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };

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
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          {/* <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to={`/sub-class-time/${this.state.staff_table_uuid}`}>
            ข้อมูลเวลาเรียน
          </Link> */}
          <Button
            className="p-button-text p-0"
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            onClick={() => this.props.history.goBack()}
          >
            ข้อมูลเวลาเรียน
          </Button>
          <Button
            className="p-button-text p-0"
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            onClick={() => this.props.history.goBack()}
          >
            รายละเอียดเวลาเรียนแต่ละห้อง
          </Button>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลเวลาเรียน
          </Typography>
        </Breadcrumbs>
        <Card title={`แก้ไขเวลาเรียน ห้อง${this.state.classroom_name}`} className={"shadow-3"}>
          <Row>
            <Col md={3}>
              <DatePicker
                value={dateFormat.toFormat(this.state.checkname_day, "DD/MM/YYYY")}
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
                  this.setState({
                    checkname_day: e?.format?.("YYYY-MM-DD"),
                  });
                }}
                calendarPosition="bottom-center"
                required={true}
              />
            </Col>
            <Col md={3}>
              <Calendar
                value={this.state.checkname_time}
                onChange={(e) => this.setState({ checkname_time: e.value })}
                style={{
                  height: "2.5rem",
                  width: "100%",
                  backgroundColor: "white",
                }}
                showIcon
                timeOnly
                iconDisplay="input"
                hourFormat="24"
                icon={() => <i className="pi pi-clock" />}
              />
            </Col>
          </Row>

          <form onSubmit={this._onSubmit}>
            <Row style={{ marginTop: "1rem" }}>
              <Col md={12}>
                <Row>
                  <table style={{ border: "1px solid black" }}>
                    <thead>
                      <tr style={{ border: "1px solid black" }}>
                        <CustomTh style={{ border: "1px solid black" }}>ลำดับ</CustomTh>
                        <CustomTh>ชื่อ</CustomTh>
                        <CustomTh>นามสกุล</CustomTh>
                        <CustomTh style={{ border: "1px solid black" }}>มาเรียน</CustomTh>
                        <CustomTh style={{ border: "1px solid black" }}>มาสาย</CustomTh>
                        <CustomTh style={{ border: "1px solid black" }}>ลา</CustomTh>
                        <CustomTh style={{ border: "1px solid black" }}>ขาดเรียน</CustomTh>
                        <CustomTh style={{ border: "1px solid black" }}>หมายเหตุ</CustomTh>
                      </tr>
                    </thead>
                    <tbody>
                      {this.state.teacher_time?.map((rowData, index) => (
                        <tr key={index} style={{ border: "1px solid black" }}>
                          <CustomTd style={{ border: "1px solid black" }}>{index + 1}</CustomTd>
                          <CustomNameTd>{rowData.first_name}</CustomNameTd>
                          <CustomNameTd>{rowData.last_name}</CustomNameTd>
                          <CustomTd>
                            <CustomLabel>
                              <input
                                type="radio"
                                name={`status_${index}`}
                                value="Come"
                                checked={rowData.statusStudent === "Come"}
                                onChange={(e) => this.handleStatusChange(e, index)}
                              />
                              มา
                            </CustomLabel>
                          </CustomTd>
                          <CustomTd>
                            <CustomLabel>
                              <input
                                type="radio"
                                name={`status_${index}`}
                                value="Late"
                                checked={rowData.statusStudent === "Late"}
                                onChange={(e) => this.handleStatusChange(e, index)}
                              />
                              สาย
                            </CustomLabel>
                          </CustomTd>
                          <CustomTd>
                            <CustomLabel>
                              <input
                                type="radio"
                                name={`status_${index}`}
                                value="Leave"
                                checked={rowData.statusStudent === "Leave"}
                                onChange={(e) => this.handleStatusChange(e, index)}
                              />
                              ลา
                            </CustomLabel>
                          </CustomTd>
                          <CustomTd>
                            <CustomLabel>
                              <input
                                type="radio"
                                name={`status_${index}`}
                                value="Absent"
                                checked={rowData.statusStudent === "Absent"}
                                onChange={(e) => this.handleStatusChange(e, index)}
                              />
                              ขาด
                            </CustomLabel>
                          </CustomTd>
                          <CustomTd>
                            <input style={{ width: "100%" }} value={rowData.desctiption} onChange={(e) => this.handleDiscriptionChange(e, index)} />
                          </CustomTd>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Row>
              </Col>
            </Row>

            <div
              style={{
                display: "flex",
                marginTop: "2rem",
                justifyContent: "end",
              }}
            >
              <Button type="submit" severity="success" className={"m-1"} label="บันทึก" />
              <Button type="button" severity="danger" className={"m-1"} label="ยกเลิก" onClick={() => this.props.history.goBack()} />
            </div>
          </form>
        </Card>
      </>
    );
  }
}

export default Update;

const CustomTd = styled.td`
  border: 1px solid black;
  text-align: center;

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

const CustomNameTd = styled.td`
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
  text-align: center;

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
