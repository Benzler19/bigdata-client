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
  Calendar,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import dateFormat from "../../utils/date-format"
import { Col, FormGroup, Input, Row } from "reactstrap"
import {
  OnetModel,
  SchoolModel,
  TitleModel,
  StaffModel,
  AcademicYearModel,
  YearClassModel,
  GpaModel
} from "../../models/base"
const onet_model = new OnetModel()
const academic_year_model = new AcademicYearModel()
const school_model = new SchoolModel()
const title_model = new TitleModel()
const year_class_model = new YearClassModel()
const staff_model = new StaffModel()
const gpa_model = new GpaModel()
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
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      let gpa_data = await gpa_model.getGpaById({
        gpa_table_uuid: code,
      })
      let academic_year = await academic_year_model.getAcademicYearBy()
      let schoolData = await school_model.getSchoolBy()
      const {
        gpa_table_uuid,
        gpa,
        school_table_uuid,
        academic_year_table_uuid
      } = gpa_data.data[0]
      this.setState({
        schoolData: schoolData.data,
        academic_year: academic_year.data,
        gpa_data : gpa_data.data,
        gpa_table_uuid,
        gpa,
        school_table_uuid,
        academic_year_table_uuid
      })
      this.state.loading = false
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const gpaObject = {
      gpa: this.state.gpa,
      school_table_uuid: this.state.school_table_uuid,
      academic_year_table_uuid: this.state.academic_year_table_uuid,
      gpa_table_uuid: this.state.gpa_table_uuid,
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
          const res = await gpa_model.updateGpaById(gpaObject)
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
      let year_class = await year_class_model.getYearClassBy({
        school_table_uuid: item,
      })
      this.setState({
        year_class: year_class.data,
      })
    })
  }

  render() {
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
            to="/onet-gpa"
          >
            ข้อมูล ONET/GPA
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
          แก้ไขข้อมูล GPA
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูล GPA"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={4}>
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
                          this.checkSchoolYearClass(e.target.value)
                          this.setState({
                            school_table_uuid: e.target.value,
                          })
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        //showClear
                        filter
                        placeholder="เลือกโรงเรียน"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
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
                        options={this.state.academic_year}
                        onChange={(e) => {
                          this.setState({
                            academic_year_table_uuid: e.target.value,
                          })
                        }}
                        optionLabel={(option) =>
                          `${option.academic_year_name}/${option.academic_year_term}`
                        }
                        optionValue="academic_year_table_uuid"
                        //showClear
                        filter
                        placeholder="เลือกปีการศึกษา"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        คะแนน GPA เฉลี่ย  <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.gpa || ""}
                          onChange={(e) =>
                            this.setState({
                              gpa: e.target.value,
                            })
                          }
                          required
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
              marginTop: "2rem",
              justifyContent: "end",
            }}
          >
            <Button
              type="submit"
              severity="success"
              className={"m-1"}
              label="บันทึก"
            />
            <Link to="/onet-gpa">
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
              />
            </Link>
          </div>
        </form>
      </>
    )
  }
}

export default UpdateComponent
