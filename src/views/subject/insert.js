import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText, DataTable, Column, MultiSelect, Dialog, InputTextarea, InputNumber } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import dateFormat from "../../utils/date-format"
import { Col, FormGroup, Input, Row } from "reactstrap"
import { SubjectModel, LearningSubGroupModel, SchoolModel, YearClassModel, TitleModel } from "../../models/base"
const subject_model = new SubjectModel()
const learning_sub_group_model = new LearningSubGroupModel()
const school_model = new SchoolModel()
const year_class_model = new YearClassModel()
const title_model = new TitleModel()
let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)
class InsertComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      subject_type: 1,
      schoolData: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let schoolData = await school_model.getSchoolBy()
      let titleData = await title_model.getTitleBy()

      if(schoolData.data.length == 1){
        let yearClassData = await year_class_model.getYearClassBy({
          school_table_uuid: schoolData.data[0].school_table_uuid,
        })
        let learningSubGroupData = await learning_sub_group_model.getLearningSubGroupBy({
          school_table_uuid: schoolData.data[0].school_table_uuid,
        })
        this.setState({
          yearClassData: yearClassData.data,
          learningSubGroupData: learningSubGroupData.data,
        })
      }
      this.setState({
        schoolData: schoolData.data,
        school_table_uuid: (schoolData.data.length == 1 ? schoolData.data[0].school_table_uuid : ""),
        enumSubjectType: titleData.eNum.enum_subject_type,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const SubjectObject = {
      hour: this.state.hour,
      year_class_table_uuid: this.state.year_class_table_uuid,
      subject_code: this.state.subject_code,
      subject_name: this.state.subject_name,
      learning_sub_group_table_uuid: this.state.learning_sub_group_table_uuid,
      credit: this.state.credit,
      description: this.state.description,
      school_table_uuid: this.state.school_table_uuid,
      subject_type: this.state.subject_type,
      create_by: username,
    }
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await subject_model.insertSubject(SubjectObject)
          if (res.require) {
            Swal.fire({
              title: "เพิ่มรายการแล้ว !",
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
  checkSchoolYearClass = (item) => {
    this.setState({}, async () => {
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: item,
      })
      let learningSubGroupData = await learning_sub_group_model.getLearningSubGroupBy({
        school_table_uuid: item,
      })
      this.setState({
        yearClassData: yearClassData.data,
        learningSubGroupData: learningSubGroupData.data,
      })
    })
  }

  render() {
    return (
      <>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/Subject">
            ข้อมูลวิชา
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลวิชา
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มข้อมูลวิชา"} className={"shadow-3"}>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        รหัสวิชา <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.subject_code || ""}
                        onChange={(e) => this.setState({ subject_code: e.target.value })}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ชื่อวิชา <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.subject_name || ""}
                        onChange={(e) => this.setState({ subject_name: e.target.value })}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ประเภทวิชา <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.subject_type}
                        options={this.state.enumSubjectType}
                        onChange={(e) => {
                          this.setState({
                            subject_type: e.target.value,
                          })
                        }}
                        optionLabel="name"
                        optionValue="id"
                        filter
                        placeholder="เลือกประเภทวิชา"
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
                        options={this.state.schoolData}
                        onChange={(e) => {
                          this.setState({ school_table_uuid: e.target.value })
                          this.checkSchoolYearClass(e.target.value)
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        placeholder="เลือกโรงเรียน"
                        filter
                        required
                        disabled={this.state.schoolData.length == 1}
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup className="p-fluid">
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        หน่วยกิต <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputNumber
                        inputid="locale-user"
                        style={{ height: "2.5rem" }}
                        className={"w-full"}
                        value={this.state.credit}
                        onValueChange={(e) => this.setState({ credit: e.target.value })}
                        minFractionDigits={1}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup className="p-fluid">
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        คาบ / ภาคเรียน
                      </label>
                      <InputNumber
                        inputid="locale-user"
                        style={{ height: "2.5rem" }}
                        className={"w-full"}
                        value={this.state.hour}
                        onValueChange={(e) => this.setState({ hour: e.target.value })}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        กลุ่มสาระการเรียนรู้{" "}<span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.learning_sub_group_table_uuid}
                        options={this.state.learningSubGroupData}
                        onChange={(e) => {
                          this.setState({
                            learning_sub_group_table_uuid: e.target.value,
                          })
                        }}
                        optionLabel="learning_sub_group_name"
                        optionValue="learning_sub_group_table_uuid"
                        filter
                        placeholder="เลือกกลุ่ม"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ระดับชั้น <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.year_class_table_uuid}
                        options={this.state.yearClassData}
                        onChange={(e) => {
                          this.setState({
                            year_class_table_uuid: e.target.value,
                          })
                        }}
                        optionLabel="year_class_name"
                        optionValue="year_class_table_uuid"
                        //showClear
                        filter
                        placeholder="เลือกระดับชั้น"
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        รายละเอียด
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          type="text"
                          rows={5}
                          cols={30}
                          value={this.state.description || ""}
                          onChange={(e) => this.setState({ description: e.target.value })}
                        />
                      </div>
                    </FormGroup>
                  </Col>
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
            <Button type="submit" severity="success" className={"m-1"} label="บันทึก" />
            <Link to="/subject">
              <Button type="" severity="danger" className={"m-1"} label="ยกเลิก" />
            </Link>
          </div>
        </form>
      </>
    )
  }
}

export default InsertComponent
