import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Col, FormGroup, Input, Row } from "reactstrap"
import { Loading } from "../../component/customComponent"
import dateFormat from "../../utils/date-format"
import { AwardModel, TitleModel, YearClassModel } from "../../models/base"
import { fabClasses } from "@mui/material"
const award_model = new AwardModel()
const title_model = new TitleModel()
const year_class_model = new YearClassModel()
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
      let award = await award_model.getAwardBy({ award_status: "3" })
      let year_class = await year_class_model.getYearClassBy()
      let titleData = await title_model.getTitleBy()
      this.setState({
        eNumAwardType: titleData.eNum.enum_award_student_type,
        award: award.data,
        year_class: year_class.data
      })
      this.state.loading = false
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
            const res = await award_model.deleteStudentInAwardAllById({
              award_table_uuid: code,
            })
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
      `/award-student/detail/${event.data.award_table_uuid}`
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
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
        {permission_add === 1 ? (
        <span>
          <Link style={{ textDecoration: "none" }} to="/award-student/insert">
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
          this.props.history.push(`/award-student/detail/${this.state.idSet}`)
        },
      })
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/award-student/update/${this.state.idSet}`)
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

    const ftAwardType = (rowData) => {
      let nameType = ""
      this.state.eNumAwardType.forEach((e) => {
        if (parseInt(rowData.award_type) == e.id) {
          nameType = e.name
        }
      })
      return nameType
    }

    const ftYearClass = (rowData) => {
      let nameType = ""
      this.state.year_class.forEach((e) => {
        if (rowData.year_class_table_uuid == e.year_class_table_uuid) {
          nameType = e.year_class_name
        }
      })
      return nameType
    }

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.award ? (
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
                ข้อมูลรางวัลนักเรียน
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลรางวัลนักเรียน" className="shadow-3">
              <Row>
                <DataTable
                  value={this.state?.award}
                  tableStyle={{ minWidth: "50rem" }}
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
                  size="small"
                  className={"text-center"}
                >
                  <Column
                    field="award_project_name"
                    header="ชื่อโครงการ"
                  ></Column>
                  <Column field="award_name" header="ชื่อรางวัล"></Column>
                  <Column
                    field={(option) =>
                      dateFormat.toFormat(`${option.award_day}`, "DD-MM-YYYY")
                    }
                    header="วันที่รับรางวัล"
                  ></Column>
                  {/* <Column field="recipient" header="ผู้รับรางวัล"></Column> */}
                  <Column field={ftYearClass} header="ระดับชั้น"></Column>
                  <Column field={ftAwardType} header="ประเภทรางวัล"></Column>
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
                            this.setState({ idSet: rowData.award_table_uuid })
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
