import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Dropdown, Button, InputText, InputTextarea } from "primereact";
import { Loading } from "../../component/customComponent";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Col, FormGroup, Row } from "reactstrap";
import { CommanBudYearModel } from "../../models";
import { UploadModel } from "../../models/upload";
const comman_bud_year_model = new CommanBudYearModel();
const upload_model = new UploadModel();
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

      let commanBudYearData = await comman_bud_year_model.getCommanBudYearById({
        comman_bud_year_table_uuid: code,
      })

      const {
        comman_bud_year_table_uuid,
        comman_bud_year_name,
        comman_year,
        file_name,
        file_type,
      } = commanBudYearData.data[0]
      this.setState({
        comman_bud_year_table_uuid,
        comman_bud_year_name,
        comman_year,
        file_name,
        file_type,
        file_check_name: file_name,
        file_check_type: file_type,
        loading: false,
      });
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const commanBudYearObject = {
      comman_bud_year_table_uuid: this.state.comman_bud_year_table_uuid,
      comman_bud_year_name: this.state.comman_bud_year_name,
      comman_year: this.state.comman_year,
      file_type: this.state.file_type,
      file_name: this.state.file_name,
      file:this.state.file,
      update_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await comman_bud_year_model.updateCommanBudYearById(
            commanBudYearObject
          );
          if(this.state.file_check_name != this.state.file_name){
            const res_upload = await upload_model.deleteUpload(this.state.file_check_name);
            if(res_upload.ok){
              const res_upload = await upload_model.insertUpload(this.state.file);
            }
          }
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

  handleFileUpload = (event) => {
    if(event.target.files[0]){
        const files = event.target.files[0];
        const formdata = new FormData();
        const newName = Date.now()+'-'+files.name
        formdata.append("file", files, encodeURIComponent(newName)); //ชื่อไฟล์ เข้ารหัส
        this.setState({
          file_name: newName,
          file_type: files.type,
          file: formdata,
        });
    }else{
      this.setState({
        file_name: this.state.file_check_name,
        file_type: this.state.file_check_type,
        file: "",
      });
    }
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
            to="/comman-bud-year"
          >
            ข้อบัญญัติงบประมาณรายจ่ายประจำปี
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลบัญญัติงบประมาณรายจ่ายประจำปี
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลบัญญัติงบประมาณรายจ่ายประจำปี"}>
            <Row>
              <Col md={6}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        เรื่อง <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.comman_bud_year_name || ""}
                        onChange={(e) =>
                          this.setState({ comman_bud_year_name: e.target.value })
                        }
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
                        ประจำปี
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.comman_year || ""}
                        onChange={(e) =>
                          this.setState({ comman_year: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        อัพโหลด
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <div className="card flex justify-content-center">
                        <input
                          style={{ height: "2.5rem", padding: ".3rem" }}
                          type="file"
                          id="myFile"
                          name="filename"
                          accept="application/pdf,.csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                          onChange={(e) => {
                            this.handleFileUpload(e);
                          }}
                        />
                      </div>
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={6}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อเอกสารข้อบัญญัติ
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.file_name || ""}
                        onChange={(e) =>
                          this.setState({ file_name: e.target.value })
                        }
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
                        ประเภทไฟล์
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={9}>
                    <FormGroup>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.file_type || ""}
                        onChange={(e) =>
                          this.setState({ file_type: e.target.value })
                        }
                        disabled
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
            <Link to="/comman-bud-year">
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
