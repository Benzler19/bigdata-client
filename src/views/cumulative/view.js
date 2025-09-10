import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import { Loading } from "../../component/customComponent"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import dateFormat from "../../utils/date-format";
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { CumulativeModel, TitleModel, SchoolModel } from "../../models/base"
import { Row } from "reactstrap"
const cumulative_model = new CumulativeModel()
const title_model = new TitleModel()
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
      selectedProduct: null,
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let school = await school_model.getSchoolBy()
      let titleData = await title_model.getTitleBy()
      let cumulative = await cumulative_model.getCumulativeBy()
      this.setState({
        school: school.data,
        cumulative: cumulative.data,
        loading: false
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
          const res = await cumulative_model.deleteCumulativeById({
            cumulative_table_uuid: code,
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

  onRowSelect = (event) => {
    this.props.history.push(`/cumulative/detail/${event.data.cumulative_table_uuid}`)
    this.setState({
      selectedProduct: event.data,
    })
  }

  formatDate = (rowData) => {
    let yearData = parseInt(dateFormat.toFormat(rowData.create_date, "YYYY")) + 543
    return (
        dateFormat.toFormat(rowData.create_date, "DD/MM/" + yearData)
    )
}

formatTime = (rowData) => {
    const createDate = new Date(rowData.create_date);
    createDate.setHours(createDate.getHours());
    const formattedTime = dateFormat.toFormat(createDate, "HH:mm");

    return formattedTime;
};

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
    let items = []
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/cumulative/detail/${this.state.idSet}`)
        },
      })
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/cumulative/update/${this.state.idSet}`)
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
          <Link style={{ textDecoration: "none" }} to="/cumulative/insert">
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
    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.cumulative ? (
          <>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
              <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
                หน้าหลัก
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ระเบียนสะสม
              </Typography>
            </Breadcrumbs>
            <Card title="ระดับผลการเรียน" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.cumulative}
                  scrollable
                  scrollHeight="20rem"
                  tableStyle={{ minWidth: "50rem" }}
                  selectionMode="single"
                  selection={this.state.selectedProduct}
                  onSelectionChange={(e) => this.setState({ selectedProduct: e.value })}
                  onRowSelect={this.onRowSelect}
                  paginator
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                  <Column field="school_name"  header="โรงเรียน"></Column>
                  <Column field="create_by"  header="ผู้ใช้งาน"></Column>
                  <Column field={this.formatDate}  header="วันเดือนปี" ></Column>
                  <Column field={this.formatTime}  header="เวลา" ></Column>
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
                              idSet: rowData.cumulative_table_uuid,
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
