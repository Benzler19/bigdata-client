import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { MeasurementCentralModel } from "../../../models"
import { Loading } from "../../../component/customComponent"
const measurement_central_model = new MeasurementCentralModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      room: [],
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
      let { code } = this.props.match.params
      let measurement_central =
        await measurement_central_model.getMeasurementCentralById({
          source_table_uuid: code,
        })
      this.setState({
        measurement_central: measurement_central.data,
        code,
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
          const res =
            await measurement_central_model.deleteMeasurementCentralById({
              measurement_central_table_uuid: this.state.idSet,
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
  render() {
    const {
      permission_delete,
      permission_edit,
      permission_view,
      permission_add,
    } = this.props.PERMISSION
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
          <Link
            style={{ textDecoration: "none" }}
            to={`/measurement-central/insert/${this.state.code}`}
          >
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
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(
            `/measurement-central/detail/${this.state.idSet}`
          )
        },
      })
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(
            `/measurement-central/insert/${this.state.idSet}`
          )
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
    const rowSelect = (e) => {
      this.props.history.push(
        `/measurement-central/detail/${e.data.measurement_central_table_uuid}`
      );
      this.setState({
        selected_source: e.data,
      })
     }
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
            to="/measurement-central/view-source"
          >
            สาระแกนกลาง
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            ดัชนีชี้วัดและการเรียนรู้แกนกลาง
          </Typography>
        </Breadcrumbs>
        <Card title="ดัชนีชี้วัดและการเรียนรู้แกนกลาง" className={"shadow-3"}>
          <DataTable
            value={this.state?.measurement_central}
            paginator
            rows={10}
            rowsPerPageOptions={[10, 20, 30, 50]}
            header={header} 
            selectionMode="single" // You can use "single" or "multiple" for selection mode
            selection={this.state.selected_source}
            onSelectionChange={(e) =>
              this.setState({ selected_source: e.value })
            }
            onRowSelect={rowSelect}
            globalFilter={this.state.global_filter}
            size={"small"}
            className="datatable-responsive"
            responsiveLayout="scroll"
            emptyMessage="ไม่พบดัชนีชี้วัดแกนกลาง."
          >
            <Column
              body={(row, idx) => idx.rowIndex + 1}
              header="ลำดับที่"
            ></Column>
            <Column field="class_year_text" sortable header="ชั้นปี"></Column>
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
                        idSet: rowData.measurement_central_table_uuid,
                      })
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
