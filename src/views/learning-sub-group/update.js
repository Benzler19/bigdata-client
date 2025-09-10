import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import dateFormat from "../../utils/date-format"
import { Col, FormGroup, Row } from "reactstrap"
import { LearningSubGroupModel, TitleModel, StaffModel, SchoolModel } from "../../models/base"
import { enum_subject_group } from "../../component/customComponent/enum";
const learningSubGroup_model = new LearningSubGroupModel()
const title_model = new TitleModel()
const staff_model = new StaffModel()
const school_model = new SchoolModel()
let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)
class UpdateComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      enum_subject_group: enum_subject_group
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      let learningSubGroup = await learningSubGroup_model.getLearningSubGroupById({
        learning_sub_group_table_uuid: code,
      })
      let titleData = await title_model.getTitleBy()
      let school = await school_model.getSchoolBy()
      let staffData = await staff_model.getStaffBy()
      const {
        learning_sub_group_table_uuid,
        learning_sub_group_code,
        learning_sub_group_name,
        subject_amount,
        teacher_amount,
        staff_table_uuid,
        status,
        student_table_uuid,
        school_table_uuid,
      } = learningSubGroup.data[0]
      this.setState({
        staffData: staffData.data,
        school: school.data,
        eNumLearningSubGroupStatus: titleData.eNum.enum_learning_sub_group_status,
        learningSubGroup: learningSubGroup.data,
        learning_sub_group_table_uuid,
        learning_sub_group_code,
        learning_sub_group_name,
        school_table_uuid,
        subject_amount,
        teacher_amount,
        staff_table_uuid,
        status: parseInt(status),
        student_table_uuid,
        loading: false,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const learningSubGroupObject = {
      learning_sub_group_table_uuid: this.state.learning_sub_group_table_uuid,
      learning_sub_group_code: this.state.learning_sub_group_code,
      learning_sub_group_name: this.state.learning_sub_group_name,
      subject_amount: this.state.subject_amount,
      teacher_amount: this.state.teacher_amount,
      staff_table_uuid: this.state.staff_table_uuid,
      status: this.state.status,
      update_by: username,
    }
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await learningSubGroup_model.updateLearningSubGroupById(learningSubGroupObject)
          if (res.require) {
            Swal.fire({
              title: "อัพเดทรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.props.history.goBack()
              this._fetchData()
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
    })
  }

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/learning-sub-group">
            ข้อมูลกลุ่มสาระการเรียนรู้
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลกลุ่มสาระการเรียนรู้
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลกลุ่มสาระการเรียนรู้"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        รหัสประจำกลุ่ม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.learning_sub_group_code || ""}
                        onChange={(e) =>
                          this.setState({
                            learning_sub_group_code: e.target.value,
                          })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ชื่อประจำกลุ่ม <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.learning_sub_group_name}
                        options={this.state.enum_subject_group}
                        onChange={(e) => {
                          this.setState({ learning_sub_group_name: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="name"
                        //showClear
                        placeholder="เลือกชื่อประจำกลุ่ม"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        จำนวนวิชาในกลุ่ม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        keyfilter="int"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.subject_amount || ""}
                        onChange={(e) => this.setState({ subject_amount: e.target.value })}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        จำนวนครูในกลุ่ม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        keyfilter="int"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.teacher_amount || ""}
                        onChange={(e) => this.setState({ teacher_amount: e.target.value })}
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        สถานะกลุ่ม <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.status}
                        options={this.state.eNumLearningSubGroupStatus}
                        onChange={(e) => {
                          this.setState({ status: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกสถานะ"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        โรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.school_table_uuid}
                        options={this.state.school}
                        onChange={(e) => {
                          this.setState({ school_table_uuid: e.target.value });
                          this._ftStaff(e.target.value)
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        //showClear
                        placeholder="เลือกโรงเรียน"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        หัวหน้ากลุ่ม <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.staff_table_uuid}
                        options={this.state.staffData}
                        onChange={(e) => {
                          this.setState({ staff_table_uuid: e.target.value });
                        }}
                        optionLabel={(option) => `${option.first_name} ${option.last_name}`}
                        optionValue="staff_table_uuid"
                        //showClear
                        placeholder="เลือกหัวหน้า"
                        required
                        filter
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Card>
          <div
            style={{
              display: "flex",
              marginTop: "1rem",
              justifyContent: "end",
            }}
          >
            <Button type="submit" severity="success" className={"m-1"} label="บันทึก" />
            <Link to="/learning-sub-group">
              <Button type="" severity="danger" className={"m-1"} label="ยกเลิก" />
            </Link>
          </div>
        </form>
      </>
    )
  }
}

export default UpdateComponent
