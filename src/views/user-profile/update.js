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
import { EducationModel, SchoolModel, TitleModel, StaffModel, YearClassModel } from "../../models/base";
const education_model = new EducationModel();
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
      let education = await education_model.getEducationById({
        education_table_uuid: code,
      });
      let title = await title_model.getTitleBy();
      const {
        education_table_uuid,
        educational_qualification,
        education_no,
        is_active,
      } = education.data[0];
      this.setState({
        eNumIsActive: title.eNum.enum_is_active,
        education_table_uuid,
        educational_qualification,
        education_no,
        is_active,
      });
      this.state.loading = false
    });


  _onSubmit = (e) => {
    e.preventDefault();
    const educationObject = {
      education_table_uuid: this.state.education_table_uuid,
      educational_qualification: this.state.educational_qualification,
      education_no: this.state.education_no,
      is_active: this.state.is_active,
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
            const res = await education_model.updateEducationById(educationObject);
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
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/education">
            ข้อมูลวุฒิ
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>แก้ไขข้อมูลวุฒิ</Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลวุฒิ"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={1}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ลำดับ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        keyfilter="int"
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.education_no || ""}
                        onChange={(e) =>
                          this.setState({
                            education_no: e.target.value,
                          })
                        }
                        placeholder="ระบุตัวเลข"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        วุฒิ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.educational_qualification || ""}
                        onChange={(e) =>
                          this.setState({
                            educational_qualification: e.target.value,
                          })
                        }
                        placeholder="ประเภทวุฒิ"
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={5}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        สถานะ <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.is_active}
                        options={this.state.eNumIsActive}
                        onChange={(e) => {
                          this.setState({ is_active: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        filter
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
            <Link to="/education">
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
