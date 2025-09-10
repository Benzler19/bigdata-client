import React from "react"
import { Link } from "react-router-dom"
import { Card, Dropdown, InputText, Button } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap"
import { LearningSubGroupModel, TitleModel, StaffModel, SchoolModel } from "../../models/base"
import { enum_subject_group } from "../../component/customComponent/enum";
const learningSubGroup_model = new LearningSubGroupModel()
const title_model = new TitleModel()
const staff_model = new StaffModel()
const school_model = new SchoolModel()
let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)
class DetailComponent extends React.Component {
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
      let staffData = await staff_model.getStaffBy()
      let school = await school_model.getSchoolBy()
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
        school_table_uuid,
        school: school.data,
        staffData: staffData.data,
        eNumLearningSubGroupStatus: titleData.eNum.enum_learning_sub_group_status,
        learningSubGroup: learningSubGroup.data,
        learning_sub_group_table_uuid,
        learning_sub_group_code,
        learning_sub_group_name,
        subject_amount,
        teacher_amount,
        staff_table_uuid,
        status: parseInt(status),
        student_table_uuid,
      })
      this.state.loading = false
    })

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
            รายละเอียดข้อมูลกลุ่มสาระการเรียนรู้
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลกลุ่มสาระการเรียนรู้"} className="shadow-3">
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
                        disabled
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
                        disabled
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
                        disabled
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
                        disabled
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
                        disabled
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
                        disabled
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
                        disabled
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
          <Button type="button" severity="secondary" className={"m-1"} label="ย้อนกลับ" onClick={() => this.props.history.goBack()} />
        </div>
      </>
    )
  }
}

export default DetailComponent
