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
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { Col, FormGroup, Input, Row } from "reactstrap";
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
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      let staffData = await staff_model.getStaffBy();
      const {
        asset_table_uuid,
        asset_code,
        asset_name,
        amount,
        asset_type,
        staff_table_uuid,
        school_table_uuid,
        asset_status,
        purchase_date,
      } = asset.data[0];
      this.setState({
        eNumAssetType: titleData.eNum.enum_asset_type,
        eNumAssetStatus: titleData.eNum.enum_asset_status,
        schoolData: schoolData.data,
        staffData: staffData.data,
        asset: asset.data,
        asset_table_uuid,
        asset_code,
        asset_name,
        amount,
        asset_type,
        staff_table_uuid,
        school_table_uuid,
        asset_status,
        purchase_date: dateFormat.toFormat(purchase_date, "YYYY-MM-DD"),
      });
      this.state.loading = false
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
            to="/asset"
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
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      รหัสสินทรัพย์ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.asset_code || ""}
                      onChange={(e) =>
                        this.setState({ asset_code: e.target.value })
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
                      ชื่อสินทรัพย์ <span style={{ color: "red" }}>*</span>
                    </label>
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
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      จำนวนสินทรัพย์ <span style={{ color: "red" }}>*</span>
                    </label>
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
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ประเภทสินทรัพย์ <span style={{ color: "red" }}>*</span>
                    </label>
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
                      ผู้รับผิดชอบ <span style={{ color: "red" }}>*</span>
                    </label>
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
                      สถานะสินทรัพย์
                    </label>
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
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      วันจัดซื้อ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="date"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.purchase_date || ""}
                      onChange={(e) =>
                        this.setState({ purchase_date: e.target.value })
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
