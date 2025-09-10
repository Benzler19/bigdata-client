import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText, PickList, InputTextarea } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Enum, Loading } from "../../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap"
import { CurriculumModel, SubjectModel, SchoolModel, YearClassModel, SubjectTransModel, ActivityModel } from "../../../models"
const curriculum_model = new CurriculumModel()
const subject_model = new SubjectModel()
const school_model = new SchoolModel()
const subject_trans_model = new SubjectTransModel()
const year_class_model = new YearClassModel()
const activity_model = new ActivityModel()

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
      source: [],
      target: [],
      checkSource: [],
      checkTarget: [],
      deleteSource: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      let curriculumData = await curriculum_model.getCurriculumById({
        curriculum_table_uuid: code,
      })
      let subjectTransData = await subject_trans_model.getSubjectTransBy({
        curriculum_table_uuid: code,
      })
      let activity_data = await activity_model.getActivityBy({ year_class_table_uuid: curriculumData.data[0].year_class_table_uuid })
      //add activityname
      subjectTransData.data.forEach((item) => {
        if (item.subject_name === undefined || item.subject_name == null || item.subject_name == "") {
          const activity_find = activity_data.data.find((value) => value.activity_table_uuid == item.subject_table_uuid)
          if (activity_find) {
            item.subject_code = activity_find.activity_code
            item.subject_name = activity_find.activity_name
          }
        }
      })

      let subjectData = await subject_model.getSubjectBy({ year_class_table_uuid: curriculumData.data[0].year_class_table_uuid })

      activity_data.data.map((item) =>
        subjectData.data.push({
          subject_table_uuid: item.activity_table_uuid,
          subject_code: item.activity_code,
          subject_name: item.activity_name,
        })
      )
      let yearClassData = await year_class_model.getYearClassBy()
      let schoolData = await school_model.getSchoolBy()
      let target = subjectTransData.data
      let checkTarget = subjectTransData.data
      let checkSource = subjectData.data
      let source = subjectData.data
      this.checkSchoolYearClass(curriculumData.data[0].school_table_uuid)
      target.forEach((item1) => {
        checkSource.forEach((item2) => {
          if (item1.subject_table_uuid == item2.subject_table_uuid) {
            const indexToRemove = source.indexOf(item2)
            source.splice(indexToRemove, 1)
          }
        })
      })
      const { curriculum_table_uuid, curriculum_name, learning_sub_group_name, program, school_name, school_table_uuid, curriculum_year, term } =
        curriculumData.data[0]
      this.setState({
        activity_data:activity_data,
        checkSource,
        checkTarget,
        source,
        target,
        year_class_table_uuid: curriculumData.data[0].year_class_table_uuid || "",
        yearClassData: yearClassData.data,
        deleteSource: source,
        subjectTransData: subjectTransData.data,
        curriculumData: curriculumData.data,
        enumProgram: Enum.enum_program,
        enumTerm: Enum.enum_term,
        subjectData: subjectData.data,
        schoolData: schoolData.data,
        curriculum_table_uuid,
        curriculum_name,
        learning_sub_group_name,
        program,
        school_name,
        school_table_uuid,
        curriculum_year,
        term,
        loading: false,
      })
    })

  _onSubmit = async (e) => {
    e.preventDefault()
    const curriculumObject = {
      curriculum_table_uuid: this.state.curriculum_table_uuid,
      deleteSource: this.state.deleteSource,
      target: this.state.target,
      curriculum_name: this.state.curriculum_name,
      program: this.state.program,
      school_table_uuid: this.state.school_table_uuid,
      curriculum_year: this.state.curriculum_year,
      year_class_table_uuid: this.state.year_class_table_uuid,
      term: this.state.term,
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
          const res = await curriculum_model.updateCurriculumSchoolBudgetById(curriculumObject)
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

  _onChange = (event) => {
    this.setState({
      source: event.source,
      target: event.target,
      deleteSource: event.source,
    })
  }

  itemTemplate = (item) => {
    return (
      <div style={{ height: "1.5rem" }} className="p-0 p-picklist-item flex flex-wrap gap-2 align-items-center justify-content-between">
        <span style={{ alignItems: "left" }}>{item.subject_code}</span>
        <span style={{ display: "flex", marginLeft: "auto" }}>{item.subject_name}</span>
      </div>
    )
  }

  checkSchoolYearClass = (item) => {
    this.setState({ loading: true }, async () => {
      let {checkSource,source,target} = this.state
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: item,
      })
      let subjectData = await subject_model.getSubjectBy({
        year_class_table_uuid: yearClassData.data[0].year_class_table_uuid,
      })
      checkSource = subjectData.data
      source = subjectData.data
      target.forEach((item1) => {
        checkSource.forEach((item2) => {
          if (item1.subject_table_uuid == item2.subject_table_uuid) {
            const indexToRemove = source.indexOf(item2)
            source.splice(indexToRemove, 1)
          }
        })
      })
      this.setState({
        yearClassData: yearClassData.data,
        loading: false,
      })
    })
  }

  checkYearClass = (item) => {
    this.setState({ loading: true }, async () => {
      let {checkSource,source,target,activity_data} = this.state
      let subjectData = await subject_model.getSubjectBy({
        year_class_table_uuid: item,
      })
      activity_data.data.map((item) =>
      subjectData.data.push({
        subject_table_uuid: item.activity_table_uuid,
        subject_code: item.activity_code,
        subject_name: item.activity_name,
      })
    )
      checkSource = subjectData.data
      source = subjectData.data
      target.forEach((item1) => {
        checkSource.forEach((item2) => {
          if (item1.subject_table_uuid == item2.subject_table_uuid) {
            const indexToRemove = source.indexOf(item2)
            source.splice(indexToRemove, 1)
          }
        })
      })
      this.setState({
        checkSource,
        subjectData: subjectData.data,
        source: subjectData.data,
        loading: false,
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
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/curriculum">
            ข้อมูลหลักสูตรแผนการเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลหลักสูตรแผนการเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลหลักสูตรแผนการเรียน"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ชื่อหลักสูตร <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputTextarea
                        autoResize
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.curriculum_name || ""}
                        onChange={(e) =>
                          this.setState({
                            curriculum_name: e.target.value,
                          })
                        }
                        placeholder="เช่น โครงสร้างหลักสูตรชั้นปีหลักสูตรสถานศึกษา โรงเรียนปราสาทวิทยาคม พุทธศักราช 2565 ระดับชั้นมัธยมศึกษาปีที่ 6 (แผนการเรียศิลปะ - การงานอาชีพ)"
                        rows={8}
                        cols={30}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        แผนการเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.program}
                        options={this.state.enumProgram}
                        onChange={(e) => {
                          this.setState({
                            program: e.target.value,
                          })
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกแผน"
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
                          this.checkSchoolYearClass(e.target.value)
                          this.setState({ school_table_uuid: e.target.value })
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        //showClear
                        placeholder="เลือกโรงเรียน"
                        filter
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ปี จัดหลักสูตร <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.curriculum_year || ""}
                        onChange={(e) =>
                          this.setState({
                            curriculum_year: e.target.value,
                          })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ภาคการเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.term}
                        options={this.state.enumTerm}
                        onChange={(e) => {
                          this.setState({
                            term: e.target.value,
                          })
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกภาคการเรียน "
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Card>
          <Card title="จัดวิชาหลักสูตร" className="mt-4 shadow-3">
            <Row>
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
                      this.checkYearClass(e.target.value)
                      this.setState({ year_class_table_uuid: e.target.value })
                    }}
                    optionLabel="year_class_name"
                    optionValue="year_class_table_uuid"
                    //showClear
                    placeholder="เลือกระดับชั้น"
                    required
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={12}>
                    <PickList
                      source={this.state.source}
                      target={this.state.target}
                      onChange={this._onChange}
                      sourceHeader="วิชาทั้งหมด"
                      targetHeader="วิชาที่เลือก"
                      sourceStyle={{ height: "300px" }}
                      targetStyle={{ height: "300px" }}
                      itemTemplate={this.itemTemplate}
                      sourceFilterPlaceholder="ชื่อวิชา"
                      targetFilterPlaceholder="ชื่อวิชา"
                      filter
                      filterBy="subject_name"
                      showTargetControls={false}
                      showSourceControls={false}
                    />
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
            <Link to="/curriculum">
              <Button type="" severity="danger" className={"m-1"} label="ย้อนกลับ" />
            </Link>
          </div>
        </form>
      </>
    )
  }
}

export default UpdateComponent
