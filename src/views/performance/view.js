import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../component/customComponent"
import dateFormat from "../../utils/date-format"
import { Row } from "reactstrap"
import { PerformanceModel, TitleModel } from "../../models/base"
import { UploadModel } from "../../models/upload"
const performance_model = new PerformanceModel()
const title_model = new TitleModel()
const upload_model = new UploadModel()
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
      let performance = await performance_model.getPerformanceBy()
      let titleData = await title_model.getTitleBy()
      this.setState({
        performance: performance.data,
        eNumPerformanceType: titleData.eNum.enum_performance_type,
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
          const res = await performance_model.deletePerformanceById({
            performance_table_uuid: code,
          })
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.deleteFile(this.state.nameFileLoad)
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

  downloadFile = async () => {
    let nameFile = this.state.nameFileLoad
    const fileLoad = await upload_model.getUpload(nameFile)
  }

  deleteFile = async () => {
    let nameFile = this.state.nameFileLoad
    const fileDalete = await upload_model.deleteUpload(nameFile)
  }

  onRowSelect = (event) => {
    this.props.history.push(`/performance/detail/${event.data.performance_table_uuid}`)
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
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
        {permission_add === 1 ? (
          <span>
            <Link style={{ textDecoration: "none" }} to="/performance/insert">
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
    if (permission_view == "1" || (true && this.state.nameFileLoad)) {
      items.push({
        label: "ดาวน์โหลด",
        icon: "pi pi-download",
        command: () => {
          this.downloadFile(this.state.nameFileLoad)
        },
      })
    }
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/performance/detail/${this.state.idSet}`)
        },
      })
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/performance/update/${this.state.idSet}`)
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

    const ftPerformanceType = (rowData) => {
      let nameType = ""
      this.state.eNumPerformanceType.forEach((e) => {
        if (rowData.performance_type == e.id) {
          nameType = e.name
        }
      })
      return nameType
    }

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.performance ? (
          <>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
              <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
                หน้าหลัก
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ข้อมูลปฏิบัติงาน
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลปฏิบัติงาน" className="shadow-3">
              <Row>
                <DataTable
                  value={this.state?.performance}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  selectionMode="single"
                  selection={this.state.selectedProduct}
                  onSelectionChange={(e) => this.setState({ selectedProduct: e.value })}
                  onRowSelect={this.onRowSelect}
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                  <Column field="performance_name" header="ชื่อปฏิบัติงาน" sortable></Column>
                  <Column field={(option) => dateFormat.toFormat(option.performance_date, "DD-MM-YYYY")} header="วันเดือนปี ที่เริ่ม"></Column>
                  <Column field={(option) => dateFormat.toFormat(option.performance_end_date, "DD-MM-YYYY")} header="วันเดือนปี ที่สิ้นสุด"></Column>
                  <Column field={ftPerformanceType} header="ประเภทปฏิบัติงาน"></Column>
                  <Column field="responsible_person" header="ผู้รับผิดชอบ" sortable></Column>
                  <Column sortable field="file_name" header="ไฟล์"></Column>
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
                            this.setState({
                              idSet: rowData.performance_table_uuid,
                              nameFileLoad: rowData.file_name,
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
