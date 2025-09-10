import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import { Loading } from "../../../component/customComponent"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { CurriculumModel, TitleModel } from "../../../models/base"
import { Row } from "reactstrap"
const curriculum_model = new CurriculumModel()
const title_model = new TitleModel()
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
      //  let { code } = this.props.match.params
      //   let codeArray = code.split(',');
      //   code = [codeArray]
      const { location } = this.props
      const { state } = location
      let code = state ? state.receivedData : null
      let codeArray = code.split(",")
      code = [codeArray]
      let curriculum = await curriculum_model.getCurriculumBy({
        uuids: code,
      })
      let titleData = await title_model.getTitleBy()

      this.setState({
        curriculum: curriculum.data,
        enumProgram: titleData.eNum.enum_program,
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
          const res = await curriculum_model.deleteCurriculumSchoolBudgetById({
            curriculum_table_uuid: code,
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
    const { permission_delete, permission_edit, permission_view } = this.props.PERMISSION
    let items = []
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/curriculum/detail/${this.state.idSet}`)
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

    
    const ftLearningPlan = (rowData) => {
      let nameProgram = ""
      this.state.enumProgram.forEach((e) => {
        if (rowData.program == e.id) {
          nameProgram = e.name
        }
      })
      return nameProgram
    }

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.curriculum ? (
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
                ข้อมูลหลักสูตรแผนการเรียน
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลหลักสูตรแผนการเรียน" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.curriculum}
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
                  <Column
                    field="curriculum_name"
                    header="ชื่อหลักสูตร"
                  ></Column>
                  <Column field={ftLearningPlan} header="แผนการเรียน"></Column>
                  <Column
                    field="count_credit"
                    header="จำนวนวิชา/กิจกรรม"
                  ></Column>
                  <Column field="sum_credit" header="หน่วยกิต"></Column>
                  <Column
                    field="curriculum_year"
                    header="ปี จัดหลักสูตร"
                  ></Column>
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
                              idSet: rowData.curriculum_table_uuid,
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
