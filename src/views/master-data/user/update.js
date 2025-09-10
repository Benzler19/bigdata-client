import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, InputText, InputTextarea, Button } from "primereact"
import { Col, FormGroup, Row } from "reactstrap"
import { Loading,Enum} from "../../../component/customComponent"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { RoleModel, UserModel, TitleModel } from "../../../models"
const user_model = new UserModel()
const role_model = new RoleModel()
const title_model = new TitleModel()
let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)

class Edit extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      news: [],
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      visible: false,
    }
  }

  async componentDidMount() {
    this._fetchData()
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params

      let userData = await user_model.getUserById({
        user_table_uuid: code,
      })
      let roleData = await role_model.getRoleBy()
      let titleData = await title_model.getTitleBy()
      const { user_table_uuid, username, role_id, user_status, description, school_table_uuid } = userData.data[0]
      let role_filter = roleData.data?.filter(
        (item) => item.school_table_uuid == school_table_uuid && item.role_id >= 4 && item.role_id != 7
      );
      let role_user = this.props.USER.role_id
      this.setState({
        roleData: role_user == 7 ? roleData.data : role_filter,
        eNumUserStatus: Enum.enum_user_status,
        userData: userData.data,
        user_table_uuid,
        school_table_uuid,
        username,
        role_id: parseInt(role_id),
        user_status: parseInt(user_status),
        description,
        loading:false
      })
    })
  _onSubmit = (e) => {
    e.preventDefault()
    let userObject = {
      user_table_uuid: this.state.user_table_uuid,
      username: this.state.username,
      role_id: this.state.role_id,
      user_status: this.state.user_status,
      description: this.state.description,
      password: this.state.password,
      update_by: username,
    }
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันแก้ไขรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await user_model.updateUserById(userObject)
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

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
        <form onSubmit={this._onSubmit}>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/user">
              ข้อมูลผู้ใช้
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              แก้ไขข้อมูลผู้ใช้
            </Typography>
          </Breadcrumbs>
          <Card title="แก้ไขข้อมูลผู้ใช้" className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ชื่อผู้ใช้ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.username || ""}
                        onChange={(e) => this.setState({ username: e.target.value })}
                        required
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ตำแหน่ง <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.role_id}
                        options={this.state.roleData}
                        onChange={(e) => {
                          this.setState({ role_id: e.target.value })
                        }}
                        optionLabel="role_name"
                        optionValue="role_id"
                        //showClear
                        placeholder="เลือกตำแหน่ง"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                        placeholder="เลือกสถานะ"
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

export default Edit
