import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, InputTextarea } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { AnnBoardInfoModel } from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
const ann_boa_info_model = new AnnBoardInfoModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class InsertComponent extends React.Component {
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

      let annBoardInfoData = await ann_boa_info_model.getAnnBoaInfoById({
        ann_boa_info_table_uuid: code,
      });
      const {
        ann_boa_info_table_uuid,
        runno,
        name,
        position,
        role,
        amount,
        description,
        announce_of_bec_table_uuid,
      } = annBoardInfoData.data[0];
      this.setState({
        annBoardInfoData: annBoardInfoData.data,
        runno,
        name,
        position,
        role,
        amount,
        description,
        ann_boa_info_table_uuid,
        announce_of_bec_table_uuid,
      });
      this.state.loading = false;
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const annBoardInfoObject = {
      ann_boa_info_table_uuid: this.state.ann_boa_info_table_uuid,
      runno: this.state.runno,
      name: this.state.name,
      position: this.state.position,
      role: this.state.role,
      description: this.state.description,
      announce_of_bec_table_uuid: this.state.announce_of_bec_table_uuid,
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
          const res = await ann_boa_info_model.updateAnnBoaInfoById(
            annBoardInfoObject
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
            to={`/announce-of-bec/detail/${this.state.announce_of_bec_table_uuid}`}
          >
            ข้อมูลคณะกรรมการสถานศึกษาขั้นพื้นฐาน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลคณะกรรมการสถานศึกษาขั้นพื้นฐาน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card
            title={"แก้ไขข้อมูลคณะกรรมการสถานศึกษาขั้นพื้นฐาน"}
            className="shadow-3"
          >
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ลำดับที่ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        keyfilter="int"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.runno || ""}
                        onChange={(e) =>
                          this.setState({ runno: e.target.value })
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
                        ชื่อ-สกุล <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.name || ""}
                        onChange={(e) =>
                          this.setState({ name: e.target.value })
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
                        ตำแหน่ง <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.position || ""}
                        onChange={(e) =>
                          this.setState({ position: e.target.value })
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
                        บทบาท <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.role || ""}
                        onChange={(e) =>
                          this.setState({ role: e.target.value })
                        }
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
                            this.setState({ description: e.target.value })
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
            <Link to={`/announce-of-bec/detail/${this.state.announce_of_bec_table_uuid}`}>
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

export default InsertComponent;
