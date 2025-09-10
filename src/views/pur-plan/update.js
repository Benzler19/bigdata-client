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
  Calendar,
  InputTextarea,
  InputNumber,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import dateFormat from "../../utils/date-format"
import { Col, FormGroup, Input, Row } from "reactstrap"
import {
  PurPlanModel,
  SchoolModel,
  TitleModel,
  AcademicYearModel,
} from "../../models/base"
const pur_plan_model = new PurPlanModel()
const school_model = new SchoolModel()
const title_model = new TitleModel()
const academic_year_model = new AcademicYearModel()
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
      let pur_plan = await pur_plan_model.getPurPlanById({
        pur_plan_table_uuid: code,
      })
      console.log('pur_plan :>> ', pur_plan.data[0].fiscal_year);
      let schoolData = await school_model.getSchoolBy()
      let titleData = await title_model.getTitleBy()
      const {
        pur_plan_table_uuid,
        project_name,
        school_table_uuid,
        fiscal_year,
        pay_group,
        pay_type,
        owner_of_money,
        department,
        recruitment_method,
        budget,
        expected_date,
        description,
        school_name,
      } = pur_plan.data[0]
      let academicYearData = await academic_year_model.getAcademicYearBy({
        school_table_uuid: pur_plan.data[0].school_table_uuid,
      })
      const uniqueStaff = [
        ...new Set(
          academicYearData.data.map((option) => option.academic_year_name)
        ),
      ]
      const academicYearOptions = uniqueStaff.map((academic_year_name) => ({
        label: academic_year_name,
        value: academic_year_name,
      }))
      const filteredStaff = academicYearOptions.filter(
        (option) => option.label !== null && option.value !== null
      )
      this.setState({
        pur_plan: pur_plan.data,
        schoolData: schoolData.data,
        eNumPurPlanType: titleData.eNum.enum_pur_plan_type,
        pur_plan_table_uuid,
        project_name,
        school_table_uuid,
        fiscal_year,
        pay_group,
        pay_type,
        owner_of_money,
        department,
        recruitment_method,
        budget,
        expected_date,
        description,
        school_name,
        academicYearData:filteredStaff
      })
      this.state.loading = false
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const pur_planObject = {
      pur_plan_table_uuid: this.state.pur_plan_table_uuid,
      project_name: this.state.project_name,
      school_table_uuid: this.state.school_table_uuid,
      fiscal_year: this.state.fiscal_year,
      pay_group: this.state.pay_group,
      pay_type: this.state.pay_type,
      owner_of_money: this.state.owner_of_money,
      department: this.state.department,
      recruitment_method: this.state.recruitment_method,
      budget: this.state.budget,
      expected_date: this.state.expected_date,
      description: this.state.description,
      update_by: username,
    }
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await pur_plan_model.updatePurPlanById(pur_planObject)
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
  onChangeAcadacademicYear = async (e) => {
    try {
      let academicYearData = await academic_year_model.getAcademicYearBy({
        school_table_uuid: e,
      })
      const uniqueStaff = [
        ...new Set(
          academicYearData.data.map((option) => option.academic_year_name)
        ),
      ]
      const academicYearOptions = uniqueStaff.map((academic_year_name) => ({
        label: academic_year_name,
        value: academic_year_name,
      }))
      const filteredStaff = academicYearOptions.filter(
        (option) => option.label !== null && option.value !== null
      )
      this.setState({
        academicYearData: filteredStaff,
      })
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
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
            to="/pur-plan"
          >
            ข้อมูลการจัดทำแผนการจัดหาพัสดุ
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลการจัดทำแผนการจัดหาพัสดุ
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card
            title={"แก้ไขข้อมูลการจัดทำแผนการจัดหาพัสดุ"}
            className="shadow-3"
          >
            <Row>
              <Col md={6}>
                <Row>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อโครงการ <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.project_name || ""}
                        onChange={(e) =>
                          this.setState({ project_name: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        โรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.school_table_uuid}
                        options={this.state.schoolData}
                        onChange={(e) => {
                          this.setState({
                            school_table_uuid: e.target.value,
                          })
                          this.onChangeAcadacademicYear(e.target.value)
                        }}
                        optionValue="school_table_uuid"
                        optionLabel="school_name"
                        placeholder="เลือกโรงเรียน"
                        filter
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ปีงบประมาณ <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <Dropdown
                       style={{ height: "2.5rem" }}
                       className={"p-inputtext-sm col-12 p-0"}
                       value={this.state.fiscal_year}
                       options={this.state.academicYearData}
                       onChange={(e) =>
                         this.setState({
                           fiscal_year: e.target.value,
                         })
                       }
                       optionValue="value"
                       optionLabel="label"
                       placeholder="เลือกปีงบประมาณ"
                       // required
                       filter
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        หมวดการจ่าย <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.pay_group}
                        options={this.state.eNumPurPlanType}
                        onChange={(e) =>
                          this.setState({
                            pay_group: e.target.value,
                          })
                        }
                        optionValue="id"
                        optionLabel="name"
                        placeholder="เลือกหมวดหมู่"
                        required
                        filter
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        หน่วยงานเจ้าของเงิน
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.owner_of_money || ""}
                        onChange={(e) =>
                          this.setState({ owner_of_money: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ฝ่ายงาน
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.department || ""}
                        onChange={(e) =>
                          this.setState({ department: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ประเภทรายจ่าย
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.pay_type || ""}
                        onChange={(e) =>
                          this.setState({ pay_type: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={6}>
                <Row>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        วิธีสรรหา
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.recruitment_method || ""}
                        onChange={(e) =>
                          this.setState({ recruitment_method: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        งบประมาณ
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputNumber
                        inputid="locale-user"
                        style={{ height: "2.5rem" }}
                        className={"w-full"}
                        value={this.state.budget}
                        onValueChange={(e) =>
                          this.setState({ budget: e.target.value })
                        }
                        minFractionDigits={2}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        คาดว่าจะจัดจ้าง
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.expected_date || ""}
                        onChange={(e) =>
                          this.setState({ expected_date: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รายละเอียด
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup>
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
            <Link to="/pur-plan">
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
