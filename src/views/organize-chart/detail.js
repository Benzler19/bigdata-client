import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Button, InputText, Image } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { OrgChartModel } from "../../models/base"
const org_chart_model = new OrgChartModel()
class Detail extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      base64: "",
      code: "",
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      let school_school_table_uuid = localStorage.getItem("check_school_table_uuid")
      code ? (code = code) : (code = school_school_table_uuid)
      let org_chart = await org_chart_model.getOrgChartById({
        school_table_uuid: code,
      })
      console.log(org_chart)
      let base64 = ""
      org_chart.data[0] ? ({ base64 } = org_chart.data[0]) : (base64 = "")
      this.setState({
        org_chart: org_chart.data,
        base64,
        code,
      })
    })

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = `await building_model.deleteBuildingById({
            building_table_uuid: code,
          })`
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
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
  _handleSubmit = async (event) => {
    event.preventDefault()
    this._checkSubmit() &&
      this.setState({ loading: true }, async () => {
        const res = await `course_model.insertCourse({
        courseID: this.state.courseID,
        course_name: this.state.course_name,
      })`
        if (res.require) {
          Swal.fire({ title: "บันทึกข้อมูลแล้ว !", icon: "success" })
          this.props.history.push(`/course`)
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
  }

  _checkSubmit() {
    if (this.state.courseID == "") {
      Swal.fire("กรุณาระบุรหัสหมวดวิชา")
      return false
    } else if (this.state.course_name === "") {
      Swal.fire("กรุณาระบุชื่อหมวดวิชา")
      return false
    } else {
      return true
    }
  }
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
    return (
      <>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div">แผนผังองค์กร</Typography>
        </Breadcrumbs>
        <div className="card overflow-x-auto">
          <div style={{ marginLeft: "2rem", marginTop: "2rem" }}>
            <h1>ข้อมูลผังองค์กร</h1>
            <hr />
          </div>
          {this.state.base64 != "" || this.state.base64 == undefined ? (
            <Image className="text-center" src={this.state.base64 || ""} width="1000"></Image>
          ) : (
            <h1 style={{ textAlign: "center", backgroundColor: "rgb(240, 240, 240)" }}>ไม่พบผังองค์กร</h1>
          )}
          <div
            style={{
              display: "flex",
              marginTop: "0.5rem",
              justifyContent: "end",
            }}
            className="mb-2"
          >
            {permission_add == 1 ? (
              <Button
                type="submit"
                severity="success"
                label="เพิ่มข้อมูล"
                className="mr-4 h-2rem"
                onClick={() => this.props.history.push(`/organize-chart/insert/${this.state.code}`)}
              />
            ) : null}
            {permission_view == 1 ? (
              <Button severity="secondary" label="ย้อนกลับ" className="mr-4 h-2rem" onClick={() => this.props.history.push(`/organize-chart/view`)} />
            ) : null}
          </div>
        </div>
      </>
    )
  }
}

export default Detail
