import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { SourceModel } from "../../../models"
import { Col, FormGroup, Row } from "reactstrap"
let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)
const source_model = new SourceModel()
class InsertComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      source_table_uuid: "",
      source_name: "",
      is_active: 1,
      check_ins: 0,
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params
      const source = await source_model.getSourceById({
        source_table_uuid: code,
      })
      let { source_table_uuid, source_name, is_active } = source.data[0] || {}
      this.setState({
        code,
        source_table_uuid,
        source_name,
        check_ins: source.data != "" ? 1 : 0,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const source_object = {
      learning_sub_group_table_uuid: this.state.code,
      source_table_uuid: this.state.source_table_uuid,
      source_name: this.state.source_name,
      is_active: this.state.source,
      username: username,
    }
    if (this.checkSubmit)
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันเพิ่มรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            let res
            this.state.check_ins === 0
              ? (res = await source_model.insertSource(source_object))
              : (res = await source_model.updateSourceById(source_object))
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
  checkSubmit = () => {
    if (this.state.source_name != "" || this.state.source_name === undefined) {
      Swal.fire({
        title: "กรุณากรอกข้อมูลให้ครบถ้วน",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "warning",
      })
    }
  }

  render() {
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
        <span>
          <Link
            style={{ textDecoration: "none" }}
            to={`/measurement-central/view-measurement/${this.state.code}`}
          >
            <Button
              type="submit"
              style={{ display: "flex", marginLeft: "auto" }}
              className={""}
              label="เพิ่ม"
              severity="success"
              rounded
              size="small"
            />
          </Link>
        </span>
      </div>
    )
    let status = [
      { id: 0, value: "ไม่ใช้งาน" },
      { id: 1, value: "ใช้งาน" },
    ]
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
            to="/measurement-central/view-measurement"
          >
            ดัชนี้ชี้วัด
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มสาระแกนกลาง
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มสาระแกนกลาง"}>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={4}>
                    <FormGroup>
                      <label>ชื่อสาระแกนกลาง</label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.source_name ||''}
                        onChange={(e) =>
                          this.setState({
                            source_name: e.target.value,
                          })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label>สถานะ</label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.is_active}
                        options={status}
                        onChange={(e) => {
                          this.setState({
                            is_active: e.target.value,
                          })
                        }}
                        optionLabel="value"
                        optionValue="id"
                        placeholder="เลือกสถานะการใช้งาน"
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
            <Button
              type="button"
              severity="danger"
              className={"m-1"}
              label="ยกเลิก"
              onClick={() => this.props.history.goBack()}
            />
          </div>
        </form>
      </>
    )
  }
}

export default InsertComponent
