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
} from "../../models/base"
const onet_model = new OnetModel()
const academic_year_model = new AcademicYearModel()
const school_model = new SchoolModel()
const title_model = new TitleModel()
const year_class_model = new YearClassModel()
const staff_model = new StaffModel()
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
      let onet = await onet_model.getOnetById({
        onet_table_uuid: code,
      })
      let year_class = await year_class_model.getYearClassBy({
        school_table_uuid: onet.data[0].school_table_uuid,
      })
      let academic_year = await academic_year_model.getAcademicYearBy()
      let schoolData = await school_model.getSchoolBy()
      const {
        onet_table_uuid,
        onet_gpa,
        onet_thai_m3,
        onet_math_m3,
        onet_science_m3,
        onet_english_m3,
        onet_thai_province_m3,
        onet_math_province_m3,
        onet_science_province_m3,
        onet_english_province_m3,
        onet_thai_affiliation_m3,
        onet_math_affiliation_m3,
        onet_science_affiliation_m3,
        onet_english_affiliation_m3,
        onet_thai_country_m3,
        onet_math_country_m3,
        onet_science_country_m3,
        onet_english_country_m3,
        onet_thai_province_m6,
        onet_math_province_m6,
        onet_science_province_m6,
        onet_english_province_m6,
        onet_social_province_m6,
        onet_thai_affiliation_m6,
        onet_math_affiliation_m6,
        onet_science_affiliation_m6,
        onet_english_affiliation_m6,
        onet_social_affiliation_m6,
        onet_thai_country_m6,
        onet_math_country_m6,
        onet_science_country_m6,
        onet_english_country_m6,
        onet_social_country_m6,
        onet_thai_m6,
        onet_math_m6,
        onet_science_m6,
        onet_english_m6,
        onet_social_m6,
        school_table_uuid,
        academic_year_table_uuid,
        year_class_table_uuid,
        year_class_name,
      } = onet.data[0]
      this.setState({
        schoolData: schoolData.data,
        academic_year: academic_year.data,
        onet_table_uuid,
        onet: onet.data,
        onet_gpa,
        onet_thai_m3,
        onet_math_m3,
        onet_science_m3,
        onet_english_m3,
        onet_thai_province_m3,
        onet_math_province_m3,
        onet_science_province_m3,
        onet_english_province_m3,
        onet_thai_affiliation_m3,
        onet_math_affiliation_m3,
        onet_science_affiliation_m3,
        onet_english_affiliation_m3,
        onet_thai_country_m3,
        onet_math_country_m3,
        onet_science_country_m3,
        onet_english_country_m3,
        onet_thai_province_m6,
        onet_math_province_m6,
        onet_science_province_m6,
        onet_english_province_m6,
        onet_social_province_m6,
        onet_thai_affiliation_m6,
        onet_math_affiliation_m6,
        onet_science_affiliation_m6,
        onet_english_affiliation_m6,
        onet_social_affiliation_m6,
        onet_thai_country_m6,
        onet_math_country_m6,
        onet_science_country_m6,
        onet_english_country_m6,
        onet_social_country_m6,
        onet_thai_m6,
        onet_math_m6,
        onet_science_m6,
        onet_english_m6,
        onet_social_m6,
        school_table_uuid,
        academic_year_table_uuid,
        year_class_table_uuid,
        year_class: year_class.data,
        year_class_name,
      })
      this.state.loading = false
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const onetObject = {
      onet_gpa: this.state.onet_gpa,
      onet_thai_m3: this.state.onet_thai_m3,
      onet_math_m3: this.state.onet_math_m3,
      onet_science_m3: this.state.onet_science_m3,
      onet_english_m3: this.state.onet_english_m3,

      onet_thai_province_m3: this.state.onet_thai_province_m3,
      onet_math_province_m3: this.state.onet_math_province_m3,
      onet_science_province_m3: this.state.onet_science_province_m3,
      onet_english_province_m3: this.state.onet_english_province_m3,

      onet_thai_affiliation_m3: this.state.onet_thai_affiliation_m3,
      onet_math_affiliation_m3: this.state.onet_math_affiliation_m3,
      onet_science_affiliation_m3: this.state.onet_science_affiliation_m3,
      onet_english_affiliation_m3: this.state.onet_english_affiliation_m3,

      onet_thai_country_m3: this.state.onet_thai_country_m3,
      onet_math_country_m3: this.state.onet_math_country_m3,
      onet_science_country_m3: this.state.onet_science_country_m3,
      onet_english_country_m3: this.state.onet_english_country_m3,

      onet_thai_m6: this.state.onet_thai_m6,
      onet_math_m6: this.state.onet_math_m6,
      onet_science_m6: this.state.onet_science_m6,
      onet_english_m6: this.state.onet_english_m6,
      onet_social_m6: this.state.onet_social_m6,

      onet_thai_province_m6: this.state.onet_thai_province_m6,
      onet_math_province_m6: this.state.onet_math_province_m6,
      onet_science_province_m6: this.state.onet_science_province_m6,
      onet_english_province_m6: this.state.onet_english_province_m6,
      onet_social_province_m6: this.state.onet_social_province_m6,

      onet_thai_affiliation_m6: this.state.onet_thai_affiliation_m6,
      onet_math_affiliation_m6: this.state.onet_math_affiliation_m6,
      onet_science_affiliation_m6: this.state.onet_science_affiliation_m6,
      onet_english_affiliation_m6: this.state.onet_english_affiliation_m6,
      onet_social_affiliation_m6: this.state.onet_social_affiliation_m6,

      onet_thai_country_m6: this.state.onet_thai_country_m6,
      onet_math_country_m6: this.state.onet_math_country_m6,
      onet_science_country_m6: this.state.onet_science_country_m6,
      onet_english_country_m6: this.state.onet_english_country_m6,
      onet_social_country_m6: this.state.onet_social_country_m6,

      school_table_uuid: this.state.school_table_uuid,
      academic_year_table_uuid: this.state.academic_year_table_uuid,
      year_class_table_uuid: this.state.year_class_table_uuid,
      onet_table_uuid: this.state.onet_table_uuid,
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
          const res = await onet_model.updateOnetById(onetObject)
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
    console.log('onet.data[0]',this.state.onet)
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
            to="/onet"
          >
            ข้อมูล ONET
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
          แก้ไขข้อมูล ONET
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูล ONET"} className="shadow-3">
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
                        ระดับชั้น <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.year_class_name}
                        options={
                          this.state.year_class
                            ? this.state.year_class.filter(
                                (item) =>
                                  item.year_class_name == "ม.3" ||
                                  item.year_class_name == "ม.6"  ||
                                  item.year_class_name == "มัธยมศึกษาปีที่ 3" || 
                                  item.year_class_name == "มัธยมศึกษาปีที่ 6"
                              )
                            : []
                        }
                        onChange={(e) => {
                          const selectedYearClass = this.state.year_class.find(
                            (item) => item.year_class_name === e.target.value
                          )
                          if (selectedYearClass) {
                            this.setState({
                              year_class_name: e.target.value,
                              year_class_table_uuid:
                                selectedYearClass.year_class_table_uuid,
                            })
                          }
                        }}
                        optionLabel="year_class_name"
                        optionValue="year_class_name"
                        filter
                        placeholder="เลือกระดับชั้น"
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Card>
          {this.state.year_class_name == "ม.3" || this.state.year_class_name === "มัธยมศึกษาปีที่ 3"  && (
            <Card title={"มัธยมศึกษาที่ 3"} className="shadow-3 mt-3">
              <span className="text-2xl font-bold">ระดับโรงเรียน</span>
              <Row className="p-2">
                <Col md={12}>
                  <Row>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาภาษาไทย
                        </label>
                        <InputText
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_thai_m3 || ""}
                          placeholder="กรุณาระบุตัวเลข"
                          onChange={(e) =>
                            this.setState({ onet_thai_m3: e.target.value })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาคณิตศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_math_m3 || ""}
                          onChange={(e) =>
                            this.setState({ onet_math_m3: e.target.value })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาวิทยาศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_science_m3 || ""}
                          onChange={(e) =>
                            this.setState({ onet_science_m3: e.target.value })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาอังกฤษ
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_english_m3 || ""}
                          onChange={(e) =>
                            this.setState({ onet_english_m3: e.target.value })
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <span className="text-2xl font-bold">ระดับจังหวัด</span>
              <Row className="p-2">
                <Col md={12}>
                  <Row>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาภาษาไทย
                        </label>
                        <InputText
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_thai_province_m3 || ""}
                          placeholder="กรุณาระบุตัวเลข"
                          onChange={(e) =>
                            this.setState({
                              onet_thai_province_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาคณิตศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_math_province_m3 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_math_province_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาวิทยาศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_science_province_m3 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_science_province_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาอังกฤษ
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_english_province_m3 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_english_province_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <span className="text-2xl font-bold">ระดับสังกัด</span>
              <Row className="p-2">
                <Col md={12}>
                  <Row>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาภาษาไทย
                        </label>
                        <InputText
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_thai_affiliation_m3 || ""}
                          placeholder="กรุณาระบุตัวเลข"
                          onChange={(e) =>
                            this.setState({
                              onet_thai_affiliation_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาคณิตศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_math_affiliation_m3 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_math_affiliation_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาวิทยาศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_science_affiliation_m3 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_science_affiliation_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาอังกฤษ
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_english_affiliation_m3 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_english_affiliation_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <span className="text-2xl font-bold">ระดับประเทศ</span>
              <Row className="p-2">
                <Col md={12}>
                  <Row>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาภาษาไทย
                        </label>
                        <InputText
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_thai_country_m3 || ""}
                          placeholder="กรุณาระบุตัวเลข"
                          onChange={(e) =>
                            this.setState({
                              onet_thai_country_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาคณิตศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_math_country_m3 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_math_country_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาวิทยาศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_science_country_m3 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_science_country_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาอังกฤษ
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_english_country_m3 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_english_country_m3: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Card>
          )}
          {this.state.year_class_name == "ม.6" || this.state.year_class_name == "มัธยมศึกษาปีที่ 6" && (
            <Card title={"มัธยมศึกษาที่ 6"} className="shadow-3 mt-3">
              <span className="text-2xl font-bold">ระดับโรงเรียน</span>
              <Row className="p-2">
                <Col md={12}>
                  <Row>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาภาษาไทย
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_thai_m6 || ""}
                          onChange={(e) =>
                            this.setState({ onet_thai_m6: e.target.value })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาคณิตศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_math_m6 || ""}
                          onChange={(e) =>
                            this.setState({ onet_math_m6: e.target.value })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาวิทยาศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_science_m6 || ""}
                          onChange={(e) =>
                            this.setState({ onet_science_m6: e.target.value })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาอังกฤษ
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_english_m6 || ""}
                          onChange={(e) =>
                            this.setState({ onet_english_m6: e.target.value })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          สังคมศึกษา
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_social_m6 || ""}
                          onChange={(e) =>
                            this.setState({ onet_social_m6: e.target.value })
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <span className="text-2xl font-bold">ระดับจังหวัด</span>
              <Row className="p-2">
                <Col md={12}>
                  <Row>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาภาษาไทย
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_thai_province_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_thai_province_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาคณิตศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_math_province_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_math_province_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาวิทยาศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_science_province_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_science_province_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาอังกฤษ
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_english_province_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_english_province_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          สังคมศึกษา
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_social_province_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_social_province_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <span className="text-2xl font-bold">ระดับสังกัด</span>
              <Row className="p-2">
                <Col md={12}>
                  <Row>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาภาษาไทย
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_thai_affiliation_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_thai_affiliation_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาคณิตศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_math_affiliation_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_math_affiliation_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาวิทยาศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_science_affiliation_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_science_affiliation_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาอังกฤษ
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_english_affiliation_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_english_affiliation_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          สังคมศึกษา
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_social_affiliation_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_social_affiliation_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <span className="text-2xl font-bold">ระดับประเทศ</span>
              <Row className="p-2">
                <Col md={12}>
                  <Row>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาภาษาไทย
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_thai_country_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_thai_country_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาคณิตศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_math_country_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_math_country_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาวิทยาศาสตร์
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_science_country_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_science_country_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วิชาอังกฤษ
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_english_country_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_english_country_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          สังคมศึกษา
                        </label>
                        <InputText
                          placeholder="กรุณาระบุตัวเลข"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.onet_social_country_m6 || ""}
                          onChange={(e) =>
                            this.setState({
                              onet_social_country_m6: e.target.value,
                            })
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Card>
          )}

      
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
