import React from "react"
import { Link, withRouter } from "react-router-dom";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import "moment/locale/th"; // Import Thai locale
import Swal from "sweetalert2"
import {
  Card,
  Button,
  InputText,
  DataTable,
  Column,
  Menu,
  Dialog,
} from "primereact"
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Typography from '@mui/material/Typography';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Loading } from "../../component/customComponent"
import { ActivityModel, EventScheduleModel } from "../../models/base"
import { Col, FormGroup, Input, Row } from "reactstrap"
import dateFormat from "../../utils/date-format"

const event_schedule_model = new EventScheduleModel()

moment.locale("th");
const localizer = momentLocalizer(moment);

class ViewComponent extends React.Component {

  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      events: [],
      BCeck: false,
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let event_schedule = await event_schedule_model.getEventScheduleBy()
      event_schedule.data.map((item, index) => {
        let yearShowStart = new Date(dateFormat.toFormat(item.start_date, "YYYY-MM-DD")).getFullYear() - 543;
        let monthShowStart = new Date(dateFormat.toFormat(item.start_date, "YYYY-MM-DD")).getMonth() + 1;
        let dayShowStart = new Date(dateFormat.toFormat(item.start_date, "YYYY-MM-DD")).getDate();

        let yearShowEnd = new Date(dateFormat.toFormat(item.end_date, "YYYY-MM-DD")).getFullYear() - 543;
        let monthShowEnd = new Date(dateFormat.toFormat(item.end_date, "YYYY-MM-DD")).getMonth() + 1;
        let dayShowEnd = new Date(dateFormat.toFormat(item.end_date, "YYYY-MM-DD")).getDate();

        this.state.events.push({
          title: item.event_schedule_name,
          allDay: true,
          start: new Date(yearShowStart + "-" + monthShowStart + "-" + dayShowStart),
          end: new Date(yearShowEnd + "-" + monthShowEnd + "-" + dayShowEnd),
          id: item.event_schedule_table_uuid,
        });
      })
      this.setState({
        event_schedule: event_schedule.data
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
            const res = await event_schedule_model.deleteEventScheduleId({ event_schedule_table_uuid: code })
            if (res.require) {
              Swal.fire({
                title: "ลบรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then((v) => {
                this.setState({
                  events:[]
                })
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

          <span >
            <Link style={{ textDecoration: 'none' }} to='/event-schedule/insert'>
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
    if (permission_view == '1') {
      items.push({
        label: 'รายละเอียด',
        icon: 'pi pi-plus',
        command: () => {
          this.setState({
            BCeck: false
          })
          this.props.history.push(`/event-schedule/detail/${this.state.idSet}`)
        }
      })
    }
    if (permission_edit == '1') {
      items.push({
        label: 'แก้ไข',
        icon: 'pi pi-user-edit',
        command: () => {
          this.setState({
            BCeck: false
          })
          this.props.history.push(`/event-schedule/update/${this.state.idSet}`)
        }
      })
    }
    if (permission_delete == '1') {
      items.push({
        label: 'ลบ',
        icon: 'pi pi-times',
        command: () => {
          this.setState({
            BCeck: false
          })
          this._onDelete(this.state.idSet)
        }
      })
    }

    return (
      <>
        {this.state.event_schedule ?
          <>
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              aria-label="breadcrumb"
            >
              <Link style={{ textDecoration: 'none', color: "rgba(0, 0, 0, 0.6)" }} to="/" >
                หน้าหลัก
              </Link>
              <Typography component='div' style={{ fontWeight: "bold" }} >
                ตารางจัดกิจกรรม
              </Typography>
            </Breadcrumbs>
            <Card title="ตารางจัดกิจกรรม" className="shadow-3" >
              <Row>
                {/* <DataTable
                  value={this.state?.event_schedule}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="event_schedule_name" header="ชื่อกิจกรรม"></Column>
                  <Column field="event_schedule_type" header="ประเภท"></Column>
                  <Column field="num_day" header="ระยะเวลา (วัน)"></Column>
                  <Column field="day" header="วัน.เดือน.ปี"></Column>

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
                            this.setState({ idSet: rowData.event_schedule_table_uuid })
                          }}
                          aria-controls="popup_menu"
                          aria-haspopup
                        />
                      </div>
                    )}
                  />
                </DataTable> */}
                <Link style={{ textDecoration: "none" }} to="/event-schedule/insert">
                  <Button
                    type="submit"
                    style={{ display: "flex", marginLeft: "auto", marginTop: "-4.3rem", marginBottom: "1rem" }}
                    className={""}
                    label="เพิ่ม"
                    severity="success"
                    rounded
                    size="small"
                  />
                </Link>
                <div style={{ height: "500px" }}>
                  <Calendar
                    localizer={localizer}
                    events={this.state.events}
                    defaultDate={new Date()}
                    views={[Views.AGENDA, Views.MONTH]}
                    startAccessor="start"
                    endAccessor="end"
                    onSelectEvent={(event) => {
                      this.setState({
                        BCeck: true,
                        idSet: event.id,
                        showTitle: event.title,
                      });
                    }}
                  />
                </div>
                <Dialog header="" visible={this.state.BCeck} onHide={() => this.setState({ BCeck: false })}>
                  <Menu model={items} />
                </Dialog>

              </Row>
            </Card>
          </>
          : null}
      </>
    )
  }
}

export default withRouter(ViewComponent);
