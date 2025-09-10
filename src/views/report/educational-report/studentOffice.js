import React, { Component } from "react";
import { Link, withRouter } from "react-router-dom";
// Inside your component function
import { Card, Chart, Dropdown, DataTable, Column, Divider, ScrollPanel,OrderList  } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap";
import {
  StudentModel,
  StaffModel,
  SchoolModel,
  EducationModel,
  TitleModel,
  SubjectModel,
  PositionModel,
  SchoolGroupModel,
  ReportAccumulatedPayModel,
  ReportTraditionModel,
  AmphuresModel,
  TraditionModel,
  TempleModel,
  ReligionModel
} from "../../../models/base";
import { Button, MultiSelect } from "primereact";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import ReactApexChart from "react-apexcharts";

const studenet_model = new StudentModel();
const staff_model = new StaffModel();
const school_model = new SchoolModel();
const education_model = new EducationModel();
const title_model = new TitleModel();
const subject_model = new SubjectModel();
const position_model = new PositionModel();
const schoolGroup_model = new SchoolGroupModel();
const report_accumulated_pay_model = new ReportAccumulatedPayModel();
const report_tradition_model = new ReportTraditionModel();
const amphures_model = new AmphuresModel();
const tradition_model = new TraditionModel();
const temple_model = new TempleModel();
const religion_model = new ReligionModel();
class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      student: [],
      loading: true,
      selectedCategories: [{ name: "Marketing", key: "M" }],
      school: [],
      school_select: "",
      education: [],
      education_select: "",
      subject: [],
      subject_select: "",
      position: [],
      position_select: "",
      tradition_year: [],
      schoolGroup_select: "",
      graph: "bar",
      groupCheckSchool: [],
      selectSchool: [],
      selectYear: [],
      parcelObject: [],
      amphures: [],
      tradition: [],
      temple: [],
      //start
      series_religion: [],
      options: {
        chart: {
          type: 'polarArea',
        },
        stroke: {
          colors: ['#fff']
        },
        fill: {
          opacity: 0.8
        },
        labels: ['1','2'],
        responsive: [{
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: 'bottom'
            }
          }
        }]
      },
    };
  }
  onCategoryChange = (e) => {
    const { selectedCategories } = this.state;
    let updatedSelectedCategories = [...selectedCategories];

    if (e.checked) updatedSelectedCategories.push(e.value);
    else
      updatedSelectedCategories = updatedSelectedCategories.filter(
        (category) => category.key !== e.value.key
      );

    this.setState({ selectedCategories: updatedSelectedCategories });
  };

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let student = await studenet_model.getStudentBy();
      let school = await school_model.getSchoolBy();
      let education = await education_model.getEducationBy();
      let titleData = await title_model.getTitleBy();
      let subject = await subject_model.getSubjectBy();
      let position = await position_model.getPositionBy();
      let religion = await religion_model.getReligionBy();
      const tradition_year =
        await report_tradition_model.getReportTraditionYearBy();
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: 19,
      });
      let groupCheckSchool = await report_tradition_model.getReportTraditionBy({
        agency: 1,
      });
      let tradition = await tradition_model.getTraditionBy();
      let temple = await temple_model.getTempleBy();
      let series_religion = [];
      let label_religion = [];
      let options =  {
        chart: {
          type: 'polarArea',
        },
        stroke: {
          colors: ['#fff']
        },
        fill: {
          opacity: 0.8
        },
        labels: [],
        responsive: [{
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: 'bottom'
            }
          }
        }]
      };
      religion.data.map((item)=>{
        series_religion.push(item.religion_amout)
        options.labels.push(item.religion_name)
      })
      this.setState({
        enumBudget: titleData.eNum.enum_budget,
        student: student.data,
        checked: this.state.checked,
        checked1: this.state.checked1,
        checked2: this.state.checked2,
        school: school.data,
        education: education.data,
        subject: subject.data,
        position: position.data,
        tradition_year: tradition_year.data,
        amphures: amphures.data,
        groupCheckSchool: groupCheckSchool.data,
        tradition: tradition.data,
        temple: temple.data,
        religion : religion.data,
        series_religion: series_religion,
        options : options,
        
      },this.setState({loading:false}));
    });
  handleChange = (e) => {
    this.setState({
      checked: e.target.value,
    });
  };
  handleChange1 = (e) => {
    this.setState({
      checked1: e.target.value,
    });
  };
  handleChange2 = (e) => {
    this.setState({
      checked2: e.target.value,
    });
  };

  checkSchoolGroup = async (e) => {
    try {
      let groupCheckSchool = await report_tradition_model.getReportTraditionBy({
        year: e,
      });
      this.setState({
        selectSchool: groupCheckSchool.data,
      });
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  _onSubmit = async (e) => {
    e.preventDefault();
    const traditionObject = {
      tradition_year: this.state.schoolGroup_select,
      tradition_month: this.state.school_select,
      amphures_id: this.state.year_select,
    };
    try {
      let groupCheckSchool = await report_tradition_model.getReportTraditionBy({
        traditionObject,
      });

      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
        },
        () => {
          this.updateChartData();
        }
      );
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  updateChartData = () => {
    const { groupCheckSchool } = this.state;

    const groups = [
      ...new Set(groupCheckSchool.map((item) => item.school_group_name)),
    ];
    const dataByGroup = groups.map((group) => {
      const dataForGroup = groupCheckSchool.filter(
        (item) => item.school_group_name === group
      );
      const labels = dataForGroup.map((item) => item.school_name);
      const total_amount = dataForGroup.map((item) => item.total_amount);
      return {
        group,
        labels,
        total_amount,
      };
    });

    return dataByGroup.map((data) => {
      const maxTotalAmount = Math.max(...data.total_amount);
      const adjustedMaxTotalAmount = Math.ceil(maxTotalAmount * 1.2);
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `รายงานข้อมูลการใช้จ่ายเงินสะสม (${data.group})`,
            backgroundColor: "green",
            data: data.total_amount,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
        ],
      };
      // const maxFromData = Math.max(...this.state.parcelObject.map(item => item.total_amount));

      const options = {
        indexAxis: "y",
        maintainAspectRatio: false,
        aspectRatio: 2,
        scales: {
          x: {
            min: 0,
            max: adjustedMaxTotalAmount,
            ticks: {
              font: {
                weight: 500,
              },
            },
            grid: {
              display: false,
              drawBorder: false,
            },
          },
          y: {
            ticks: {
              color: "black",
            },
            grid: {
              color: "#dee2e6",
              drawBorder: false,
            },
          },
        },
      };

      return (
        <div key={data.group}>
          <Chart type={this.state.graph} data={dataObj} options={options} />
        </div>
      );
    });
  };

  generatePDF = () => {
    const chartContainer = document.getElementById("chart-container");

    html2canvas(chartContainer).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF();
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;

      const marginX = 20;
      const marginY = 20;

      const totalPages = Math.ceil(
        height / (pdf.internal.pageSize.getHeight() - 2 * marginY)
      );

      let startY = marginY;
      let remainingHeight = height;

      const pageHeight = Math.min(
        remainingHeight,
        pdf.internal.pageSize.getHeight() - 2 * marginY
      );
      pdf.addImage(
        imgData,
        "PNG",
        marginX,
        startY,
        width - 2 * marginX,
        pageHeight
      );

      startY += pageHeight + 2 * marginY;
      remainingHeight -= pageHeight;

      pdf.save("report.pdf");
    });
  };
  render() {
    const currentYear = new Date().getFullYear();
    let i = currentYear - 10;
    let itemYaerContract = [];
    for (i; i <= currentYear + 10; i++) {
      itemYaerContract.push({
        id: i,
        name: "ปี " + i,
      });
    }
    const dataValues = Object.values(this.state.groupCheckSchool);
    const dataKeys = Object.keys(this.state.groupCheckSchool);
    const labels = dataKeys.map(
      (key) => this.state.groupCheckSchool[key]?.name_th || ""
    );
    const assetData = dataValues.map((value) => value.count_t);
    const uuids = dataValues.map((value) => value.uuids);
    const sumAssetData = assetData.reduce((total, value) => total + value, 0);
    const { groupCheckSchool, schoolGroup_select, school_select } = this.state;
    const isSchoolGroupSelected = schoolGroup_select !== null;
    const selectedSchool = groupCheckSchool.find(
      (school) => school.school_table_uuid === school_select
    );
    const options = {
      onClick: (evt, element) => {
        if (element.length > 0) {
          const datasetIndex = element[0].datasetIndex;
          const dataIndex = element[0].index;
          const clickedUuids = uuids[dataIndex];
          // this.props.history.push(`/report/views-report/student-office/${Uuids}`)
          this.props.history.push("/report/views-report/student-office", {
            receivedData: clickedUuids,
          });
        }
      },

      indexAxis: "y",
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      scales: {
        x: {
          min: 0,
          max: Math.ceil(Math.max(...assetData) * 1.2),
          ticks: {
            font: {
              weight: 500,
            },
            stepSize: 1,
            callback: (value, index, values) => {
              if (value > 0) {
                return value.toFixed(0); // แสดงเป็นเลขจำนวนเต็ม
              } else {
                return ""; // ไม่แสดงค่าที่เป็น 0
              }
            },
          },
          grid: {
            display: false,
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: "black",
          },
          grid: {
            color: "#dee2e6",
            drawBorder: false,
          },
        },
      },
    };

    const data = {
      labels: labels,
      datasets: [
        {
          label: `จำนวนประเพณี (ครั้ง)`,
          backgroundColor: "green",
          data: assetData,
          maxBarThickness: 20,
          borderRadius: 5,
          borderWidth: 0,
        },
      ],
    };
    const mount = [
      {
        label: "มกราคม",
        value: "1",
      },
      {
        label: "กุมภาพันธ์",
        value: "2",
      },
      {
        label: "มีนาคม",
        value: "3",
      },
      {
        label: "เมษายน",
        value: "4",
      },
      {
        label: "พฤษภาคม",
        value: "5",
      },
      {
        label: "มิถุนายน",
        value: "6",
      },
      {
        label: "กรกฎาคม",
        value: "7",
      },
      {
        label: "สิงหาคม",
        value: "8",
      },
      {
        label: "กันยายน",
        value: "9",
      },
      {
        label: "ตุลาคม",
        value: "10",
      },
      {
        label: "พฤศจิกายน",
        value: "11",
      },
      {
        label: "ธันวาคม",
        value: "12",
      },
    ];

    const ftTraditionType = (rowData) => {
      let nameType = "";
      this.state.amphures.forEach((e) => {
        if (parseInt(rowData.amphures_table_id) == e.id) {
          nameType = e.name_th;
        }
      });
      return nameType;
    };

    const footer = (
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="text" onClick={() => this.props.history.push("/temple")}>
          View All
        </Button>
      </div>
    );
 
    const itemTemplate = (item) => {
      return (
        <div className="flex flex-wrap p-2 align-items-center gap-3">
        <div className="flex-1 flex flex-column gap-2 xl:mr-8">
          <span className="font-bold">{item.temple_name}</span>
          <div className="flex align-items-center gap-2">
            <span>ตำบล{item.tambons_name}  อำเภอ{item.amphures_name} จังหวัด{item.provinces_name}</span>
          </div>
        </div>
      </div>
      );
    };
    return (
      <>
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
            รายงานข้อมูลด้านประเพณี ศิลปะและวัฒนธรรม
          </Typography>
        </Breadcrumbs>
        {/* <Row>
          <Col md={6}></Col>
          <Col md={4}>
            <span className="p-buttonset">
              <Button
                type="button"
                icon="pi pi-file-excel"
                className="p-button-link"
                label="download Excel"
                variant="outlined"
                onClick={() =>
                  this.exportExcel(
                    this.state.groupCheckSchool.map((item) => item.uuids)
                  )
                }
              />
            </span>
          </Col>
        </Row> */}
        <Row>
          <Col md={12} style={{ marginTop: "2px" }}>
            <Card title="งานประเพณี">
              <DataTable
                value={this.state?.tradition}
                tableStyle={{ minWidth: "50rem" }}
                paginator
                selectionMode="single"
                selection={this.state.selectedProduct}
                onSelectionChange={(e) =>
                  this.setState({ selectedProduct: e.value })
                }
                onRowSelect={this.onRowSelect}
                rows={10}
                rowsPerPageOptions={[10, 20, 30, 50]}
                // header={header}
                globalFilter={this.state.global_filter}
                size="small"
                className={"text-center"}
              >
                <Column field="tradition_name" header="ชื่อ" sortable></Column>
                <Column field="agency" header="ประเภท" sortable></Column>
                <Column
                  field="tradition_date"
                  header="วันที่"
                  sortable
                ></Column>
                <Column
                  field={ftTraditionType}
                  header="สถานที่"
                  sortable
                ></Column>
              </DataTable>
            </Card>
          </Col>
        </Row>
        <Row style={{ marginTop: "4px" }}>
          <Col md={6} >
            <Card title="วัดจังหวัดนครราชสีมา" footer={footer}>
              <ScrollPanel style={{ width: '100%', height: '300px' }} className="custombar1">
                {this.state.temple.map((row, index) => (
                  <div key={index}>
                    <h5>{row.temple_name}</h5>
                    <p style={{ fontSize: "14px" }}>
                      ตำบล{row.tambons_name}  อำเภอ{row.amphures_name} จังหวัด{row.provinces_name}
                    </p>
                    <Divider type="solid" />
                  </div>
                ))}
              </ScrollPanel>
                {/* <OrderList
                  value={this.state.temple}
                  // onChange={(e) => setProducts(e.value)}
                  itemTemplate={itemTemplate}
                  header="Products"
                ></OrderList> */}
            </Card>
          </Col>

          <Col md={6} style={{ marginTop: "2px" }}>
            <Card title="ศาสนา">
              <div id="chart">
                {this.state.loading?  null : <ReactApexChart options={this.state.options} series={this.state.series_religion} type="polarArea" />}
              </div>
            </Card>
          </Col>
        </Row>
      </>
    );
  }
}

export default withRouter(ViewComponent);
