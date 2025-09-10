import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText, InputTextarea, InputNumber } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap"
import { SubjectModel, LearningSubGroupModel, SchoolModel, YearClassModel, TitleModel } from "../../models/base"
const subject_model = new SubjectModel()
const learning_sub_group_model = new LearningSubGroupModel()
const school_model = new SchoolModel()
const year_class_model = new YearClassModel()
const title_model = new TitleModel()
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

      subject_type: 1,
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      let subject = await subject_model.getSubjectById({
        subject_table_uuid: code,
      })
      let learningSubGroupData = await learning_sub_group_model.getLearningSubGroupBy()
      let schoolData = await school_model.getSchoolBy()
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: subject.data[0].school_table_uuid,
      })
      let titleData = await title_model.getTitleBy()
      const {
        subject_table_uuid,
        subject_code,
        subject_name,
        subject_type,
        credit,
        school_table_uuid,
        year_class_table_uuid,
        learning_sub_group_table_uuid,
        description,
        hour,
      } = subject.data[0]
      this.setState({
        hour,
        yearClassData: yearClassData.data,
        learningSubGroupData: learningSubGroupData.data,
        enumSubjectType: titleData.eNum.enum_subject_type,
        schoolData: schoolData.data,
        subject: subject.data,
        subject_table_uuid,
        year_class_table_uuid,
        subject_code,
        subject_name,
        subject_type,
        credit,
        school_table_uuid,
        learning_sub_group_table_uuid,
        description,
        loading: false,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const SubjectObject = {
      hour: this.state.hour,
      year_class_table_uuid: this.state.year_class_table_uuid,
      subject_table_uuid: this.state.subject_table_uuid,
      subject_code: this.state.subject_code,
      subject_name: this.state.subject_name,
      subject_type: this.state.subject_type,
      school_table_uuid: this.state.school_table_uuid,
      learning_sub_group_table_uuid: this.state.learning_sub_group_table_uuid,
      credit: this.state.credit,
      description: this.state.description,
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
          const res = await subject_model.updateSubjectById(SubjectObject)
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

  checkSchoolYearClass = (item) => {
    this.setState({}, async () => {
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: item,
      })
      this.setState({
        yearClassData: yearClassData.data,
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
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/subject">
            ข้อมูลวิชา
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลวิชา
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลวิชา"} className="shadow-3">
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
        {/* <Card title={"ข้อมูลครูผู้สอน"} className={"mt-4"}>
          <Row>
            <DataTable
              value={this.state?.subject}
              tableStyle={{ minWidth: "50rem" }}
              paginator
              rows={10}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column field="subject_code" header="ชื่อครูผู้สอน"></Column>
              <Column
                field=""
                header="จัดการ"
                style={{ minWidth: "6rem" }}
                body={editBodyTemplate}
              />
            </DataTable>
          </Row>
        </Card> */}
      </>
    )
  }
}

export default UpdateComponent
