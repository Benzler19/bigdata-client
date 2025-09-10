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
  SubCriterionModel,
  SchoolModel,
  TitleModel,
  StaffModel,
  CriterionModel,
} from "../../models/base";
const sub_criterion_model = new SubCriterionModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const criterion_model = new CriterionModel();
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
      let sub_criterion = await sub_criterion_model.getSubCriterionById({
        sub_criterion_table_uuid: code,
      });
      let criterion = await criterion_model.getCriterionBy({
        school_table_uuid: sub_criterion.data[0].school_table_uuid
      })
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      console.log(sub_criterion);
      const {
        sub_criterion_table_uuid,
        sub_criterion_name,
        school_table_uuid,
        sub_criterion_grade,
        sub_criterion_result
      } = sub_criterion.data[0];
      this.setState({
        eNumSubCriterion: titleData.eNum.enum_sub_criterion,
        school_table_uuid: criterion.data[0].school_table_uuid,
        schoolData: schoolData.data,
        sub_criterion: sub_criterion.data,
        sub_criterion_table_uuid,
        sub_criterion_name,
        school_table_uuid,
        sub_criterion_grade,
        sub_criterion_result,
        criterion: criterion.data,
        criterion_table_uuid: criterion.data[0].criterion_table_uuid,
        
      });
      this.state.loading = false
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const sub_criterionObject = {
      sub_criterion_table_uuid: this.state.sub_criterion_table_uuid,
      sub_criterion_name: this.state.sub_criterion_name,
      school_table_uuid: this.state.school_table_uuid,
      sub_criterion_grade: this.state.sub_criterion_grade,
      sub_criterion_result: this.state.sub_criterion_result,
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
          const res = await  sub_criterion_model.updateSubCriterionById( sub_criterionObject);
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
    console.log("H",this.state.criterion_table_uuid);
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
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to={`/criterion/detail/${this.state.criterion_table_uuid}`}>
            ข้อมูลเกณฑ์การประเมิน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลสินทรัพย์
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
                        value={this.state.sub_criterion_name || ""}
                        onChange={(e) =>
                          this.setState({ sub_criterion_name: e.target.value })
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
                        value={this.state.sub_criterion_grade}
                        options={this.state.eNumSubCriterion}
                        onChange={(e) => {
                          this.setState({ sub_criterion_grade: e.target.value });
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
                        value={this.state.sub_criterion_result || ""}
                        onChange={(e) =>
                          this.setState({ sub_criterion_result: e.target.value })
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
            <Link to={`/criterion/detail/${this.state.criterion_table_uuid}`}>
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
