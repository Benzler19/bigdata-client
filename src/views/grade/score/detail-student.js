import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText } from "primereact"
import styled from 'styled-components';
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Col, Row } from "reactstrap"
import { Loading } from "../../../component/customComponent"
import {
  GradeModel,
  TitleModel,
  SchoolModel,
  YearClassModel,
  ClassroomModel,
  StudentModel,
}
  from "../../../models/base"
const grade_model = new GradeModel()
const title_model = new TitleModel()
const school_model = new SchoolModel()
const year_class_model = new YearClassModel()
const classroom_model = new ClassroomModel()
const student_model = new StudentModel()
class Detail extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      grade: [],
      grade_subject: [],
      itemStudentGrade: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code, code1 } = this.props.match.params
      let grade = await grade_model.getGradeStudentClassBy({
        classroom_table_uuid: code,
      })
      let studentData = await student_model.getStudentBy({
        classroom_table_uuid: code,
      })

      let school = await school_model.getSchoolBy()
      let year_class = await year_class_model.getYearClassBy()
      let classroom = await classroom_model.getClassroomBy()
      let classroomById = await classroom_model.getClassroomById({ classroom_table_uuid: code })
      let titleData = await title_model.getTitleBy()
      const { classroom_name } = classroomById.data[0]
      this.state.itemStudentGrade = studentData.data
      let indexMap = 0

      studentData.data.map((item1, index1) => {
        grade.data.map((item2, index2) => {
          if (item1.student_table_uuid == item2.student_table_uuid) {
            if (item2.period_type == 1) {

              if (item2.total_score >= 80 && item2.total_score <= 100) {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "4";
              }
              else if (item2.total_score >= 75 && item2.total_score < 80) {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "3.5";
              }
              else if (item2.total_score >= 70 && item2.total_score < 75) {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "3";
              }
              else if (item2.total_score >= 65 && item2.total_score < 70) {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "2.5";
              }
              else if (item2.total_score >= 60 && item2.total_score < 65) {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "2";
              }
              else if (item2.total_score >= 55 && item2.total_score < 60) {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "1.5";
              }
              else if (item2.total_score >= 50 && item2.total_score < 55) {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "1";
              }
              else if (item2.total_score < 50 && item2.total_score >= 0) {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "0";
              }
              else if (item2.total_score === "ร") {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "ร";
              }
              else if (item2.total_score === "ผ") {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "ผ";
              }
              else if (item2.total_score === "มผ") {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "มผ";
              } else {
                this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.subject_name;
                this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.subject_code;
                this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = "0";
              }
            } else if (item2.period_type == 2) {
              this.state.itemStudentGrade[index1]['subjectName_' + indexMap] = item2.activity_name;
              this.state.itemStudentGrade[index1]['subjectCode_' + indexMap] = item2.activity_code;
              this.state.itemStudentGrade[index1]['totalScore_' + indexMap] = item2.total_score;
            }
            indexMap = indexMap + 1
          }
        })
        indexMap = 0
      })
      this.setState({
        enumProgram: titleData.eNum.enum_program,
        school: school.data,
        year_class: year_class.data,
        classroom: classroom.data,
        classroom_table_uuid: code,
        year_class_table_uuid: code1,
        studentData: studentData.data,
        classroom_name,
        classroomById: classroomById.data,
      })
      this.state.loading = false
    })

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await grade_model.deleteGradeById({
              grade_table_uuid: code,
            })
            if (res.require) {
              Swal.fire({
                title: "ลบรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then((v) => {
                this._fetchData();
              })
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
                  })
                }
              )
            }
          })
      }
    )
  }
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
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
    const { permission_delete, permission_edit, permission_view } = this.state
    let items = []
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/grade/score/detail-student/${this.state.idSet}`)
        },
      })
    }
    if (permission_delete == "1") {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet)
        },
      })
    }
    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.grade ? (
          <>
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
                to="/grade/score/"
              >
                รายละเอียดห้องเรียน
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ผลการเรียน
              </Typography>
            </Breadcrumbs>

            <Card title={`ผลการเรียน ห้อง${this.state.classroom_name}`} className="shadow-3">
              <Row>
                <Col md={12}>
                  <Row>
                    <table style={{ border: "1px solid black" }}>
                      <thead>
                        <tr style={{ border: "1px solid black" }}>
                          <CustomTh style={{ border: "1px solid black" }}>ลำดับ</CustomTh>
                          <CustomTh>รหัสนักเรียน</CustomTh>
                          <CustomTh>ชื่อ</CustomTh>
                          <CustomTh>นามสกุล</CustomTh>
                          {this.state.itemStudentGrade?.map((subjectName, index1) => (
                            subjectName['subjectName_' + index1] != null ?
                              <CustomTh key={index1} style={{ border: "1px solid black" }}>
                                {subjectName['subjectName_' + index1]}
                              </CustomTh>
                              : null
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {this.state.itemStudentGrade?.map((rowData, index2) => (
                          <tr key={index2} style={{ border: "1px solid black" }}>
                            <CustomTd style={{ border: "1px solid black" }}>{index2 + 1}</CustomTd>
                            <CustomTd>{rowData.student_code}</CustomTd>
                            <CustomNameTd>{rowData.first_name}</CustomNameTd>
                            <CustomNameTd>{rowData.last_name}</CustomNameTd>
                            {rowData['totalScore_' + 0] == rowData['totalScore_' + 0] && rowData['totalScore_' + 0] != null ? <CustomTd>{rowData['totalScore_' + 0]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 1] == rowData['totalScore_' + 1] && rowData['totalScore_' + 1] != null ? <CustomTd>{rowData['totalScore_' + 1]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 2] == rowData['totalScore_' + 2] && rowData['totalScore_' + 2] != null ? <CustomTd>{rowData['totalScore_' + 2]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 3] == rowData['totalScore_' + 3] && rowData['totalScore_' + 3] != null ? <CustomTd>{rowData['totalScore_' + 3]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 4] == rowData['totalScore_' + 4] && rowData['totalScore_' + 4] != null ? <CustomTd>{rowData['totalScore_' + 4]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 5] == rowData['totalScore_' + 5] && rowData['totalScore_' + 5] != null ? <CustomTd>{rowData['totalScore_' + 5]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 6] == rowData['totalScore_' + 6] && rowData['totalScore_' + 6] != null ? <CustomTd>{rowData['totalScore_' + 6]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 7] == rowData['totalScore_' + 7] && rowData['totalScore_' + 7] != null ? <CustomTd>{rowData['totalScore_' + 7]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 8] == rowData['totalScore_' + 8] && rowData['totalScore_' + 8] != null ? <CustomTd>{rowData['totalScore_' + 8]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 9] == rowData['totalScore_' + 9] && rowData['totalScore_' + 9] != null ? <CustomTd>{rowData['totalScore_' + 9]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 10] == rowData['totalScore_' + 10] && rowData['totalScore_' + 10] != null ? <CustomTd>{rowData['totalScore_' + 10]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 11] == rowData['totalScore_' + 11] && rowData['totalScore_' + 11] != null ? <CustomTd>{rowData['totalScore_' + 11]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 12] == rowData['totalScore_' + 12] && rowData['totalScore_' + 12] != null ? <CustomTd>{rowData['totalScore_' + 12]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 13] == rowData['totalScore_' + 13] && rowData['totalScore_' + 13] != null ? <CustomTd>{rowData['totalScore_' + 13]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 14] == rowData['totalScore_' + 14] && rowData['totalScore_' + 14] != null ? <CustomTd>{rowData['totalScore_' + 14]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 15] == rowData['totalScore_' + 15] && rowData['totalScore_' + 15] != null ? <CustomTd>{rowData['totalScore_' + 15]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 16] == rowData['totalScore_' + 16] && rowData['totalScore_' + 16] != null ? <CustomTd>{rowData['totalScore_' + 16]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 17] == rowData['totalScore_' + 17] && rowData['totalScore_' + 17] != null ? <CustomTd>{rowData['totalScore_' + 17]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 18] == rowData['totalScore_' + 18] && rowData['totalScore_' + 18] != null ? <CustomTd>{rowData['totalScore_' + 18]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 19] == rowData['totalScore_' + 19] && rowData['totalScore_' + 19] != null ? <CustomTd>{rowData['totalScore_' + 19]}</CustomTd> :
                              ""}
                            {rowData['totalScore_' + 20] == rowData['totalScore_' + 20] && rowData['totalScore_' + 20] != null ? <CustomTd>{rowData['totalScore_' + 20]}</CustomTd> :
                              ""}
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
                justifyContent: "end",
              }}
            >
              <Button
                type="button"
                severity="danger"
                className={"m-1"}
                label="ย้อนกลับ"
                onClick={() => this.props.history.push('/')}
              />
            </div>
          </>
        ) : null}
      </>
    )
  }
}

export default Detail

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