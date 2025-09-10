import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { StudentModel, ScoreModel, TeacherTimeModel } from "../../../models";
const teacher_time_model = new TeacherTimeModel();
const student_model = new StudentModel();
const score_model = new ScoreModel();
const check_year_term = localStorage.getItem("check_year_term")
const check_year = check_year_term.substring(0,4)
const check_term = check_year_term.substring(5,check_year_term.length)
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
      let student_score = await score_model.getScoreById({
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
      let teacher_time = await teacher_time_model.getTeacherTimeSubjectBy(dataToPass)
      let paresd_data = teacher_time.data.map((item) => JSON.parse(item.check_time_data));

      let { max_score, title_score_name, title_score_table_uuid, score, is_active, disabled } = student_score.data[0] || {};
      student.data = student.data.map((item) => {
        return {
          ...item,
          score: [],
          total_score: 0,
          student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
        };
      });
      let newTitleScoreObjects = [];
      let maxScore = title_score_name ? JSON.parse(max_score) : [];
      let titleScoreName = title_score_name ? JSON.parse(title_score_name) : [];
      let Disabled = title_score_name ? JSON.parse(disabled) : [];
      for (let i = 0; i < titleScoreName.length; i++) {
        let title_score_name = titleScoreName[i];
        let max_score = maxScore[i];
        let disabled = Disabled[i];

        newTitleScoreObjects.push({
          title_score_name: title_score_name,
          max_score: max_score,
          disabled,
        });
      }

      let newData = [];
      check_ins = score ? 1 : 0;
      if (check_ins === 1) {
        // newData = score.data.map((item) => ({
        //   ...item,
        //   score: JSON.parse(item.score),
        //   student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
        //   score_status: "คะแนนจริง",
        // }))
        score.data.map((item, index) => {
          let check_status_time = this.calculateStudentTime(item.student_table_uuid, paresd_data);
          if(JSON.parse(item.score) != ""){
            if (item.score_status == "ร") {
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "ร",
                total_score: "ร",
              });
            } else if (parseInt(check_status_time) < 80 && item.score_status == "มส") {
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "มส",
                total_score: "มส",
              });
            } else if (parseInt(check_status_time) < 80 && item.score_status != "มส" ) {
              let score_check = JSON.parse(item.score);
              let sum_score = 0;
              score_check.map((item1, index1) => {
                if(newTitleScoreObjects[index1].disabled == false){
                  sum_score = sum_score + parseInt(item1);
                }
              });
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "คะแนนจริง",
                total_score: sum_score,
              });
            } else {
              let score_check = JSON.parse(item.score);
              if (score_check != "") {
                let sum_score = 0;
                score_check.map((item1, index1) => {
                  if(newTitleScoreObjects[index1].disabled == false){
                    sum_score = sum_score + parseInt(item1);
                  }
                });
                newData.push({
                  ...item,
                  score: JSON.parse(item.score),
                  student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                  score_status: "คะแนนจริง",
                  total_score: sum_score,
                });
              } else {
                newData.push({
                  ...item,
                  score: JSON.parse(item.score),
                  student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                  score_status: "คะแนนจริง",
                  total_score: 0,
                });
              }
            }
          } 
          else {
            if(parseInt(check_status_time) < 80){
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "มส",
                total_score: "มส",
              });
            } else {
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "คะแนนจริง",
                total_score: 0,
              });
            }
          }
          // if(item.total_score == "ร"){
          //   newData.push({
          //     ...item,
          //     score: JSON.parse(item.score),
          //     student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
          //     score_status: "ร",
          //     total_score: "ร",
          //   })
          // } else if(item.total_score == "มส"){
          //   newData.push({
          //     ...item,
          //     score: JSON.parse(item.score),
          //     student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
          //     score_status: "มส",
          //     total_score: "มส",
          //   })
          // } else if(item.total_score == "มส"){
          //   if(parseInt(check_status_time) < 80){
          //     newData.push({
          //       ...item,
          //       score: JSON.parse(item.score),
          //       student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
          //       score_status: "มส",
          //       total_score: "มส",
          //     })
          //   }
          // } else {
          //   newData.push({
          //     ...item,
          //     score: JSON.parse(item.score),
          //     student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
          //     score_status: "คะแนนจริง",
          //   })
          // }
        });
      } else if (check_ins === 0) {
        student.data.map((item, index) => {
          if (parseInt(item.student_count) >= 80) {
            newData.push({
              ...item,
              student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
              score_status: "คะแนนจริง",
              total_score: 0,
            });
          } else {
            newData.push({
              ...item,
              student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
              score_status: "มส",
              total_score: "มส",
            });
          }
        });
      }

      if(student_score.data != "" && student_score.data != null){
        const { period_type } = student_score.data[0].score.data[0]
        let subject_show = ""
        if (period_type == 1) {
          subject_show = "วิชา " + student_score.data[0].score.data[0].subject_name + " : " + student_score.data[0].score.data[0].subject_code
        } else if (period_type == 2) {
          subject_show = student_score.data[0].score.data[0].activity_name + " : " + student_score.data[0].score.data[0].activity_code
        }
        let check_period_type = student_score.data[0].score.data[0].period_type
        this.setState({
          check_period_type: check_period_type,
          subject_show: subject_show,
        })
      }
      this.setState({
        classroom_table_uuid: code1,
        subject_table_uuid: code2,
        // student: check_ins === 1 ? newData : student.data,
        student: check_ins === 1 ? newData : check_ins === 0  ? newData : student.data,
        school_table_uuid,
        title_score_table_uuid,
        username,
        title_score: newTitleScoreObjects,
        check_ins,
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
  handleTitleScore = (name, e, idx) => {
    let { title_score } = this.state;
    title_score[idx][name] = e.target.value;
    this.setState({ title_score });
  };

  handleStudentScore = (name, e, idx, index) => {
    let { student } = this.state;
    student[idx].score[index] = e.target.value;
    student[idx]["total_score"] = student[idx].score.reduce(function (acc, val) {
      return parseInt(acc) + parseInt(val);
    }, 0);
    this.setState({ student });
  };
  handleStudentMaxScore = (name, e, idx, index) => {
    let { student } = this.state;
    student[idx].score[index] = e.target.value;
    student[idx]["total_score"] = student[idx].score.reduce(function (acc, val) {
      return parseInt(acc) + parseInt(val);
    }, 0);
    this.setState({ student });
  };

  addScore = () => {
    const update_student_data = this.state.student?.map((item) => ({
      ...item,
      score: [...item.score, 1],
    }));
    this.setState((state) => ({
      title_score: [
        ...state.title_score,
        {
          title_score_name: "",
          max_score: 1,
        },
      ],
      student: update_student_data,
    }));
  };
  deleteScore = () => {
    this.setState((state) => {
      const updated_student_data = state.student?.map((item) => {
        const updated_score = [...item.score];
        updated_score.pop();
        const total_score = updated_score.reduce((acc, score) => parseInt(acc) + parseInt(score), 0); // Calculate total score
        return {
          ...item,
          score: updated_score,
          total_score: total_score, // Update the total_score
        };
      });

      const updatedTitleScore = [...this.state.title_score];
      updatedTitleScore.pop();

      return {
        title_score: updatedTitleScore,
        student: updated_student_data,
      };
    });
  };

  handleSubmit = (e) => {
    e.preventDefault();
    let value_to_use = {
      title_score_table_uuid: this.state.title_score_table_uuid,
      max_score: this.state.title_score.map((item) => item.max_score),
      title_score_name: this.state.title_score.map((item) => item.title_score_name),
      subject_table_uuid: this.state.subject_table_uuid,
      classroom_table_uuid: this.state.classroom_table_uuid,
      school_table_uuid: this.state.school_table_uuid,
      username: this.state.username,
      student: this.state.student,
    };
    this.setState({ is_loading: true }, async () => {
      let res;
      this.state.check_ins === 0 ? (res = await score_model.insertScore(value_to_use)) : (res = await score_model.updateScoreById(value_to_use));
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
  };

  calculateGrade = (item) => {
    const { title_score } = this.state;
    if (parseInt(item)) {
      let total_sum = 0;
      title_score.map((e, index) => {
        total_sum = parseInt(total_sum) + parseInt(e.max_score);
      });
      let check_grade = (parseInt(item) * 100) / total_sum;

      let grade = "";
      if (check_grade >= 80 && check_grade <= 100) {
        grade = "4.0";
      } else if (check_grade >= 75 && check_grade < 80) {
        grade = "3.5";
      } else if (check_grade >= 70 && check_grade < 75) {
        grade = "3.0";
      } else if (check_grade >= 65 && check_grade < 70) {
        grade = "2.5";
      } else if (check_grade >= 60 && check_grade < 65) {
        grade = "2.0";
      } else if (check_grade >= 55 && check_grade < 60) {
        grade = "1.5";
      } else if (check_grade >= 50 && check_grade < 55) {
        grade = "1.0";
      } else if (check_grade < 50 && check_grade >= 0) {
        grade = "0";
      } else if (check_grade == "ร") {
        grade = "ร";
      } else if (check_grade == "มส") {
        grade = "มส";
      } else {
        grade = "0";
      }
      return grade;
    } else {
      return item;
    }
  };

  render() {
    // const { permission_delete, permission_edit, permission_view } = this.props.PERMISSION

    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Typography component="div" style={{ fontWeight: "bold" }}>
              หน้าหลัก
            </Typography>
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/grade-record">
              บันทึกการเรียน
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              แสดงบันทึกผลการเรียน
            </Typography>
          </Breadcrumbs>
          <Card title={"บันทึกผลการเรียน "+ this.state.subject_show} className="shadow-3">
            <div style={{ height: "600px", overflow: "auto" }}>
              <table className="table table-bordered" style={{textAlign: "center"}}>
                <thead>
                  <tr>
                    <th rowSpan={2} width={30}>
                      ลำดับ
                    </th>
                    <th rowSpan={3} width={120}>
                      รหัสนักเรียน
                    </th>
                    <th rowSpan={2} width={140}>
                      ชื่อ
                    </th>
                    <th rowSpan={2} width={140}>
                      นามสกุล
                    </th>
                    <th colSpan={2}>เก็บคะแนน</th>
                    {this.state.title_score?.map((item, idx) => (
                      <th key={idx} width={"5%"}>
                        <InputText
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={item.title_score_name}
                          onChange={(e) => this.handleTitleScore("title_score_name", e, idx)}
                          disabled
                        />
                      </th>
                    ))}
                    <th rowSpan={2} width={48}>
                      รวม
                    </th>
                    {/* <th rowSpan={2} width={48}>
                      เกรด
                    </th> */}
                    <th rowSpan={2} width={200}>
                      การอ่านคิดวิเคราห์
                    </th>
                    <th rowSpan={2} width={200}>
                      คุณลักษณะอันพึงประสงค์
                    </th>
                  </tr>
                  <tr>
                    <th colSpan={2}>คะแนนเต็ม</th>
                    {this.state.title_score?.map((item, idx) => (
                      <th key={idx}>
                        <InputText
                          keyfilter="int"
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={item.max_score}
                          onChange={(e) => this.handleTitleScore("max_score", e, idx)}
                          disabled
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {this.state.student?.map((item, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>{item.student_code}</td>
                      <td>{item.first_name}</td>
                      <td>{item.last_name}</td>
                      <td colSpan={2}>การเข้าเรียน {isNaN(item.student_count) ? 0 : item.student_count} %</td>
                      {item.score?.map((value, index) => (
                        this.state.title_score[index].disabled == true ?
                        <td key={index}>
                          <Button
                            className=" h-2rem w-2rem"
                            icon="pi pi-eye-slash"
                            rounded
                            severity="primary"
                            aria-label="Search"
                            onClick={(e) => this.hideScore(e, idx)}
                            disabled
                          />
                        </td>
                        : 
                        <td key={index}>
                          <InputText
                            keyfilter="int"
                            type="text"
                            style={{ height: "2rem", width: "5rem" }}
                            className={"p-inputtext-sm "}
                            value={value}
                            onChange={(e) => this.handleStudentScore("value", e, idx, index)}
                            disabled
                          />
                        </td>
                      ))}
                      <td>{Number.isInteger(item.total_score) ? (isNaN(item.total_score) ? 0 : item.total_score) : item.total_score}</td>
                      {/* <td>
                        <InputText
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={this.calculateGrade(
                            Number.isInteger(item.total_score) ? (isNaN(item.total_score) ? 0 : item.total_score) : item.total_score
                          )}
                          disabled
                        />
                      </td> */}
                      {this.state.check_period_type == 2 ? (
                        <td>
                          <InputText
                            type="text"
                            style={{ height: "2rem", width: "5rem" }}
                            className={"p-inputtext-sm "}
                            value={this.calculateGrade(
                              Number.isInteger(item.total_score) ? (isNaN(item.total_score) ? 0 : item.total_score) : item.total_score
                            )}
                            disabled
                          />
                        </td>
                      ) : null}
                      <td>
                        <InputText
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-8"}
                          value={item.read_analysis}
                          placeholder="ผลการประเมิน"
                          disabled
                        />
                      </td>
                      <td>
                        <InputText
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-8"}
                          value={item.characteristics}
                          placeholder="ผลการประเมิน"
                          disabled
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
              <Button
                type=""
                style={{ height: "2.5rem" }}
                severity="secondary"
                className={"m-1"}
                onClick={() => this.props.history.goBack()}
                label="ย้อนกลับ"
              />
            </div>
          </Card>
        </>
      </>
    );
  }
}

export default ViewComponent;
