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
  SubAnalysisModel,
  SchoolModel,
  TitleModel,
  StaffModel,
  AnalysisModel,
} from "../../models/base";
const sub_analysis_model = new SubAnalysisModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const analysis_model = new AnalysisModel();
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
      let sub_analysis = await sub_analysis_model.getSubAnalysisById({
        sub_analysis_table_uuid: code,
      });
      let analysis = await analysis_model.getAnalysisBy({
        school_table_uuid: sub_analysis.data[0].school_table_uuid
      })
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      console.log(sub_analysis);
      const {
        sub_analysis_table_uuid,
        sub_analysis_name,
        school_table_uuid,
        sub_analysis_weight,
        sub_analysis_score,
        sub_analysis_sum,
      } = sub_analysis.data[0];
      this.setState({
        school_table_uuid: analysis.data[0].school_table_uuid,
        schoolData: schoolData.data,
        sub_analysis: sub_analysis.data,
        sub_analysis_table_uuid,
        sub_analysis_name,
        school_table_uuid,
        sub_analysis_weight,
        sub_analysis_score,
        sub_analysis_sum,
        analysis: analysis.data,
        analysis_table_uuid: analysis.data[0].analysis_table_uuid,
        
      });
      this.state.loading = false
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const sub_analysisObject = {
      sub_analysis_table_uuid: this.state.sub_analysis_table_uuid,
      sub_analysis_name: this.state.sub_analysis_name,
      school_table_uuid: this.state.school_table_uuid,
      sub_analysis_weight: this.state.sub_analysis_weight,
      sub_analysis_score: this.state.sub_analysis_score,
      sub_analysis_sum: this.state.sub_analysis_sum,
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
          const res = await  sub_analysis_model.updateSubAnalysisById( sub_analysisObject);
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
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to={`/analysis/detail/${this.state.analysis_table_uuid}`}>
          ข้อมูลการอ่านคิดวิเคราะห์
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขหัวข้อการประเมิน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
        <Card title={"แก้ไขหัวข้อการประเมิน"} className="shadow-3">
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
                        disabled
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        หัวข้อการประเมิน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.sub_analysis_name || ""}
                        onChange={(e) =>
                          this.setState({ sub_analysis_name: e.target.value })
                        }
                        placeholder="หัวข้อการประเมิน"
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
                        น้ำหนัก <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.sub_analysis_weight || ""}
                        onChange={(e) =>
                          this.setState({ sub_analysis_weight: e.target.value })
                        }
                        placeholder="น้ำหนัก"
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
                        คะแนนเต็ม
                      </label>
                      <InputText
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.sub_analysis_score || ""}
                        onChange={(e) =>
                          this.setState({ sub_analysis_score: e.target.value })
                        }
                        placeholder="คะแนนรวม"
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
            <Link to={`/analysis/detail/${this.state.analysis_table_uuid}`}>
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
