import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, InputText } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import {
  ActivityModel,
  SchoolModel,
  AcademicYearModel,
  TitleModel,
  YearClassModel,
} from "../../models/base"
import { Col, FormGroup, Input, Row } from "reactstrap"
import { Loading } from "../../component/customComponent"
const activity_model = new ActivityModel()
const school_model = new SchoolModel()
const academic_year_model = new AcademicYearModel()
const title_model = new TitleModel()
const year_class_model = new YearClassModel()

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
      let academicYearData = await academic_year_model.getAcademicYearBy()
      let titleData = await title_model.getTitleBy()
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
            รายละเอียดข้อมูลกิจกรรมพัฒนาผู้เรียน
          </Typography>
        </Breadcrumbs>
        <Card
          title={"รายละเอียดข้อมูลกิจกรรมพัฒนาผู้เรียน"}
          className="shadow-3"
        >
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
                      onChange={(e) =>
                        this.setState({ school_table_uuid: e.target.value })
                      }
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
                      //showClear
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
      </>
    )
  }
}

export default DetailComponent
