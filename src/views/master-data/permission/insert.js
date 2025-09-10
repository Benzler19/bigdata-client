import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, Dropdown } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { PermissionModel, SchoolModel, SchoolGroupModel } from "../../../models"
import { Row, Col, FormGroup } from "reactstrap"
import { Loading } from "../../../component/customComponent"
const permission_model = new PermissionModel()
const school_model = new SchoolModel()
const school_group_model = new SchoolGroupModel()
class Insert extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      permission: [],
      loading: true,
      school_table_uuid: "",
      role_name: "",
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let permission = await permission_model.getPermissionBy()
      let school = await school_model.getSchoolBy()
      let school_group = await school_group_model.getSchoolGroupBy()
      let school_props = this.props.USER.school_table_uuid
      let menu_permission = []

      permission.data.forEach((item) => {
        menu_permission.push({
          ...item,
          permission_add: false,
          permission_edit: false,
          permission_delete: false,
          permission_view: false,
        })
      })
      let permission_filter = menu_permission
      if(school_props != undefined && school_props != '')
         permission_filter = menu_permission.filter((item) => item.menu_group != "report-edu")
      this.setState({
        school_props,
        permission: permission_filter,
        school: school.data,
        school_group: school_group.data,
        school_table_uuid: this.props.USER.school_table_uuid || "",
        role_id: this.props.USER.role_id || "",
        loading: false,
      })
    })

  _checkedAll = (e, permission) => {
    const { checked } = e.target
    this.setState((state) => {
      state.permission.forEach((item) => {
        if (permission === "view") {
          item.permission_view = checked

          if (!checked) {
            item.permission_add = false
            item.permission_edit = false
            item.permission_delete = false
          }
        } else {
          if (checked) item.permission_view = checked

          if (permission === "add") {
            item.permission_add = checked
          } else if (permission === "edit") {
            item.permission_edit = checked
          } else if (permission === "delete") {
            item.permission_delete = checked
          }
        }
      })
      return { permission: state.permission }
    })
  }

  _checkedItem = (e, idx, permission) => {
    const checked = e.target.checked
    this.setState((state) => {
      if (permission === "view") {
        state.permission[idx].permission_view = checked

        if (!checked) {
          state.permission[idx].permission_add = false
          state.permission[idx].permission_edit = false
          state.permission[idx].permission_delete = false
        }
      } else {
        if (checked) state.permission[idx].permission_view = checked
        if (permission === "add") {
          state.permission[idx].permission_add = checked
        } else if (permission === "edit") {
          state.permission[idx].permission_edit = checked
        } else if (permission === "delete") {
          state.permission[idx].permission_delete = checked
        }
      }
      return { permission: state.permission }
    })
  }

  _handleSubmit = (event) => {
    event.preventDefault()
    this._checkSubmit() &&
      this.setState({ is_loading: true }, async () => {
        const res = await permission_model.insertPermission({
          role_name: this.state.role_name,
          school_table_uuid: this.state.school_table_uuid,
          permissions: this.state.permission.map((item) => ({
            menu_id: item.menu_id,
            permission_view: item.permission_view ? 1 : 0,
            permission_add: item.permission_add ? 1 : 0,
            permission_edit: item.permission_edit ? 1 : 0,
            permission_delete: item.permission_delete ? 1 : 0,
          })),
        })
        if (res.require) {
          // Swal.fire({ title: "บันทึกข้อมูลแล้ว !", icon: "success" })
          this.props.history.push(`/permission`)
        } else {
          this.setState({ is_loading: false }, () => {
            Swal.fire({
              title: "เกิดข้อผิดพลาด !",
              text: "ไม่สามารถดำเนินการได้ !",
              icon: "error",
            })
          })
        }
      })
  }

  _checkSubmit() {
    if (this.state.role_name === "" || this.state.role_name === undefined) {
      Swal.fire({
        title: "กรุณาระบุชื่อสิทธิ์การใช้งาน !!!",
        icon: "warning",
      })
      return false
    } else {
      return true
    }
  }
  render() {
    let { permission } = this.state
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION

    const menu_groups = [
      { menu_group: "", menu_group_name: "", menu_group_color: "#dddddd" },
      { menu_group: "campus", menu_group_name: "ข้อมูลสถานศึกษา", menu_group_color: "Gainsboro" },
      { menu_group: "user", menu_group_name: "ข้อมูลผู้ใช้", menu_group_color: "Gainsboro" },
      { menu_group: "student", menu_group_name: "ข้อมูลนักเรียน", menu_group_color: "Gainsboro" },
      { menu_group: "student-manage", menu_group_name: "ข้อมูลนักเรียน เข้า-ย้าย", menu_group_color: "Gainsboro" },
      { menu_group: "staff", menu_group_name: "ข้อมูลบุคลากร", menu_group_color: "Gainsboro" },
      { menu_group: "staff-move", menu_group_name: "ข้อมูลบุคลกากร เข้า-ออก", menu_group_color: "Gainsboro" },
      { menu_group: "org_chart", menu_group_name: "ผังองค์กร", menu_group_color: "Gainsboro" },
      { menu_group: "course", menu_group_name: "หลักสูตร", menu_group_color: "Gainsboro" },
      { menu_group: "staff-discharge", menu_group_name: "ข้อมูลบุคลากรลาออก", menu_group_color: "Gainsboro" },
      { menu_group: "measurement-result", menu_group_name: "ดัชนีชี้วัด/ผลการเรียนรู้", menu_group_color: "Gainsboro" },
      { menu_group: "schudule", menu_group_name: "ตารางเวลา", menu_group_color: "Gainsboro" },
      { menu_group: "estimate", menu_group_name: "เกณฑ์การประเมินผล", menu_group_color: "Gainsboro" },
      { menu_group: "summary", menu_group_name: "ผลการเรียน", menu_group_color: "Gainsboro" },
      { menu_group: "transcript", menu_group_name: "ออกหลักฐานการศึกษา", menu_group_color: "Gainsboro" },
      { menu_group: "test-result", menu_group_name: "แจ้งผลสอบ", menu_group_color: "Gainsboro" },
      { menu_group: "assessment", menu_group_name: "ประเมินสถานะผู้เรียน", menu_group_color: "Gainsboro" },
      { menu_group: "teacher", menu_group_name: "งานครูผู้สอน", menu_group_color: "Gainsboro" },
      { menu_group: "teacher-class", menu_group_name: "งานครูประจำชั้น", menu_group_color: "Gainsboro" },
      { menu_group: "asset", menu_group_name: "ข้อมูลทะเบียนทรัพย์สิน", menu_group_color: "Gainsboro" },
      { menu_group: "award", menu_group_name: "ผลงาน", menu_group_color: "Gainsboro" },
      { menu_group: "report-edu", menu_group_name: "รายงานสำนักการศึกษา", menu_group_color: "Gainsboro" },
      { menu_group: "report-school", menu_group_name: "รายงานสถานศึกษา", menu_group_color: "Gainsboro" },
      { menu_group: "upload", menu_group_name: "อัปโหลด", menu_group_color: "Gainsboro" },
    ]

    let permission_filter = permission
    if(this.state.school_props != undefined && this.state.school_props != '')
       permission_filter = permission.filter((item) => item.menu_group != "report-edu")
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/permission">
            สิทธิ์การใช้งาน
          </Link>

          <Typography component="div">เพิ่มสิทธิ์การใช้งาน</Typography>
        </Breadcrumbs>
        <Card title="จัดการสิทธิ์การใช้งาน" className={"mt-1"}>
          <Col md={12}>
            <Row>
              <Col md={3}>
                <FormGroup>
                  <label>ชื่อสิทธิ์การใช้งาน</label>
                  <InputText
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    value={this.state.role_name}
                    placeholder="เช่น ผู้ดูแลระบบ"
                    onChange={(e) => this.setState({ role_name: e.target.value })}
                  />
                </FormGroup>
              </Col>
              {this.state.role_id == "7" ? (
                <Col md={3}>
                  <FormGroup>
                    <label>
                      โรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.school_table_uuid}
                      options={this.state.school}
                      onChange={(e) => {
                        this.setState({ school_table_uuid: e.target.value })
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      //showClear
                      placeholder="เลือกโรงเรียน"
                      filter
                    />
                  </FormGroup>
                </Col>
              ) : null}
            </Row>
          </Col>
          <table className="table table-bordered">
            <thead>
              <tr>
                <th className="text-center" width={48}>
                  #
                </th>
                <th className="text-center">เมนู</th>
                <th className="text-center" width={90}>
                  <label className="m-0">
                    <input type="checkbox" onChange={(e) => this._checkedAll(e, "view")} /> ดู
                  </label>
                </th>
                <th className="text-center" width={90}>
                  <label className="m-0">
                    <input type="checkbox" onChange={(e) => this._checkedAll(e, "add")} /> เพิ่ม
                  </label>
                </th>
                <th className="text-center" width={90}>
                  <label className="m-0">
                    <input type="checkbox" onChange={(e) => this._checkedAll(e, "edit")} /> เเก้ไข
                  </label>
                </th>
                <th className="text-center" width={90}>
                  <label className="m-0">
                    <input type="checkbox" onChange={(e) => this._checkedAll(e, "delete")} /> ลบ
                  </label>
                </th>
              </tr>
            </thead>
            <tbody>
              {permission_filter?.map((item, idx) => {
                let display_menus = []
                if (idx && item.menu_group && item.menu_group != permission_filter[idx - 1].menu_group) {
                  let menu_group = menu_groups.find((val) => val.menu_group === item.menu_group)
                  if (menu_group) {
                    display_menus.push(
                      <tr key={menu_group.menu_group}>
                        <td colSpan={9} style={{ backgroundColor: "Gainsboro" }}>
                          {menu_group.menu_group_name}
                        </td>
                      </tr>
                    )
                  }
                }
                display_menus.push(
                  <tr key={idx}>
                    <td className="text-center">{idx + 1}</td>
                    <td>{item.menu_name}</td>
                    <td className="text-center">
                      <input type="checkbox" checked={item.permission_view} onChange={(e) => this._checkedItem(e, idx, "view")} />
                    </td>
                    <td className="text-center">
                      <input type="checkbox" checked={item.permission_add} onChange={(e) => this._checkedItem(e, idx, "add")} />
                    </td>
                    <td className="text-center">
                      <input type="checkbox" checked={item.permission_edit} onChange={(e) => this._checkedItem(e, idx, "edit")} />
                    </td>
                    <td className="text-center">
                      <input type="checkbox" checked={item.permission_delete} onChange={(e) => this._checkedItem(e, idx, "delete")} />
                    </td>
                  </tr>
                )

                return display_menus
              })}
            </tbody>
          </table>
          <div
            style={{
              display: "flex",
              marginTop: "1rem",
              justifyContent: "end",
            }}
          >
            {permission_add === 1 ? <Button label="บันทึก" style={{ height: "2.5rem" }} onClick={(e) => this._handleSubmit(e)} /> : null}
            <Button
              label="ยกเลิก"
              severity="danger"
              style={{ height: "2.5rem" }}
              className={"ml-1"}
              onClick={() => this.props.history.push("/permission")}
            />
          </div>
        </Card>
      </>
    )
  }
}

export default Insert
