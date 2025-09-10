import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  InputTextarea,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import dateFormat from "../../utils/date-format";
import {
  ParentModel,
  TitleModel,
} from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { Loading } from "../../component/customComponent"
import { classNames } from "primereact/utils";
const parent_model = new ParentModel();
const title_model = new TitleModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class DetailComponent extends React.Component {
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

      let parent = await parent_model.getParentByid({
        parent_table_uuid: code,
      });
      let titleData = await title_model.getTitleBy();
      const {
        birthday,
        create_by,
        create_date,
        email,
        parent_code,
        first_name,
        is_active,
        last_name,
        line_id,
        office,
        office_phone_number,
        parent_related,
        parent_table_uuid,
        parent_type,
        phone_number,
        title_table_uuid,
        update_by,
        update_date,
        user_id
      } = parent.data[0];
      this.setState({
        parentType: titleData.eNum.parentType,
        parent: parent.data,
        titleData: titleData.data,
        birthday: dateFormat.toFormat(birthday, "YYYY-MM-DD"),
        create_by,
        create_date,
        email,
        parent_code,
        first_name,
        is_active,
        last_name,
        line_id,
        office,
        office_phone_number: parseInt(office_phone_number),
        parent_related,
        parent_table_uuid,
        parent_type,
        phone_number: parseInt(phone_number),
        title_table_uuid,
        update_by,
        update_date,
        user_id
      });
      this.state.loading = false
    });

  render() {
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
    formatDateBirthday(this.state.birthday);
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/student">
            นักเรียนปัจจุบัน
          </Link>
          <Typography component="div" style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}>
            แก้ไขข้อมูลนักเรียน
          </Typography>
          <Button className="p-button-text p-0" style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} onClick={() => this.props.history.goBack()}>
            ข้อมูลผู้ปกครอง
          </Button>
          <Typography component="div" style={{ fontWeight: "bold" }}>รายละเอียดข้อมูลผู้ปกครอง</Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลผู้ปกครอง"} className={"shadow-3"} >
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
                      value={this.state.parent_code || ""}
                      onChange={(e) => {
                        this.onCheckParent(e.target.value)
                        this.setState({ parent_code: e.target.value })
                      }}
                      maxLength={13}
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
                      ชื่อ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.first_name || ""}
                      onChange={(e) =>
                        this.setState({ first_name: e.target.value })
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
                      นามสกุล <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.last_name || ""}
                      onChange={(e) =>
                        this.setState({ last_name: e.target.value })
                      }
                      disabled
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
                      options={this.state.parentType}
                      onChange={(e) =>
                        this.setState({ parent_type: e.target.value })
                      }
                      optionLabel="name"
                      optionValue="id"
                      placeholder="เกี่ยวข้องเป็น"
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
                      วันเดือนปีเกิด
                    </label>
                    <InputText
                      type="date"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.birthday || ""}
                      onChange={(e) => {
                        this.setState({ birthday: e.target.value });
                        formatDateBirthday(e.target.value);
                      }}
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
                      อายุ (ปี)
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={isNaN(this.state.age) ? '' : this.state.age}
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
                      value={this.state.phone_number || ""}
                      onChange={(e) =>
                        this.setState({ phone_number: e.target.value })
                      }
                      disabled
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
                      value={this.state.email || ""}
                      onChange={(e) =>
                        this.setState({ email: e.target.value })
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
                      ไอดีไลน์
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.line_id || ""}
                      onChange={(e) =>
                        this.setState({ line_id: e.target.value })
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
                      ที่ทำงาน
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.office || ""}
                      onChange={(e) =>
                        this.setState({ office: e.target.value })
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
                      เบอร์ที่ทำงาน
                    </label>
                    <InputText
                      keyfilter="int"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.office_phone_number || ""}
                      onChange={(e) =>
                        this.setState({ office_phone_number: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
      </>
    );
  }
}

export default DetailComponent;
