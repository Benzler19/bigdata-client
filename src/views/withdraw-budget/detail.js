import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  InputText,
  InputTextarea,
  InputNumber,
  Dropdown,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { Col, FormGroup, Input, Row } from "reactstrap";
import { WithdrawBudgetModel, TitleModel } from "../../models/base";
const withdraw_budget_model = new WithdrawBudgetModel();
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
      let withdrawBudgetData =
        await withdraw_budget_model.getWithdrawBudgetById({
          withdraw_budget_table_uuid: code,
        });
      let titleData = await title_model.getTitleBy();
      const {
        withdraw_budget_table_uuid,
        withdraw_budget_name,
        withdraw_budget_education,
        withdraw_budget_expenses,
        withdraw_budget_type,
        withdraw_budget_project,
        withdraw_budget_access,
        withdraw_budget_before,
        withdraw_budget_count,
        withdraw_budget_sum,
        description,
      } = withdrawBudgetData.data[0];
      this.setState({
        eNumWithdrawBudgetType: titleData.eNum.enum_withdraw_budget_type,
        withdrawBudgetData: withdrawBudgetData.data,
        withdraw_budget_table_uuid,
        withdraw_budget_name,
        withdraw_budget_education,
        withdraw_budget_expenses,
        withdraw_budget_type: parseInt(withdraw_budget_type),
        withdraw_budget_project,
        withdraw_budget_access,
        withdraw_budget_before,
        withdraw_budget_count,
        withdraw_budget_sum,
        description,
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
            to="/withdraw-budget"
          >
            การเบิกโอนจ่ายแก้ไขเปลี่ยนแปลงงบประมาณ
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดการเบิกโอนจ่ายแก้ไขเปลี่ยนแปลงงบประมาณ
          </Typography>
        </Breadcrumbs>
        <Card
          title={"รายละเอียดการเบิก โอนจ่าย แก้ไข เปลี่ยนแปลง งบประมาณ"}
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
                      แผนงาน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.withdraw_budget_name || ""}
                      onChange={(e) =>
                        this.setState({
                          withdraw_budget_name: e.target.value,
                        })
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
                      งาน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.withdraw_budget_education || ""}
                      onChange={(e) =>
                        this.setState({
                          withdraw_budget_education: e.target.value,
                        })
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
                      งบ/เงินเดือน/ค่าใช้จ่าย{" "}
                      <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.withdraw_budget_expenses || ""}
                      onChange={(e) =>
                        this.setState({
                          withdraw_budget_expenses: e.target.value,
                        })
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
                      ประเภทรายจ่าย <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.withdraw_budget_type}
                      options={this.state.eNumWithdrawBudgetType}
                      onChange={(e) => {
                        this.setState({
                          withdraw_budget_type: e.target.value,
                        });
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
                      โครงการ/รายการ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.withdraw_budget_project || ""}
                      onChange={(e) =>
                        this.setState({
                          withdraw_budget_project: e.target.value,
                        })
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
                      งบอนุมัติตามข้อสัญญัติ{" "}
                      <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.withdraw_budget_access || ""}
                      onChange={(e) =>
                        this.setState({
                          withdraw_budget_access: e.target.value,
                        })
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
                      งบคงเหลือการโอน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.withdraw_budget_before}
                      onValueChange={(e) => {
                        this.setState({
                          withdraw_budget_before: e.target.value,
                        });
                      }}
                      minFractionDigits={2}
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
                      จำนวนเงินโอน(+/-) <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.withdraw_budget_count}
                      onValueChange={(e) => {
                        this.setState({
                          withdraw_budget_count: e.target.value,
                        });
                      }}
                      minFractionDigits={2}
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup className="p-fluid">
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      งบประมาณหลังโอน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputNumber
                      inputid="locale-user"
                      style={{ height: "2.5rem" }}
                      className={"w-full"}
                      value={this.state.withdraw_budget_sum}
                      onValueChange={(e) => {
                        this.setState({
                          withdraw_budget_sum: e.target.value,
                        });
                      }}
                      minFractionDigits={2}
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
      </>
    );
  }
}

export default DetailComponent;
