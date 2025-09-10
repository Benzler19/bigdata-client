import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import styled from "styled-components";
import { Card, Button, InputText, Dropdown, RadioButton } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { StudentModel, ScoreModel, TeacherTimeModel } from "../../../models";
const student_model = new StudentModel();
const score_model = new ScoreModel();
const teacher_time_model = new TeacherTimeModel();
const check_year_term = localStorage.getItem("check_year_term");
const check_year = check_year_term.substring(0, 4);
const check_term = check_year_term.substring(5, check_year_term.length);

class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      title_score: [],
      subject_table_uuid: "",
      check_ins: 0,
      max_score: [],
      title_score_name: [],
      score: [],
      subject_show: "",
      score_status: "",
      disabled_score: [],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code1, code2, code3, code4, code5 } = this.props.match.params;
      let school_table_uuid = localStorage.getItem("check_school_table_uuid");
      let user_local = localStorage.getItem("session-user");
      const { username } = JSON.parse(user_local);
      let { check_ins } = this.state;
      let student = await student_model.getStudentByClasroomId({
        classroom_table_uuid: code1,
      });
      let score = await score_model.getScoreActivityBy({
        classroom_table_uuid: code1,
        subject_table_uuid: code2,
        academic_year_name: code3,
        academic_year_term: code4,
      });
      let dataToPass = {};
      if (code1 != "" && code1 != null) {
        dataToPass.classroom_table_uuid = code1;
      }
      if (code2 != "" && code2 != null) {
        dataToPass.subject_table_uuid = code2;
      }
      if (check_year != "" && check_year != null && check_year != "unde") {
        dataToPass.academic_year_name = check_year;
      }
      if (check_term != "" && check_term != null && check_term != "ined") {
        dataToPass.academic_year_term = check_term;
      }
      if(code3 != "" && code3 != null){
        dataToPass.academic_year_name = code3;
      }
      if(code4 != "" && code4 != null){
        dataToPass.academic_year_term = code4;
      }
      let teacher_time = await teacher_time_model.getTeacherTimeSubjectBy(dataToPass);
      let paresd_data = teacher_time.data.map((item) => JSON.parse(item.check_time_data));
      let newData = [];
      check_ins = score.data != "" && score.data != null ? 1 : 0;
      if (check_ins === 1) {
        student.data.map((item, index) => {
          let check_status_time = this.calculateStudentTime(item.student_table_uuid, paresd_data);
          score.data.map((item1, index) => {
            if (item.student_table_uuid === item1.student_table_uuid) {
              newData.push({
                ...item,
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                total_score: item1.total_score,
                score: [],
                score_table_uuid: item1.score_table_uuid,
              });
            }
          });
        });
      } else if (check_ins === 0) {
        student.data.map((item, index) => {
          let check_status_time = this.calculateStudentTime(item.student_table_uuid, paresd_data);
          if (check_status_time >= 80) {
            newData.push({
              ...item,
              student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
              total_score: "ผ",
              score: [],
            });
          } else {
            newData.push({
              ...item,
              student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
              total_score: "มผ",
              score: [],
            });
          }
        });
      }

      if (score.data != "" && score.data != null) {
        const { period_type } = score.data[0];
        let subject_show = "";
        if (period_type == 1) {
          subject_show = "วิชา " + score.data[0].subject_name + " : " + score.data[0].subject_code;
        } else if (period_type == 2) {
          subject_show = score.data[0].activity_name + " : " + score.data[0].activity_code;
        }
        let check_period_type = score.data[0].period_type;
        this.setState({
          check_period_type: check_period_type,
          subject_show: subject_show,
        });
      }
      this.setState({
        code5,
        classroom_table_uuid: code1,
        subject_table_uuid: code2,
        // student: check_ins === 1 ? newData : student.data,
        student: check_ins === 1 ? newData : check_ins === 0 ? newData : student.data,
        school_table_uuid,
        username,
        check_ins,
        code3,
        code4,
        loading: false,
      });
    });

  calculateStudentTime = (data, json) => {
    let count = 0;
    for (const group of json) {
      for (const item of group) {
        if (item.student_table_uuid === data && item.statusStudent == "Come") {
          count++;
        }
      }
    }
    return parseFloat((count * 100) / json.length).toFixed(0);
  };

  addScore = () => {
    const { title_score } = this.state;
    let check_limit_total = 0;
    title_score.map((item, index) => {
      check_limit_total = check_limit_total + parseInt(item.max_score);
    });
    if (check_limit_total >= 100) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "คะแนนเต็มรวมได้ 100 คะแนนแล้ว !",
        icon: "error",
      });
    } else {
      check_limit_total = 100 - check_limit_total;
      const update_student_data = this.state.student?.map((item) => ({
        ...item,
        score: [...item.score, 0],
      }));
      this.setState((state) => ({
        title_score: [
          ...state.title_score,
          {
            title_score_name: "",
            max_score: check_limit_total,
            disabled: false,
          },
        ],
        student: update_student_data,
      }));
    }
  };

  handleSubmit = (e) => {
    e.preventDefault();
    let value_to_use = {
      subject_table_uuid: this.state.subject_table_uuid,
      classroom_table_uuid: this.state.classroom_table_uuid,
      school_table_uuid: this.state.school_table_uuid,
      username: this.state.username,
      student: this.state.student,
      academic_year_name: this.state.code3,
      academic_year_term: this.state.code4,
      period_type: this.state.code5,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ is_loading: true }, async () => {
          let res;
          this.state.check_ins === 0
            ? (res = await score_model.insertScoreActivity(value_to_use))
            : (res = await score_model.updateScoreActivityById(value_to_use));
          if (res.require) {
            Swal.fire({ title: "บันทึกข้อมูลแล้ว !", icon: "success" });
            this.props.history.goBack();
          } else {
            this.setState({ is_loading: false }, () => {
              Swal.fire({
                title: "เกิดข้อผิดพลาด !",
                text: "ไม่สามารถดำเนินการได้ !",
                icon: "error",
              });
            });
          }
        });
    });
  };

  handleStudentTotalScore = (e, idx) => {
    let { student, title_score } = this.state;
    student[idx].total_score = e.target.value;
    this.setState({ student });
  };

  render() {
    const { permission_add } = this.props.PERMISSION;
    const { title_score, student } = this.state;
    const summary_options = [
      { id: 0, value: "ไม่ผ่าน" },
      { id: 1, value: "ผ่าน" },
      { id: 2, value: "ดี" },
      { id: 3, value: "ดีเยี่ยม" },
    ];
    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              บันทึกผลกิจกรรม
            </Typography>
          </Breadcrumbs>
          <Card title={"บันทึกผลกิจกรรม " + this.state.subject_show} className="shadow-3">
            <div style={{ height: "600px", overflow: "auto" }}>
              <table className="table table-bordered" style={{ textAlign: "center" }}>
                <thead>
                  <tr>
                    <TableFixTh rowSpan={2} width={30}>
                      ลำดับ
                    </TableFixTh>
                    <TableFixTh rowSpan={2} width={120}>
                      รหัสนักเรียน
                    </TableFixTh>
                    <TableFixTh rowSpan={2} width={140}>
                      ชื่อ
                    </TableFixTh>
                    <TableFixTh rowSpan={2} width={140}>
                      นามสกุล
                    </TableFixTh>
                    <TableFixTh rowSpan={2} width={150}>
                      ผลการเข้าเรียน
                    </TableFixTh>
                    <TableFixTh colSpan={2}>ผลกิจกรรม</TableFixTh>
                  </tr>
                  <tr>
                    <TableFixTh width={80}>ผ่าน</TableFixTh>
                    <TableFixTh width={80}>ไม่ผ่าน</TableFixTh>
                  </tr>
                </thead>
                <tbody>
                  {this.state.student?.map((item, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>{item.student_code}</td>
                      <td>{item.first_name}</td>
                      <td>{item.last_name}</td>
                      <td width={48}>การเข้าเรียน {isNaN(item.student_count) ? 0 : item.student_count} %</td>
                      {item.score?.map((value, index) => (
                        <td key={index}>
                          <InputText
                            keyfilter="int"
                            type="text"
                            style={{ height: "2rem", width: "5rem" }}
                            className={"p-inputtext-sm "}
                            value={value}
                            onChange={(e) => {
                              this.handleStudentScore("value", e, idx, index);
                            }}
                            disabled={title_score[index].disabled === true}
                          />
                        </td>
                      ))}
                      <td>
                        <input
                          type="radio"
                          style={{ width: "100%", height: "2em" }}
                          name={`status_${idx}`}
                          value="ผ"
                          checked={item.total_score === "ผ"}
                          onChange={(e) => this.handleStudentTotalScore(e, idx)}
                        />
                      </td>
                      <td>
                        <input
                          type="radio"
                          style={{ width: "100%", height: "2em" }}
                          name={`status_${idx}`}
                          value="มผ"
                          checked={item.total_score === "มผ"}
                          onChange={(e) => this.handleStudentTotalScore(e, idx)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: "2rem",
                justifyContent: "end",
              }}
            >
              {permission_add === 1 ? (
                <Button style={{ height: "2.5rem" }} severity="success" className={"m-1"} label="บันทึก" onClick={(e) => this.handleSubmit(e)} />
              ) : null}
              <Button
                type=""
                style={{ height: "2.5rem" }}
                severity="danger"
                className={"m-1"}
                onClick={() => this.props.history.goBack()}
                label="ยกเลิก"
              />
            </div>
          </Card>
        </>
      </>
    );
  }
}

export default ViewComponent;

const TableFixTh = styled.th`
  position: sticky;
  top: 0;
  z-index: 1;
  borde-top: 1px;
`;
