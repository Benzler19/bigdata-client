import React, { Component } from "react";
import { Link, withRouter } from "react-router-dom";
// Inside your component function
import { Card, Chart, Dropdown, MultiSelect, Button } from "primereact";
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
  ReportStudentlModel,
  ReportSchedulelModel,
  ReportPublicUtilitiesModel,
  PublicUtilitiesModel,
} from "../../models/base";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import XLSX from "xlsx";
const studenet_model = new StudentModel();
const staff_model = new StaffModel();
const school_model = new SchoolModel();
const education_model = new EducationModel();
const title_model = new TitleModel();
const subject_model = new SubjectModel();
const position_model = new PositionModel();
const schoolGroup_model = new SchoolGroupModel();
const report_studentl_model = new ReportStudentlModel();
const report_schedulel_model = new ReportSchedulelModel();
const report_public_utilities_model = new ReportPublicUtilitiesModel();
const public_utilities_model = new PublicUtilitiesModel();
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
      schoolGroup: [],
      schoolGroup_select: "",
      graph: "bar",
      selectSchool: [],
      groupCheckSchool: [],
      report_schedulel: [],
      itemYaerContract: [],
      checkYearData: [],
      reportPublicUtilitiesData: [],
      yearNow: new Date().getFullYear() + 543,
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
      let schoolGroup = await schoolGroup_model.getSchoolGroupBySchool();
      let groupCheckSchool =
        await report_schedulel_model.getReportSchedulelBy();
      let reportSchedulelClass =
        await report_schedulel_model.getReportSchedulelClassRoomBy();
      let reportPublicUtilitiesData =
        await report_public_utilities_model.getReportPublicUtilitiesBy({
          yearNow: this.state.yearNow,
        });
      const currentYear = new Date().getFullYear() + 543;
      let i = currentYear - 10;
      for (i; i <= currentYear; i++) {
        this.state.itemYaerContract.push({
          id: i,
          name: "ปี " + i,
        });
      }

      this.setState({
        student: student.data,
        checked: this.state.checked,
        checked1: this.state.checked1,
        checked2: this.state.checked2,
        school: school.data,
        education: education.data,
        subject: subject.data,
        position: position.data,
        schoolGroup: schoolGroup.data,
        groupCheckSchool: groupCheckSchool.data,
        reportSchedulelClass: reportSchedulelClass.data,
        reportPublicUtilitiesData: reportPublicUtilitiesData.data,
      });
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
  checkStaffContract = async (e) => {
    let staffContractData = await staff_model.getStaffBy({
      staff_contract: e,
    });
    this.setState({ count: staffContractData.data.length });
  };
  checkSchoolGroup = async (e) => {
    let groupCheckSchool = await report_studentl_model.getReportStudentlBy({
      data: e,
    });
    this.setState({
      selectSchool: groupCheckSchool.data,
    });
  };

  _onSubmit = async (e) => {
    e.preventDefault();
    const parcelObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
      nationality: this.state.nationality_select,
      disability: this.state.disability_select,
      student_status: this.state.student_status_select,
      school_select: this.state.school_select,
      checkYearData: this.state.checkYearData,
    };
    if (this.state.checkYearData == "") {
      parcelObject.yearNow = this.state.yearNow;
    }
    try {
      let groupCheckSchool = await report_schedulel_model.getReportSchedulelBy({
        parcelObject,
      });
      let reportSchedulelClass =
        await report_schedulel_model.getReportSchedulelClassRoomBy({
          parcelObject,
        });

      let reportPublicUtilitiesData =
        await report_public_utilities_model.getReportPublicUtilitiesBy(
          parcelObject
        );
      this.setState(
        {
          groupCheckSchool: groupCheckSchool.data,
          reportSchedulelClass: reportSchedulelClass.data,
          reportPublicUtilitiesData: reportPublicUtilitiesData.data,
        },
        () => {
          this.updateChartData();
        }
      );
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  handleTabClick = (item, id) => {
    this.props.history.push(
      `/report/views-report/public-utilities/${id}/${item}`
    );
  };

  updateChartData = () => {
    const { groupCheckSchool, reportPublicUtilitiesData } = this.state;
    const groups = [
      ...new Set(
        reportPublicUtilitiesData.map((item) => item.school_group_name)
      ),
    ];
    const dataByGroup = groups.map((group) => {
      const dataForGroup = reportPublicUtilitiesData.filter(
        (item) => item.school_group_name === group
      );
      const dataForSchool = reportPublicUtilitiesData.filter(
        (item) => item.school_group_name === group
      );

      const labels = dataForGroup.map((item) => item.school_name);
      const total_1 = dataForSchool.map((item) => item.Lamp_1);
      const total_2 = dataForSchool.map((item) => item.Lamp_2);
      const total_3 = dataForSchool.map((item) => item.Lamp_3);
      const total_4 = dataForSchool.map((item) => item.Lamp_4);
      const total_sum = dataForSchool.map((item) => item.sum_total);

      const water_uuids = dataForSchool.map((item) => item.water_uuids);
      const electricity_uuids = dataForSchool.map(
        (item) => item.electricity_uuids
      );
      const oil_uuids = dataForSchool.map((item) => item.oil_uuids);
      const other_uuids = dataForSchool.map((item) => item.other_uuids);
      const sum_uuids = dataForSchool.map((item) => item.sum_uuids);

      return {
        dataForSchool,
        group,
        labels,
        total_1,
        total_2,
        total_3,
        total_4,
        total_sum,
        water_uuids,
        electricity_uuids,
        oil_uuids,
        other_uuids,
        sum_uuids,
      };
    });

    return dataByGroup.map((data) => {
      const maxTotalAmount = Math.max(...data.total_sum);
      const adjustedMaxTotalAmount = Math.ceil(maxTotalAmount * 1.2);
      const maxTotalClassroom = Math.max(...data.total_sum);
      const adjustedMaxTotalClassroom = Math.ceil(maxTotalClassroom * 1.2);
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `ค่าน้ำ (บาท)`,
            id: data.water_uuids,
            backgroundColor: "#1E90FF",
            data: data.total_1,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `ค่าไฟ (บาท)`,
            id: data.electricity_uuids,
            backgroundColor: "#FFD700",
            data: data.total_2,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `ค่าน้ำมัน (บาท)`,
            id: data.oil_uuids,
            backgroundColor: "#CD5C5C",
            data: data.total_3,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `อื่นๆ (บาท)`,
            id: data.other_uuids,
            backgroundColor: "#D3D3D3",
            data: data.total_4,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
          {
            label: `ค่าใช้จ่ายรวม (บาท)`,
            id: data.sum_uuids,
            backgroundColor: "#DC143C",
            data: data.total_sum,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
        ],
      };
      const options = {
        indexAxis: "y",
        maintainAspectRatio: false,
        aspectRatio: 1,
        scales: {
          x: {
            min: 0,
            max:
              adjustedMaxTotalAmount < adjustedMaxTotalClassroom
                ? adjustedMaxTotalClassroom
                : adjustedMaxTotalAmount,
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

      return (
        <div key={data.group}>
          <h3>{`${data.group}`}</h3>
          <Chart
            type={this.state.graph}
            data={dataObj}
            options={options}
            // onClick={this.handleTabClick}
            plugins={[
              {
                beforeEvent: (chart, args, options) => {
                  const event = args.event;
                  const elements = chart.getElementsAtEventForMode(
                    event,
                    "nearest",
                    { intersect: true },
                    false
                  );
                  if (event.type === "click" && elements.length > 0) {
                    const element = elements[0];
                    const datasetIndex = element.datasetIndex;
                    const dataIndex = element.index;
                    const dataset = dataObj.datasets[datasetIndex];
                    const id = dataset.id;
                    this.handleTabClick(dataset.label, id);
                  }
                },
              },
            ]}
          />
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
  getFormattedNumber = (value) => {
    if (value === undefined || value === null) {
      return '';
    }
    if (typeof value !== 'string') {
      value = Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    } else {
      value = Number(value.replace(/,/g, '')).toLocaleString();
    }
  
    return value;
  }

  exportExcel = async (public_util_data) => {
    const public_util = public_util_data
      .filter((item) => item !== null)
      .reduce((result, item) => result.concat(item.split(",")), []);
    this.setState({ loading: true }, async () => {
      let public_util_export =
        await public_utilities_model.getPublicUtilitiesBy({
          public_in: public_util,
        });
      
      const createData = (title, idx) => {
        const billData = public_util_export.data?.find(
          (item) => item.public_util_type === idx
        );
        const data = [
          [
            "ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์",
          ],
          [
            `รายงานข้อมูลสาธารณูปโภค (ค่าน้ำ ค่าไฟ ค่าน้ำมันเชื้อเพลิง) ${this.state.reportPublicUtilitiesData.map((item) => item.school_group_name)} ${this.state.reportPublicUtilitiesData.map((item) => item.school_name)} ปีงบประมาณ ${public_util_export.data[0].fiscal_year} ประเภท${title}`,
          ],
          [],
          ["เดือน", "งบประมาณ"],
        ];
        const colMonth = [
          "มกราคม",
          "กุมภาพันธ์",
          "มีนาคม",
          "เมษายน",
          "พฤษภาคม",
          "มิถุนายน",
          "กรกฎาคม",
          "สิงหาคม",
          "กันยายน",
          "ตุลาคม",
          "พฤศจิกายน",
          "ธันวาคม",
          "รวม",
        ];

        const colBillData = [
          this.getFormattedNumber(billData?.budget_jan),
          this.getFormattedNumber(billData?.budget_feb),
          this.getFormattedNumber(billData?.budget_mar),
          this.getFormattedNumber(billData?.budget_apr),
          this.getFormattedNumber(billData?.budget_may),
          this.getFormattedNumber(billData?.budget_jun),
          this.getFormattedNumber(billData?.budget_jul),
          this.getFormattedNumber(billData?.budget_aug),
          this.getFormattedNumber(billData?.budget_sep),
          this.getFormattedNumber(billData?.budget_oct),
          this.getFormattedNumber(billData?.budget_nov),
          this.getFormattedNumber(billData?.budget_dec),
          this.getFormattedNumber(billData?.total_cost),
        ];

        if (billData) {
          colMonth.forEach((month, idx) => {
            const row = [month, colBillData[idx]];
            data.push(row);
          });
        }

        const ws = XLSX.utils.aoa_to_sheet(data);
        ws["!cols"] = [{ wch: 20 }, { wch: 20 }];
        return ws;
      };

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, createData("ค่าน้ำ", "1"), "ค่าน้ำ");
      XLSX.utils.book_append_sheet(wb, createData("ค่าไฟ", "2"), "ค่าไฟ");
      XLSX.utils.book_append_sheet(
        wb,
        createData("ค่าน้ำมันเชื้อเพลิง", "3"),
        "ค่าน้ำมันเชื้อเพลิง"
      );

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานข้อมูลสาธารณูปโภค.xlsx");
      this.setState({ loading: false });
    });
  };

  render() {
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
            รายงานข้อมูลค่าสาธารนูปโภค
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลค่าสาธารนูปโภค" className={"mt-1"}>
          <Row>
            <Col md={6}></Col>
            <Col md={4}>
              <span className="p-buttonset">
                <Button
                  type="button"
                  icon="pi pi-file-excel"
                  className="p-button-link"
                  label="Download Excel"
                  variant="outlined"
                  onClick={() =>
                    this.exportExcel(
                      this.state.reportPublicUtilitiesData.map(
                        (item) => item.sum_uuids
                      )
                    )
                  }
                />
                <Button
                  type="button"
                  icon="pi pi-download"
                  className="p-button-link"
                  label="Download PDF"
                  variant="outlined"
                  onClick={() => this.generatePDF()}
                />
              </span>
            </Col>
            <Col md={2}></Col>
            <Col md={9}>
              <FormGroup>
                <div id="chart-container">{this.updateChartData()}</div>
              </FormGroup>
            </Col>
            <Col md={3}>
              <form onSubmit={this._onSubmit}>
                <Card>
                  <MultiSelect
                    value={this.state.schoolGroup_select}
                    options={[
                      ...this.state.schoolGroup.map((option) => ({
                        label: option.school_group_name,
                        value: option.school_group_table_uuid,
                      })),
                    ]}
                    onChange={(e) => {
                      const selectedGroup = e.value === "all" ? "" : e.value;
                      this.setState({
                        schoolGroup_select: selectedGroup,
                        school_select: "",
                      });
                      this.checkSchoolGroup(selectedGroup);
                    }}
                    placeholder="กลุ่มโรงเรียน"
                    className="p-inputtext-sm col-12 p-0"
                    style={{ height: "2.5rem" }}
                    filter
                    optionLabel="label"
                    optionValue="value"
                  />
                  <MultiSelect
                    value={this.state.school_select}
                    onChange={(e) => {
                      this.setState({
                        school_select: e.value,
                      });
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.selectSchool}
                    optionLabel="school_name"
                    optionValue="school_table_uuid"
                    placeholder="เลือกโรงเรียน"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  <MultiSelect
                    value={this.state.checkYearData}
                    onChange={(e) => {
                      this.setState({
                        checkYearData: e.value,
                      });
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.itemYaerContract}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="ปี"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      marginTop: "1rem",
                    }}
                  >
                    <Button type="" severity="info" label="ค้นหา" />
                  </div>
                </Card>
              </form>
            </Col>
          </Row>
        </Card>
      </>
    );
  }
}

export default withRouter(ViewComponent);
