import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
  MultiSelect,
  Dialog,
  InputTextarea,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import {
  AnnounceOfBecModel,
  SchoolModel,
  SchoolGroupModel,
  LessonLearnedModel,
  AcademicYearModel,
  TitleModel,
} from "../../../models/base"
import { UploadModel } from "../../../models/upload"
import { Col, FormGroup, Input, Row } from "reactstrap"
const lesson_learned_model = new LessonLearnedModel()
const school_model = new SchoolModel()
const school_group_model = new SchoolGroupModel()
const academic_year_model = new AcademicYearModel()
const upload_model = new UploadModel()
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
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      let schoolData = await school_model.getSchoolBy()
      let titleData = await title_model.getTitleBy()
      let academicYearData = await academic_year_model.getAcademicYearBy()
      let lessonLearnedData = await lesson_learned_model.getLessonLearnedById({
        lesson_learned_table_uuid: code,
      })
      console.log("lessonLearnedData :>> ", lessonLearnedData)
      const {
        lesson_learned_table_uuid,
        les_lear_name,
        les_lear_type,
        academic_year_table_uuid,
        school_table_uuid,
        file_name,
        file_type,
        file_size,
        file_owner,
        school_group_name,
        school_group_table_uuid,
      } = lessonLearnedData.data[0]
      this.setState({
        lessonLearnedData: lessonLearnedData.data,
        schoolData: schoolData.data,
        eNumLesLearType: titleData.eNum.enum_les_lear_type,
        lesson_learned_table_uuid,
        les_lear_name,
        les_lear_type,
        academic_year_table_uuid,
        school_table_uuid,
        file_name,
        file_type,
        file_size,
        file_owner,
        school_group_name,
        school_group_table_uuid,
        academicYearData: academicYearData.data,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const lessonLearnedObject = {
      lesson_learned_table_uuid: this.state.lesson_learned_table_uuid,
      les_lear_name: this.state.les_lear_name,
      les_lear_type: this.state.les_lear_type,
      academic_year_table_uuid: this.state.academic_year_table_uuid,
      file: this.state.file,
      file_type: this.state.file_type,
      file_name: this.state.file_name,
      file_size: this.state.file_size,
      file_owner: username,
      school_table_uuid: this.state.school_table_uuid,
      update_by: username,
    }
    console.log("lessonLearnedObject :>> ", lessonLearnedObject)
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันบันทึกรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await lesson_learned_model.updateLessonLearnedById(
            lessonLearnedObject
          )
          const res_upload = await upload_model.insertUpload(this.state.file)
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

  checkSchoolGroup = (e) => {
    this.setState({ loading: true }, async () => {
      let schoolCheck = await school_model.getSchoolById({
        school_table_uuid: e,
      })
      let schoolGroupData = await school_group_model.getSchoolGroupById({
        school_group_table_uuid: schoolCheck.data[0].school_group_table_uuid,
      })
      const { school_group_name } = schoolGroupData.data[0]
      let academicYearData = await academic_year_model.getAcademicYearBy({
        school_table_uuid: e,
      })
      this.setState({
        school_group_name,
        academicYearData: academicYearData.data,
      })
    })
  }

  handleFileUpload = (event) => {
    if (event.target.files[0]) {
      const files = event.target.files[0]
      const fileSizeMB = (files.size / (1024 * 1024)).toFixed(2)
      const formdata = new FormData()
      const newName = Date.now() + "-" + files.name
      formdata.append("file", files, encodeURIComponent(newName)) //ชื่อไฟล์ เข้ารหัส
      this.setState({
        file_name: newName,
        file_type: files.type,
        file: formdata,
        file_size: fileSizeMB,
      })
    } else {
      this.setState({
        file_name: "",
        file_type: "",
        file: "",
        file_size: "",
      })
    }
  }
  downloadFile = async () => {
    let nameFile = this.state.file_name;
    const fileLoad = await upload_model.getUpload(nameFile)
  };
  render() {
    const ftDownloadFile = () => {
      if (this.state.file_name) {
        return (
          this.state.file_name && (
            <div className="card flex justify-content-center">
              <Button
                label="ดาวน์โหลดไฟล์"
                style={{ height: "2.5rem" }}
                className={" p-inputtext-sm col-12"}
                icon="pi pi-download"
                severity="success"
                onClick={this.downloadFile}
              />
            </div>
          )
        )
      } else {
        return (
          true && (
            <div className="card flex justify-content-center">
              <Button
                label="ดาวน์โหลดไฟล์"
                style={{ height: "2.5rem" }}
                className={" p-inputtext-sm col-12"}
                icon="pi pi-download"
                severity="success"
                onClick={this.downloadFile}
                disabled
              />
            </div>
          )
        )
      }
    }
    return (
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
            to="/report/lesson-learned"
          >
            รายงานการถอดบทเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขรายงานการถอดบทเรียน
          </Typography>
        </Breadcrumbs>

        <Card title={"แก้ไขรายงานการถอดบทเรียน"} className={"shadow-3"}>
          <Row>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อรายงาน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.les_lear_name || ""}
                      onChange={(e) =>
                        this.setState({ les_lear_name: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ประเภทโครงการ <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.les_lear_type}
                      options={this.state.eNumLesLearType}
                      onChange={(e) => {
                        this.setState({ les_lear_type: e.target.value })
                      }}
                      optionLabel="name"
                      optionValue="id"
                      placeholder="เลือกประเภทโครงการ"
                      //showClear
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      โรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.school_table_uuid}
                      options={this.state.schoolData}
                      onChange={(e) => {
                        this.setState({ school_table_uuid: e.target.value })
                        this.checkSchoolGroup(e.target.value)
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      placeholder="เลือกโรงเรียน"
                      //showClear
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      กลุ่มโรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.school_group_name || ""}
                      onChange={(e) =>
                        this.setState({
                          school_group_table_uuid: e.target.value,
                        })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ปีการศึกษา <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.academic_year_table_uuid}
                      options={this.state.academicYearData}
                      onChange={(e) => {
                        this.setState({
                          academic_year_table_uuid: e.target.value,
                        })
                      }}
                      optionLabel="academic_year_name"
                      optionValue="academic_year_table_uuid"
                      placeholder="เลือกปีการศึกษา"
                      //showClear
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ประเภทไฟล์ที่เก็บ
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.file_type || ""}
                      onChange={(e) =>
                        this.setState({ file_type: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อไฟล์
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.file_name || ""}
                      onChange={(e) =>
                        this.setState({ file_name: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ขนาดไฟล์ (MB)
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.file_size || ""}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ดาวน์โหลดไฟล์
                    </label>
                    {ftDownloadFile()}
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
          <Link to="/report/lesson-learned">
            <Button
              type=""
              severity="danger"
              className={"m-1"}
              label="ย้อนกลับ"
            />
          </Link>
        </div>
      </>
    )
  }
}

export default InsertComponent
