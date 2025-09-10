import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Button,
  InputText,
  Image,
  DataTable,
  Column,
  Menu
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { StaffModel, OrgChartModel, SchoolModel } from "../../models/base"
const staff_model = new StaffModel()
const org_chart_model = new OrgChartModel()
const school_model = new SchoolModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      base64: "",
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      const school = await school_model.getSchoolBy()
      this.setState({
        school: school.data,
      })
    })

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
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
          })
      }
    )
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

  onRowSelect = (event) => {
    this.props.history.push(
      `/organize-chart/detail/${event.data.school_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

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
    let items = []
    if (permission_edit == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/organize-chart/detail/${this.state.idSet}`)
        },
      })
    }
    if (permission_delete == "1" ) {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet)
        },
      })
    }
    return (
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component='div' style={{ fontWeight: "bold" }}>
            แผนผังองค์กร
          </Typography>
        </Breadcrumbs>
        {/* <Card title="ข้อมูลผังองค์กร" className={"mt-1"}> */}
        <div className="card overflow-x-auto">
          <div style={{ marginLeft: "2rem", marginTop: "2rem" }}>
            <h1>ข้อมูลผังองค์กร</h1>
          </div>
          <DataTable
            value={this.state?.school}
            paginator
            selectionMode="single"
            selection={this.state.selectedProduct}
            onSelectionChange={(e) =>
              this.setState({ selectedProduct: e.value })
            }
            onRowSelect={this.onRowSelect}
            rows={10}
            rowsPerPageOptions={[10, 20, 30, 50]}
            header={header}
            globalFilter={this.state.global_filter}
            size={"small"}
            className="datatable-responsive"
            responsiveLayout="scroll"
            emptyMessage="ไม่พบผังองค์กรณ์."
          >
            <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
            <Column field={(row) => row.school_name} header="โรงเรียน" ></Column>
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
                      this.setState({ idSet: rowData.school_table_uuid })
                    }}
                    aria-controls="popup_menu"
                    aria-haspopup
                  />
                </div>
              )}
            />
          </DataTable>
        </div>
      </>
    )
  }
}

export default ViewComponent
