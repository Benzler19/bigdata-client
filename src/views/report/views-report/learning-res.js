import React from "react"
import { Link, NavLink } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
  MultiSelect,
  Dialog,
  Menu,
  Toast,
} from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading } from "../../../component/customComponent"
import dateFormat from "../../../utils/date-format"
import { Col, FormGroup, Input, Row } from "reactstrap"
import { LearningResModel, TitleModel } from "../../../models/base"
const learning_res_model = new LearningResModel()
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
      // let { code, label } = this.props.match.params
      // let codeArray = code.split(",")
      // code = [codeArray]

      const { location } = this.props
      const { state } = location
      let type = state ? state.type : null
      // let codeArray = code.split(",")
      // code = [codeArray]
      let learning_res = await learning_res_model.getLearningResBy()
      let titleData = await title_model.getTitleBy()
      let fillter_learning_res_school = learning_res.data.filter(
        (row) => row.learning_res_type == "1"
      );
      let fillter_learning_res_community = learning_res.data.filter(
        (row) => row.learning_res_type == "2"
      );
      this.setState({
        learning_res: type == 1 ? fillter_learning_res_school: type == 2 ? fillter_learning_res_community: null,
        eNumLearningResType: titleData.eNum.enum_learning_res_type,
        fillter_learning_res_school: fillter_learning_res_school,
        fillter_learning_res_community: fillter_learning_res_community,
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
          const res = await learning_res_model.deleteLearningResById({
            learning_res_table_uuid: code,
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

  ftLearningResType = (rowData) => {
    let nameShow = ""
    this.state.eNumLearningResType.map((item) => {
      if (item.id == rowData.learning_res_type) {
        nameShow = item.name
      }
    })
    return nameShow
  }

  render() {
    const { permission_delete, permission_edit, permission_view } = this.props.PERMISSION
    let items = []
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/learning-res/detail/${this.state.idSet}`)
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

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.learning_res ? (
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
                ข้อมูลแหล่งเรียนรู้
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลแหล่งเรียนรู้" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.learning_res}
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
                  <Column field="school_name" header="โรงเรียน"></Column>
                  <Column
                    field="learning_res_name"
                    header="ชื่อแหล่งการเรียนรู้"
                  ></Column>
                  <Column
                    field={this.ftLearningResType}
                    header="ประเภทแหล่งเรียนรู้"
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
                              idSet: rowData.learning_res_table_uuid,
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
