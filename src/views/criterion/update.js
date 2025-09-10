import React from "react";
import { Link, NavLink } from "react-router-dom";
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
import { Col, FormGroup, Row } from "reactstrap";
import {
  CriterionModel,
  SchoolModel,
  TitleModel,
  StaffModel,
} from "../../models/base";
const criterion_model = new CriterionModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const staff_model = new StaffModel();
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
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let criterion = await criterion_model.getCriterionById({
        criterion_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      const {
        criterion_table_uuid,
        criterion_name,
        school_table_uuid,
        criterion_grade,
        criterion_result
      } = criterion.data[0]|| {};
      this.setState({
        eNumCriterion: titleData.eNum.enum_criterion,
        schoolData: schoolData.data,
        criterion: criterion.data,
        criterion_table_uuid,
        criterion_name,
        school_table_uuid,
        criterion_grade,
        criterion_result
      });
      this.state.loading = false
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const criterionObject = {
      criterion_table_uuid: this.state.criterion_table_uuid,
      criterion_name: this.state.criterion_name,
      school_table_uuid: this.state.school_table_uuid,
      criterion_grade: this.state.criterion_grade,
      criterion_result: this.state.criterion_result,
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
          const res = await  criterion_model.updateCriterionById( criterionObject);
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
            to="/criterion"
          >
            ข้อมูลเกณฑ์การประเมิน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลเกณฑ์การประเมิน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
        <Card title={"แก้ไขข้อมูลเกณฑ์การประเมิน"} className="shadow-3">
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
                        filter
                        placeholder="เลือกโรงเรียน"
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
                        คะแนนเกณฑ์การประเมิน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.criterion_name || ""}
                        onChange={(e) =>
                          this.setState({ criterion_name: e.target.value })
                        }
                        placeholder="คะแนน"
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
                        เกรด <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.criterion_grade}
                        options={this.state.eNumCriterion}
                        onChange={(e) => {
                          this.setState({ criterion_grade: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกเกรด"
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
                        ความหมาย
                      </label>
                      <InputText
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.criterion_result || ""}
                        onChange={(e) =>
                          this.setState({ criterion_result: e.target.value })
                        }
                        placeholder="ระดับของคะแนน"
                        // required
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
              <Button
                type="button"
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
                onClick={()=>this.props.history.goBack()}
              />
          </div>
        </form>
      </>
    );
  }
}

export default UpdateComponent;
