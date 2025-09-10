import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import {
  ActivityModel,
  SchoolModel,
  AcademicYearModel,
  TitleModel,
  YearClassModel,
} from "../../models/base"
import { Col, FormGroup, Input, Row } from "reactstrap"
const activity_model = new ActivityModel()
const school_model = new SchoolModel()
const academic_year_model = new AcademicYearModel()
const title_model = new TitleModel()
const year_class_model = new YearClassModel()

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
      let activity = await activity_model.getActivityById({
        activity_table_uuid: code,
      })
      let schoolData = await school_model.getSchoolBy()
      let titleData = await title_model.getTitleBy()
      let academicYearData = await academic_year_model.getAcademicYearBy()
      let year_class = await year_class_model.getYearClassBy({
        school_table_uuid: activity.data[0].school_table_uuid,
      })
      const {
        activity_table_uuid,
        activity_name,
        activity_type,
        school_table_uuid,
        academic_year_table_uuid,
        activity_level,
        hr_amount,
        activity_code,
      } = activity.data[0]
      this.setState({
        academicYearData: academicYearData.data,
        enumActivityType: titleData.eNum.enum_activity_type,
        schoolData: schoolData.data,
        activity: activity.data,
        activity_table_uuid,
        activity_name,
        activity_type,
        school_table_uuid,
        academic_year_table_uuid,
        activity_level,
        hr_amount,
        activity_code,
        year_class: year_class.data,
      })
      this.state.loading = false
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const activityObject = {
      activity_table_uuid: this.state.activity_table_uuid,
      activity_code: this.state.activity_code,
      activity_name: this.state.activity_name,
      activity_type: this.state.activity_type,
      activity_level: this.state.activity_level,
      hr_amount: this.state.hr_amount,
      school_table_uuid: this.state.school_table_uuid,
      academic_year_table_uuid: this.state.academic_year_table_uuid,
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
          const res = await activity_model.updateActivityById(activityObject)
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

  onSchoolChange = (e) => {
    const school_table_uuid = e
    this.setState({}, async () => {
      let academicYearData = await academic_year_model.getAcademicYearBy({
        school_table_uuid: school_table_uuid,
      })
      let year_class = await year_class_model.getYearClassBy({
        school_table_uuid: school_table_uuid,
      })
      this.setState({
        academicYearData: academicYearData.data,
        year_class: year_class.data,
      })
    })
  }

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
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
            to="/activity"
          >
            ข้อมูลกิจกรรมพัฒนาผู้เรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลกิจกรรมพัฒนาผู้เรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลกิจกรรมพัฒนาผู้เรียน"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รหัสประจำกิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.activity_code || ""}
                        onChange={(e) =>
                          this.setState({ activity_code: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อกิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.activity_name || ""}
                        onChange={(e) =>
                          this.setState({ activity_name: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ประเภทกิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.activity_type}
                        options={this.state.enumActivityType}
                        onChange={(e) =>
                          this.setState({ activity_type: e.target.value })
                        }
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกประเภทกิจกรรม"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชั่วโมง/ภาคเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.hr_amount || ""}
                        onChange={(e) =>
                          this.setState({ hr_amount: e.target.value })
                        }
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
                          this.onSchoolChange(e.target.value)
                          this.setState({
                            school_table_uuid: e.target.value,
                            academic_year_table_uuid: "",
                          })
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        placeholder="เลือกโรงเรียน"
                        //showClear
                        filter
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ระดับชั้น <span style={{ color: "red" }}>*</span>
                      </label>

                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.activity_level}
                        options={this.state.year_class}
                        onChange={(e) =>
                          this.setState({ activity_level: e.target.value })
                        }
                        optionLabel="year_class_name"
                        optionValue="year_class_table_uuid"
                        placeholder="เลือกระดับชั้น"
                        //showClear
                        filter
                        required
                        disabled={!this.state.school_table_uuid}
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
                        onChange={(e) =>
                          this.setState({
                            academic_year_table_uuid: e.target.value,
                          })
                        }
                        optionLabel={(option) =>
                          `${option.academic_year_name}/${option.academic_year_term}`
                        }
                        optionValue="academic_year_table_uuid"
                        placeholder="เลือกปีการศึกษา"
                        disabled={!this.state.school_table_uuid}
                        filter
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
            <Link to="/activity">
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
