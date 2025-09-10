import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../../component/customComponent"
import { Row } from "reactstrap"
import { StudentModel, TitleModel, ScholarshipModel, StudentInScholarshipModel } from "../../../models/base"
const student_model = new StudentModel()
const title_model = new TitleModel()
const scholarship_model = new ScholarshipModel()
const student_in_scholarship_model = new StudentInScholarshipModel()
class ViewComponent extends React.Component {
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
      const { location } = this.props
      const { state } = location
      
      let code = state.receivedData ? state.receivedData : null
      let codeArray = code?code.split(",") : null
      code = [codeArray]
      
      let student = await student_model.getStudentBy({
        uuids: code,
      })
      let titleData = await title_model.getTitleBy()
      // let scholarshipData = await scholarship_model.getScholarshipBy({
      //   school_table_uuid: student.data.school_table_uuid
      // })
      let scholarship = await student_in_scholarship_model.getStudentInScholarshipBy({
        // student_table_uuid: student.data.student_table_uuid,
        uuids_all: code,
      })
      
      this.setState({
        student: student.data,
        enumProgram: titleData.eNum.enum_program,
        eNumScholarshipType: titleData.eNum.enum_scholarship,
        scholarship: scholarship.data
      })
      this.state.loading = false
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
          const res = await student_model.deleteStudentById({
            student_table_uuid: code,
          })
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
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }
  handleProgram = (rowData) => {
    let nameProgram = ""
    this.state.enumProgram.forEach((e) => {
      if (rowData.program == e.id) {
        nameProgram = e.name
      }
    })
    return nameProgram
  }
  
  ftEnumType(item){
    const nameType = this.state.eNumScholarshipType.filter((e) => e.id == item);
    return nameType[0] != "" && nameType[0] != null ? nameType[0].name : ""
  }

  render() {
    const { permission_delete, permission_edit, permission_view } = this.props.PERMISSION
    let items = []
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/student/detail/${this.state.idSet}`)
        },
      })
    }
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
      </div>
    )
    const titleShowName = (rowData) => {
      var today = new Date()
      let pickdt = new Date(rowData.birthday)
      var timeDiff = Math.abs(today.getTime() - pickdt.getTime())
      var days = Math.floor(timeDiff / (1000 * 3600 * 24))
      var months = Math.floor(days / 30.44)
      var years = Math.floor(months / 12)
      var sexShow = ""

      if (rowData.gender === "1") {
        if (years >= "15") {
          sexShow = "นาย"
        } else {
          sexShow = "เด็กชาย"
        }
      } else if (rowData.gender === "2") {
        if (years >= "15") {
          sexShow = "นางสาว"
        } else {
          sexShow = "เด็กหญิง"
        }
      } else if (rowData.gender === "3") {
        sexShow = "ไม่ระบุเพศ"
      }
      return sexShow
    }

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.scholarship ? (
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
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ข้อมูลนักเรียน
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลนักเรียน" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.scholarship}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                  <Column field={titleShowName} header="คำนำหน้า"></Column>
                  <Column field="first_name" header="ชื่อจริง"></Column>
                  <Column field="last_name" header="นามสกุล"></Column>
                  <Column field="student_code" header="รหัสนักเรียน"></Column>
                  <Column field="year_class_name" header="ชั้นเรียน"></Column>
                  <Column field="classroom_name" header="ห้องเรียน"></Column>
                 
                  <Column
                    field={this.handleProgram}
                    header="แผนการเรียน"
                  ></Column>
                  <Column field="scholarship_name" header="ทุนที่ได้"></Column>
                  <Column field="scholarship_type" header="ประเภททุน" body={(rowData) => this.ftEnumType(rowData.scholarship_type)}></Column>
                  <Column
                    field=""
                    header="การจัดการ"
                    body={(rowData) => (
                      <div>
                        <Menu
                          model={items}
                          popup
                          ref={(el) => (this.menu = el)}
                          id="popup_menu"
                        />
                        <Button
                          label=""
                          icon="pi pi-ellipsis-h"
                          className="p-button-sm p-button-outlined p-button-secondary"
                          style={{ height: "0.5rem", weight: "0.5rem" }}
                          onClick={(event) => {
                            this.menu.toggle(event)
                            this.setState({
                              idSet: rowData.student_table_uuid,
                            })
                          }}
                          aria-controls="popup_menu"
                          aria-haspopup
                        />
                      </div>
                    )}
                  />
                </DataTable>
              </Row>
            </Card>
          </>
        ) : null}
      </>
    )
  }
}

export default ViewComponent
