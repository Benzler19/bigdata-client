import React from "react"

import { Link } from "react-router-dom"
import { Card, Dropdown, InputText, InputTextarea } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Col, FormGroup, Row } from "reactstrap"
import { RoleModel, UserModel, TitleModel } from "../../../models"
import { Loading } from "../../../component/customComponent"
const user_model = new UserModel()
const role_model = new RoleModel()
const title_model = new TitleModel()
class Detail extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      news: [],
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
      let userData = await user_model.getUserById({
        user_table_uuid: code,
      })
      let roleData = await role_model.getRoleBy()
      let titleData = await title_model.getTitleBy()
      console.log(userData)
      const { user_table_uuid, username, role_id, user_status, description, school_name } = userData.data[0]
      this.setState({
        school_name,
        eNumUserStatus: titleData.eNum.enum_user_status,
        roleData: roleData.data,
        userData: userData.data,
        user_table_uuid,
        username,
        role_id: parseInt(role_id),
        user_status: parseInt(user_status),
        description,
      })
      this.state.loading = false
    })

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/user">
            ข้อมูลผู้ใช้
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลผู้ใช้
          </Typography>
        </Breadcrumbs>
        <Card title="รายละเอียดข้อมูลผู้ใช้" className="shadow-3">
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
                      disabled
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
                      disabled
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
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      โรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 "}
                      value={this.state.school_name}
                      placeholder="โรงเรียน"
                      disabled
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
                        disabled
                      />
                    </div>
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

export default Detail
