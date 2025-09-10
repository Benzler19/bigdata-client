import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { YearClassModel, SchoolModel,} from "../../models/base";
import { enum_grade_level } from "../../component/customComponent/enum";
const year_class_model = new YearClassModel();
const school_model = new SchoolModel();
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
      enum_grade_level
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let yearClassData = await year_class_model.getYearClassById({
        year_class_table_uuid: code
      })
      let schoolData = await school_model.getSchoolBy()
      const {
        year_class_table_uuid,
        year_class_name,
        school_table_uuid,
        
      } = yearClassData.data[0];
      this.setState({
        schoolData: schoolData.data,
        year_class_table_uuid,
        year_class_name,
        school_table_uuid,
      });
      this.state.loading = false
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const yearClassObject = {
      year_class_table_uuid: this.state.year_class_table_uuid,
      year_class_name: this.state.year_class_name,
      school_table_uuid: this.state.school_table_uuid,
      update_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
        this.setState({ loading: false }, async () => {
          const res = await year_class_model.updateYearClassById(yearClassObject);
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
                });
              }
            );
          }
        })}
    );
  };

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
            to="/year-class"
          >
            ระดับชั้นเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขระดับชั้นเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขระดับชั้นเรียน"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ระดับชั้น <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.year_class_name}
                        options={this.state.enum_grade_level}
                        onChange={(e) => {
                          this.setState({ year_class_name: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="name"
                        //showClear
                        placeholder="เลือกระดับชั้น"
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
                        filter
                        placeholder="เลือกโรงเรียน"
                        required
                      />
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
            <Link to="/year-class">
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
