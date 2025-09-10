import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Button,
  InputText,
  DataTable,
  Column,
  Menu,
  Dropdown,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { ScheduleModel } from "../../../models"
import { Loading } from "../../../component/customComponent"
const schedule_model = new ScheduleModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      schedule: [],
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
      let schedule = await schedule_model.getScheduleBy()
      
      const chkRole = schedule.data.filter(item=>
        item.classroom_table_uuid === this.props.USER.classroom_table_uuid
        )
      this.setState({ 
        schedule: this.props.USER.classroom_table_uuid != '' && this.props.USER.classroom_table_uuid != undefined ? chkRole : schedule.data,
        loading: false,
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
            const res = await schedule_model.deleteScheduleById({ schedule_table_uuid: code })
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
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }
  onRowSelect = (event) => {
    this.props.history.push(
      `/schedule-student/detail/${event.data.schedule_table_uuid}`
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
        {permission_add === 1 ? (
          <span>
            <Link style={{ textDecoration: "none" }} to="/schedule-student/insert">
              <Button
                icon="pi pi-plus"
                type="submit"
                style={{ display: "flex", marginLeft: "auto" }}
                className={"border-round-md h-2rem"}
                label="เพิ่มตารางสอน"
                severity="success"
                rounded
                size="small"
              />
            </Link>
          </span>
        ) : null}
      </div>
    )
    const cities = [
      { name: 'ใช้งาน', code: 'NY' },
      { name: 'ร่าง', code: 'RM' },
      { name: 'ปิดการใช้งาน', code: 'LDN' },
    ];
    let items = []
    if (permission_view == '1') {
      items.push({
        label: 'รายละเอียด',
        icon: 'pi pi-plus',
        command: () => {
          this.props.history.push(`/schedule-student/detail/${this.state.idSet}`)
        }
      })
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/schedule-student/update/${this.state.idSet}`)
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
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>ตารางเรียน</Typography>
        </Breadcrumbs>
        <Card title="จัดการตารางเรียน" className={"shadow-3"}>
          <DataTable
            value={this.state?.schedule}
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
            emptyMessage="ไม่พบตารางเรียน."
          >
            <Column body={(row, idx) => idx.rowIndex + 1} header="ลำดับที่"></Column>
            <Column field="classroom_name" header="ห้องเรียน"></Column>
            <Column field="academic_year_name" header="ปีการศึกษา"></Column>
            <Column field="academic_year_term" header="ภาคเรียน"></Column>
            <Column field={(rowData) => rowData.total_subject_period + " / " + rowData.total_activity_period} header="จำนวนวิชา/กิจกรรม"></Column>
            <Column field="role_name" header="สถานะ" body={(row) =>
              <Dropdown value={"selectedCity"} options={cities} optionLabel="name"
                placeholder="ใช้งาน" className="w-full md:w-10rem p-0" style={{ height: '2.5rem' }} />
            }></Column>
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
                      this.setState({ idSet: rowData.schedule_table_uuid })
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
