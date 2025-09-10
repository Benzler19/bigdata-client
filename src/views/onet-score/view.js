import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import dateFormat from "../../utils/date-format"
import { Loading } from "../../component/customComponent"
import {
  StaffModel,
  RegaliaModel,
  PeriodModel,
  YearClassModel,
  ClassroomModel,
} from "../../models/base"
import { Row } from "reactstrap"
const staff_model = new StaffModel()
const regalia_model = new RegaliaModel()
const period_model = new PeriodModel()
const year_class_model = new YearClassModel()
const class_room_model = new ClassroomModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      year_class: [],
      class_room: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let user_local = localStorage.getItem("session-user")
      let check_school_table_uuid = localStorage.getItem(
        "check_school_table_uuid"
      )
      let { staff_table_uuid, school_table_uuid } = JSON.parse(user_local)
        ? JSON.parse(user_local)
        : ""
      let { code } = this.props.match.params
      const staff = await staff_model.getStaffBy()
      const period = await period_model.getPeriodById({
        staff_table_uuid: code ? code : staff_table_uuid,
      })
      const group_data = period.data.reduce((result, item) => {
        const {
          subject_code,
          subject_name,
          classroom_name,
          classroom_table_uuid,
          subject_table_uuid,
        } = item
        const exist_item = result.find(
          (group) =>
            group.classroom_name === classroom_name &&
            group.subject_code === subject_code
        )
        if (!exist_item) {
          result.push({
            subject_code,
            subject_name,
            classroom_name,
            classroom_table_uuid,
            subject_table_uuid,
          })
        }
        return result
      }, [])
      let group_data_filter = group_data.filter(
        (item) => item.subject_code != ""
      )
      let year_class = await year_class_model.getYearClassBy()
      let class_room = await class_room_model.getClassroomBy()
      let year_class_filter = year_class.data.filter((row) => row.year_class_name == "มัธยมศึกษาปีที่ 3" || row.year_class_name == "มัธยมศึกษาปีที่ 6")
      this.setState({
        staff: staff.data,
        group_data,
        group_data_filter,
        year_class: year_class_filter,
        class_room: class_room.data,
        check_school_table_uuid: check_school_table_uuid ? check_school_table_uuid : "undefined",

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
          const res = await staff_model.deleteStaffById({
            staff_table_uuid: code,
          })
          const res_regalia = await regalia_model.deleteRegaliaById({
            staff_table_uuid: code,
          })
          if (res.require && res_regalia.require) {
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
  handleClick = (item) => {
    this.props.history.push(`/onet-score/insert/${item}`)
  }
  render() {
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

    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
    let items = []
    // if (permission_add == "1" ) {
    //   items.push({
    //     label: "เพิ่มเวลาเรียน",
    //     icon: "pi pi-user-plus",
    //     command: () => {
    //       // this.props.history.push(`/sub-class-time/insert/${this.state.idSet}`)
    //       this.props.history.push(
    //         `/sub-class-time/insert/${this.state.idSet}/${this.state.idSet1}`
    //       )
    //     },
    //   })
    // }
    // if (permission_view == "1" ) {
    //   items.push({
    //     label: "ประวัติการเช็คชื่อ",
    //     icon: "pi pi-plus",
    //     command: () => {
    //       // this.props.history.push(`/sub-class-time/check_time/${this.state.idSet}`)
    //       this.props.history.push(
    //         `/sub-class-time/check_time/${this.state.idSet}/${this.state.idSet1}`
    //       )
    //     },
    //   })
    // }

    const { ingredient, year_class } = this.state

    return (
      <>
        <Loading show={this.state.loading} />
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
              คะแนน onet
            </Typography>
          </Breadcrumbs>

          <Card title="คะแนน onet" className={"shadow-3 mt-3"}>
            {this.state.check_school_table_uuid != "undefined" ? (
              <>
                <Row>
                  <div style={{ display: "flex", flexDirection: "row" }}>
                    {this.state.year_class.map((yearData, index) => (
                      <div
                        key={index}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          margin: "5px",
                          padding: "10px",
                          borderRadius: "5px",
                          width: "150px",
                        }}
                      >
                        <div>{yearData.year_class_name}</div>
                        {this.state.class_room.map(
                          (classRoomData, columnIndex) => {
                            if (
                              yearData.year_class_table_uuid ===
                              classRoomData.year_class_table_uuid
                            ) {
                              return (
                                <Button
                                  key={columnIndex}
                                  type=""
                                  className={"m-1"}
                                  label={classRoomData.classroom_name}
                                  onClick={() =>
                                    this.handleClick(
                                      classRoomData.classroom_table_uuid
                                    )
                                  }
                                  style={{
                                    backgroundColor: "#D14D72",
                                    color: "white",
                                    borderRadius: "5px",
                                    padding: "5px 10px",
                                    cursor: "pointer",
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                  }}
                                />
                              )
                            }
                            return null
                          }
                        )}
                      </div>
                    ))}
                  </div>
                </Row>
              </>
            ) : (
              <h1
                style={{
                  textAlign: "center",
                  backgroundColor: "rgb(240, 240, 240)",
                }}
              >
                กรุณาเลือกโรงเรียนด้านบน
              </h1>
            )}
          </Card>
        </>
      </>
    )
  }
}

export default ViewComponent
