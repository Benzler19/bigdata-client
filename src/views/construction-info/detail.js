import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
  MultiSelect,
  Dialog,
  InputTextarea,
  InputNumber,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { ConstructionInfoModel, TitleModel, SchoolModel, } from "../../models/base";
const construction_info_model = new ConstructionInfoModel();
const title_model = new TitleModel();
const school_model = new SchoolModel();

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

      let construction_info =
        await construction_info_model.getConstructionInfoById({
          construction_info_table_uuid: code,
        });
      let titleData = await title_model.getTitleBy();
      let schoolData = await school_model.getSchoolBy();

      const {
        construction_info_table_uuid,
        construction_name,
        location,
        contract_date,
        complete_date,
        construction_status,
        contractor,
        budget,
        coordinator,
        description,
        school_table_uuid,
      } = construction_info.data[0];
      this.setState({
        eNumStatusData: titleData.eNum.enum_construction_info_status,
        construction_info: construction_info.data,
        construction_info_table_uuid,
        construction_name,
        location,
        contract_date,
        complete_date,
        construction_status: parseInt(construction_status),
        contractor,
        budget,
        coordinator,
        description,
        school_table_uuid,
        schoolData: schoolData.data,

      });
      this.state.loading = false;
    });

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
            onClick={(e) => this.props.history.goBack()}
          >
            ข้อมูลการก่อสร้าง
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลการก่อสร้าง
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลการก่อสร้าง"} className="shadow-3">
          <Row>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อโครงการ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.construction_name || ""}
                      onChange={(e) =>
                        this.setState({ construction_name: e.target.value })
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
                      placeholder="เลือกโรงเรียน"
                      filter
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
                      วันเดือนปี เริ่มสัญญา{" "}
                      <span style={{ color: "red" }}>*</span>
                    </label>
                    <DatePicker
                      value={dateFormat.toFormat(
                        this.state.contract_date,
                        "DD/MM/YYYY"
                      )}
                      style={{
                        height: "2.5rem",
                        width: "100%",
                        backgroundColor: "white",
                      }}
                      className="p-inputtext-sm col-12"
                      calendar={thai}
                      locale={thai_th}
                      placeholder="วัน/เดือน/ปี"
                      sort
                      Single
                      onOpenPickNewDate={false}
                      monthYearSeparator="  |  "
                      showOtherDays
                      format="DD/MM/YYYY"
                      containerStyle={{
                        width: "100%",
                      }}
                      onChange={(e) => {
                        this.setState({
                          contract_date: e?.format?.("YYYY-MM-DD"),
                        });
                      }}
                      calendarPosition="bottom-center"
                      required={true}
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
                      วันเดือนปี สิ้นสุด <span style={{ color: "red" }}>*</span>
                    </label>
                    <DatePicker
                      value={dateFormat.toFormat(
                        this.state.complete_date,
                        "DD/MM/YYYY"
                      )}
                      style={{
                        height: "2.5rem",
                        width: "100%",
                        backgroundColor: "white",
                      }}
                      className="p-inputtext-sm col-12"
                      calendar={thai}
                      locale={thai_th}
                      placeholder="วัน/เดือน/ปี"
                      sort
                      Single
                      onOpenPickNewDate={false}
                      monthYearSeparator="  |  "
                      showOtherDays
                      format="DD/MM/YYYY"
                      containerStyle={{
                        width: "100%",
                      }}
                      onChange={(e) => {
                        this.setState({
                          complete_date: e?.format?.("YYYY-MM-DD"),
                        });
                      }}
                      calendarPosition="bottom-center"
                      required={true}
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      สถานะโครงการ <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.construction_status}
                      options={this.state.eNumStatusData}
                      onChange={(e) => {
                        this.setState({
                          construction_status: e.target.value,
                        });
                      }}
                      optionLabel="name"
                      optionValue="id"
                      //showClear
                      placeholder="เลือกสถานะ"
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
                      ผู้รับเหมา <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.contractor || ""}
                      onChange={(e) =>
                        this.setState({ contractor: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup className="p-fluid">
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      งบประมาณ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.budget}
                      onValueChange={(e) =>
                        this.setState({ budget: e.target.value })
                      }
                      minFractionDigits={2}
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
                      บุคลากรประสานงาน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.coordinator || ""}
                      onChange={(e) =>
                        this.setState({ coordinator: e.target.value })
                      }
                      disabled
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
                        disabled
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
              type="button"
              severity="secondary"
              className={"m-1"}
              label="ย้อนกลับ"
              onClick={() => this.props.history.goBack()}
            />
          </div>
      </>
    );
  }
}

export default DetailComponent;
