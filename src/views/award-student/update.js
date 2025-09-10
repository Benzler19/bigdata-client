import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Dropdown, Button, InputText, InputTextarea, PickList } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { AwardModel, SchoolModel, TitleModel, YearClassModel, StudentModel, ClassroomModel, StudentInAwardModel } from "../../models/base";
const award_model = new AwardModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const year_class_model = new YearClassModel();
const classroom_model = new ClassroomModel();
const student_model = new StudentModel();
const student_in_award_model = new StudentInAwardModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class UpdateComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      source: [],
      target: [],
      checkSource: [],
      checkTarget: [],
      deleteSource: [],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let award = await award_model.getAwardById({
        award_table_uuid: code,
      });
      let studentInAwardData = await student_in_award_model.getStudentInAwardBy({
        award_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: award.data[0].school_table_uuid,
      });
      let titleData = await title_model.getTitleBy();

      let studentData = await student_model.getStudentBy({
        school_table_uuid: award.data[0].school_table_uuid,
      });

      let target = studentInAwardData.data;
      let checkTarget = studentInAwardData.data;
      let checkSource = studentData.data;
      let source = studentData.data;
      target.forEach((item1) => {
        checkSource.forEach((item2) => {
          if (item1.student_table_uuid == item2.student_table_uuid) {
            const indexToRemove = source.indexOf(item2);
            source.splice(indexToRemove, 1);
          }
        });
      });
      const {
        award_table_uuid,
        award_project_name,
        award_name,
        recipient,
        award_day,
        class_year,
        award_type,
        location,
        responsible_person,
        description,
        school_table_uuid,
        award_level,
        year_class_table_uuid,
      } = award.data[0];
      this.setState({
        yearClassData: yearClassData.data,
        schoolData: schoolData.data,
        eNumAwardType: titleData.eNum.enum_award_student_type,
        eNumAwardLevel: titleData.eNum.enum_award_level,
        award: award.data,
        year_class_table_uuid,
        award_table_uuid,
        award_level,
        award_project_name,
        award_name,
        recipient,
        award_day,
        class_year,
        award_type: parseInt(award_type),
        location,
        responsible_person,
        description,
        school_table_uuid,
        checkSource,
        checkTarget,
        source,
        target,
        deleteSource: source,
      });
      this.state.loading = false;
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const AwardObject = {
      award_table_uuid: this.state.award_table_uuid,
      award_project_name: this.state.award_project_name,
      award_name: this.state.award_name,
      recipient: this.state.recipient,
      award_day: this.state.award_day,
      class_year: this.state.class_year,
      award_type: this.state.award_type,
      award_status: "3",
      location: this.state.location,
      responsible_person: this.state.responsible_person,
      description: this.state.description,
      school_table_uuid: this.state.school_table_uuid,
      award_level: this.state.award_level,
      year_class_table_uuid: this.state.year_class_table_uuid,
      deleteSource: this.state.deleteSource,
      target: this.state.target,
      update_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันบันทึกรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: true }, async () => {
          const res = await award_model.updateStudentInAwardById(AwardObject);
          if (res.require) {
            this.setState({loading: false})
            Swal.fire({
              title: "อัพเดทรายการแล้ว !",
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

  checkSchoolYearClass = (item) => {
    this.setState({}, async () => {
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: item,
      });
      this.setState({
        yearClassData: yearClassData.data,
      });
    });
  };

  checkStudentYearClass = (item) => {
    this.setState({ loading: true }, async () => {
      let studentData = await student_model.getStudentBy({
        year_class_table_uuid: item,
      });
      let classroomData = await classroom_model.getClassroomBy({
        year_class_table_uuid: item,
      });
      this.setState({
        studentData: studentData.data,
        source: studentData.data,
        classroomData: classroomData.data,
        loading: false,
      });
    });
  };

  checkStudentClassroom = (item) => {
    this.setState({ loading: true }, async () => {
      const { year_class_table_uuid, classroom_table_uuid, target } = this.state;
      let dataToPass = {};
      if (year_class_table_uuid != "" && year_class_table_uuid != null) {
        dataToPass.year_class_table_uuid = year_class_table_uuid;
      }
      if (classroom_table_uuid != "" && classroom_table_uuid != null) {
        dataToPass.classroom_table_uuid = classroom_table_uuid;
      }

      let studentData = await student_model.getStudentBy(dataToPass);
      let check_source = studentData.data;
      let check_student = studentData.data;
      target.forEach((item1) => {
        check_student.forEach((item2) => {
          if (item1.student_table_uuid == item2.student_table_uuid) {
            const indexToRemove = check_source.indexOf(item2);
            check_source.splice(indexToRemove, 1);
          }
        });
      });

      this.setState({
        source: check_source,
        loading: false,
      });
    });
  };
  _onChange = (event) => {
    this.setState({
      source: event.source,
      target: event.target,
      deleteSource: event.source,
    });
  };

  itemTemplate = (item) => {
    return (
      <div style={{ height: "1.5rem" }} className="p-0 p-picklist-item flex flex-wrap gap-2 align-items-center justify-content-between">
        <span style={{ alignItems: "left" }}>{item.student_code}</span>
        <span style={{ alignItems: "left" }}>{item.first_name}</span>
        <span style={{ alignItems: "left" }}>{item.last_name}</span>
        <span style={{ alignItems: "left" }}>{item.year_class_name}</span>
        <span style={{ alignItems: "left" }}>{item.classroom_name}</span>
      </div>
    );
  };

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/award-student">
            ข้อมูลรางวัลนักเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลรางวัลนักเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลรางวัลนักเรียน"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ชื่อโครงการ / กิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.award_project_name || ""}
                        onChange={(e) => this.setState({ award_project_name: e.target.value })}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        รางวัลที่ได้รับ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.award_name || ""}
                        onChange={(e) => this.setState({ award_name: e.target.value })}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        วันเดือนปี ที่ได้รับ <span style={{ color: "red" }}>*</span>
                      </label>
                      <DatePicker
                        value={dateFormat.toFormat(this.state.award_day, "DD/MM/YYYY")}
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
                            award_day: e?.format?.("YYYY-MM-DD"),
                          });
                        }}
                        calendarPosition="bottom-center"
                        required={true}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        โรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.school_table_uuid}
                        options={this.state.schoolData}
                        onChange={(e) => {
                          this.setState({ school_table_uuid: e.target.value });
                          this.checkSchoolYearClass(e.target.value);
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        placeholder="เลือกโรงเรียน"
                        filter
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ประเภทรางวัล <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.award_type}
                        options={this.state.eNumAwardType}
                        onChange={(e) => {
                          this.setState({ award_type: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกประเภท"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        สถานที่จัดกิจกรรม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.location || ""}
                        onChange={(e) => this.setState({ location: e.target.value })}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        อาจารย์ผู้ควบคุม <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.responsible_person || ""}
                        onChange={(e) => this.setState({ responsible_person: e.target.value })}
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ระดับรางวัล <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.award_level}
                        options={this.state.eNumAwardLevel}
                        onChange={(e) => {
                          this.setState({ award_level: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกประเภท"
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        รายละเอียด
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          rows={5}
                          cols={30}
                          value={this.state.description || ""}
                          onChange={(e) => this.setState({ description: e.target.value })}
                        />
                      </div>
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Card>
          <Card title="รายชื่อผู้รับรางวัล" className="mt-4 shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ระดับชั้น <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.year_class_table_uuid}
                        options={this.state.yearClassData}
                        onChange={(e) => {
                          this.setState({ year_class_table_uuid: e.target.value });
                          this.checkStudentYearClass(e.target.value);
                        }}
                        optionLabel="year_class_name"
                        optionValue="year_class_table_uuid"
                        //showClear
                        placeholder="เลือกระดับชั้น"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ห้องเรียน
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.classroom_table_uuid}
                        options={this.state.classroomData}
                        onChange={(e) => {
                          this.setState({ classroom_table_uuid: e.target.value });
                          this.checkStudentClassroom(e.target.value);
                        }}
                        optionLabel="classroom_name"
                        optionValue="classroom_table_uuid"
                        //showClear
                        placeholder="เลือกระดับชั้น"
                      />
                    </FormGroup>
                  </Col>
                  <Col md={12}>
                    <PickList
                      source={this.state.source}
                      target={this.state.target}
                      onChange={this._onChange}
                      sourceHeader="รายชื่อนักเรียนทั้งหมด"
                      targetHeader="รายชื่อนักเรียนที่เลือก"
                      sourceStyle={{ height: "300px" }}
                      targetStyle={{ height: "300px" }}
                      itemTemplate={this.itemTemplate}
                      sourceFilterPlaceholder="ชื่อนักเรียน"
                      targetFilterPlaceholder="ชื่อนักเรียน"
                      filter
                      filterBy="first_name"
                      showTargetControls={false}
                      showSourceControls={false}
                    />
                  </Col>
                </Row>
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
            <Button type="submit" severity="success" className={"m-1"} label="บันทึก" />
            <Link to="/award-student">
              <Button type="" severity="danger" className={"m-1"} label="ยกเลิก" />
            </Link>
          </div>
        </form>
      </>
    );
  }
}

export default UpdateComponent;
