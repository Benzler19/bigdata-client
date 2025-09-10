import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu, Dropdown } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { RoleModel, SchoolModel, SchoolGroupModel } from "../../../models"
import { Loading } from "../../../component/customComponent"
const role_model = new RoleModel()
const school_model = new SchoolModel()
const school_group_model = new SchoolGroupModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      role: [],
      loading: true,
      school_table_uuid: "",
      school_group_table_uuid: "",
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let school_group = await school_group_model.getSchoolGroupBy()
      let role = await role_model.getRoleBy()
      let school = await school_model.getSchoolBy()
      let role_filter = role.data?.filter(item => item.role_id >= 36 && item.role_id != 7 )
      let role_user = this.props.USER.role_id
      this.setState({
        role: role_user == 7 ?role.data:role_filter,
        school: school.data,
        school_group: school_group.data,
        loading: false,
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
          const res = await role_model.deleteRoleById({ role_id: code })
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

  onRowSelect = (event) => {
    this.props.history.push(`/permission/detail/${event.data.role_id}`)
    this.setState({
      selectedProduct: event.data,
    })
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
        {permission_add === 1 ? (
          <span>
            <Link style={{ textDecoration: "none" }} to="/permission/insert">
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
        ) : null}
      </div>
    )
    let items = []
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/permission/detail/${this.state.idSet}`)
        },
      })
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/permission/update/${this.state.idSet}`)
        },
      })
    }
    if (permission_delete == "1") {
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
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div">จัดการสิทธิ์การใช้งาน</Typography>
        </Breadcrumbs>
        <Card title="จัดการสิทธิ์การใช้งาน" className={"mt-1"}>
          <DataTable
            value={this.state?.role}
            paginator
            selectionMode="single"
            selection={this.state.selectedProduct}
            onSelectionChange={(e) => this.setState({ selectedProduct: e.value })}
            onRowSelect={this.onRowSelect}
            rows={10}
            rowsPerPageOptions={[10, 20, 30, 50]}
            header={header}
            globalFilter={this.state.global_filter}
            size={"small"}
            className="datatable-responsive"
            responsiveLayout="scroll"
            emptyMessage="ไม่พบสิทธิ์การใช้งาน."
          >
            <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
            <Column field="role_name" sortable header="สิทธิ์การใช้งาน"></Column>
            <Column field="school_name" sortable header="โรงเรียน"></Column>
            <Column
              field=""
              header="การจัดการ"
              body={(rowData) => (
                <div>
                  <Menu model={items} popup ref={(el) => (this.menu = el)} id="popup_menu" />
                  <Button
                    label=""
                    icon="pi pi-ellipsis-h"
                    className="p-button-sm p-button-outlined p-button-secondary"
                    style={{ height: "0.5rem", weight: "0.5rem" }}
                    onClick={(event) => {
                      this.menu.toggle(event)
                      this.setState({ idSet: rowData.role_id })
                    }}
                    aria-controls="popup_menu"
                    aria-haspopup
                  />
                </div>
              )}
            />
          </DataTable>
        </Card>
      </>
    )
  }
}

export default ViewComponent
