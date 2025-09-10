import React from "react";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import "moment/locale/th"; // Import Thai locale
import Swal from "sweetalert2";
import { Card, Button, Dialog } from "primereact";
import { Loading } from "../../../component/customComponent";
import { EventScheduleModel } from "../../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
import dateFormat from "../../../utils/date-format";

const event_schedule_model = new EventScheduleModel();

moment.locale("th");
const localizer = momentLocalizer(moment);

class EventCalendar extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      events: [],
      modal: false,
      select: [],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let event_schedule = await event_schedule_model.getEventScheduleBySchoolGroup();
      event_schedule.data.map((item, index) => {
        let yearShowStart = new Date(dateFormat.toFormat(item.start_date, "YYYY-MM-DD")).getFullYear() - 543;
        let monthShowStart = new Date(dateFormat.toFormat(item.start_date, "YYYY-MM-DD")).getMonth() + 1;
        let dayShowStart = new Date(dateFormat.toFormat(item.start_date, "YYYY-MM-DD")).getDate();

        let yearShowEnd = new Date(dateFormat.toFormat(item.end_date, "YYYY-MM-DD")).getFullYear() - 543;
        let monthShowEnd = new Date(dateFormat.toFormat(item.end_date, "YYYY-MM-DD")).getMonth() + 1;
        let dayShowEnd = new Date(dateFormat.toFormat(item.end_date, "YYYY-MM-DD")).getDate();

        let formattedStart = dateFormat.toFormat(item.start_date, "DD/MM/YYYY");
        let formattedEnd = dateFormat.toFormat(item.end_date, "DD/MM/YYYY");

        this.state.events.push({
          title: item.event_schedule_name,
          allDay: true,
          start: new Date(yearShowStart + "-" + monthShowStart + "-" + dayShowStart),
          end: new Date(yearShowEnd + "-" + monthShowEnd + "-" + dayShowEnd),
          id: item.event_schedule_table_uuid,
          color: item.color,
          school_name: item.school_name,
          event_type: item.event_schedule_type,
          start_date: formattedStart,
          end_date: formattedEnd,
          note: item.note,
        });
      });
      this.setState({
        event_schedule: event_schedule.data,
      });
    });

  eventStyleGetter(event, start, end, isSelected) {
    let background = event.color ? event.color : "#9e9e9e";
    return {
      style: {
        backgroundColor: background,
      },
    };
  }

  messages = {
    today: "วันนี้",
    previous: "ย้อนกลับ",
    next: "ถัดไป",
    month: "เดือน",
    week: "สัปดาห์",
    day: "วัน",
    agenda: "กำหนดการ",
    noEventsInRange: "ไม่มีตารางกิจกรรมในช่วงเวลานี้",
  };

  footerContent = (
    <div>
      <Button
        label="ปิด"
        icon="pi pi-times"
        onClick={() =>
          this.setState({
            modal: false,
          })
        }
      />
    </div>
  );

  render() {
    return (
      <>
        {this.state.event_schedule ? (
          <>
            <Card title="ตารางจัดกิจกรรม" className="shadow-3">
              <Row>
                {/* <div style={{ height: "500px" }}> */}
                  <Calendar
                    localizer={localizer}
                    events={this.state.events}
                    defaultDate={new Date()}
                    views={[Views.MONTH, Views.DAY, Views.AGENDA]}
                    startAccessor="start"
                    endAccessor="end"
                    messages={this.messages}
                    eventPropGetter={this.eventStyleGetter}
                    style={{fontSize: "0.8rem", height: "500px"}}
                    onSelectEvent={(event) => {
                      this.setState({
                        modal: true,
                        select: event,
                      });
                    }}
                    className="text-sm"
                  />
                {/* </div> */}
                <Dialog
                  header={this.state.select.school_name}
                  visible={this.state.modal}
                  style={{ width: "30vw" }}
                  onHide={() => this.setState({ modal: false })}
                  footer={this.footerContent}
                >
                  <div>ชื่อกิจกรรม: {this.state.select.title || "-"}</div>
                  <div>ประเภท: {this.state.select.event_type || "-"}</div>
                  <div>วันที่เริ่ม: {this.state.select.start_date || ""}</div>
                  <div>วันที่สิ้นสุด: {this.state.select.end_date || ""}</div>
                  <div>หมายเหตุ: {this.state.select.note || "-"}</div>
                </Dialog>
              </Row>
            </Card>
          </>
        ) : null}
      </>
    );
  }
}

export default EventCalendar;
