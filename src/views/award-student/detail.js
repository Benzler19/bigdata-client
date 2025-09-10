import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Dropdown, Button, InputText, InputTextarea, DataTable, Column } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { AwardModel, SchoolModel, TitleModel, YearClassModel, StudentInAwardModel } from "../../models/base";
const award_model = new AwardModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const year_class_model = new YearClassModel();
const student_in_award_model = new StudentInAwardModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class DetailComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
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
      let schoolData = await school_model.getSchoolBy();
      let yearClassData = await year_class_model.getYearClassBy({
        school_table_uuid: award.data[0].school_table_uuid,
      });
      let titleData = await title_model.getTitleBy();
      let studentInAwardData = await student_in_award_model.getStudentInAwardBy({
        award_table_uuid: code,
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
        studentInAwardData: studentInAwardData.data,
      });
      this.state.loading = false;
    });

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
                      disabled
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
                      disabled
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
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ผู้รับรางวัล <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.recipient || ""}
                      onChange={(e) => this.setState({ recipient: e.target.value })}
                      disabled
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
                      disabled
                    />
                  </FormGroup>
                </Col>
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
                        this.setState({
                          year_class_table_uuid: e.target.value,
                        });
                      }}
                      optionLabel="year_class_name"
                      optionValue="year_class_table_uuid"
                      //showClear
                      filter
                      placeholder="เลือกระดับชั้น"
                      disabled
                    />
                  </FormGroup>
                </Col>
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
                      disabled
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
                      disabled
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
                      อาจารย์ผู้ควบคุม <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.responsible_person || ""}
                      onChange={(e) => this.setState({ responsible_person: e.target.value })}
                      disabled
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
                      disabled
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
                        disabled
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
              <DataTable
                value={this.state?.studentInAwardData}
                tableStyle={{ minWidth: "50rem" }}
                paginator
                rows={10}
                rowsPerPageOptions={[10, 20, 30, 50]}
                globalFilter={this.state.global_filter}
                size="small"
                className={"text-center"}
              >
                <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                <Column field="student_code" header="รหัสนักเรียน"></Column>
                <Column field="first_name" header="ชื่อ"></Column>
                <Column field="last_name" header="นามสกุล"></Column>
                <Column field="year_class_name" header="ระดับชั้น"></Column>
                <Column field="classroom_name" header="ห้องเรียน"></Column>
              </DataTable>
            </Col>
          </Row>
        </Card>
        <div
          style={{
            display: "flex",
            justifyContent: "end",
          }}
        >
          <Button type="button" severity="secondary" className={"m-1"} label="ย้อนกลับ" onClick={() => this.props.history.goBack()} />
        </div>
      </>
    );
  }
}

export default DetailComponent;
