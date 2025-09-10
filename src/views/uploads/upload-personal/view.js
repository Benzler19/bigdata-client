import React from "react"
import Swal from "sweetalert2"
import { Link } from "react-router-dom";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
} from "primereact"
import { Col, FormGroup, Row } from "reactstrap"
import { SchoolModel, StaffModel } from "../../../models"
import { ExcelReader, Loading } from "../../../component/customComponent"
import ExportExcelPersonal from "../component/export-excel-personal"

const school_model = new SchoolModel()
const staff_model = new StaffModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      json_data: [],
      time_sequence: "",
      school_name: "",
      file_format: "",
      file_type: "",
      school: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let user_local = localStorage.getItem("session-user");
      const { username } = JSON.parse(user_local);
      let school = await school_model.getSchoolBy()
      this.setState({
        username,
        school: school.data,
        school_name: (school.data.length == 1 ? school.data[0] : ""),
        loading: false,
      })
    })

  _handleSubmit = async (event) => {
    event.preventDefault()
    this._checkSubmit() &&
      this.setState({ loading: true }, async () => {
        const res = await staff_model.insertUploadStaff({
          username: this.state.username,
          school_table_uuid: this.state.school_name.school_table_uuid,
          staff_list: this.state?.json_data.data.map((item) => {
            const trimmedItem = {}
            for (const prop in item) {
              if (item.hasOwnProperty(prop)) {
                trimmedItem[prop.trim()] = item[prop]
              }
            }

            return trimmedItem
          }),
        })
        if (res.require) {
          this.setState({ loading: false },
            () => Swal.fire({
              title: "บันทึกข้อมูลแล้ว !",
              icon: "success",
              timer: 2000,
              showConfirmButton: false,
            }).then((v) => window.location.reload()))

        } else {
          this.setState({ loading: false },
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
    if (
      this.state.json_data.lenght === 0 ||
      this.state.json_data === undefined
    ) {
      Swal.fire({
        title: "กรุณาเลือกไฟล์ !!!",
        icon: "warning",
      })
      return false
    } else if (
      this.state.school_name === "" ||
      this.state.school_name === undefined
    ) {
      Swal.fire({
        title: "กรุณาเลือกโรงเรียน !!!",
        icon: "warning",
      })
      return false
    } else {
      return true
    }
  }
  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl p-inputtext-sm"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
      </div>
    )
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
          <Typography component="div" style={{ fontWeight: "bold" }}>
            อัปโหลดข้อมูลบุคลากร
          </Typography>
        </Breadcrumbs>
        <Card
          title={`อัปโหลดข้อมูลบุคลากร`}
          subTitle={<hr />}
          className={"mb-3"}
        >
          <Row>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label>เลือกไฟล์</label>
                    <ExcelReader
                      onFinish={(data) => {
                        this.setState({ json_data: data })
                      }}
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label>โรงเรียน</label>
                    <Dropdown
                      className={" col-12 md:col-6  p-0 "}
                      value={this.state.school_name}
                      style={{ height: "2.4rem" }}
                      onChange={(e) =>
                        this.setState({ school_name: e.target.value }, () =>
                          console.log(this.state.school_name)
                        )
                      }
                      options={this.state.school}
                      optionLabel="school_name"
                      placeholder="เลือกโรงเรียน"
                      filter
                      disabled={this.state.school.length == 1}
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <br />
                    <ExportExcelPersonal />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
        {console.log('this.state.json_data >> ', this.state.json_data)}
        {this.state.json_data != "" ? (
          <Card title={`ข้อมูลตัวอย่าง`}>
            <DataTable
              value={this.state?.json_data.data}
              tableStyle={{ minWidth: "50rem" }}
              paginator
              rows={5}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column body={(row, idx) => idx.rowIndex + 1} header="ลำดับ"></Column>
              <Column field="id_card" header="เลขบัตรประชาชน"></Column>
              <Column field="first_name" header="ชื่อจริง"></Column>
              <Column field="last_name" header="นามสกุล"></Column>
              <Column field="phone_number" header="เบอร์ติดต่อ"></Column>
            </DataTable>
          </Card>
        ) : null}
        <div
          style={{
            display: "flex",
            justifyContent: "end",
          }}
        >
          <Button
            type="submit"
            severity="success"
            className={"m-1"}
            label="เพิ่มข้อมูล"
            onClick={(e) => this._handleSubmit(e)}
          />
          <Button
            type=""
            severity="danger"
            className={"m-1"}
            label="ยกเลิก"
            onClick={() => this.props.history.goBack()}
          />
        </div>
      </>
    )
  }
}

export default ViewComponent
