import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, Dropdown, RadioButton } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../../component/customComponent"
import { StudentModel, ScoreModel, TeacherTimeModel, AbilityToStudyModel, DesiredCharacteristicsModel } from "../../../models"
const student_model = new StudentModel()
const score_model = new ScoreModel()
const teacher_time_model = new TeacherTimeModel()
const ability_to_study_model = new AbilityToStudyModel()
const desired_characteristics_model = new DesiredCharacteristicsModel()
const check_year_term = localStorage.getItem("check_year_term")
const check_year =
  check_year_term != "" && check_year_term != null && check_year_term != undefined && check_year_term != "undefined"
    ? check_year_term.substring(0, 4)
    : ""
const check_term =
  check_year_term != "" && check_year_term != null && check_year_term != undefined && check_year_term != "undefined"
    ? check_year_term.substring(5, check_year_term.length)
    : ""

class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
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
    }
  }

  async componentDidMount() {
    this._fetchData()
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code1, code2, code3, code4, code5 } = this.props.match.params
      let school_table_uuid = localStorage.getItem("check_school_table_uuid")
      let user_local = localStorage.getItem("session-user")
      const { username } = JSON.parse(user_local)
      let { check_ins } = this.state
      let student = await student_model.getStudentByClasroomId({
        classroom_table_uuid: code1,
      })
      let student_score = await score_model.getScoreById({
        classroom_table_uuid: code1,
        subject_table_uuid: code2,
        academic_year_name: code3,
        academic_year_term: code4,
      })
      let abilityToStudyData = await ability_to_study_model.getAbilityToStudyBy({
        classroom_table_uuid: code1,
        subject_table_uuid: code2,
        academic_year_name: code3,
        academic_year_term: code4,
      })
      let desiredCharacteristicsData = await desired_characteristics_model.getDesiredCharacteristicsBy({
        classroom_table_uuid: code1,
        subject_table_uuid: code2,
        academic_year_name: code3,
        academic_year_term: code4,
      })
      let dataToPass = {}
      if (code1 != "" && code1 != null) {
        dataToPass.classroom_table_uuid = code1
      }
      if (code2 != "" && code2 != null) {
        dataToPass.subject_table_uuid = code2
      }
      if (check_year != "" && check_year != null && check_year != "unde") {
        dataToPass.academic_year_name = check_year
      }
      if (check_term != "" && check_term != null && check_term != "ined") {
        dataToPass.academic_year_term = check_term
      }
      if (code3 != "" && code3 != null) {
        dataToPass.academic_year_name = code3
      }
      if (code4 != "" && code4 != null) {
        dataToPass.academic_year_term = code4
      }
      let teacher_time = await teacher_time_model.getTeacherTimeSubjectBy(dataToPass)
      let paresd_data = teacher_time.data.map((item) => JSON.parse(item.check_time_data))
      let { max_score, title_score_name, title_score_table_uuid, score, is_active, disabled } = student_score.data[0] || {}
      student.data = student.data.map((item) => {
        return {
          ...item,
          score: [],
          total_score: "",
          student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
        }
      })
      let newTitleScoreObjects = []
      let maxScore = title_score_name ? JSON.parse(max_score) : []
      let titleScoreName = title_score_name ? JSON.parse(title_score_name) : []
      let Disabled = title_score_name ? JSON.parse(disabled) : []
      for (let i = 0; i < titleScoreName.length; i++) {
        let title_score_name = titleScoreName[i]
        let max_score = maxScore[i]
        let disabled = Disabled[i]

        newTitleScoreObjects.push({
          title_score_name: title_score_name,
          max_score: max_score,
          disabled,
        })
      }

      let newData = []
      check_ins = score ? 1 : 0
      if (check_ins === 1) {
        score.data.map((item, index) => {
          let check_status_time = this.calculateStudentTime(item.student_table_uuid, paresd_data)
          if (item.score != "") {
            if (item.score_status == "ร") {
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "ร",
                total_score: "ร",
              })
            } else if (parseInt(check_status_time) < 80 && item.score_status == "มส") {
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "มส",
                total_score: "มส",
              })
            } else if (parseInt(check_status_time) < 80 && item.score_status != "มส") {
              let score_check = JSON.parse(item.score)
              let sum_score = 0
              score_check.map((item1, index1) => {
                if (newTitleScoreObjects[index1].disabled == false) {
                  sum_score = sum_score + parseInt(item1)
                }
              })
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "คะแนนจริง",
                total_score: sum_score,
              })
            } else {
              let score_check = JSON.parse(item.score)
              if (score_check != "") {
                let sum_score = 0
                score_check.map((item1, index1) => {
                  if (newTitleScoreObjects[index1].disabled == false) {
                    sum_score = sum_score + parseInt(item1)
                  }
                })
                newData.push({
                  ...item,
                  score: JSON.parse(item.score),
                  student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                  score_status: "คะแนนจริง",
                  total_score: sum_score,
                })
              } else {
                newData.push({
                  ...item,
                  score: JSON.parse(item.score),
                  student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                  score_status: "คะแนนจริง",
                  total_score: 0,
                })
              }
            }
          } else {
            if (parseInt(check_status_time) < 80) {
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "มส",
                total_score: "มส",
              })
            } else {
              newData.push({
                ...item,
                score: JSON.parse(item.score),
                student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
                score_status: "คะแนนจริง",
                total_score: 0,
              })
            }
          }
        })
      } else if (check_ins === 0) {
        student.data.map((item, index) => {
          if (parseInt(item.student_count) >= 80) {
            newData.push({
              ...item,
              student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
              score_status: "คะแนนจริง",
              total_score: 0,
              disabled: disabled ? disabled : [],
              read_analysis: "ดีเยี่ยม",
              characteristics: "ดีเยี่ยม",
            })
          } else {
            newData.push({
              ...item,
              student_count: this.calculateStudentTime(item.student_table_uuid, paresd_data),
              score_status: "มส",
              total_score: "มส",
              disabled: disabled ? disabled : [],
              read_analysis: "ดีเยี่ยม",
              characteristics: "ดีเยี่ยม",
            })
          }
        })
      }

      if (student_score.data != "" && student_score.data != null) {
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

      if (abilityToStudyData.data[0] != "" && abilityToStudyData.data[0] != null) {
        let newSetDataAbility = []
        let newDataAbility = JSON.parse(abilityToStudyData.data[0].ability_to_data)
        let newDataCheck = check_ins === 1 ? newData : check_ins === 0 ? newData : student.data
        newDataCheck.map((item_set_1, index_set_1) => {
          newDataAbility.map((item_set_2, index_set_2) => {
            if (item_set_1.student_table_uuid == item_set_2.student_table_uuid) {
              newSetDataAbility.push({
                ...item_set_1,
                read_analysis:
                  item_set_2.read_analysis != "" && item_set_2.read_analysis != null
                    ? item_set_2.read_analysis
                    : item_set_1.read_analysis != "" && item_set_1.read_analysis != null
                    ? item_set_1.read_analysis
                    : "",
              })
            }
          })
        })
        newData = newSetDataAbility
      }
      if (desiredCharacteristicsData.data != "" && desiredCharacteristicsData.data != null) {
        let newDataDesired = JSON.parse(desiredCharacteristicsData.data[0].desired_characteristics_data)
        let newDataCheck = check_ins === 1 ? newData : check_ins === 0 ? newData : student.data
        let newSetDataDesired = []
        newDataCheck.map((item_set_1, index_set_1) => {
          newDataDesired.map((item_set_2, index_set_2) => {
            if (item_set_1.student_table_uuid == item_set_2.student_table_uuid) {
              newSetDataDesired.push({
                ...item_set_1,
                characteristics:
                  item_set_2.characteristics != "" && item_set_2.characteristics != null
                    ? item_set_2.characteristics
                    : item_set_1.characteristics != "" && item_set_1.characteristics != null
                    ? item_set_1.characteristics
                    : "",
              })
            }
          })
        })
        newData = newSetDataDesired
      }
      this.setState({
        code5,
        classroom_table_uuid: code1,
        subject_table_uuid: code2,
        // student: check_ins === 1 ? newData : student.data,
        student: check_ins === 1 ? newData : check_ins === 0 ? newData : student.data,
        school_table_uuid,
        title_score_table_uuid,
        username,
        title_score: newTitleScoreObjects,
        check_ins,
        code3,
        code4,
        loading: false,
      })
    })
  calculateStudentTime = (data, json) => {
    let count = 0
    for (const group of json) {
      for (const item of group) {
        if (item.student_table_uuid === data && item.statusStudent == "Come") {
          count++
        }
      }
    }
    return parseFloat((count * 100) / json.length).toFixed(0)
  }

  // handleTitleScore = (name, e, idx) => {
  //   let { title_score } = this.state;
  //   title_score[idx][name] = e.target.value;
  //   this.setState({ title_score });
  // };

  handleTitleScore = (name, e, idx) => {
    let { title_score } = this.state
    title_score[idx][name] = e.target.value

    let check_limit_total = title_score.reduce((total, item) => {
      return total + parseInt(item.max_score || 0, 10)
    }, 0)

    if (check_limit_total > 100) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "คะแนนเต็มรวมได้ 100 คะแนนแล้ว !",
        icon: "warning",
      })
      title_score[idx][name] = ""
    }
    this.setState({ title_score })
  }

  handleStudentData = (name, e, idx) => {
    let { student } = this.state
    student[idx][name] = e.target.value
    this.setState({ student })
  }

  handleStudentScore = (name, e, idx, index) => {
    let { student, title_score } = this.state

    if (e.target.value == "") {
      student[idx].score[index] = e.target.value
    }
    if (parseInt(e.target.value) <= parseInt(title_score[index]["max_score"])) {
      student[idx].score[index] = e.target.value
    }
    student[idx]["total_score"] = student[idx].score.reduce(function (acc, val) {
      return parseInt(acc) + parseInt(val)
    }, 0)
    this.setState({ student })
  }

  handleStudentTotalScore = (e, idx) => {
    let check_status = e.target.value
    let sum_total = 0
    let { student, title_score } = this.state
    if (check_status == "คะแนนจริง") {
      student[idx].score.map((item, index) => {
        if (title_score[index].disabled == false) {
          sum_total = sum_total + parseInt(item)
        }
      })
      student[idx].score_status = check_status
      student[idx].total_score = sum_total
    } else if (check_status == "ร") {
      student[idx].score_status = check_status
      student[idx].total_score = check_status
    } else if (check_status == "มส") {
      student[idx].score_status = check_status
      student[idx].total_score = check_status
    } else {
      student[idx].score_status = check_status
      student[idx].total_score = check_status
    }
    this.setState({ student })
  }

  addScore = () => {
    const { title_score } = this.state
    let check_limit_total = 0
    title_score.map((item, index) => {
      check_limit_total = check_limit_total + parseInt(item.max_score)
    })
    if (check_limit_total >= 100) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "คะแนนเต็มรวมได้ 100 คะแนนแล้ว !",
        icon: "error",
      })
    } else {
      check_limit_total = 100 - check_limit_total
      const update_student_data = this.state.student?.map((item) => ({
        ...item,
        score: [...item.score, 0],
      }))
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
      }))
    }
  }

  hideScore = (studentIndex, scoreIndex) => {
    this.setState((state) => {
      const updatedTitleScore = [...state.title_score]
      updatedTitleScore[scoreIndex].disabled = !updatedTitleScore[scoreIndex].disabled
      const updated_student_data = state.student.map((item, index) => {
        const updated_score = [...item.score]
        const total_score = updated_score.reduce((acc, score, idx) => {
          if (updatedTitleScore[idx].disabled === false) {
            return `${item.total_score == "ร" ? "ร" : item.total_score == "มส" ? "มส" : parseInt(acc) + parseInt(score)}`
          } else {
            return `${item.total_score == "ร" ? "ร" : item.total_score == "มส" ? "มส" : parseInt(acc)}`
          }
        }, 0)

        return {
          ...item,
          total_score: total_score,
        }
      })
      return {
        title_score: updatedTitleScore,
        student: updated_student_data,
      }
    })
  }

  deleteScore = (หี, scoreIndex) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพื่อลบข้อมูล",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState((state) => {
          const updated_student_data = state.student.map((item, index) => {
            const updated_score = [...item.score]
            updated_score.splice(scoreIndex, 1) // Delete the score at the specified index
            const total_score = updated_score.reduce(
              (acc, score) => parseInt(acc) + parseInt(score),
              `${item.total_score == "ร" ? "ร" : item.total_score == "มส" ? "มส" : 0}`
            ) // Calculate total score
            return {
              ...item,
              score: updated_score,
              total_score: total_score,
            }
          })

          const updatedTitleScore = [...state.title_score]
          if (scoreIndex >= 0 && scoreIndex < updatedTitleScore.length) {
            updatedTitleScore.splice(scoreIndex, 1)
          }
          return {
            title_score: updatedTitleScore,
            student: updated_student_data,
          }
        })

      Swal.fire({
        title: "ลบข้อมูลสำเร็จ !",
        text: " ",
        icon: "success",
        showConfirmButton: false,
        timer: 3000,
      })
    })
  }

  handleSubmit = (e) => {
    e.preventDefault()
    let value_to_use = {
      title_score_table_uuid: this.state.title_score_table_uuid,
      max_score: this.state.title_score.map((item) => item.max_score),
      title_score_name: this.state.title_score.map((item) => item.title_score_name),
      disabled: this.state.title_score.map((item) => item.disabled),
      subject_table_uuid: this.state.subject_table_uuid,
      classroom_table_uuid: this.state.classroom_table_uuid,
      school_table_uuid: this.state.school_table_uuid,
      username: this.state.username,
      student: this.state.student,
      academic_year_name: this.state.code3,
      academic_year_term: this.state.code4,
      period_type: this.state.code5,
    }
    this.setState({ is_loading: true }, async () => {
      let res
      this.state.check_ins === 0 ? (res = await score_model.insertScore(value_to_use)) : (res = await score_model.updateScoreById(value_to_use))
      if (res.require) {
        Swal.fire({ title: "บันทึกข้อมูลแล้ว !", icon: "success" })
        this.props.history.goBack()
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

  calculateGrade = (item) => {
    if (parseInt(item)) {
      let check_grade = item

      let grade = ""
      if (check_grade >= 80 && check_grade <= 100) {
        grade = "4.0"
      } else if (check_grade >= 75 && check_grade <= 79) {
        grade = "3.5"
      } else if (check_grade >= 70 && check_grade <= 74) {
        grade = "3.0"
      } else if (check_grade >= 65 && check_grade <= 69) {
        grade = "2.5"
      } else if (check_grade >= 60 && check_grade <= 64) {
        grade = "2.0"
      } else if (check_grade >= 55 && check_grade <= 59) {
        grade = "1.5"
      } else if (check_grade >= 50 && check_grade <= 54) {
        grade = "1.0"
      } else if (check_grade <= 50 && check_grade >= 0) {
        grade = "0"
      } else if (check_grade == "ร") {
        grade = "ร"
      } else if (check_grade == "มส") {
        grade = "มส"
      } else {
        grade = "0"
      }
      return grade
    } else {
      return item
    }
  }

  render() {
    const { permission_add } = this.props.PERMISSION
    const { title_score, student } = this.state
    const summary_options = [
      { id: 0, value: "ไม่ผ่าน" },
      { id: 1, value: "ผ่าน" },
      { id: 2, value: "ดี" },
      { id: 3, value: "ดีเยี่ยม" },
    ]
    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              บันทึกผลการเรียน
            </Typography>
          </Breadcrumbs>
          <Card title={"บันทึกผลการเรียน " + this.state.subject_show} className="shadow-3">
            <div style={{ height: "600px", overflow: "auto" }}>
              <table className="table table-bordered" style={{ textAlign: "center" }}>
                <thead>
                  <tr>
                    <th rowSpan={3} width={30}>
                      ลำดับ
                    </th>
                    <th rowSpan={3} width={120}>
                      รหัสนักเรียน
                    </th>
                    <th rowSpan={3} width={140}>
                      ชื่อ
                    </th>
                    <th rowSpan={3} width={140}>
                      นามสกุล
                    </th>
                    <th colSpan={2} rowSpan={2}>
                      เก็บคะแนน
                    </th>
                    {this.state.title_score?.map((item, idx) => (
                      <th key={idx} width={"5%"} className="text-center">
                        <Button
                          className=" h-2rem w-2rem"
                          icon="pi pi-eye-slash"
                          rounded
                          severity="primary"
                          aria-label="Search"
                          onClick={(e) => this.hideScore(e, idx)}
                        />
                        <Button
                          className=" h-2rem w-2rem"
                          icon="pi pi-trash"
                          rounded
                          severity="danger"
                          aria-label="Search"
                          onClick={(e) => this.deleteScore(e, idx)}
                        />
                      </th>
                    ))}

                    <th rowSpan={3} width={20}>
                      <Button
                        className="mb-1 h-2rem w-2rem"
                        icon="pi pi-plus"
                        rounded
                        severity="success"
                        aria-label="Search"
                        onClick={() => this.addScore()}
                      />
                    </th>
                    <th colSpan={3} rowSpan={2}>
                      ผลการเรียน
                    </th>
                    <th rowSpan={3} width={48}>
                      รวม
                    </th>
                  </tr>
                  <tr>
                    {this.state.title_score?.map((item, idx) => (
                      <th key={idx} width={"5%"}>
                        <InputText
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={item.title_score_name}
                          onChange={(e) => this.handleTitleScore("title_score_name", e, idx)}
                          disabled={item.disabled}
                        />
                      </th>
                    ))}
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
                          onChange={(e) => {
                            const newValue = parseInt(e.target.value, 10)
                            if (isNaN(newValue)) {
                              this.handleTitleScore("max_score", e, idx)
                            }
                            if (newValue <= 100) {
                              this.handleTitleScore("max_score", e, idx)
                            }
                          }}
                          disabled={item.disabled}
                        />
                      </th>
                    ))}
                    <th width={80}>คะแนนจริง</th>
                    <th width={80}>ติด ร</th>
                    <th width={80}>ติด มส</th>
                  </tr>
                </thead>
                <tbody>
                  {this.state.student?.map((item, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>{item.student_code}</td>
                      <td>{item.first_name}</td>
                      <td>{item.last_name}</td>
                      <td width={48} colSpan={2}>
                        การเข้าเรียน {isNaN(item.student_count) ? 0 : item.student_count} %
                      </td>
                      {item.score?.map((value, index) => (
                        <td key={index}>
                          <InputText
                            keyfilter="int"
                            type="text"
                            style={{ height: "2rem", width: "5rem" }}
                            className={"p-inputtext-sm "}
                            value={value}
                            onChange={(e) => {
                              this.handleStudentScore("value", e, idx, index)
                            }}
                            disabled={title_score[index].disabled === true}
                          />
                        </td>
                      ))}
                      <td></td>
                      <td>
                        <input
                          type="radio"
                          style={{ width: "100%", height: "2em" }}
                          name={`status_${idx}`}
                          value="คะแนนจริง"
                          checked={item.score_status === "คะแนนจริง"}
                          onChange={(e) => this.handleStudentTotalScore(e, idx)}
                        />
                      </td>
                      <td>
                        <input
                          type="radio"
                          style={{ width: "100%", height: "2em" }}
                          name={`status_${idx}`}
                          value="ร"
                          checked={item.score_status === "ร"}
                          onChange={(e) => this.handleStudentTotalScore(e, idx)}
                        />
                      </td>
                      <td style={{ textAlign: "มส" }}>
                        <input
                          type="radio"
                          style={{ width: "100%", height: "2em" }}
                          name={`status_${idx}`}
                          value="มส"
                          checked={item.score_status === "มส"}
                          onChange={(e) => this.handleStudentTotalScore(e, idx)}
                        />
                      </td>
                      <td>
                        <InputText
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={
                            item.total_score != "" && item.total_score != null
                              ? item.score_status == "ร"
                                ? "ร"
                                : item.score_status == "มส"
                                ? "มส"
                                : item.total_score
                              : 0
                          }
                          onChange={(e) => this.handleStudentTotalScore(e, idx)}
                          disabled
                        />
                      </td>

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
    )
  }
}

export default ViewComponent
