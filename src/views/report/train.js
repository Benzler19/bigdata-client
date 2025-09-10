import React, { Component } from "react";
import { Link, withRouter } from "react-router-dom";
// Inside your component function
import { Card, Chart, Dropdown, Column, Menu, DataTable } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap";
import XLSX from "xlsx";
import dateFormat from "../../utils/date-format";
import abg from "../../assets/image/abg.png";
import {
  StudentModel,
  StaffModel,
  SchoolModel,
  EducationModel,
  TitleModel,
  SubjectModel,
  PositionModel,
  SchoolGroupModel,
  ParcelModel,
  ReportTrainingModel,
  TrainingModel,
} from "../../models/base";
import { Button, MultiSelect } from "primereact";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
const studenet_model = new StudentModel();
const staff_model = new StaffModel();
const school_model = new SchoolModel();
const education_model = new EducationModel();
const title_model = new TitleModel();
const subject_model = new SubjectModel();
const position_model = new PositionModel();
const schoolGroup_model = new SchoolGroupModel();
const parcel_model = new ParcelModel();
const report_training_model = new ReportTrainingModel();
const training_model = new TrainingModel();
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
      groupCheckSchool: [],
      selectSchool: [],
      selectYear: [],
      parcelObject: [],
      uuids: [],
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
      let groupCheckSchool = await report_training_model.getReportTrainningBy();
      let training = await training_model.getTrainingBy();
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
        schoolGroup: schoolGroup.data,
        groupCheckSchool: groupCheckSchool.data,
        uuids: groupCheckSchool.data[0].uuids,
        training: training.data,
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

  checkSchoolGroup = async (e) => {
    try {
      let groupCheckSchool = await report_training_model.getReportTrainningBy({
        data: e,
      });
      this.setState({
        selectSchool: groupCheckSchool.data,
      });
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  checkAssetSchool = async (e) => {
    try {
      let selectYear = await report_training_model.getReportTrainningYear({
        data: e,
      });
      this.setState({
        selectYear: selectYear.data,
      });
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  checkAssetSchoolByYear = async (e) => {
    try {
      let groupCheckSchool = await report_training_model.getReportTrainningYear(
        {
          purchase_year: e.purchase_year,
        }
      );

      this.setState({
        groupCheckSchool: groupCheckSchool.data,
      });
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  _onSubmit = async (e) => {
    e.preventDefault();
    const parcelObject = {
      school_group: this.state.schoolGroup_select,
      school_table: this.state.school_select,
      budget: this.state.budget_select,
    };
    try {
      let groupCheckSchool = await report_training_model.getReportTrainningBy({
        parcelObject,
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
  handleTabClick = (item) => {
    this.props.history.push(`/report/views-report/train/${item}`);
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
      const total_budget = dataForGroup.map((item) => item.total_budget);
      const uuids = dataForGroup.map((item) => item.uuids);
      return {
        group,
        labels,
        total_budget,
        uuids,
      };
    });

    return dataByGroup.map((data) => {
      const maxTotalAmount = Math.max(...data.total_budget);
      const adjustedMaxTotalAmount = Math.ceil(maxTotalAmount * 1.2);
      const dataObj = {
        labels: data.labels,
        datasets: [
          {
            label: `ข้อมูลการอบรมครู / บุคลากร (งบประมาณ)`,
            backgroundColor: "green",
            data: data.total_budget,
            maxBarThickness: 20,
            borderRadius: 5,
            borderWidth: 0,
          },
        ],
      };
      // const maxFromData = Math.max(...this.state.parcelObject.map(item => item.total_budget));

      const options = {
        onClick: (evt, elements) => {
          if (elements.length > 0) {
            const datasetIndex = elements[0].datasetIndex;
            const dataIndex = elements[0].index;
            const clickedUuids = data.uuids[dataIndex];
            // this.props.history.push(
            //   `/report/views-report/train/${clickedUuids}`
            // )
            this.props.history.push("/report/views-report/train", {
              receivedData: clickedUuids,
            });
          }
        },
        indexAxis: "y",
        maintainAspectRatio: false,
        aspectRatio: 1,
        scales: {
          x: {
            min: 0,
            max: adjustedMaxTotalAmount,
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
            // onClick={(e) => this.handleTabClick(data.uuids)}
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

  exportExcel = async (new_school_data) => {
    this.setState({ loading: true }, async () => {
      const uuid_check = new_school_data
        .filter((item) => item !== null)
        .reduce((result, item) => result.concat(item.split(",")), []);

      let trainingData = await training_model.getTrainingBy({
        uuids: uuid_check,
      });
      let { education, learning_sub_group, position } = this.state;
      const base64Img = btoa(
        new Uint8Array(abg).reduce(
          (data, byte) => data + String.fromCharCode(byte),
          ""
        )
      );
      const school_group_name =
        trainingData.data != "" && trainingData.data
          ? trainingData.data[0].school_group_name
          : +"";
      const school_name =
        trainingData.data != "" && trainingData.data
          ? trainingData.data[0].school_name
          : +"";
      const data = [
        [
          "ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์",
        ],
        ["รายงานการจัดอบรมครู  " + school_group_name + " " + school_name],
        [
          "ลำดับที่",
          "ชื่อโครงการ",
          "กลุ่มเป้าหมาย",
          "วันที่จัดอบรม",
          "สถานะโครงการ",
          "สถานที่",
          "โรงเรียน",
          "งบประมาณ",
        ],
      ];
      if (trainingData.data != "" && trainingData.data != null) {
        trainingData.data?.forEach((item, idx) => {
          // let education_find = education.find((val) => item.education_table_uuid == val.education_table_uuid)
          // let education_name =
          //   education_find?.educational_qualification !== undefined && education_find?.educational_qualification === ""
          //     ? education_find?.educational_qualification
          //     : ""
          // let education_name = (education.find((val) => item.education_table_uuid == val.education_table_uuid) || {}).educational_qualification
          // let position_name = (position.find((val) => item.education_table_uuid == val.education_table_uuid) || {}).educational_qualification
          // let learning_sub_group_name = (
          //   learning_sub_group.find((val) => item.learning_sub_group_table_uuid == val.learning_sub_group_table_uuid) || {}
          // ).learning_sub_group_name
          // let nationality = (Enum.enum_nationality.find((val) => item.nationality === val.name) || {}).name !== undefined ?
          //     (Enum.enum_nationality.find((val) => item.nationality === val.name) || {}).name :'ไทย'
          const row = [
            idx + 1, // Replace with the actual property name for "ลำดับที่"
            item.training_name, // Replace with the actual property name for "คำนำหน้า"
            item.target_group, // Replace with the actual property name for "ชื่อ"
            item.start_date
              ? dateFormat.toFormat(item.start_date, "DD-MM-YYYY")
              : "-", // Replace with the actual property name for "นามสกุล"
            item.training_status, // Replace with the actual property name for "โรงเรียน"
            item.location, // Replace with the actual property name for "สัญชาติ"
            item.school_name, // Replace with the actual property name for "สัญชาติ"
            item.budget, // Replace with the actual property name for "วิชาเอก"
          ];
          data.push(row);
        });
      }
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานสรุปผลการจัดอบรมครู.xlsx");
      this.setState({ loading: false });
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
      (key) => this.state.groupCheckSchool[key]?.school_name || ""
    );
    const assetData = dataValues.map((value) => value.total_amount);
    const { groupCheckSchool, schoolGroup_select, school_select } = this.state;
    const isSchoolGroupSelected = schoolGroup_select !== null;
    const selectedSchool = groupCheckSchool.find(
      (school) => school.school_table_uuid === school_select
    );

    const data = {
      labels: labels,
      datasets: [
        {
          label: "จำนวนพัสดุและสินทรัพย์สิน",
          backgroundColor: "green",
          data: assetData,
        },
      ],
    };

    const budget = [
      {
        label: "< 50,000",
        value: "<50,000",
      },
      {
        label: "50,001 - 100,000",
        value: "50,001-100,000",
      },
      {
        label: "100,001 - 200,000",
        value: "100,001-200,000",
      },
      {
        label: "200,001 - 300,000",
        value: "200,001-300,000",
      },
      {
        label: "300,001 - 400,000",
        value: "300,001-400,000",
      },
      {
        label: "400,001 - 500,000",
        value: "400,001-500,000",
      },
      {
        label: "> 500,000",
        value: ">500,000",
      },
    ];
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
            รายงานข้อมูลการจัดอบรมครู / บุคลากร
          </Typography>
        </Breadcrumbs>
        {/* <Card title="รายงานข้อมูลการจัดอบรมครู / บุคลากร" className={"mt-1"}> */}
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
                    this.state.groupCheckSchool.map((item) => item.uuids)
                  )
                }
              />
              {/* <Button
                type="button"
                icon="pi pi-download"
                className="p-button-link"
                label="download"
                variant="outlined"
                onClick={() => this.generatePDF()}
              /> */}
            </span>
          </Col>
          <Col md={2}></Col>
        </Row>
        <Row>
          <Col md={12}>
            <Card>
              <DataTable
                value={this.state?.training}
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
                <Column
                  field=""
                  header="ลำดับ"
                  body={(row, idx) => idx.rowIndex + 1}
                ></Column>
                <Column
                  field="school_name"
                  sortable
                  header="ชื่อโรงเรียน"
                ></Column>
                <Column
                  field="training_name"
                  sortable
                  header="ชื่อโครงการ"
                ></Column>
                   <Column
                  field="budget"
                  sortable
                  header="งบประมาณ"
                ></Column>
                <Column
                  field="target_group"
                  sortable
                  header="กลุ่มเป้าหมาย"
                ></Column>
                <Column
                  field={(option) =>
                    dateFormat.toFormat(option.start_date, "DD/MM/YYYY")
                  }
                  header="วันเดือนปี จัดอบรม"
                ></Column>
                <Column
                  field="training_status"
                  header="สถานะโครงการ"
                  sortable
                ></Column>
                <Column field="location" sortable header="สถานที่"></Column>
              </DataTable>
            </Card>
          </Col>
        </Row>
        {/* </Card> */}
      </>
    );
  }
}

export default withRouter(ViewComponent);
