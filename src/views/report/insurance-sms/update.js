import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
  MultiSelect,
  Dialog,
  InputTextarea,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import {
  AnnounceOfBecModel,
  SchoolModel,
  SchoolGroupModel,
  ReportInsuranceSmsModel,
} from "../../../models/base"
import { UploadModel } from "../../../models/upload"
import { Col, FormGroup, Input, Row } from "reactstrap"
const report_insurance_sms_model = new ReportInsuranceSmsModel()
const school_model = new SchoolModel()
const school_group_model = new SchoolGroupModel()
const upload_model = new UploadModel()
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
      let { code } = this.props.match.params
      let insurance = await report_insurance_sms_model.getReportInsuranceSmsById({
        insurance_table_uuid: code,
      })
      let schoolData = await school_model.getSchoolBy()
      const {
        insurance_table_uuid,
        insurance_name,
        file_name,
        file_type,
        file_size,
        file_owner,
        insurance_year,
        status,
        school_group_name,
        school_table_uuid,
      } = insurance.data[0]

      this.setState({
        insurance: insurance.data,
        schoolData: schoolData.data,
        insurance_table_uuid,
        insurance_name,
        file_name,
        file_type,
        file_size,
        file_owner,
        insurance_year,
        status,
        school_group_name,
        school_table_uuid,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const insuranceObject = {
      insurance_table_uuid: this.state.insurance_table_uuid,
      insurance_name: this.state.insurance_name,
      insurance_type: "2",
      announce_year: this.state.announce_year,
      file: this.state.file,
      file_type: this.state.file_type,
      file_name: this.state.file_name,
      insurance_year: this.state.insurance_year,
      file_size: this.state.file_size,
      description: this.state.description,
      school_table_uuid: this.state.school_table_uuid,
      status: this.state.status,
      update_by: username,
    }
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) =>
        value &&
        this.setState({ loading: true }, async () => {
          const res = await report_insurance_sms_model.updateReportInsuranceSmsById(
            insuranceObject
          )
          const res_upload = await upload_model.insertUpload(this.state.file)
          if (res.require) {
            Swal.fire({
              title: "แก้ไขรายการแล้ว !",
              text: "",
              icon: "success",
            })
            this.props.history.goBack()
            this._fetchData()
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
    )
  }

  checkSchoolGroup = (e) => {
    this.setState({ loading: true }, async () => {
      let schoolCheck = await school_model.getSchoolById({
        school_table_uuid: e,
      })
      let schoolGroupData = await school_group_model.getSchoolGroupById({
        school_group_table_uuid: schoolCheck.data[0].school_group_table_uuid,
      })
      const { school_group_name } = schoolGroupData.data[0]
      this.setState({
        school_group_name,
      })
    })
  }

  handleFileUpload = (event) => {
    if (event.target.files[0]) {
      const files = event.target.files[0]
      const fileSizeMB = (files.size / (1024 * 1024)).toFixed(2)
      const formdata = new FormData()
      const newName = Date.now() + "-" + files.name
      formdata.append("file", files, encodeURIComponent(newName)) //ชื่อไฟล์ เข้ารหัส
      this.setState({
        file_name: newName,
        file_type: files.type,
        file: formdata,
        file_size: fileSizeMB,
      })
    } else {
      this.setState({
        file_name: "",
        file_type: "",
        file: "",
        file_size: "",
      })
    }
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
            to="/report/insurance"
          >
            รายงาน SAR (Self Assessment Report)
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขรายงาน SAR (Self Assessment Report)
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card
            title={"แก้ไขรายงาน SAR (Self Assessment Report)"}
            className={"shadow-3"}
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
                        ชื่อรายงาน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.insurance_name || ""}
                        onChange={(e) =>
                          this.setState({ insurance_name: e.target.value })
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
                        โรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.school_table_uuid}
                        options={this.state.schoolData}
                        onChange={(e) => {
                          this.setState({ school_table_uuid: e.target.value })
                          this.checkSchoolGroup(e.target.value)
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        placeholder="เลือกโรงเรียน"
                        //showClear
                        filter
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
                        กลุ่มโรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.school_group_name || ""}
                        onChange={(e) =>
                          this.setState({
                            school_group_table_uuid: e.target.value,
                          })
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
                        ปีที่ประกาศ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.insurance_year || ""}
                        onChange={(e) =>
                          this.setState({ insurance_year: e.target.value })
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
                        อัพโหลด
                      </label>
                      <div className="card flex justify-content-center">
                        <input
                          style={{ height: "2.5rem", padding: ".3rem" }}
                          type="file"
                          id="myFile"
                          name="filename"
                          accept="application/pdf,.csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                          onChange={(e) => {
                            this.handleFileUpload(e)
                          }}
                        />
                      </div>
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ประเภทไฟล์ที่เก็บ
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.file_type || ""}
                        onChange={(e) =>
                          this.setState({ file_type: e.target.value })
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
                        ชื่อไฟล์
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.file_name || ""}
                        onChange={(e) =>
                          this.setState({ file_name: e.target.value })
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
                        ขนาดไฟล์ (MB)
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.file_size || ""}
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
                        สถานะ <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.status}
                        options={[
                          { status: "ร่าง", status_name: "ร่าง" },
                          {
                            status: "อนุมัติ",
                            status_name: "อนุมัติ",
                          },
                        ]}
                        onChange={(e) => {
                          this.setState({ status: e.target.value })
                      
                        }}
                        optionLabel="status_name"
                        optionValue="status"
                        placeholder="เลือกสถานะ"
                        //showClear
                        filter
                        required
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
            <Link to="/report/insurance-sms">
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
