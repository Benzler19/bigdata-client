import React, { Component } from "react";
import { Card, ProgressBar, Button, DataView,  } from "primereact";
import { Link } from "react-router-dom";
import { Breadcrumbs, Typography } from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Row, Col } from "reactstrap";
import Chart from "react-apexcharts";
import {
  SchoolModel,
  SchoolBudgetModel,
  ReportPublicUtilitiesModel,
  EduDevPlanModel,
  AssetModel,
} from "../../../models";
import { Loading } from "../../../component/customComponent";
const school_model = new SchoolModel();
const school_budget_model = new SchoolBudgetModel();
const report_public_utilities_model = new ReportPublicUtilitiesModel();
const edu_dev_plan_model = new EduDevPlanModel();
const asset_model = new AssetModel();
class Asset extends Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      series: [25.5],
      school: [],
    };
  }

  componentDidMount() {
    this.fetchData();
  }
  fetchData = () => {
    this.setState({ loading: true }, async () => {
      let school_budget = await school_budget_model.getSchoolBudgetBySchoolAll({
        report_case: 1,
      });
      let mergedSchoolBudget = [];

      school_budget.data.forEach((budget) => {
        const existingIndex = mergedSchoolBudget.findIndex(
          (item) => item.school_table_uuid === budget.school_table_uuid
        );

        if (existingIndex !== -1) {
          mergedSchoolBudget[existingIndex].school_budget +=
            budget.school_budget;
        } else {
          mergedSchoolBudget.push({
            school_table_uuid: budget.school_table_uuid,
            school_budget: budget.school_budget,
            school_name: budget.school_name,
            water_bill: budget.water_bill,
            electricity_bill: budget.electricity_bill,
            other: budget.other,
            construction_budget: budget.budget,
            asset_price: budget.asset_price,
          });
        }
      });
      let school = await school_model.getSchoolBy({ report_case: 1 });
      let public_utilities =
        await report_public_utilities_model.getReportPublicUtilitiesAllSchoolBy();
      let eduDevPlanData = await edu_dev_plan_model.getEduDevPlanBy();
      let asset = await asset_model.getAssetBy({
        is_edu: true,
      });
      let asset_all = await asset_model.getAssetBy();

      let { school_name } = school.data[0] || {};
      let {
        school_budget_max,
        construct_budget,
        public_utilities_budget,
        pur_plan_budget,
        school_budget_select,
      } = school.data[0][0] || {};
      this.setState({
        school_budget: mergedSchoolBudget,
        school_name,
        school_budget_max,
        school_budget_select,
        construct_budget,
        public_utilities_budget,
        pur_plan_budget,
        public_utilities: public_utilities.data,
        eduDevPlanData: eduDevPlanData.data,
        asset: asset.data,
        asset_all: asset_all.data,
        loading: false,
      });
    });
  };
  breadcrumbs = () => (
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
      <Typography component="div" style={{ fontWeight: "bold" }}>
        งบประมาณและทรัพย์สิน
      </Typography>
    </Breadcrumbs>
  );
  bar = (value, value_max, url) => (
    <ProgressBar
      value={(value / value_max) * 100}
      showValue={false}
      className="h-1rem border-round-lg "
      pt={{
        value: {
          style: { background: "linear-gradient(to right, #FBC49B, #F8964C)" },
        },
      }}
    />
  );
  schoolTemplate = (product) => {
    if (product.school_name !== "สำนักศึกษา") {
    return (
      <div className="col-12">
        <div className="flex flex-column  flex-1 gap-4 p-3" onClick={() => this.props.history.push("/report/views-report/school-budget",{receivedData: product.school_table_uuid,type:1})}>
          <div className="flex justify-content-between">
            <div className="text-lg  text-900">{product.school_name}</div>
            <div className="text-lg  text-900">
              {parseInt(
                product.school_budget ? product.school_budget : 0
              ).toLocaleString()}
            </div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"น้ำไฟ" +
                " " +
                parseInt(
                  product.water_bill
                    ? product.water_bill
                    : 0 + product.electricity_bill
                    ? product.electricity_bill
                    : 0
                ).toLocaleString()}
            </div>
            <div className="text-lg  text-900 ml-6">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"ก่อสร้าง" +
                " " +
                (product.construction_budget
                  ? parseInt(
                      product.construction_budget
                        ? product.construction_budget
                        : 0
                    ).toLocaleString()
                  : 0)}
            </div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"สินทรัพย์" +
                " " +
                (product.asset_price
                  ? parseInt(
                      product.asset_price ? product.asset_price : 0
                    ).toLocaleString()
                  : 0)}
            </div>
            <div className="text-lg  text-900 ml-6">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"อื่น ๆ" +
                " " +
                (product.other
                  ? parseInt(product.other ? product.other : 0).toLocaleString()
                  : 0)}
            </div>
          </div>
        </div>
      </div>
    );}
  };

  EduTemplate = (product) => {
    if (product.school_name == "สำนักศึกษา") {
    return (
      <div className="col-12">
        <div className="flex flex-column  flex-1 gap-4 p-3" onClick={() => this.props.history.push("/report/views-report/school-budget",{receivedData: product.school_table_uuid,type:2})}>
          <div className="flex justify-content-between">
            <div className="text-lg  text-900">{product.school_name}</div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"น้ำไฟ" +
                " " +
                parseInt(
                  product.water_bill
                    ? product.water_bill
                    : 0 + product.electricity_bill
                    ? product.electricity_bill
                    : 0
                ).toLocaleString()}
            </div>
            <div className="text-lg  text-900 ml-6">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"ก่อสร้าง" +
                " " +
                (product.construction_budget
                  ? parseInt(
                      product.construction_budget
                        ? product.construction_budget
                        : 0
                    ).toLocaleString()
                  : 0)}
            </div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"สินทรัพย์" +
                " " +
                (product.asset_price
                  ? parseInt(
                      product.asset_price ? product.asset_price : 0
                    ).toLocaleString()
                  : 0)}
            </div>
            <div className="text-lg  text-900 ml-6">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"อื่น ๆ" +
                " " +
                (product.other
                  ? parseInt(product.other ? product.other : 0).toLocaleString()
                  : 0)}
            </div>
          </div>
        </div>
      </div>
    );
                }
  };


  EdudevTemplate = (product) => {
    return (
      <div className="col-12">
        <div className="flex flex-column  flex-1 gap-4 p-3" onClick={() => this.props.history.push(`/edu-dev-plan/detail/${product.edu_dev_plan_table_uuid}`)}>
          <div className="flex justify-content-between">
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">{product.edu_dev_plan_name}</div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">{"รายละเอียด"}</div>
          </div>
        </div>
      </div>
    );
  };

  AssetTemplate = (product) => {
    return (
      <div className="col-12">
        <div className="flex flex-column  flex-1 gap-4 p-3">
          <div className="flex justify-content-between">
            {/* <div className="text-lg  text-900">{product.school_name}</div> */}
            {/* <div className="text-lg  text-900">{parseInt(product.school_budget).toLocaleString()}</div> */}
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">{product.asset_name}</div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">
              {`รหัส ${product.asset_code_school}-${product.asset_code_name}-${product.asset_code_year}-${product.asset_code_no}`}
            </div>
          </div>
        </div>
      </div>
    );
  };

  AssetEduSchoolTemplate = (product) => {
    return (
      <div className="col-12">
        <div className="flex flex-column  flex-1 gap-4 p-3">
          <div className="flex justify-content-between">
            <div className="text-lg  text-900">สำนักศึกษา ศาสนาและวัฒนธรรม</div>
            <div className="text-lg  text-900">
              {parseInt(
                product.school_budget ? product.school_budget : 0
              ).toLocaleString()}
            </div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"น้ำไฟ" +
                " " +
                parseInt(
                  product.water_bill
                    ? product.water_bill
                    : 0 + product.electricity_bill
                    ? product.electricity_bill
                    : 0
                ).toLocaleString()}
            </div>
            <div className="text-lg  text-900 ml-6">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"ก่อสร้าง" +
                " " +
                (product.construction_budget
                  ? parseInt(
                      product.construction_budget
                        ? product.construction_budget
                        : 0
                    ).toLocaleString()
                  : 0)}
            </div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"สินทรัพย์" +
                " " +
                (product.asset_price
                  ? parseInt(
                      product.asset_price ? product.asset_price : 0
                    ).toLocaleString()
                  : 0)}
            </div>
            <div className="text-lg  text-900 ml-6">
              <i
                className="pi pi-check"
                style={{ fontSize: "1rem", color: "green" }}
              />
              {"อื่น ๆ" +
                " " +
                (product.other
                  ? parseInt(product.other ? product.other : 0).toLocaleString()
                  : 0)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  AssetEduSchoolTemplate = (product) => {
    if (product.is_edu == true) {
      return (
        <div className="col-12" onClick={() => this.props.history.push(`/asset-edu/detail/${product.asset_table_uuid}`)}>
          <div className="flex flex-column flex-1 gap-4 p-3">
            <div className="flex justify-content-between">
              <div className="text-lg text-900">
                สำนักศึกษา ศาสนาและวัฒนธรรม
              </div>
             
            </div>
            <div className="flex justify-content-center ">
            <div className="text-lg  text-900">{product.asset_name}</div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">
              {`รหัส ${product.asset_code_school}-${product.asset_code_name}-${product.asset_code_year}-${product.asset_code_no}`}
            </div>
          </div>
          </div>
        </div>
      );
    } else if (product.is_edu == false) {
      return (
        <div className="col-12" onClick={() => this.props.history.push(`/asset-edu/detail/${product.asset_table_uuid}`)}>
          <div className="flex flex-column flex-1 gap-4 p-3">
            <div className="flex justify-content-between">
              <div className="text-lg text-900">โรงเรียน</div>
             
            </div>
            <div className="flex justify-content-center ">
            <div className="text-lg  text-900">{product.asset_name}</div>
          </div>
          <div className="flex justify-content-center ">
            <div className="text-lg  text-900">
              {`รหัส ${product.asset_code_school}-${product.asset_code_name}-${product.asset_code_year}-${product.asset_code_no}`}
            </div>
          </div>
          </div>
        </div>
      );
    }
  };

  render() {
    let products = [
      {
        id: "1000",
        code: "f230fh0g3",
        name: "Bamboo Watch",
        description: "Product Description",
        image: "bamboo-watch.jpg",
        price: 65,
        category: "Accessories",
        quantity: 24,
        inventoryStatus: "INSTOCK",
        rating: 5,
      },

      {
        id: "1001",
        code: "nvklal433",
        name: "Black Watch",
        description: "Product Description",
        image: "black-watch.jpg",
        price: 72,
        category: "Accessories",
        quantity: 61,
        inventoryStatus: "INSTOCK",
        rating: 4,
      },
      {
        id: "1002",
        code: "zz21cz3c1",
        name: "Blue Band",
        description: "Product Description",
        image: "blue-band.jpg",
        price: 79,
        category: "Fitness",
        quantity: 2,
        inventoryStatus: "LOWSTOCK",
        rating: 3,
      },
    ];
    return (
      <div>
        <Loading show={this.state.loading} />
        {this.breadcrumbs()}
        <label className="text-4xl">งบประมาณและทรัพย์สิน</label>
        <div className="flex justify-content-between gap-2 mt-4">
          <Button
            style={{ backgroundColor: "#FFEADA" }}
            className="border-none shadow-1 h-4rem"
            readOnly
          >
            <i
              className="pi pi-dollar"
              style={{ fontSize: "3rem", color: "#FCAE73" }}
            />
          </Button>
          <div className="pt-3 w-full">
            {this.bar(50, 100, "")}
            <label className="mt-1 text-xl">1,000,000</label>
          </div>
          <label className="mt-1 text-xl">{parseInt(this.state.school_budget_max ? this.state.school_budget_max : 0).toLocaleString()}</label>
        </div>

        <Row className="mt-4">
          <Col md={4}>
            <DataView
              style={{ overflowY: "auto", maxHeight: "450px" }}
              value={this.state.school_budget}
              header={
                <div className="flex flex-column ml-3">
                  <label className="text-lg ">โรงเรียน</label>
                  <label className="text-sm  text-500">จัดสรรงบประมาน</label>
                </div>
              }
              itemTemplate={(e) => this.schoolTemplate(e)}
              className="border-round-lg"
              footer={ 
              <Button
                type="text"
                onClick={() => this.props.history.push("/report/views-report/school-budget",{type:1})}
              >
                View All
              </Button>}
              pt={{
                header: { className: "sticky top-0 h-3rem p-0" },
                root: { className: "border-round-lg" },
              }}
            />
          </Col>

          <Col md={4}>
            <DataView
              style={{ overflowY: "auto", maxHeight: "450px" }}
              value={this.state.school_budget}
              header={
                <div className="flex flex-column ml-3">
                  <label className="text-lg ">
                    สำนักการศึกษา ศาสนา และวัฒนธรรม
                  </label>
                  {/* <label className="text-sm  text-500">จัดสรรงบประมาน</label> */}
                </div>
              }
              itemTemplate={this.EduTemplate}
              className="border-round-lg"
              footer={ 
              <Button
                type="text"
                onClick={() => this.props.history.push("/report/views-report/school-budget",{type:2})}
              >
                View All
              </Button>}
              pt={{
                header: { className: "sticky top-0 h-3rem p-0" },
                root: { className: "border-round-lg" },
              }}
            />
          </Col>
          <Col md={4}>
            <DataView
              style={{ overflowY: "auto", maxHeight: "450px" }}
              value={this.state.asset_all}
              header={
                <div className="flex flex-column ml-3">
                  <label className="text-lg ">ครุภัณฑ์</label>
                  <label className="text-sm  text-500">จำนวน</label>
                </div>
              }
              itemTemplate={this.AssetEduSchoolTemplate}
              className="border-round-lg"
              footer={ 
              <Button
                type="text"
                onClick={() => this.props.history.push("/report/views-report/asset")}
              >
                View All
              </Button>}
              pt={{
                header: { className: "sticky top-0 h-3rem p-0" },
                root: { className: "border-round-lg" },
              }}
            />
          </Col>
        </Row>
        <Row className="mt-3">
          <Col md={4}>
            <DataView
              style={{ overflowY: "auto", maxHeight: "450px" }}
              value={this.state.eduDevPlanData}
              header={<label className="text-lg  ">แผนพัฒนาการศึกษา</label>}
              itemTemplate={this.EdudevTemplate}
              footer={
              <Button
                type="text"
                onClick={() => this.props.history.push("/report/views-report/edu-dev-plan-all")}
              >
                View All
              </Button>}
              pt={{
                header: { className: "sticky top-0" },
              }}
            />
          </Col>
          {/* <Col md={4}>
            <DataView
              style={{ overflowY: "auto", maxHeight: "450px" }}
              value={this.state.asset}
              header={<label className="text-lg  ">ข้อมูลสินทรัพย์</label>}
              itemTemplate={this.AssetTemplate}
              footer={<button>View All</button>}
              pt={{
                header: { className: "sticky top-0" },
              }}
            />
          </Col> */}
        </Row>

        {/* 
        <DataView value={products} />
        <DataView value={products} /> */}
      </div>
    );
  }
}
export default Asset;
