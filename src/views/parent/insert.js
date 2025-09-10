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
import { Loading } from "../../component/customComponent"
import dateFormat from "../../utils/date-format";
import {
  ParentModel,
  TitleModel,
} from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";

import { classNames } from "primereact/utils";
const parent_model = new ParentModel();
const title_model = new TitleModel();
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
      let titleData = await title_model.getTitleBy();
      this.setState({
        titleData: titleData.data,
      });
    });

  onCheckParent = (e) => {
    const codeCheckParent = e;
    this.setState(
      {
        loading: true,
      },
      async () => {
        let parentData = await parent_model.getParentCheckId({
          parent_code: codeCheckParent,
        });
        const {
          parent_table_uuid,
        } = parentData.data[0];
        this.setState({
          // parentData: parentData.data,
          parent_table_uuid,
        });
      }
    )
  }

  _onSubmit = (e) => {
    e.preventDefault();
    const parentObject = {
      parent_table_uuid: this.state.parent_table_uuid,
      parent_code: this.state.parent_code,
      title_table_uuid: this.state.title_table_uuid,
      first_name: this.state.first_name,
      last_name: this.state.last_name,
      parent_code: this.state.parent_code,
      birthday: this.state.birthday,
      phone_number: this.state.phone_number,
      email: this.state.email,
      line_id: this.state.line_id,
      office: this.state.office,
      office_phone_number: this.state.office_phone_number,
      parent_type: this.state.parent_type,
      create_by: username,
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
          const res = await parent_model.insertParent(parentObject);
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
        })}
    );
  };

  render() {
    this.parentMenu = [
      { name: "บิดา", code: 1 },
      { name: "มารดา", code: 2 },
      { name: "ญาติ", code: 3 },
    ];
    const formatDateBirthday = (rowData) => {
      var today = new Date();
      let pickdt = new Date(rowData);

      var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
      var days = Math.floor(timeDiff / (1000 * 3600 * 24));
      var months = Math.floor(days / 30.44);
      var years = Math.floor(months / 12);
      months = months % 12;
      days = Math.floor(days % 30.44);
      this.state.age = years;
    };
    return (
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/parent">
            ข้อมูลผู้ปกครอง
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>เพิ่มข้อมูลผู้ปกครอง</Typography>
        </Breadcrumbs >
        <form onSubmit={this._onSubmit}>
          <Card title={"เพิ่มข้อมูลผู้ปกครอง"} className={"shadow-3"} >
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รหัสบัตรประชาชน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.parent_code}
                        onChange={(e) => {
                          this.onCheckParent(e.target.value)
                          this.setState({ parent_code: e.target.value })
                        }}
                        maxLength={13}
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
                        คำนำหน้าชื่อ <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.title_table_uuid}
                        options={this.state.titleData}
                        onChange={(e) =>
                          this.setState({ title_table_uuid: e.target.value })
                        }
                        optionLabel="title"
                        optionValue="title_table_uuid"
                        placeholder="คำนำหน้าชื่อ"
                        //showClear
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
                        ชื่อ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.first_name}
                        onChange={(e) =>
                          this.setState({ first_name: e.target.value })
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
                        นามสกุล <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.last_name}
                        onChange={(e) =>
                          this.setState({ last_name: e.target.value })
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
                        เลขบัตรประชาชน <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.parent_code}
                        onChange={(e) =>
                          this.setState({ parent_code: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ผู้ปกครอง <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.parent_type}
                        options={this.parentMenu}
                        onChange={(e) =>
                          this.setState({ parent_type: e.target.value })
                        }
                        optionLabel="name"
                        optionValue="code"
                        placeholder="เกี่ยวข้องเป็น"
                        //showClear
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
                        วันเดือนปีเกิด
                      </label>
                      <InputText
                        type="date"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.birthday}
                        onChange={(e) => {
                          this.setState({ birthday: e.target.value });
                          formatDateBirthday(e.target.value);
                        }}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        อายุ (ปี)
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.age}
                        onChange={(e) => this.setState({ age: e.target.value })}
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
                        เบอร์โทรศัพท์ <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        keyfilter="money"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.phone_number}
                        onChange={(e) =>
                          this.setState({ phone_number: e.target.value })
                        }
                        maxLength={10}
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        อีเมล
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.email}
                        onChange={(e) =>
                          this.setState({ email: e.target.value })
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
                        ไอดีไลน์
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.line_id}
                        onChange={(e) =>
                          this.setState({ line_id: e.target.value })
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
                        ที่ทำงาน
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.office}
                        onChange={(e) =>
                          this.setState({ office: e.target.value })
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
                        เบอร์ที่ทำงาน
                      </label>
                      <InputText
                        keyfilter="int"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.office_phone_number}
                        onChange={(e) =>
                          this.setState({ office_phone_number: e.target.value })
                        }
                        maxLength={10}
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
          </div>
        </form>
      </>
    );
  }
}

export default InsertComponent;
