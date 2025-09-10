import React from "react";
import { Link } from "react-router-dom";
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
  InputNumber,
  Image,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import imgNull from "../../assets/image/img_null.jpeg";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import { Col, FormGroup, Input, Row } from "reactstrap";
import AttachmentModel from "../../models/attachment/attachment.model";
import {
  AssetModel,
  SchoolModel,
  TitleModel,
  StaffModel,
} from "../../models/base";
const asset_model = new AssetModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const staff_model = new StaffModel();
const attachment_model = new AttachmentModel();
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
      let asset = await asset_model.getAssetById({
        asset_table_uuid: code,
      });
      let attachmentData = await attachment_model.getAttachmentById({
        ref_id: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      let staffData = await staff_model.getStaffBy({
        school_table_uuid: asset.data[0].school_table_uuid,
      });
      const {
        amount,
        asset_budget_source,
        asset_code_name,
        asset_code_no,
        asset_code_school,
        asset_code_year,
        asset_name,
        asset_note,
        budget_year,
        asset_position,
        asset_price,
        asset_status,
        asset_table_uuid,
        asset_type,
        purchase_date,
        school_table_uuid,
        staff_table_uuid,
      } = asset.data[0];
      if (attachmentData.data[0] != null) {
        const { attachment_table_uuid, base64, ref_id } =
          attachmentData.data[0];
        this.setState({
          attachmentData: attachmentData.data,
          base64StringFirst: base64,
          attachment_table_uuid,
          ref_id,
        });
      }
      this.setState({
        eNumAssetType: titleData.eNum.enum_asset_type,
        eNumAssetStatus: titleData.eNum.enum_asset_status,
        schoolData: schoolData.data,
        staffData: staffData.data,
        asset: asset.data,
        budget_year,
        amount,
        asset_budget_source,
        asset_code_name,
        asset_code_no,
        asset_code_school,
        asset_code_year,
        asset_name,
        asset_note,
        asset_position,
        asset_price,
        asset_status,
        asset_table_uuid,
        asset_type,
        school_table_uuid,
        staff_table_uuid,
        purchase_date: dateFormat.toFormat(purchase_date, "YYYY-MM-DD"),
      });
      this.state.loading = false;
    });

  checkSchoolStaff = () => {
    this.setState({}, async () => {
      let staffData = await staff_model.getStaffBy({
        school_table_uuid: this.state.school_table_uuid,
      });
      this.setState({
        staffData: staffData.data,
      });
    });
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
            onClick={(e) => this.props.history.goBack()}
          >
            ข้อมูลสินทรัพย์
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลสินทรัพย์
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลสินทรัพย์"} className="shadow-3">
          <Row>
            <Col md={12}>
              <div
                style={{
                  padding: "1rem",
                  display: "flex",
                  justifyContent: "center",
                  margin: "auto",
                }}
              >
                <Image
                  src={this.state.base64StringFirst || imgNull}
                  alt="Image"
                  width="150rem"
                  height="150rem"
                />
              </div>
            </Col>
            <Col md={12}>
              <Row>
                <Col md={2}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      รหัสสินทรัพย์ <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={2}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.asset_code_school || ""}
                      onChange={(e) =>
                        this.setState({ asset_code_school: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={2}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.asset_code_name || ""}
                      onChange={(e) =>
                        this.setState({ asset_code_name: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={2}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.asset_code_year || ""}
                      onChange={(e) =>
                        this.setState({ asset_code_year: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={2}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.asset_code_no || ""}
                      onChange={(e) =>
                        this.setState({ asset_code_no: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={6}>
              <Row>
                <Col md={4}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อสินทรัพย์ <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={8}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.asset_name || ""}
                      onChange={(e) =>
                        this.setState({ asset_name: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ราคาสินทรัพย์
                    </label>
                  </FormGroup>
                </Col>
                <Col md={8}>
                  <FormGroup>
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.asset_price}
                      onValueChange={(e) =>
                        this.setState({ asset_price: e.target.value })
                      }
                      minFractionDigits={2}
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ที่ตั้งพัสดุ
                    </label>
                  </FormGroup>
                </Col>
                <Col md={8}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.asset_position || ""}
                      onChange={(e) =>
                        this.setState({ asset_position: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      โรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={8}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.school_table_uuid}
                      options={this.state.schoolData}
                      onChange={(e) => {
                        this.checkSchoolStaff(e.target.value);
                        this.setState({ school_table_uuid: e.target.value });
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      //showClear
                      filter
                      placeholder="เลือกโรงเรียน"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      สถานะสินทรัพย์
                    </label>
                  </FormGroup>
                </Col>
                <Col md={8}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.asset_status}
                      options={this.state.eNumAssetStatus}
                      onChange={(e) => {
                        this.setState({ asset_status: e.target.value });
                      }}
                      optionLabel="name"
                      optionValue="id"
                      //showClear
                      placeholder="เลือกสถานะ"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      หมายเหตุ
                    </label>
                  </FormGroup>
                </Col>
                <Col md={8}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.asset_note || ""}
                      onChange={(e) =>
                        this.setState({ asset_note: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={6}>
              <Row>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ปีงบประมาณ <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <InputText
                      keyfilter="int"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.budget_year || ""}
                      onChange={(e) =>
                        this.setState({ budget_year: e.target.value })
                      }
                      required
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      จำนวนสินทรัพย์ <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <InputText
                      keyfilter="int"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.amount || ""}
                      onChange={(e) =>
                        this.setState({ amount: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      แหล่งที่มางบประมาณ
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.asset_budget_source || ""}
                      onChange={(e) =>
                        this.setState({ asset_budget_source: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ประเภทสินทรัพย์ <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.asset_type}
                      options={this.state.eNumAssetType}
                      onChange={(e) => {
                        this.setState({ asset_type: e.target.value });
                      }}
                      optionLabel="name"
                      optionValue="id"
                      //showClear
                      placeholder="เลือกประเภท"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ผู้รับผิดชอบ
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.staff_table_uuid}
                      options={this.state.staffData}
                      onChange={(e) => {
                        this.setState({ staff_table_uuid: e.target.value });
                      }}
                      optionLabel={(option) =>
                        `${option.first_name} ${option.last_name}`
                      }
                      optionValue="staff_table_uuid"
                      //showClear
                      placeholder="เลือกผู้รับผิดชอบ"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={5}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      วันจัดซื้อ <span style={{ color: "red" }}>*</span>
                    </label>
                  </FormGroup>
                </Col>
                <Col md={7}>
                  <FormGroup>
                    <DatePicker
                      value={dateFormat.toFormat(
                        this.state.purchase_date,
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
                          purchase_date: e?.format?.("YYYY-MM-DD"),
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
