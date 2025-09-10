import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  InputTextarea,
  Checkbox,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import {
  ActivityModel,
  SchoolModel,
  AcademicYearModel,
  TitleModel,
  YearClassModel,
  ClassroomModel,
  EventScheduleModel,
} from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
const school_model = new SchoolModel();
const academic_year_model = new AcademicYearModel();
const title_model = new TitleModel();
const year_class_model = new YearClassModel();
const class_room_model = new ClassroomModel();
const event_schedule_model = new EventScheduleModel();
let user_local = localStorage.getItem("session-user");

const { username, school_table_uuid } = JSON.parse(user_local);
class InsertComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      year_class: [],
      yearClassCheckboxes: [],
      class_room: [],
      school: [],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let academicYearData = await academic_year_model.getAcademicYearBy();
      let titleData = await title_model.getTitleBy();
      let school = await school_model.getSchoolBy();
      let year_class = await year_class_model.getYearClassBy({
        school_table_uuid: school.data[0].school_table_uuid,
      });

      if(school.data.length == 1){
        let year_class = await year_class_model.getYearClassBy({
          school_table_uuid: school.data[0].school_table_uuid,
        });
        const yearClassCheckboxes = await Promise.all(
          year_class.data.map(async (item) => {
            const classRoomData = await class_room_model.getClassroomBy({
              year_class_table_uuid: item.year_class_table_uuid,
            });
            const classRoomCheckboxes = classRoomData.data.map(
              (classRoomItem) => ({
                label: classRoomItem.classroom_name,
                value: classRoomItem.classroom_table_uuid,
                checked: false,
              })
            );
  
            return {
              label: item.year_class_name,
              value: item.year_class_table_uuid,
              checked: false,
              class_room: classRoomCheckboxes,
            };
          })
        );
        this.setState({
          year_class: yearClassCheckboxes,
        });
      }
      this.setState({
        enumActivityType: titleData.eNum.enum_activity_type,
        academicYearData: academicYearData.data,
        school: school.data,
        school_table_uuid: (school.data.length == 1 ? school.data[0].school_table_uuid : ""),
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const eventScheduleObject = {
      event_schedule_name: this.state.event_schedule_name,
      event_schedule_type: this.state.event_schedule_type,
      start_date: this.state.start_date,
      end_date: this.state.end_date,
      data_checkbox: JSON.stringify(this.state.year_class),
      note: this.state.note,
      num_day: this.state.day,
      school_table_uuid: this.state.school_table_uuid,
      create_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await event_schedule_model.insertEventSchedule(
            eventScheduleObject
          );
          if (res.require) {
            Swal.fire({
              title: "เพิ่มรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.props.history.goBack();
              this._fetchData();
            });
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
                });
              }
            );
          }
        });
    });
  };
  onSchoolChange = (e) => {
    const school_table_uuid = e;
    this.setState({}, async () => {
      let academicYearData = await academic_year_model.getAcademicYearBy({
        school_table_uuid: school_table_uuid,
      });
      this.setState({
        // school_table_uuid: school_table_uuid,
        academicYearData: academicYearData.data,
      });
    });
  };

  handleYearClassChange(e, yearClassIndex) {
    const updatedYearClassCheckboxes = [...this.state.year_class];
    const yearClassItem = updatedYearClassCheckboxes[yearClassIndex];

    // ติ๊กหรือยกเลิกติ๊ก class_room ทุกตัวของ yearClassItem
    yearClassItem.class_room.forEach((classRoomItem) => {
      classRoomItem.checked = e.target.checked;
    });

    // ติ๊กหรือยกเลิกติ๊ก yearClassItem ด้วย
    yearClassItem.checked = e.target.checked;

    this.setState({ year_class: updatedYearClassCheckboxes });
  }

  handleClassRoomChange(e, yearClassIndex, classIndex) {
    const updatedYearClassCheckboxes = [...this.state.year_class];
    const yearClassItem = updatedYearClassCheckboxes[yearClassIndex];
    const classRoomItem = yearClassItem.class_room[classIndex];

    classRoomItem.checked = e.target.checked;

    // ตรวจสอบว่ามี classRoomItem ใด ๆ ที่มี checked เป็น false
    const anyUncheckedClassRoom = yearClassItem.class_room.some(
      (room) => !room.checked
    );

    // อัปเดต yearClassItem ตามผลตรวจสอบ
    yearClassItem.checked = !anyUncheckedClassRoom;

    this.setState({ year_class: updatedYearClassCheckboxes });
  }

  calculateDayDifference(startDate, endDate) {
    if (!startDate || !endDate) {
      this.setState({ num_day: 0 });
      return 0;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDifference = end.getTime() - start.getTime();
    const dayDifference = Math.floor(timeDifference / (1000 * 3600 * 24)); // 1 วันมี 86400 วินาที
    this.setState({ num_day: dayDifference });
    return dayDifference;
  }

  onYearClassChange = (e) => {
    const school_table_uuid = e;
    this.setState({}, async () => {
      let year_class = await year_class_model.getYearClassBy({
        school_table_uuid: school_table_uuid,
      });
      const yearClassCheckboxes = await Promise.all(
        year_class.data.map(async (item) => {
          const classRoomData = await class_room_model.getClassroomBy({
            year_class_table_uuid: item.year_class_table_uuid,
          });
          const classRoomCheckboxes = classRoomData.data.map(
            (classRoomItem) => ({
              label: classRoomItem.classroom_name,
              value: classRoomItem.classroom_table_uuid,
              checked: false,
            })
          );

          // เรียงลำดับตาม classroom_name
          // classRoomCheckboxes.sort((a, b) => {
          //   const nameA = a.label.toUpperCase();
          //   const nameB = b.label.toUpperCase();
          //   if (nameA < nameB) {
          //     return -1;
          //   }
          //   if (nameA > nameB) {
          //     return 1;
          //   }
          //   return 0;
          // });
          return {
            label: item.year_class_name,
            value: item.year_class_table_uuid,
            checked: false,
            class_room: classRoomCheckboxes,
          };
        })
      );
      this.setState({
        year_class: yearClassCheckboxes,
      });
    });
  };
  render() {
    return (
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
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to="/event-schedule"
          >
            ตารางกิจกรรม
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลกิจกรรม
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มข้อมูลกิจกรรม"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Col md={6}>
                  <div className="d-flex align-items-center">
                    <Col md={3}>
                      <label className="font-bold block mb-2">
                        ชื่อกิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                    </Col>
                    <Col md={9}>
                      <FormGroup>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.event_schedule_name || ""}
                          onChange={(e) =>
                            this.setState({
                              event_schedule_name: e.target.value,
                            })
                          }
                          required
                        />
                      </FormGroup>
                    </Col>
                  </div>
                </Col>
              </Col>
              <Col md={12}>
                <Col md={6}>
                  <div className="d-flex align-items-center">
                    <Col md={3}>
                      <label className="font-bold block mb-2">
                        ประเภท <span style={{ color: "red" }}>*</span>
                      </label>
                    </Col>
                    <Col md={9}>
                      <FormGroup>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          value={this.state.event_schedule_type || ""}
                          onChange={(e) =>
                            this.setState({
                              event_schedule_type: e.target.value,
                            })
                          }
                          required
                        />
                      </FormGroup>
                    </Col>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="d-flex align-items-center">
                    <Col md={3}>
                      <label className="font-bold block mb-2">
                        โรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                    </Col>
                    <Col md={9}>
                      <FormGroup>
                        <Dropdown
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12 p-0"}
                          value={this.state.school_table_uuid}
                          options={this.state.school}
                          onChange={(e) =>
                            this.setState(
                              {
                                school_table_uuid: e.target.value,
                              },
                              () => {
                                this.onYearClassChange(
                                  this.state.school_table_uuid
                                );
                              }
                            )
                          }
                          optionLabel="school_name"
                          optionValue="school_table_uuid"
                          placeholder="เลือกโรงเรียน"
                          //showClear
                          filter
                          required
                          disabled={this.state.school.length == 1}
                        />
                      </FormGroup>
                    </Col>
                  </div>
                </Col>
              </Col>

              <Col md={12}>
                <div className="d-flex align-items-center">
                  <Col md={1}>
                    <label className="font-bold block mb-2">
                      วันที่เริ่ม <span style={{ color: "red" }}>*</span>
                    </label>
                  </Col>
                  <Col md={2}>
                    <FormGroup>
                      <DatePicker
                        value={dateFormat.toFormat(
                          this.state.start_date,
                          "DD/MM/YYYY"
                        )}
                        style={{
                          height: "2.5rem",
                          width: "100%",
                          backgroundColor: "white",
                        }}
                        className="w-full p-inputtext-sm col-12"
                        calendar={thai}
                        locale={thai_th}
                        placeholder="วัน/เดือน/ปี"
                        sort
                        Single
                        onOpenPickNewDate={false}
                        monthYearSeparator="  |  "
                        showOtherDays
                        format="DD/MM/YYYY"
                        containerStyle={{
                          width: "100%",
                        }}
                        onChange={(e) => {
                          this.setState({
                            start_date: e?.format?.("YYYY-MM-DD"),
                            day: this.calculateDayDifference(
                              e?.format?.("YYYY-MM-DD"),
                              this.state.end_date
                            ),
                          });
                        }}
                        calendarPosition="bottom-center"
                        required={true}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={2} className="text-center">
                    <div>
                      <label className="font-bold block mb-2 ml-2">
                        วันที่สิ้นสุด <span style={{ color: "red" }}>*</span>
                      </label>
                    </div>
                  </Col>
                  <Col md={2}>
                    <div className="d-flex align-items-center">
                      <FormGroup>
                        <DatePicker
                          value={dateFormat.toFormat(
                            this.state.end_date,
                            "DD/MM/YYYY"
                          )}
                          style={{
                            height: "2.5rem",
                            width: "100%",
                            backgroundColor: "white",
                          }}
                          className="p-inputtext-sm col-12"
                          calendar={thai}
                          locale={thai_th}
                          placeholder="วัน/เดือน/ปี"
                          sort
                          Single
                          onOpenPickNewDate={false}
                          monthYearSeparator="  |  "
                          showOtherDays
                          format="DD/MM/YYYY"
                          containerStyle={{
                            width: "100%",
                          }}
                          onChange={(e) => {
                            this.setState({
                              end_date: e?.format?.("YYYY-MM-DD"),
                              day: this.calculateDayDifference(
                                this.state.start_date,
                                e?.format?.("YYYY-MM-DD")
                              ),
                            });
                          }}
                          calendarPosition="bottom-center"
                          required={true}
                        />
                      </FormGroup>
                    </div>
                  </Col>
                  <Col md={1} className="text-center">
                    <div>
                      <label className="font-bold block mb-2 ml-2">
                        ระยะเวลา
                      </label>
                    </div>
                  </Col>
                  <Col md={2}>
                    <div className="d-flex align-items-center">
                      <FormGroup>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.num_day}
                          placeholder="กรอกอัตโนมัติหลังการเลือกวันเกิด"
                          disabled
                        />
                      </FormGroup>
                    </div>
                  </Col>
                  <Col md={1}>
                    <div>
                      <label className="font-bold block mb-2 ml-2">วัน</label>
                    </div>
                  </Col>
                </div>
              </Col>

              <Col md={12}>
                <Col md={6}>
                  <Col md={3}>
                    <label className="font-bold block mb-2">
                      หมายเหตุ
                    </label>
                  </Col>
                  <Col md={12}>
                    <FormGroup>
                      <InputTextarea
                        value={this.state.note || ""}
                        onChange={(e) =>
                          this.setState({
                            note: e.target.value,
                          })
                        }
                        rows={5}
                        cols={30}
                      />
                    </FormGroup>
                  </Col>
                </Col>
              </Col>
              <Col md={12}>
                <Col md={12}>
                  {this.state.school_table_uuid ? (
                    <label>ห้องเรียน</label>
                  ) : null}
                  {this.state.year_class.map((yearClassItem, index) => (
                    <div
                      key={index}
                      className="d-flex flex-column align-items-start"
                    >
                      <div className="d-flex align-items-center">
                        {" "}
                        <Checkbox
                          inputId={`yearClassCheckbox_${index}`}
                          value={yearClassItem.value}
                          checked={yearClassItem.checked}
                          onChange={(e) => this.handleYearClassChange(e, index)}
                        />
                        <label
                          htmlFor={`yearClassCheckbox_${index}`}
                          className="p-checkbox-label ml-2"
                        >
                          {yearClassItem.label}
                        </label>
                      </div>
                      <div className="ml-4">
                        <div
                          className="ml-4"
                          style={{ display: "grid", gridAutoFlow: "column" }}
                        >
                          {yearClassItem.class_room.map(
                            (classRoomItem, classIndex) => (
                              <div
                                key={classIndex}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  marginRight: "10px",
                                  justifyContent: "flex-end",
                                }}
                              >
                                <Checkbox
                                  inputId={`classRoomCheckbox_${classIndex}`}
                                  value={classRoomItem.value}
                                  label={classRoomItem.label}
                                  checked={classRoomItem.checked}
                                  onChange={(e) =>
                                    this.handleClassRoomChange(
                                      e,
                                      index,
                                      classIndex
                                    )
                                  }
                                />
                                <label
                                  htmlFor={`classRoomCheckbox_${classIndex}`}
                                  className="p-checkbox-label ml-2"
                                >
                                  {classRoomItem.label}
                                </label>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </Col>
              </Col>
            </Row>
          </Card>
          <div
            style={{
              display: "flex",
              marginTop: "2rem",
              justifyContent: "end",
            }}
          >
            <Button
              type="submit"
              severity="success"
              className={"m-1"}
              label="บันทึก"
            />
            <Link to="/event-schedule">
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
              />
            </Link>
          </div>
        </form>
      </>
    );
  }
}

export default InsertComponent;
