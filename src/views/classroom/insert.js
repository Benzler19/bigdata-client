import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText, InputTextarea, Toast } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { ClassroomModel, StaffModel, TitleModel, YearClassModel, SchoolModel } from "../../models"
import { Col, FormGroup, Row } from "reactstrap"
const classroom_model = new ClassroomModel()
const staff_model = new StaffModel()
const title_model = new TitleModel()
const year_class_model = new YearClassModel()
const school_model = new SchoolModel()
let user_local = localStorage.getItem("session-user")
let check_school_table_uuid = localStorage.getItem("check_school_table_uuid")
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
      program: "",
      school_table_uuid: "",
      year_class_table_uuid: "",
      classroom_table_uuid: "",
      staff_table_uuid: "",
      school: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let school = await school_model.getSchoolBy()
      let classroom = await classroom_model.getClassroomBy()
      let titleData = await title_model.getTitleBy()
      if(school.data.length == 1){
        let yearClassData = await year_class_model.getYearClassBy({
          school_table_uuid: school.data[0].school_table_uuid,
        })
        let staff = await staff_model.getStaffBy({
          school_table_uuid: school.data[0].school_table_uuid,
        }) 
        this.setState({
          yearClassData: yearClassData.data,
          staff: staff.data,
        })
      }
      this.setState({
        enumProgram: titleData.eNum.enum_program,
        classroom: classroom.data,
        school: school.data,
        school_table_uuid: (school.data.length == 1 ? school.data[0].school_table_uuid : ""),
      })
    })

    // checkDuplicate = async (e) => {
    //   this.setState({ loading: true }, async () => {
    //     let classroom = await classroom_model.checkClassRoom({ classroom_name: e,school_table_uuid: check_school_table_uuid})
    //     if (classroom.data.length > 0) {
    //       this.toast.show({ severity: "warn", summary: "ชื่อห้องเรียนซ้ำ", detail: "กรุณาใช้ห้องเรียนอื่น", life: 3000 })
    //       this.setState({ classroom_name: "" })
    //     }
    //   })
    //   this.setState({ loading: false })
    // }

  _onSubmit = (e) => {
    e.preventDefault()
    const classroomObject = {
      classroom_name: this.state.classroom_name,
      classroom_code: this.state.classroom_code,
      staff_table_uuid: this.state.staff_table_uuid,
      staff_table_uuid_2: this.state.staff_table_uuid_2,
      school_table_uuid: this.state.school_table_uuid,
      program: this.state.program,
      description: this.state.description,
      create_by: username,
      year_class_table_uuid: this.state.year_class_table_uuid,
      classroom_table_uuid: this.state.classroom_table_uuid,
    }
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await classroom_model.insertClassroom(classroomObject)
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
      let staff = await staff_model.getStaffBy({
        school_table_uuid: item,
      })
      this.setState({
        yearClassData: yearClassData.data,
        staff: staff.data,
      })
    })
  }

  render() {
    return (
      <>
      <Toast ref={(el) => (this.toast = el)} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/classroom">
            ข้อมูลห้องเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลห้องเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มข้อมูลห้องเรียน"}>
            <Row>
              <Col md={6}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label>
                        ชื่อห้องเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        placeholder="ชื่อห้องเรียน"
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.classroom_name || ""}
                        onChange={(e) => this.setState({ classroom_name: e.target.value })}
                        // onBlur={(e) => this.checkDuplicate(e.target.value)}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label>
                        โรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.school_table_uuid}
                        options={this.state.school}
                        onChange={(e) => {
                          this.checkSchoolYearClass(e.target.value)
                          this.setState({
                            school_table_uuid: e.target.value,
                          })
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        placeholder="เลือกโรงเรียน"
                        //showClear
                        filter
                        required
                        disabled={this.state.school.length == 1}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label>
                        แผนการเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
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
                        placeholder="เลือกแผนการเรียน"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label>รายละเอียด</label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          type="text"
                          rows={5}
                          cols={30}
                          value={this.state.description || ""}
                          onChange={(e) =>
                            this.setState({
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={6}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label>
                        รหัสห้อง
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <InputText
                        type="text"
                        placeholder="รหัสห้อง"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.classroom_code || ""}
                        onChange={(e) => this.setState({ classroom_code: e.target.value })}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label>
                        ชั้นเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <Dropdown
                        value={this.state.year_class_table_uuid}
                        onChange={(e) => {
                          this.setState({
                            year_class_table_uuid: e.target.value,
                          })
                        }}
                        options={this.state.yearClassData}
                        optionLabel="year_class_name"
                        optionValue="year_class_table_uuid"
                        placeholder="เลือกชั้นเรียน"
                        className=" p-inputtext-sm col-12 p-0"
                        style={{ height: "2.5rem" }}
                        filter
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label>
                        ครูประจำชั้น 1 <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <Dropdown
                        value={this.state.staff_table_uuid}
                        onChange={(e) => {
                          this.setState({ staff_table_uuid: e.target.value })
                        }}
                        options={this.state.staff}
                        optionLabel={(option) => `${option.first_name} ${option.last_name}`}
                        optionValue="staff_table_uuid"
                        placeholder="ครูประจำชั้น"
                        className=" p-inputtext-sm col-12 p-0"
                        style={{ height: "2.5rem" }}
                        filter
                        required
                        showClear
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label>
                        ครูประจำชั้น 2
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <Dropdown
                        value={this.state.staff_table_uuid_2}
                        onChange={(e) => {
                          this.setState({ staff_table_uuid_2: e.target.value })
                        }}
                        options={this.state.staff}
                        optionLabel={(option) => `${option.first_name} ${option.last_name}`}
                        optionValue="staff_table_uuid"
                        placeholder="ครูประจำชั้น"
                        className=" p-inputtext-sm col-12 p-0"
                        style={{ height: "2.5rem" }}
                        filter
                        showClear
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
            <Button type="submit" severity="success" className={"m-1"} label="บันทึก" />
            <Link to="/classroom">
              <Button type="" severity="danger" className={"m-1"} label="ยกเลิก" />
            </Link>
          </div>
        </form>
      </>
    )
  }
}

export default InsertComponent
