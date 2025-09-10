import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, InputTextarea, InputNumber } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { AcaCenBasicModel } from "../../models/base"
import { Col, FormGroup, Input, Row } from "reactstrap"
const aca_cen_basic_model = new AcaCenBasicModel()
let user_local = localStorage.getItem("session-user")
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
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let acaCenBasicData = await aca_cen_basic_model.getAcaCenBasicBy()
      this.setState({
        runno: acaCenBasicData.data.length + 1,
      })
    })
  _checkSubmit = () => {
    if (this.state.runno === "" || this.state.runno === undefined) {
      Swal.fire({
        title: "กรุณาระบุลำดับศูนย์ฯ !!!",
        icon: "warning",
      })
      return false
    }
    if (this.state.name === "" || this.state.name === undefined) {
      Swal.fire({
        title: "กรุณาระบุชื่อศูนย์พัฒนาวิชาการฯ !!!",
        icon: "warning",
      })
      return false
    }

    if (this.state.location === "" || this.state.location === undefined) {
      Swal.fire({
        title: "กรุณาระบุที่ตั้งศูนย์ฯ !!!",
        icon: "warning",
      })
      return false
    } else {
      return true
    }
  }
  _onSubmit = (e) => {
    e.preventDefault()
    const AcaCenBasicObject = {
      aca_cen_basic_table_uuid: this.state.aca_cen_basic_table_uuid,
      runno: this.state.runno,
      name: this.state.name,
      location: this.state.location,
      since: this.state.since,
      budget: this.state.budget,
      description: this.state.description,
      create_by: username,
    }
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันเพิ่มรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await aca_cen_basic_model.insertAcaCenBasic(
              AcaCenBasicObject
            )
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

  render() {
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
            to="/aca-cen-basic"
          >
            ข้อมูลศูนย์พัฒนาวิชาการฯ
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลศูนย์พัฒนาวิชาการฯ
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มข้อมูลศูนย์พัฒนาวิชาการฯ"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ลำดับศูนย์ฯ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.runno || ""}
                        onChange={(e) =>
                          this.setState({ runno: e.target.value })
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
                        ชื่อศูนย์พัฒนาวิชาการฯ{" "}
                        <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.name || ""}
                        onChange={(e) =>
                          this.setState({ name: e.target.value })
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
                        ที่ตั้งศูนย์ฯ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.location || ""}
                        onChange={(e) =>
                          this.setState({ location: e.target.value })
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
                        ปีที่ก่อตั้ง
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.since || ""}
                        onChange={(e) =>
                          this.setState({ since: e.target.value })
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
                    <FormGroup className="p-fluid">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        งบประมาณ
                      </label>
                      <InputNumber
                        inputid="locale-user"
                        style={{ height: "2.5rem" }}
                        className={"w-full"}
                        value={this.state.budget}
                        onValueChange={(e) =>
                          this.setState({ budget: e.target.value })
                        }
                        minFractionDigits={2}
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รายละเอียด
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          type="text"
                          rows={5}
                          cols={30}
                          value={this.state.description || ""}
                          onChange={(e) =>
                            this.setState({ description: e.target.value })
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
            <Button
              type="submit"
              severity="success"
              className={"m-1"}
              label="บันทึก"
            />
            <Link to="/aca-cen-basic">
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

export default InsertComponent
