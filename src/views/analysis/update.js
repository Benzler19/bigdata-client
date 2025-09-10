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
import {
  Col,
  FormGroup,
  Row
} from "reactstrap";
import { AnalysisModel, SchoolModel, TitleModel, StaffModel, YearClassModel } from "../../models/base";
const analysis_model = new AnalysisModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const staff_model = new StaffModel();
const year_class_model = new YearClassModel();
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
      let analysis = await analysis_model.getAnalysisById({
        analysis_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      let year_class = await year_class_model.getYearClassBy({
        school_table_uuid: analysis.data[0].school_table_uuid,
      });
      const {
        analysis_table_uuid,
        analysis_name,
        school_table_uuid,
        year_class_table_uuid,
        year_class_name,
        analysis_status,
        detail,
      } = analysis.data[0];
      this.setState({
        eNumAnalysisGroupStatus: titleData.eNum.enum_analysis_group_status,
        schoolData: schoolData.data,
        analysis: analysis.data,
        analysis_table_uuid,
        analysis_name,
        school_table_uuid,
        year_class_table_uuid,
        year_class: year_class.data,
        year_class_name,
        analysis_status,
        detail
      });
      this.state.loading = false
    });


    _onSubmit = (e) => {
      e.preventDefault();
      const analysisObject = {
        analysis_table_uuid: this.state.analysis_table_uuid,
        analysis_name: this.state.analysis_name,
        school_table_uuid: this.state.school_table_uuid,
        year_class_table_uuid: this.state.year_class_table_uuid,
        analysis_status: this.state.analysis_status,
        detail: this.state.detail,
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
              const res = await analysis_model.updateAnalysisById(analysisObject);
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
            })
        }
      );
    };

 

  render() {
    return (
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/analysis">
            ข้อมูลการอ่านคิดวิเคราะห์
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>เพิ่มข้อมูลสินทรัพย์</Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขการประเมิน"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        หัวข้อการประเมิน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.analysis_name || ""}
                        onChange={(e) =>
                          this.setState({ analysis_name: e.target.value })
                        }
                        placeholder="ระบุหัวข้อการประเมิน"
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
                          this.setState({
                            school_table_uuid: e.target.value,
                          });
                        }}
                        optionLabel="school_name"
                        optionValue="school_table_uuid"
                        filter
                        placeholder="เลือกโรงเรียน"
                        required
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
                        options={this.state.year_class}
                        onChange={(e) => {
                          this.setState({ year_class_table_uuid: e.target.value });
                        }}
                        optionLabel="year_class_name"
                        optionValue="year_class_table_uuid"
                        filter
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
                        สถานะกลุ่ม <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.analysis_status}
                        options={this.state.eNumAnalysisGroupStatus}
                        onChange={(e) => {
                          this.setState({ analysis_status: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกสถานะ"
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
            <Link to="/analysis">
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
