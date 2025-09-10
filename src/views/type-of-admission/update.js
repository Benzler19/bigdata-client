import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Dropdown, Button, InputText, InputTextarea } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import dateFormat from "../../utils/date-format"
import { Col, FormGroup, Input, Row } from "reactstrap"
import {
  TypeOfAdmissionModel,
  SchoolModel,
  TitleModel,
} from "../../models/base"
const school_model = new SchoolModel()
const title_model = new TitleModel()
const type_of_admission_model = new TypeOfAdmissionModel()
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
      let type_of_admission =
        await type_of_admission_model.getTypeOfAdmissionById({
          type_of_admission_table_uuid: code,
        })
      let schoolData = await school_model.getSchoolBy()
      let titleData = await title_model.getTitleBy()
      const {
        type_of_admission_table_uuid,
        type_of_admission_table_name,
        count_the_hours,
        description,
      } = type_of_admission.data[0]
      console.log("asasas", type_of_admission.data[0])
      this.setState({
        schoolData: schoolData.data,
        eNumAwardType: titleData.eNum.enum_award_school_type,
        type_of_admission: type_of_admission.data,
        type_of_admission_table_uuid,
        type_of_admission_table_name,
        count_the_hours,
        description,
      })
      this.state.loading = false
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const typeOfAdmissionObject = {
      type_of_admission_table_uuid: this.state.type_of_admission_table_uuid,
      type_of_admission_table_name: this.state.type_of_admission_table_name,
      count_the_hours: this.state.count_the_hours,
      description: this.state.description,
      update_by: username,
    }
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันบันทึกรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
        this.setState({ loading: false }, async () => {
          const res = await type_of_admission_model.updateTypeOfAdmissionById(
            typeOfAdmissionObject
          )
          if (res.require) {
            Swal.fire({
              title: "อัพเดทรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.props.history.goBack();
              this._fetchData();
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
        })}
    )
  }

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
            to="/award-school"
          >
            ประเภทการเข้าเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขประเภทการเข้าเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขประเภทการเข้าเรียน"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อการเข้าเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.type_of_admission_table_name || ""}
                        onChange={(e) =>
                          this.setState({
                            type_of_admission_table_name: e.target.value,
                          })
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
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        นับชั่วโมงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.count_the_hours}
                        options={[
                          { label: "ใช่", value: 1 },
                          { label: "ไม่", value: 0 },
                        ]}
                        onChange={(e) => {
                          this.setState({ count_the_hours: e.target.value })
                        }}
                        optionLabel="label"
                        optionValue="value"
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
                        หมายเหตุ
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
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
            <Link to="/type-of-admission">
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
