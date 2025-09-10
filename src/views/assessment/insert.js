import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Dropdown,
  Button,
  InputText,
  InputTextarea,
  TabPanel,
  TabView,
  DataTable,
  Column,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Col, FormGroup, Row } from "reactstrap"
import {
  AssetModel,
  SchoolModel,
  TitleModel,
  StaffModel,
} from "../../models"
const asset_model = new AssetModel()
const school_model = new SchoolModel()
const title_model = new TitleModel()
const staff_model = new StaffModel()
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
      assesment: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { assesment } = this.state
      let schoolData = await school_model.getSchoolBy()
      let titleData = await title_model.getTitleBy()
      let staffData = await staff_model.getStaffBy()
      assesment = [
        {
          header: "แบบประเมินสำหรับครู",
          data: [],
        },
        {
          header: "แบบประเมินสำหรับนักเรียน",
          data: [],
        },
      ]

      this.setState({
        eNumAssetType: titleData.eNum.enum_asset_type,
        eNumAssetStatus: titleData.eNum.enum_asset_status,
        schoolData: schoolData.data,
        staffData: staffData.data,
        assesment,
      })
    })

  _onSubmit = (e) => {
    e.preventDefault()
    const assetObject = {
      asset_code: this.state.asset_code,
      asset_name: this.state.asset_name,
      amount: this.state.amount,
      asset_type: this.state.asset_type,
      staff_table_uuid: this.state.staff_table_uuid,
      school_table_uuid: this.state.school_table_uuid,
      asset_status: this.state.asset_status,
      purchase_date: this.state.purchase_date,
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
          const res = await asset_model.insertAsset(assetObject)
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
    let Class = [
      { id: 0, value: "มัธยมต้น" },
      { id: 1, value: "มัธยมปลาย" },
    ]
    let active_status = [
      { id: 0, value: "ใช้งาน" },
      { id: 1, value: "ไม่ใช้งาน" },
    ]
    let columns = [
      { field: "code", header: "Code" },
      { field: "name", header: "Name" },
      { field: "quantity", header: "Quantity" },
      { field: "price", header: "Price" },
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
            to="/assess-student"
          >
            เพิ่มข้อมูลสมรรถผู้เรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลสินทรัพย์
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มข้อมูลสมรรถผู้เรียน"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={1}>
                    <label>
                      สมรรถนะ <span style={{ color: "red" }}>*</span>
                    </label>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.asset_code || ""}
                        onChange={(e) =>
                          this.setState({ asset_code: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={1}>
                    <label>ชั้นเรียน</label>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.asset_type}
                        options={Class}
                        onChange={(e) => {
                          this.setState({ asset_type: e.target.value })
                        }}
                        optionLabel="value"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกชั้นเรียน"
                      />
                    </FormGroup>
                  </Col>
                  <Col md={1}>
                    <label>
                      สถานะ <span style={{ color: "red" }}>*</span>
                    </label>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.asset_type}
                        options={active_status}
                        onChange={(e) => {
                          this.setState({ asset_type: e.target.value })
                        }}
                        optionLabel="value"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกชั้นเรียน"
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={1}>
                    <label>นิยาม</label>
                  </Col>
                  <Col md={11}>
                    <FormGroup>
                      <InputTextarea
                        className={"h-10rem col-12"}
                        value={this.state.asset_code || ""}
                        onChange={(e) =>
                          this.setState({ asset_code: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <hr />
            <TabView>
              {this.state.assesment?.map((item, idx) => (
                <TabPanel header={item.header}>
                  
                </TabPanel>
              ))}
            </TabView>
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
            <Link to="/assessment">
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
