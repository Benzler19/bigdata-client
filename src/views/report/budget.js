import React, { Component } from "react";
import { Link, withRouter } from "react-router-dom"
// Inside your component function
import { Card, Chart, Dropdown } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap"
import { StudentModel, StaffModel, SchoolModel, EducationModel, TitleModel, SubjectModel, PositionModel, SchoolGroupModel } from "../../models/base"
const studenet_model = new StudentModel()
const staff_model = new StaffModel()
const school_model = new SchoolModel()
const education_model = new EducationModel()
const title_model = new TitleModel()
const subject_model = new SubjectModel()
const position_model = new PositionModel()
const schoolGroup_model = new SchoolGroupModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      student: [],
      loading: true,
      selectedCategories: [{ name: 'Marketing', key: 'M' }],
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
    }

  }
  onCategoryChange = (e) => {
    const { selectedCategories } = this.state;
    let updatedSelectedCategories = [...selectedCategories];

    if (e.checked)
      updatedSelectedCategories.push(e.value);
    else
      updatedSelectedCategories = updatedSelectedCategories.filter(category => category.key !== e.value.key);

    this.setState({ selectedCategories: updatedSelectedCategories });
  };

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let student = await studenet_model.getStudentBy()
      let school = await school_model.getSchoolBy()
      let education = await education_model.getEducationBy()
      let titleData = await title_model.getTitleBy()
      let subject = await subject_model.getSubjectBy()
      let position = await position_model.getPositionBy()
      let schoolGroup = await schoolGroup_model.getSchoolGroupBySchool()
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
      })
    })
  handleChange = (e) => {
    this.setState({
      checked: e.target.value,

    });
  }
  handleChange1 = (e) => {
    this.setState({
      checked1: e.target.value,

    });
  }
  handleChange2 = (e) => {
    this.setState({
      checked2: e.target.value

    });
  }
  checkStaffContract = async (e) => {
    let staffContractData = await staff_model.getStaffBy({
      staff_contract: e,

    })
    this.setState({ count: staffContractData.data.length })
   
  }
  checkSchoolGroup = async (e) => {
    let groupCheckSchool = await school_model.getSchoolBy({
      school_group_table_uuid : e.school_group_table_uuid
    })
    this.setState({
      groupCheckSchool : groupCheckSchool.data
    })
  }
  render() {
    const currentYear = new Date().getFullYear();
    let i = currentYear - 10
    let itemYaerContract = []
    for (i; i <= currentYear + 10; i++) {
      itemYaerContract.push({
        id: i,
        name: "ปี " + i,
      })
    }

    const options = {
      onClick: (evt, element) => {
        if (element.length > 0) {
          const datasetIndex = element[0].datasetIndex
          const dataIndex = element[0].index
          const clickedData = data.datasets[datasetIndex].data[dataIndex]
          this.props.history.push(`/student/view`)
        }
      },
      indexAxis: "y",
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      scales: {
        x: {
          min: 0,
          max: 15000000,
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
    }
    const data = {
      labels: [
        "โรงเรียน 1",
        "โรงเรียน 2",
        "โรงเรียน 3",
        "โรงเรียน 4",
        "โรงเรียน 5",
        "โรงเรียน 6",
        "โรงเรียน 7",
      ],
      datasets: [
        {
          label: 'จำนวนเงิน',
          backgroundColor: 'green',
          data: [this.state.count + 100000, 1000000, 500000, 14000000, 100000, 90000, 75000]
        },
      ],
    }

    return (
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component='div' style={{ fontWeight: "bold" }}>
          รายงานข้อมูลการพัฒนาแผนการศึกษา
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลการพัฒนาแผนการศึกษา" className={"mt-1"}>
          <Row>
            <Col md={9}>
              <FormGroup>
                <Chart type={this.state.graph} data={data} options={options} />
              </FormGroup>
            </Col>
            <Col md={3}>
              <div className="card" style={{ padding: "1rem" }}>
                <Card>
                <Dropdown
                    value={this.state.schoolGroup_select}
                    onChange={(e) =>
                      {
                        this.setState({ schoolGroup_select: e.target.value })
                        this.checkSchoolGroup(e.target.value)
                      }
                    }
                    options={this.state.schoolGroup}
                    optionLabel="school_group_name"
                    optionid="school_group_table_uuid"
                    placeholder="กลุ่มโรงเรียน"
                    className=" p-inputtext-sm col-12 p-0"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  <Dropdown
                    value={this.state.school_select}
                    onChange={(e) =>
                      this.setState({ school_select: e.target.value })
                    }
                    options={this.state.groupCheckSchool}
                    optionLabel="school_name"
                    optionid="school_table_uuid"
                    placeholder="เลือกโรงเรียน"
                    className=" p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  <Dropdown
                    value={this.state.school_select}
                    onChange={(e) => {
                      this.setState({ school_select: e.target.value })
                      this.checkStaffContract(e.target.value)
                    }}
                    options={itemYaerContract}
                    optionLabel="name"
                    optionValue="id"
                    // optionid="school_table_uuid"
                    placeholder="ปีงบประมาณ"
                    className=" p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                   <Dropdown
                    value={this.state.school_select}
                    onChange={(e) =>
                      this.setState({ school_select: e.target.value })
                    }
                    options={this.state.enumBudget}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="งบประมาณ"
                    className=" p-inputtext-sm col-12 p-0 "
                    style={{ height: "2.5rem" }}
                    filter
                  />
                </Card>
              </div>
            </Col>
          </Row>
        </Card>
      </>
    )
  }
}

export default withRouter(ViewComponent)
