import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, Checkbox } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import { StudentModel, ResultRecord } from "../../models"
const student_model = new StudentModel()
const result_record_model = new ResultRecord()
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
      is_active: 1,
      summary_credit_first: "",
      additional_credit_first: "",
      summary_read_first: "",
      summary_charistic_first: "",
      summary_activity_first: "",
    }
  }

  async componentDidMount() {
    this._fetchData()
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      let school_table_uuid = localStorage.getItem("check_school_table_uuid")
      let user_local = localStorage.getItem("session-user")
      const { username } = JSON.parse(user_local)
      let { check_ins } = this.state
      let student = await student_model.getStudentByClasroomId({
        classroom_table_uuid: code,
      })
      student.data = student.data.map((item) => {
        return {
          ...item,
          summary_credit_first: "",
          summary_credit_sec: "",
          summary_credit_third: true,
          additional_credit_first: "",
          additional_credit_sec: "",
          additional_credit_third: true,
          summary_read_first: "",
          summary_read_sec: "",
          summary_read_third: true,
          summary_charistic_first: "",
          summary_charistic_sec: "",
          summary_charistic_third: true,
          summary_activity_first: "",
          summary_activity_sec: "",
          summary_activity_third: true,
          academic_year_term: "",
          academic_year_name: "",
        }
      })

      let new_data = []
      let result_record = await result_record_model.getResultRecordById({ classroom_table_uuid: code })
      check_ins = result_record.data.length !== 0 ? 1 : 0
      if (check_ins === 1) {
        new_data = result_record.data.map((item) => ({
          ...item,
          "summary_credit_third": item.summary_credit_third === 1 ? true : false,
          "additional_credit_third": item.additional_credit_third === 1 ? true : false,
          "summary_activity_third": item.summary_activity_third === 1 ? true : false,
          "summary_charistic_third": item.summary_charistic_third === 1 ? true : false,
          "summary_credit_third": item.summary_credit_third === 1 ? true : false,
          "summary_read_third": item.summary_read_third === 1 ? true : false,
        }))
      }
      console.log(new_data)
      this.setState({
        summary_credit_first: new_data[0].summary_credit_first,
        additional_credit_first: new_data[0].additional_credit_first,
        summary_read_first: new_data[0].summary_read_first,
        summary_charistic_first: new_data[0].summary_charistic_first,
        summary_activity_first:  new_data[0].summary_activity_first,
        student: check_ins === 1 ? new_data : student.data,
        school_table_uuid,
        username,
        check_ins,
        loading: false,
      })
    })
  handleStudent = (e, name, idx) => {
    let { student } = this.state
    student[idx][name] = e.target.value
    this.setState({ student })
  }
  handleAllStudents = (e, name) => {
    const { student } = this.state

    student.forEach((studentItem, idx) => {
      studentItem[name] = e.target.value
    })

    this.setState({ student })
  }
  handlecheckStudent = (e, name, idx) => {
    let { student } = this.state
    student[idx][name] = !student[idx][name]
    this.setState({ student })
  }
  handleSubmit = (e) => {
    e.preventDefault()
    let value_to_use = {
      student: this.state.student,
    }
    this.setState({ is_loading: true }, async () => {
      let res
      this.state.check_ins === 0
        ? (res = await result_record_model.insertResultRecord(value_to_use))
        : (res = await result_record_model.updateResultRecordById(value_to_use))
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
  render() {
    const { permission_add } = this.props.PERMISSION
    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              บันทึกผลการประเมิน
            </Typography>
          </Breadcrumbs>
          <Card title="บันทึกผลการประเมิน" className="shadow-3">
            <div style={{ height: "600px", overflow: "auto" }}>
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th rowSpan={2} width={30}>
                      ลำดับ
                    </th>
                    <th rowSpan={2} width={100}>
                      ชื่อจริง
                    </th>
                    <th rowSpan={2} width={80}>
                      นามสกุล
                    </th>
                  </tr>
                  <tr>
                    <th width={30} colSpan={2} style={{ textAlign: "center" }}>
                      รายวิชาพิ้นฐาน
                      <br />
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "5rem" }}
                        className={"p-inputtext-sm "}
                        value={this.state.summary_credit_first}
                        onChange={(e) => {
                          this.setState({ summary_credit_first: e.target.value })
                          this.handleAllStudents(e, "summary_credit_first")
                        }}
                      />
                    </th>

                    <th width={30} colSpan={2} style={{ textAlign: "center" }}>
                      รายวิชาเพิ่มเติม
                      <br />
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "5rem" }}
                        className={"p-inputtext-sm "}
                        value={this.state.additional_credit_first}
                        onChange={(e) => {
                          this.setState({ additional_credit_first: e.target.value })
                          this.handleAllStudents(e, "additional_credit_first")
                        }}
                        // onChange={(e) => this.handleStudentTotalScore(e, idx)}
                      />
                    </th>
                    <th width={30} colSpan={2} style={{ textAlign: "center" }}>
                      อ่าน คิดวิเคราห์ และเขียน
                      <br />
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "5rem" }}
                        className={"p-inputtext-sm "}
                        value={this.state.summary_read_first}
                        onChange={(e) => {
                          this.setState({ summary_read_first: e.target.value })
                          this.handleAllStudents(e, "summary_read_first")
                        }}

                        // onChange={(e) => this.handleStudentTotalScore(e, idx)}
                      />
                    </th>
                    <th width={30} colSpan={2} style={{ textAlign: "center" }}>
                      คุณลักษณะอันพึงประสงค์
                      <br />
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "5rem" }}
                        className={"p-inputtext-sm "}
                        value={this.state.summary_charistic_first}
                        onChange={(e) => {
                          this.setState({ summary_charistic_first: e.target.value })
                          this.handleAllStudents(e, "summary_charistic_first")
                        }}
                      />
                    </th>
                    <th width={30} colSpan={2} style={{ textAlign: "center" }}>
                      กิจกรรมพัฒนาผู้เรียน
                      <br />
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "5rem" }}
                        className={"p-inputtext-sm "}
                        value={this.state.summary_activity_first}
                        onChange={(e) => {
                          this.setState({ summary_activity_first: e.target.value })
                          this.handleAllStudents(e, "summary_activity_first")
                        }}
                      />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {this.state.student?.map((item, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>{item.first_name}</td>
                      <td>{item.last_name}</td>
                      <td width={40}>
                        <InputText
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={item.summary_credit_sec}
                          onChange={(e) => this.handleStudent(e, "summary_credit_sec", idx)}
                        />
                      </td>
                      <td width={40}>
                        <Checkbox checked={item.summary_credit_third} onChange={(e) => this.handlecheckStudent(e, "summary_credit_third", idx)} />
                      </td>
                      <td width={40}>
                        <InputText
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={item.additional_credit_sec}
                          onChange={(e) => this.handleStudent(e, "additional_credit_sec", idx)}
                        />
                      </td>
                      <td width={40}>
                        <Checkbox
                          checked={item.additional_credit_third}
                          onChange={(e) => this.handlecheckStudent(e, "additional_credit_third", idx)}
                        />
                      </td>
                      <td width={40}>
                        <InputText
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={item.summary_read_sec}
                          onChange={(e) => this.handleStudent(e, "summary_read_sec", idx)}
                        />
                      </td>
                      <td width={40}>
                        <Checkbox checked={item.summary_read_third} onChange={(e) => this.handlecheckStudent(e, "summary_read_third", idx)} />
                      </td>
                      <td width={40}>
                        <InputText
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={item.summary_charistic_sec}
                          onChange={(e) => this.handleStudent(e, "summary_charistic_sec", idx)}
                        />
                      </td>
                      <td width={40}>
                        <Checkbox
                          checked={item.summary_charistic_third}
                          onChange={(e) => this.handlecheckStudent(e, "summary_charistic_third", idx)}
                        />
                      </td>
                      <td width={40}>
                        <InputText
                          type="text"
                          style={{ height: "2rem", width: "5rem" }}
                          className={"p-inputtext-sm "}
                          value={item.summary_activity_sec}
                          onChange={(e) => this.handleStudent(e, "summary_activity_sec", idx)}
                        />
                      </td>
                      <td width={40}>
                        <Checkbox checked={item.summary_activity_third} onChange={(e) => this.handlecheckStudent(e, "summary_activity_third", idx)} />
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
    )
  }
}

export default ViewComponent
