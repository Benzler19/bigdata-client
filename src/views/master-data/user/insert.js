import React from "react"

import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText, InputTextarea, Toast } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Col, FormGroup, Row } from "reactstrap"
import { RoleModel, UserModel,SchoolModel, StaffModel, StudentModel } from "../../../models"
import { Loading,Enum } from "../../../component/customComponent"
const user_model = new UserModel()
const role_model = new RoleModel()
const school_model = new SchoolModel()
const student_model = new StudentModel()
const staff_model = new StaffModel()
let user_local = localStorage.getItem("session-user")
const { username, role_id, school_table_uuid } = JSON.parse(user_local)
class Insert extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      news: [],
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      school_table_uuid: "",
      checkdropdown: true,
      role_name: "",
    }
  }

  async componentDidMount() {
    this._fetchData()
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let roleData = await role_model.getRoleBy()
      let school = await school_model.getSchoolBy()
      let role_filter = roleData.data?.filter(item => item.role_id >= 4 && item.role_id != 7 )
      let role_user = this.props.USER.role_id
      this.setState({
        roleData: role_user == 7 ?roleData.data:role_filter,
        school: school.data,
        eNumUserStatus: Enum.enum_user_status,
        loading: false,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const userObject = {
      username: this.state.username,
      password: this.state.password,
      role_id: this.state.role_id,
      user_status: this.state.user_status,
      description: this.state.description,
      school_table_uuid: school_table_uuid ? school_table_uuid : this.state.school_table_uuid,
      user_selected: this.state.user_selected,
      create_by: username,
    }
    if (this.checkSubmit()) {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันเพิ่มรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await user_model.insertUser(userObject)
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
  }
  checkSubmit = () => {
    let {  user_selected, role_id, username, password } = this.state
    if (username === "" || username === undefined) {
      this.toast.show({ severity: "warn", summary: "โปรดกรอกข้อมูลให้ครบถ้วน", detail: "โปรดกรอกชื่อผู้ใช้งาน", life: 3000 })
      return false
    }
    if (password === "" || password === undefined) {
      this.toast.show({ severity: "warn", summary: "โปรดกรอกข้อมูลให้ครบถ้วน", detail: "โปรดกรอกรหัสผ่าน", life: 3000 })
      return false
    }
    if (role_id === "" || role_id === undefined) {
      this.toast.show({ severity: "warn", summary: "โปรดกรอกข้อมูลให้ครบถ้วน", detail: "เลือกข้อมูลระดับการใช้งาน", life: 3000 })
      return false
    } else if (role_id >= 4 && role_id <= 6 || role_id == 35) {
      if (user_selected === "" || user_selected === undefined) {
        this.toast.show({ severity: "warn", summary: "โปรดกรอกข้อมูลให้ครบถ้วน", detail: "เลือกข้อมูลผู้ใช้", life: 3000 })
        return false
      } else return true
    } else return true
  }
  checkUserDuplicate = async (e) => {
    this.setState({ loading: true }, async () => {
      let user = await user_model.checkUser({ username: e })
      if (user.data.length > 0) {
        this.toast.show({ severity: "warn", summary: "ชื่อผู้ใช้งานซ้ำ", detail: "กรุณาใช้ชื่อผู้ใช้อื่น", life: 3000 })
        this.setState({ username: "" })
      }
    })
    this.setState({ loading: false })
  }
  checkUserSelect = () => {
    let { checkdropdown, role_id } = this.state
    let user_selected_options = []
    const selected_role = this.state.roleData.find((role) => role.role_id === role_id)
    this.setState({ loading: true }, async () => {
      if (role_id == 6) {
        let student = await student_model.getStudentBy({ school_table_uuid: this.state.school_table_uuid })
        user_selected_options = student.data
        checkdropdown = false
      }
      if ((role_id >= 3 && role_id <= 5) || selected_role.role_name == "แอดมินโรงเรียน") {
        let staff = await staff_model.getStaffBy({ school_table_uuid: this.state.school_table_uuid })
        user_selected_options = staff.data
        checkdropdown = false
      }
      this.setState({ user_selected_options :user_selected_options, checkdropdown, role_name: selected_role.role_name, loading: false })
    })
  }
  UserSelectWithoutSchool = (e) => {
    let { checkdropdown } = this.state
    let user_selected_options = []
    const selected_role = this.state.roleData.find((role) => role.role_id === e)
    this.setState({ loading: true }, async () => {
      if (e == 6) {
        let student = await student_model.getStudentBy({ school_table_uuid: this.state.school_table_uuid })
        user_selected_options = student.data
        checkdropdown = false
      }
      if ((e >= 3 && e <= 5 ) || selected_role.role_name == "แอดมินโรงเรียน") {
        let staff = await staff_model.getStaffBy({ school_table_uuid: this.state.school_table_uuid })
        user_selected_options = staff.data
        checkdropdown = false
      }
      this.setState({ user_selected_options, checkdropdown, role_name: selected_role.role_name, loading: false })
    })
  }

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
        <Toast ref={(el) => (this.toast = el)} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/user">
            ข้อมูลผู้ใช้
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลผู้ใช้
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title="เพิ่มข้อมูลผู้ใช้" className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label className="font-bold block mb-2">
                        ชื่อผู้ใช้ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.username || ""}
                        onChange={(e) => this.setState({ username: e.target.value })}
                        onBlur={(e) => this.checkUserDuplicate(e.target.value)}
                        placeholder="ตัวอย่าง username"
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label className="font-bold block mb-2">
                        รหัสผ่าน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="password"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.password || ""}
                        onChange={(e) => this.setState({ password: e.target.value })}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label className="font-bold block mb-2">
                        ตำแหน่ง <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.role_id}
                        options={this.state.roleData}
                        onChange={(e) => {
                          this.setState({ role_id: e.target.value, checkdropdown: false })
                          if(school_table_uuid)
                          this.UserSelectWithoutSchool(e.target.value)
                        }}
                        optionLabel="role_name"
                        optionValue="role_id"
                        //showClear
                        placeholder="เลือกตำแหน่ง"
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label className="font-bold block mb-2">
                        สถานะผู้ใช้ <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.user_status}
                        options={this.state.eNumUserStatus}
                        onChange={(e) => {
                          this.setState({ user_status: e.target.value })
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="สถานะผู้ใช้"
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <label className="font-bold block mb-2">รายละเอียด</label>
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
                          placeholder="-"
                        />
                      </div>
                    </FormGroup>
                  </Col>
                  {(this.state.role_id >= 1 && this.state.role_id <= 2) || this.state.role_id == 7 ? null : (this.state.role_id <= 3 &&
                      this.state.role_id >= 6) ||
                    school_table_uuid == null ? (
                    <Col md={3}>
                      <FormGroup>
                        <label className="font-bold block mb-2">
                          โรงเรียน <span style={{ color: "red" }}>*</span>
                        </label>
                        <Dropdown
                          filter
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12 p-0"}
                          value={this.state.school_table_uuid}
                          options={this.state.school}
                          onChange={(e) => {
                            this.setState({ school_table_uuid: e.target.value })
                            this.checkUserSelect()
                          }}
                          optionLabel="school_name"
                          optionValue="school_table_uuid"
                          //showClear
                          placeholder="โรงเรียน"
                          disabled={this.state.checkdropdown}
                        />
                      </FormGroup>
                    </Col>
                  ) : null}

                  {(this.state.role_id >= 1 && this.state.role_id <= 2) || this.state.role_id == 7 ? null : (
                    <Col md={3}>
                      <FormGroup>
                        <label className="font-bold block mb-2">
                          เลือกผู้ใช้ <span style={{ color: "red" }}>*</span>
                        </label>
                        {(this.state.role_id >= 3 && this.state.role_id <= 5) || this.state.role_name == "แอดมินโรงเรียน" ? (
                          <Dropdown
                            filter
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12 p-0"}
                            value={this.state.user_selected}
                            options={this.state.user_selected_options}
                            onChange={(e) => {
                              this.setState({ user_selected: e.target.value })
                            }}
                            optionLabel={(option) => `${option.first_name} ${option.last_name}`}
                            optionValue="staff_table_uuid"
                            placeholder="ผู้ใช้"
                            disabled={this.state.checkdropdown}
                          />
                        ) : (
                          <Dropdown
                            filter
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12 p-0"}
                            value={this.state.user_selected}
                            options={this.state.user_selected_options}
                            onChange={(e) => {
                              this.setState({ user_selected: e.target.value })
                            }}
                            optionLabel={(option) => `${option.first_name} ${option.last_name}`}
                            optionValue="student_table_uuid"
                            placeholder="ผู้ใช้"
                            disabled={this.state.checkdropdown}
                          />
                        )}
                      </FormGroup>
                    </Col>
                  )}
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
            <Link to="/user">
              <Button type="" severity="danger" className={"m-1"} label="ยกเลิก" />
            </Link>
          </div>
        </form>
      </>
    )
  }
}

export default Insert
