import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, Dropdown, InputTextarea } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { AcademicYearModel, SchoolModel, TitleModel } from "../../models/base";
import { Col, FormGroup, Row } from "reactstrap";
import { Loading } from "../../component/customComponent";
const academic_year_model = new AcademicYearModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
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
      itemYaerContract: [],
      yearNow: new Date().getFullYear() + 548,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let i = this.state.yearNow - 10;
      let itemYaerContract = [];
      for (i; i <= this.state.yearNow; i++) {
        itemYaerContract.push({
          id: i,
          name: "ปี " + i,
        });
      }
      let titleData = await title_model.getTitleBy();
      let academic_year = await academic_year_model.getAcademicYearById({
        academic_year_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      const {
        academic_year_table_uuid,
        academic_year_name,
        start_date,
        end_date,
        description,
        status,
        school_table_uuid,
        academic_year_term,
        is_active,
        create_date,
        create_by,
        update_date,
        update_by,
      } = academic_year.data[0];
      this.setState({
        eNumAcademicTerm: titleData.eNum.enum_academic_term,
        schoolData: schoolData.data,
        academic_year: academic_year.data,
        academic_year_table_uuid,
        academic_year_name,
        school_table_uuid,
        academic_year_term,
        start_date: dateFormat.toFormat(start_date, "YYYY-MM-DD"),
        end_date: dateFormat.toFormat(end_date, "YYYY-MM-DD"),
        description,
        status,
        is_active,
        create_date: dateFormat.showDateTimeTH(create_date),
        create_by,
        update_date: dateFormat.showDateTimeTH(update_date),
        update_by,
        itemYaerContract,
        loading: false,
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const academicYearObject = {
      academic_year_table_uuid: this.state.academic_year_table_uuid,
      academic_year_name: this.state.academic_year_name,
      academic_year_term: this.state.academic_year_term,
      start_date: this.state.start_date,
      end_date: this.state.end_date,
      school_table_uuid: this.state.school_table_uuid,
      description: this.state.description,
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
          const res = await academic_year_model.updateAcademicYearById(
            academicYearObject
          );
          if (res.require) {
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

  _checkSubmit() {
    if (this.state.role_name === "" || this.state.role_name === undefined) {
      Swal.fire({
        title: "กรุณาระบุชื่อสิทธิ์การใช้งาน !!!",
        icon: "warning",
      });
      return false;
    } else {
      return true;
    }
  }

  render() {
    return (
      <>
        <Loading show={this.state.loading} />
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
            to="/academic-year"
          >
            ข้อมูลปีการศึกษา
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลปีการศึกษา
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title="แก้ไขข้อมูลปีการศึกษา" className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        โรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.school_table_uuid}
                        options={this.state.schoolData}
                        onChange={(e) => {
                          this.setState({ school_table_uuid: e.target.value });
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        //showClear
                        placeholder="เลือกโรงเรียน"
                        filter
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อปีการศึกษา <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={parseInt(this.state.academic_year_name)}
                        options={this.state.itemYaerContract}
                        onChange={(e) => {
                          this.setState({ academic_year_name: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        filter
                        placeholder="เลือกปีการศึกษา"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        วันเดือนปีเริ่มปีการศึกษา{" "}
                        <span style={{ color: "red" }}>*</span>
                      </label>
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
                            start_date: e?.format?.("YYYY-MM-DD"),
                          });
                        }}
                        calendarPosition="bottom-center"
                        required={true}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        วันเดือนปีสิ้นสุดการศึกษา{" "}
                        <span style={{ color: "red" }}>*</span>
                      </label>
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
                            end_date: e?.format?.("YYYY-MM-DD"),
                          });
                        }}
                        calendarPosition="bottom-center"
                        required={true}
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={12}>
                <Row>
                  <Col md={2}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ภาคเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.academic_year_term}
                        options={this.state.eNumAcademicTerm}
                        onChange={(e) => {
                          this.setState({ academic_year_term: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกภาคเรียน"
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
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รายละเอียด
                      </label>
                      <div className="card flex justify-content-center">
                        <InputTextarea
                          type="text"
                          rows={5}
                          cols={30}
                          value={this.state.description || ""}
                          onChange={(e) =>
                            this.setState({
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </FormGroup>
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
            <Button
              type="submit"
              severity="success"
              className={"m-1"}
              label="บันทึก"
            />
            <Link to="/academic-year">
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

export default UpdateComponent;
